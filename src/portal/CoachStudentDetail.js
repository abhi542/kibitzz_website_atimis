import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { portalApi } from './apiClient';
import AppShell from './AppShell';
import { StudentInsightsGrid } from './InsightsWidgets';

const TIMEFRAMES = [
  { key: 'compare_30', label: 'Report Card (Last 30 vs Prev 30)' },
  { key: '30d', label: 'Last 30 days' },
  { key: '7d', label: 'Last 7 days' },
  { key: '90d', label: 'Last 90 days' },
  { key: 'all', label: 'All time' },
  { key: 'custom', label: 'Custom dates' },
];

function fmtDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return String(iso);
  }
}

function metricValue(dash, keys) {
  if (!dash) return null;
  const src = dash.summary || dash.stats || dash;
  for (const k of keys) {
    if (src[k] !== undefined && src[k] !== null) return src[k];
    if (dash[k] !== undefined && dash[k] !== null) return dash[k];
  }
  return null;
}

function ReportCardComparison({ current, previous }) {
  const curInsufficient = current?.status === 'insufficient_games';
  const prevInsufficient = previous?.status === 'insufficient_games';

  const curAcc = metricValue(current, ['avg_accuracy', 'average_accuracy', 'accuracy']);
  const prevAcc = metricValue(previous, ['avg_accuracy', 'average_accuracy', 'accuracy']);
  const curGames = metricValue(current, ['games_reviewed', 'reviewed_games', 'total_games', 'games_count']);
  const prevGames = metricValue(previous, ['games_reviewed', 'reviewed_games', 'total_games', 'games_count']);
  const curBlunders = metricValue(current, ['blunders_per_game', 'avg_blunders', 'blunders']);
  const prevBlunders = metricValue(previous, ['blunders_per_game', 'avg_blunders', 'blunders']);

  const accDelta = curAcc != null && prevAcc != null ? Number(curAcc) - Number(prevAcc) : null;

  return (
    <section className="kp-card">
      <div className="kp-card-head">
        <div>
          <div className="kp-eyebrow">Report Card</div>
          <h2 className="kp-h2">Last 30 Days vs Previous 30 Days</h2>
          <p className="kp-hint">Requires at least 5 reviewed games in a 30-day window for full trend metrics</p>
        </div>
      </div>

      <div className="kp-grid-3">
        <div className="kp-stat">
          <div className="kp-stat-label">Last 30 Days</div>
          {curInsufficient ? (
            <>
              <div className="kp-stat-val" style={{ fontSize: 18 }}>Insufficient games</div>
              <div className="kp-stat-sub">
                {curGames != null ? `${curGames} reviewed (< 5 required)` : current?.message || 'Fewer than 5 reviewed games'}
              </div>
            </>
          ) : (
            <>
              <div className="kp-stat-val">
                {curAcc != null ? `${Number(curAcc).toFixed(1)}%` : '—'}
              </div>
              <div className="kp-stat-sub">
                {curGames != null ? `${curGames} games` : 'Reviewed window'}
                {curBlunders != null ? ` · ${curBlunders} blunders` : ''}
              </div>
            </>
          )}
        </div>

        <div className="kp-stat">
          <div className="kp-stat-label">Previous 30 Days</div>
          {prevInsufficient ? (
            <>
              <div className="kp-stat-val" style={{ fontSize: 18 }}>Insufficient games</div>
              <div className="kp-stat-sub">
                {prevGames != null ? `${prevGames} reviewed (< 5 required)` : previous?.message || 'Fewer than 5 reviewed games'}
              </div>
            </>
          ) : (
            <>
              <div className="kp-stat-val">
                {prevAcc != null ? `${Number(prevAcc).toFixed(1)}%` : '—'}
              </div>
              <div className="kp-stat-sub">
                {prevGames != null ? `${prevGames} games` : 'Baseline window'}
                {prevBlunders != null ? ` · ${prevBlunders} blunders` : ''}
              </div>
            </>
          )}
        </div>

        <div className="kp-stat">
          <div className="kp-stat-label">30-Day Change</div>
          <div className="kp-stat-val">
            {accDelta != null && !curInsufficient && !prevInsufficient ? (
              <span style={{ color: accDelta >= 0 ? '#067647' : '#B42318' }}>
                {accDelta >= 0 ? '+' : ''}
                {accDelta.toFixed(1)}%
              </span>
            ) : (
              '—'
            )}
          </div>
          <div className="kp-stat-sub">
            {curInsufficient || prevInsufficient
              ? 'Both windows need 5+ reviewed games to compare'
              : 'Accuracy delta vs previous 30 days'}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function CoachStudentDetail() {
  const { studentId } = useParams();
  const [tab, setTab] = useState('insights');
  const [mode, setMode] = useState('compare_30');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [dashState, setDashState] = useState({ loading: true, current: null, previous: null, error: null });
  const [gamesState, setGamesState] = useState({ loading: true, data: null, error: null });
  const [hwState, setHwState] = useState({ loading: true, data: null, error: null });

  const [noteText, setNoteText] = useState('');
  const [noteBusy, setNoteBusy] = useState(false);
  const [noteError, setNoteError] = useState(null);

  const [gameForm, setGameForm] = useState({ title: '', pgn: '', white: '', black: '', result: '*' });
  const [gameBusy, setGameBusy] = useState(false);
  const [gameError, setGameError] = useState(null);

  const [hwForm, setHwForm] = useState({ title: '', theme: '', difficulty: 'Intermediate', url: '', instructions: '' });
  const [hwBusy, setHwBusy] = useState(false);
  const [hwMsg, setHwMsg] = useState(null);
  const [hwError, setHwError] = useState(null);
  const [assignBusyId, setAssignBusyId] = useState(null);

  const loadDashboard = useCallback(async () => {
    setDashState((s) => ({ ...s, loading: true, error: null }));
    try {
      if (mode === 'compare_30') {
        const [cur, prev] = await Promise.all([
          portalApi.get(`/api/coach/students/${encodeURIComponent(studentId)}/dashboard?timeframe=30d`),
          portalApi.get(`/api/coach/students/${encodeURIComponent(studentId)}/dashboard?timeframe=prev_30d`),
        ]);
        setDashState({ loading: false, current: cur, previous: prev, error: null });
      } else {
        const qs = new URLSearchParams();
        if (mode === 'custom') {
          if (startDate) qs.set('start_date', startDate);
          if (endDate) qs.set('end_date', endDate);
        } else {
          qs.set('timeframe', mode);
        }
        const cur = await portalApi.get(
          `/api/coach/students/${encodeURIComponent(studentId)}/dashboard?${qs.toString()}`,
        );
        setDashState({ loading: false, current: cur, previous: null, error: null });
      }
    } catch (error) {
      setDashState({ loading: false, current: null, previous: null, error });
    }
  }, [studentId, mode, startDate, endDate]);

  const loadGames = useCallback(() => {
    setGamesState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get(`/api/coach/students/${encodeURIComponent(studentId)}/games`)
      .then((data) => setGamesState({ loading: false, data, error: null }))
      .catch((error) => setGamesState({ loading: false, data: null, error }));
  }, [studentId]);

  const loadHomework = useCallback(() => {
    setHwState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get(`/api/coach/students/${encodeURIComponent(studentId)}/puzzle_progress`)
      .then((data) => setHwState({ loading: false, data, error: null }))
      .catch((error) => setHwState({ loading: false, data: null, error }));
  }, [studentId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    loadGames();
    loadHomework();
  }, [loadGames, loadHomework]);

  const student = dashState.current?.student || dashState.current?.profile || {};
  const studentName = student.student_name || student.name || dashState.current?.student_name || 'Student Detail';

  useEffect(() => {
    document.title = `${studentName} — Coach Portal | Kibitzz`;
  }, [studentName]);

  const addNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setNoteBusy(true);
    setNoteError(null);
    try {
      await portalApi.post(`/api/coach/students/${encodeURIComponent(studentId)}/notes`, {
        note: noteText.trim(),
        content: noteText.trim(),
      });
      setNoteText('');
      loadDashboard();
    } catch (err) {
      setNoteError(err?.message || 'Failed to save note.');
    } finally {
      setNoteBusy(false);
    }
  };

  const deleteNote = async (noteId) => {
    setNoteError(null);
    try {
      await portalApi.del(
        `/api/coach/students/${encodeURIComponent(studentId)}/notes?note_id=${encodeURIComponent(noteId)}`,
        { body: { note_id: noteId } },
      );
      loadDashboard();
    } catch (err) {
      setNoteError(err?.message || 'Failed to delete note.');
    }
  };

  const addGame = async (e) => {
    e.preventDefault();
    if (!gameForm.pgn.trim()) return;
    setGameBusy(true);
    setGameError(null);
    try {
      await portalApi.post(`/api/coach/students/${encodeURIComponent(studentId)}/games`, {
        title: gameForm.title.trim() || undefined,
        pgn: gameForm.pgn.trim(),
        white: gameForm.white.trim() || undefined,
        black: gameForm.black.trim() || undefined,
        result: gameForm.result || undefined,
      });
      setGameForm({ title: '', pgn: '', white: '', black: '', result: '*' });
      loadGames();
      loadDashboard();
    } catch (err) {
      setGameError(err?.message || 'Failed to add game.');
    } finally {
      setGameBusy(false);
    }
  };

  const assignPuzzle = async (payload) => {
    setHwBusy(true);
    setHwError(null);
    setHwMsg(null);
    try {
      await portalApi.post(`/api/coach/students/${encodeURIComponent(studentId)}/assign_puzzle`, payload);
      setHwMsg('Homework assigned to student.');
      loadHomework();
    } catch (err) {
      setHwError(err?.message || 'Could not assign puzzle.');
    } finally {
      setHwBusy(false);
    }
  };

  const handleAssignRecommended = async (puzzle, id) => {
    setAssignBusyId(id);
    await assignPuzzle({
      puzzle_id: puzzle.id || puzzle.puzzle_id || undefined,
      title: puzzle.title || puzzle.theme || 'Recommended Training',
      theme: puzzle.theme || puzzle.topic || puzzle.title,
      difficulty: puzzle.difficulty || puzzle.rating ? String(puzzle.difficulty || puzzle.rating) : undefined,
      url: puzzle.url || puzzle.lichess_url || undefined,
      instructions: puzzle.reason || puzzle.description || undefined,
    });
    setAssignBusyId(null);
  };

  const submitCustomHomework = async (e) => {
    e.preventDefault();
    await assignPuzzle({
      title: hwForm.title.trim(),
      theme: hwForm.theme.trim() || hwForm.title.trim(),
      difficulty: hwForm.difficulty,
      url: hwForm.url.trim() || undefined,
      instructions: hwForm.instructions.trim() || undefined,
    });
    setHwForm({ title: '', theme: '', difficulty: 'Intermediate', url: '', instructions: '' });
  };

  const cur = dashState.current;
  const notes = Array.isArray(cur?.notes) ? cur.notes : Array.isArray(cur?.coach_notes) ? cur.coach_notes : [];
  const games = Array.isArray(gamesState.data)
    ? gamesState.data
    : gamesState.data?.games || gamesState.data?.items || [];
  const hwList = Array.isArray(hwState.data)
    ? hwState.data
    : hwState.data?.assignments || hwState.data?.puzzles || hwState.data?.items || [];

  return (
    <AppShell
      title={studentName}
      subtitle={
        [student.email, student.batch && `Batch: ${student.batch}`, student.level && `Level: ${student.level}`]
          .filter(Boolean)
          .join(' · ') || 'Student report card, games, coach notes, and homework'
      }
      actions={
        <Link to="/coach" className="kp-btn kp-btn-ghost kp-btn-sm">
          ← Back to Coach Portal
        </Link>
      }
    >
      <div className="kp-tabs" role="tablist">
        {[
          ['insights', 'Report Card & Insights'],
          ['games', `Games (${games.length})`],
          ['notes', `Coach Notes (${notes.length})`],
          ['homework', `Homework (${hwList.length})`],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            className={`kp-tab${tab === k ? ' active' : ''}`}
            onClick={() => setTab(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'insights' && (
        <>
          <div className="kp-card">
            <div className="kp-row" style={{ justifyContent: 'space-between' }}>
              <div className="kp-row">
                <label className="kp-label" htmlFor="timeframe-select">Timeframe:</label>
                <select
                  id="timeframe-select"
                  className="kp-select"
                  style={{ width: 'auto' }}
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                >
                  {TIMEFRAMES.map((tf) => (
                    <option key={tf.key} value={tf.key}>{tf.label}</option>
                  ))}
                </select>
                {mode === 'custom' && (
                  <>
                    <input
                      type="date"
                      className="kp-input"
                      style={{ width: 'auto' }}
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      aria-label="Start date"
                    />
                    <span className="kp-muted">to</span>
                    <input
                      type="date"
                      className="kp-input"
                      style={{ width: 'auto' }}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      aria-label="End date"
                    />
                  </>
                )}
              </div>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadDashboard}>
                Refresh
              </button>
            </div>
          </div>

          {dashState.loading && !cur && (
            <div className="kp-card"><p className="kp-muted">Loading student dashboard…</p></div>
          )}
          {dashState.error && <div className="kp-error" role="alert">{dashState.error.message}</div>}

          {cur && (
            <>
              {mode === 'compare_30' && (
                <ReportCardComparison current={cur} previous={dashState.previous} />
              )}

              {hwMsg && <div className="kp-note kp-note-good">{hwMsg}</div>}
              {hwError && <div className="kp-error" role="alert">{hwError}</div>}

              {cur.status === 'insufficient_games' ? (
                <div className="kp-card">
                  <h3 className="kp-h3">Insufficient games in this window</h3>
                  <p className="kp-muted">
                    {cur.message || 'Fewer than 5 reviewed games exist in this timeframe. Switch to "All time" or "Last 90 days" to view aggregate insights.'}
                  </p>
                </div>
              ) : (
                <StudentInsightsGrid
                  dashboard={cur}
                  previousDashboard={mode === 'compare_30' && dashState.previous?.status !== 'insufficient_games' ? dashState.previous : null}
                  onAssignPuzzle={handleAssignRecommended}
                  assignBusyId={assignBusyId}
                />
              )}
            </>
          )}
        </>
      )}

      {tab === 'games' && (
        <div className="kp-grid-2">
          <section className="kp-card">
            <h2 className="kp-h2">Student Games</h2>
            {gamesState.loading && !gamesState.data && <p className="kp-muted">Loading games…</p>}
            {gamesState.error && <div className="kp-error" role="alert">{gamesState.error.message}</div>}
            {!gamesState.loading && !gamesState.error && games.length === 0 && (
              <p className="kp-muted">No games recorded for this student yet.</p>
            )}
            {games.length > 0 && (
              <div>
                {games.map((g, i) => (
                  <div key={g.id || g._id || i} className="kp-list-row">
                    <div>
                      <strong>{g.title || `${g.white || 'White'} vs ${g.black || 'Black'}`}</strong>
                      <div className="kp-hint">
                        {g.result && `Result: ${g.result} · `}
                        {g.accuracy != null && `Accuracy: ${Number(g.accuracy).toFixed(1)}% · `}
                        {fmtDate(g.played_at || g.created_at)}
                      </div>
                    </div>
                    {g.status && <span className="kp-badge kp-badge-info">{g.status}</span>}
                  </div>
                ))}
              </div>
            )}
          </section>

          <form className="kp-card" onSubmit={addGame}>
            <h2 className="kp-h2">Add Game (PGN)</h2>
            <p className="kp-muted" style={{ marginBottom: 14 }}>
              Log a tournament or practice game directly to this student's profile.
            </p>
            <label className="kp-field">
              <span className="kp-label">Game title / event</span>
              <input
                type="text"
                className="kp-input"
                value={gameForm.title}
                onChange={(e) => setGameForm({ ...gameForm, title: e.target.value })}
                placeholder="e.g. Sunday Rapid Round 3"
              />
            </label>
            <div className="kp-grid-2">
              <label className="kp-field">
                <span className="kp-label">White</span>
                <input
                  type="text"
                  className="kp-input"
                  value={gameForm.white}
                  onChange={(e) => setGameForm({ ...gameForm, white: e.target.value })}
                />
              </label>
              <label className="kp-field">
                <span className="kp-label">Black</span>
                <input
                  type="text"
                  className="kp-input"
                  value={gameForm.black}
                  onChange={(e) => setGameForm({ ...gameForm, black: e.target.value })}
                />
              </label>
            </div>
            <label className="kp-field">
              <span className="kp-label">Result</span>
              <select
                className="kp-select"
                value={gameForm.result}
                onChange={(e) => setGameForm({ ...gameForm, result: e.target.value })}
              >
                <option value="1-0">1-0</option>
                <option value="0-1">0-1</option>
                <option value="1/2-1/2">1/2-1/2</option>
                <option value="*">*</option>
              </select>
            </label>
            <label className="kp-field">
              <span className="kp-label">PGN *</span>
              <textarea
                rows={5}
                className="kp-textarea"
                value={gameForm.pgn}
                onChange={(e) => setGameForm({ ...gameForm, pgn: e.target.value })}
                placeholder="1. e4 e5 2. Nf3 Nc6 ..."
                required
              />
            </label>
            {gameError && <div className="kp-error" role="alert">{gameError}</div>}
            <button type="submit" className="kp-btn kp-btn-primary" disabled={gameBusy || !gameForm.pgn.trim()}>
              {gameBusy ? 'Saving game…' : 'Add game'}
            </button>
          </form>
        </div>
      )}

      {tab === 'notes' && (
        <div className="kp-grid-2">
          <section className="kp-card">
            <h2 className="kp-h2">Coach Notes</h2>
            {notes.length === 0 ? (
              <p className="kp-muted">No coach notes yet.</p>
            ) : (
              <div>
                {notes.map((n, idx) => {
                  const id = n.id || n._id || n.note_id;
                  return (
                    <div key={id || idx} className="kp-list-row">
                      <div style={{ flex: 1 }}>
                        <p>{n.note || n.content || n.text}</p>
                        <span className="kp-hint">
                          {fmtDate(n.created_at)}
                          {n.author_name ? ` · ${n.author_name}` : ''}
                        </span>
                      </div>
                      {id && (
                        <button
                          type="button"
                          className="kp-btn kp-btn-danger kp-btn-sm"
                          onClick={() => deleteNote(id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <form className="kp-card" onSubmit={addNote}>
            <h2 className="kp-h2">Add Coach Note</h2>
            <label className="kp-field">
              <span className="kp-label">Observation / Action item</span>
              <textarea
                rows={4}
                className="kp-textarea"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="e.g. Review Lucena & Philidor rook endgames before Saturday sparring."
                required
              />
            </label>
            {noteError && <div className="kp-error" role="alert">{noteError}</div>}
            <button type="submit" className="kp-btn kp-btn-primary" disabled={noteBusy || !noteText.trim()}>
              {noteBusy ? 'Saving…' : 'Save note'}
            </button>
          </form>
        </div>
      )}

      {tab === 'homework' && (
        <div className="kp-grid-2">
          <section className="kp-card">
            <div className="kp-card-head">
              <div>
                <h2 className="kp-h2">Puzzle &amp; Homework Progress</h2>
                <p className="kp-hint">Assignments given to this student</p>
              </div>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadHomework}>
                Refresh
              </button>
            </div>
            {hwState.loading && !hwState.data && <p className="kp-muted">Loading progress…</p>}
            {hwState.error && <div className="kp-error" role="alert">{hwState.error.message}</div>}
            {!hwState.loading && !hwState.error && hwList.length === 0 && (
              <p className="kp-muted">No homework assigned to this student yet.</p>
            )}
            {hwList.length > 0 && (
              <div>
                {hwList.map((hw, i) => {
                  const done = String(hw.status || '').toLowerCase() === 'completed';
                  return (
                    <div key={hw.assignment_id || hw.id || i} className="kp-list-row">
                      <div style={{ flex: 1 }}>
                        <div className="kp-row" style={{ gap: 8 }}>
                          <strong>{hw.title || hw.theme || 'Training Puzzle'}</strong>
                          <span className={`kp-badge ${done ? 'kp-badge-good' : 'kp-badge-warn'}`}>
                            {done ? 'Completed' : hw.status || 'Assigned'}
                          </span>
                        </div>
                        {hw.instructions && <p className="kp-hint" style={{ marginTop: 4 }}>{hw.instructions}</p>}
                        <p className="kp-hint" style={{ marginTop: 4 }}>
                          Assigned {fmtDate(hw.assigned_at || hw.created_at)}
                          {hw.completed_at && ` · Completed ${fmtDate(hw.completed_at)}`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <form className="kp-card" onSubmit={submitCustomHomework}>
            <h2 className="kp-h2">Assign Homework</h2>
            <p className="kp-muted" style={{ marginBottom: 14 }}>
              Create a tactical theme or custom puzzle assignment for this student.
            </p>
            <label className="kp-field">
              <span className="kp-label">Title *</span>
              <input
                type="text"
                className="kp-input"
                value={hwForm.title}
                onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
                placeholder="e.g. Back-rank mate tactics (15 puzzles)"
                required
              />
            </label>
            <div className="kp-grid-2">
              <label className="kp-field">
                <span className="kp-label">Theme</span>
                <input
                  type="text"
                  className="kp-input"
                  value={hwForm.theme}
                  onChange={(e) => setHwForm({ ...hwForm, theme: e.target.value })}
                  placeholder="e.g. Pin, Fork, Endgame"
                />
              </label>
              <label className="kp-field">
                <span className="kp-label">Difficulty</span>
                <select
                  className="kp-select"
                  value={hwForm.difficulty}
                  onChange={(e) => setHwForm({ ...hwForm, difficulty: e.target.value })}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </label>
            </div>
            <label className="kp-field">
              <span className="kp-label">Puzzle URL (optional)</span>
              <input
                type="url"
                className="kp-input"
                value={hwForm.url}
                onChange={(e) => setHwForm({ ...hwForm, url: e.target.value })}
                placeholder="https://..."
              />
            </label>
            <label className="kp-field">
              <span className="kp-label">Instructions (optional)</span>
              <textarea
                rows={3}
                className="kp-textarea"
                value={hwForm.instructions}
                onChange={(e) => setHwForm({ ...hwForm, instructions: e.target.value })}
                placeholder="Focus on candidate moves before calculating."
              />
            </label>
            {hwMsg && <div className="kp-note kp-note-good">{hwMsg}</div>}
            {hwError && <div className="kp-error" role="alert">{hwError}</div>}
            <button type="submit" className="kp-btn kp-btn-primary" disabled={hwBusy || !hwForm.title.trim()}>
              {hwBusy ? 'Assigning…' : 'Assign puzzle'}
            </button>
          </form>
        </div>
      )}
    </AppShell>
  );
}

