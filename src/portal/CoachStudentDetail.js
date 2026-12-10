import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { portalApi } from './apiClient';
import AppShell from './AppShell';
import { StudentInsightsGrid } from './InsightsWidgets';
import { GameReplayModal } from './InteractiveBoard';

const TIMEFRAMES = [
  { key: 'all', label: 'All time' },
  { key: 'compare_30', label: 'Report Card (Last 30 vs Prev 30)' },
  { key: '30d', label: 'Last 30 days' },
  { key: '7d', label: 'Last 7 days' },
  { key: '90d', label: 'Last 90 days' },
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

  const curAcc =
    (typeof current?.accuracy === 'object' && current?.accuracy !== null ? current.accuracy.overall : current?.accuracy) ??
    metricValue(current, ['avg_accuracy', 'average_accuracy']);
  const prevAcc =
    (typeof previous?.accuracy === 'object' && previous?.accuracy !== null ? previous.accuracy.overall : previous?.accuracy) ??
    metricValue(previous, ['avg_accuracy', 'average_accuracy']);
  const curGames = metricValue(current, ['games_analyzed', 'games_reviewed', 'reviewed_games', 'total_games', 'games_count']);
  const prevGames = metricValue(previous, ['games_analyzed', 'games_reviewed', 'reviewed_games', 'total_games', 'games_count']);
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
          <div className="kp-stat-top">
            <div className="kp-stat-label">Last 30 Days</div>
            <span className="kp-stat-icon" aria-hidden="true">♞</span>
          </div>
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
          <div className="kp-stat-top">
            <div className="kp-stat-label">Previous 30 Days</div>
            <span className="kp-stat-icon navy" aria-hidden="true">♟</span>
          </div>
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
          <div className="kp-stat-top">
            <div className="kp-stat-label">30-Day Change</div>
            <span className="kp-stat-icon gold" aria-hidden="true">▲</span>
          </div>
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
  const [mode, setMode] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [replayGame, setReplayGame] = useState(null);

  const [dashState, setDashState] = useState({ loading: true, current: null, previous: null, error: null });
  const [gamesState, setGamesState] = useState({ loading: true, data: null, error: null });
  const [hwState, setHwState] = useState({ loading: true, assignments: [], progress: null, error: null });
  const [catalogMotifs, setCatalogMotifs] = useState([]);

  const [noteText, setNoteText] = useState('');
  const [noteBusy, setNoteBusy] = useState(false);
  const [noteError, setNoteError] = useState(null);

  const [gameForm, setGameForm] = useState({ title: '', pgn: '', white: '', black: '', result: '*' });
  const [gameBusy, setGameBusy] = useState(false);
  const [gameError, setGameError] = useState(null);

  const [hwMode, setHwMode] = useState('motif'); // 'motif' | 'custom'
  const [hwForm, setHwForm] = useState({
    motif: 'fork',
    count: 5,
    custom_title: '',
    custom_pgn: '',
    custom_hint: '',
  });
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
      .get(`/api/coach/students/${encodeURIComponent(studentId)}/games?page=1&limit=50`)
      .then((data) => setGamesState({ loading: false, data, error: null }))
      .catch((error) => setGamesState({ loading: false, data: null, error }));
  }, [studentId]);

  const loadHomework = useCallback(async () => {
    setHwState((s) => ({ ...s, loading: true, error: null }));
    try {
      const [assignedRes, progressRes] = await Promise.allSettled([
        portalApi.get(`/api/coach/students/${encodeURIComponent(studentId)}/assigned_puzzles`),
        portalApi.get(`/api/coach/students/${encodeURIComponent(studentId)}/puzzle_progress`),
      ]);
      const assignedData = assignedRes.status === 'fulfilled' ? assignedRes.value : null;
      const progressData = progressRes.status === 'fulfilled' ? progressRes.value : null;
      if (!assignedData && !progressData) {
        const err = progressRes.reason || assignedRes.reason;
        throw err;
      }
      const rawList =
        (Array.isArray(assignedData) ? assignedData : assignedData?.assignments || assignedData?.puzzles || assignedData?.items) ||
        (Array.isArray(progressData) ? progressData : progressData?.assignments || progressData?.puzzles || progressData?.items) ||
        [];
      setHwState({ loading: false, assignments: rawList, progress: progressData, error: null });
    } catch (error) {
      setHwState({ loading: false, assignments: [], progress: null, error });
    }
  }, [studentId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    loadGames();
    loadHomework();
    portalApi
      .get('/api/tactics/catalog', { auth: false })
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.motifs || res?.catalog || res?.items || [];
        setCatalogMotifs(list);
      })
      .catch(() => {});
  }, [loadGames, loadHomework]);

  const student = dashState.current?.student || dashState.current?.profile || {};
  const studentName = student.student_name || student.name || dashState.current?.student_name || 'Student Detail';

  useEffect(() => {
    document.title = `${studentName} — Coach Classroom | Kibitzz`;
  }, [studentName]);

  const addNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setNoteBusy(true);
    setNoteError(null);
    try {
      await portalApi.post(`/api/coach/students/${encodeURIComponent(studentId)}/notes`, {
        text: noteText.trim(),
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
        `/api/coach/students/${encodeURIComponent(studentId)}/notes/${encodeURIComponent(noteId)}`,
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
    const motif = puzzle.motif || puzzle.theme || puzzle.topic || puzzle.title || 'tactics';
    await assignPuzzle({
      motif: String(motif).toLowerCase().replace(/\s+/g, '_'),
      count: Number(puzzle.count) || 5,
      custom_pgn: puzzle.pgn || puzzle.custom_pgn || undefined,
      custom_title: puzzle.title || undefined,
      custom_hint: puzzle.reason || puzzle.description || undefined,
    });
    setAssignBusyId(null);
  };

  const submitCustomHomework = async (e) => {
    e.preventDefault();
    if (hwMode === 'custom') {
      await assignPuzzle({
        custom_title: hwForm.custom_title.trim(),
        custom_pgn: hwForm.custom_pgn.trim(),
        custom_hint: hwForm.custom_hint.trim() || undefined,
      });
      setHwForm((prev) => ({ ...prev, custom_title: '', custom_pgn: '', custom_hint: '' }));
    } else {
      await assignPuzzle({
        motif: hwForm.motif.trim() || 'fork',
        count: Math.max(1, Math.min(25, Number(hwForm.count) || 5)),
        custom_hint: hwForm.custom_hint.trim() || undefined,
      });
      setHwForm((prev) => ({ ...prev, custom_hint: '' }));
    }
  };

  const cur = dashState.current;
  const notes = Array.isArray(cur?.notes) ? cur.notes : Array.isArray(cur?.coach_notes) ? cur.coach_notes : [];
  const games = Array.isArray(gamesState.data)
    ? gamesState.data
    : gamesState.data?.games || gamesState.data?.items || [];
  const hwList = hwState.assignments || [];
  const hwSummary = hwState.progress?.summary || hwState.progress || null;

  return (
    <AppShell
      eyebrow="Student Report Card"
      title={studentName}
      subtitle={
        [student.email, student.batch && `Batch: ${student.batch}`, student.level && `Level: ${student.level}`]
          .filter(Boolean)
          .join(' · ') || 'Performance insights, games, coach notes, and homework'
      }
      actions={
        <Link to="/coach" className="kp-btn kp-btn-ghost kp-btn-sm">
          ← Back to Coach Classroom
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
                    <div className="kp-row">
                      {g.status && <span className="kp-badge kp-badge-info">{g.status}</span>}
                      <button
                        type="button"
                        className="kp-btn kp-btn-primary kp-btn-sm"
                        onClick={() => setReplayGame(g)}
                      >
                        Replay
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
          {replayGame && <GameReplayModal game={replayGame} onClose={() => setReplayGame(null)} />}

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
                <p className="kp-hint">
                  Assignments &amp; completion metrics
                  {hwSummary?.accuracy != null && ` · Accuracy: ${Number(hwSummary.accuracy).toFixed(1)}%`}
                  {hwSummary?.time_spent_seconds != null && ` · Time: ${Math.round(hwSummary.time_spent_seconds / 60)}m`}
                </p>
              </div>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadHomework}>
                Refresh
              </button>
            </div>
            {hwState.loading && !hwList.length && <p className="kp-muted">Loading progress…</p>}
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
                          <strong style={{ textTransform: 'capitalize' }}>
                            {String(hw.custom_title || hw.title || hw.motif || hw.theme || 'Training Puzzle').replace(/_/g, ' ')}
                          </strong>
                          <span className={`kp-badge ${done ? 'kp-badge-good' : 'kp-badge-warn'}`}>
                            {done ? 'Completed' : hw.status || 'Assigned'}
                          </span>
                          {hw.count && <span className="kp-badge kp-badge-info">{hw.count} puzzles</span>}
                        </div>
                        {(hw.custom_hint || hw.instructions) && (
                          <p className="kp-hint" style={{ marginTop: 4 }}>{hw.custom_hint || hw.instructions}</p>
                        )}
                        <p className="kp-hint" style={{ marginTop: 4 }}>
                          Assigned {fmtDate(hw.assigned_at || hw.created_at)}
                          {hw.solved_count != null && ` · Solved ${hw.solved_count}`}
                          {hw.accuracy != null && ` · ${Number(hw.accuracy).toFixed(0)}% acc`}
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
              Assign a tactical motif set from the Kibitzz library or create a custom PGN study puzzle.
            </p>

            <div className="kp-tabs" style={{ marginBottom: 16 }}>
              <button
                type="button"
                className={`kp-tab${hwMode === 'motif' ? ' active' : ''}`}
                onClick={() => setHwMode('motif')}
              >
                Motif Set
              </button>
              <button
                type="button"
                className={`kp-tab${hwMode === 'custom' ? ' active' : ''}`}
                onClick={() => setHwMode('custom')}
              >
                Custom PGN Study
              </button>
            </div>

            {hwMode === 'motif' ? (
              <div className="kp-grid-2">
                <label className="kp-field">
                  <span className="kp-label">Tactical Motif *</span>
                  {catalogMotifs.length > 0 ? (
                    <select
                      className="kp-select"
                      value={hwForm.motif}
                      onChange={(e) => setHwForm({ ...hwForm, motif: e.target.value })}
                    >
                      {catalogMotifs.map((m) => {
                        const key = typeof m === 'string' ? m : m.motif || m.id || m.key || m.name;
                        const label = typeof m === 'string' ? m : m.label || m.name || m.motif;
                        return (
                          <option key={key} value={key}>
                            {String(label).replace(/_/g, ' ')}
                          </option>
                        );
                      })}
                    </select>
                  ) : (
                    <input
                      type="text"
                      className="kp-input"
                      value={hwForm.motif}
                      onChange={(e) => setHwForm({ ...hwForm, motif: e.target.value })}
                      placeholder="e.g. fork, pin, skewer, back_rank_mate"
                      required
                    />
                  )}
                </label>
                <label className="kp-field">
                  <span className="kp-label">Puzzle Count</span>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    className="kp-input"
                    value={hwForm.count}
                    onChange={(e) => setHwForm({ ...hwForm, count: e.target.value })}
                  />
                </label>
              </div>
            ) : (
              <>
                <label className="kp-field">
                  <span className="kp-label">Study Title *</span>
                  <input
                    type="text"
                    className="kp-input"
                    value={hwForm.custom_title}
                    onChange={(e) => setHwForm({ ...hwForm, custom_title: e.target.value })}
                    placeholder="e.g. Find the winning tactical blow"
                    required
                  />
                </label>
                <label className="kp-field">
                  <span className="kp-label">Custom PGN *</span>
                  <textarea
                    rows={4}
                    className="kp-textarea"
                    value={hwForm.custom_pgn}
                    onChange={(e) => setHwForm({ ...hwForm, custom_pgn: e.target.value })}
                    placeholder="1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#"
                    required
                  />
                </label>
              </>
            )}

            <label className="kp-field">
              <span className="kp-label">Coach Hint / Instructions (optional)</span>
              <textarea
                rows={2}
                className="kp-textarea"
                value={hwForm.custom_hint}
                onChange={(e) => setHwForm({ ...hwForm, custom_hint: e.target.value })}
                placeholder="Look for forcing checks and undefended pieces."
              />
            </label>
            {hwMsg && <div className="kp-note kp-note-good">{hwMsg}</div>}
            {hwError && <div className="kp-error" role="alert">{hwError}</div>}
            <button
              type="submit"
              className="kp-btn kp-btn-primary"
              disabled={
                hwBusy ||
                (hwMode === 'custom'
                  ? !hwForm.custom_title.trim() || !hwForm.custom_pgn.trim()
                  : !hwForm.motif.trim())
              }
            >
              {hwBusy ? 'Assigning…' : 'Assign puzzle'}
            </button>
          </form>
        </div>
      )}
    </AppShell>
  );
}

