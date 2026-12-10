import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { portalApi } from './apiClient';
import { StudentInsightsGrid } from './InsightsWidgets';
import { GameReplayModal } from './InteractiveBoard';

const CURATED_MOTIFS = [
  { key: 'fork', label: 'Fork / Double Attack', desc: 'Simultaneous attack on two targets' },
  { key: 'pin', label: 'Pin', desc: 'Restricting a valuable piece' },
  { key: 'skewer', label: 'Skewer', desc: 'X-Ray attack through a piece' },
  { key: 'discovered_attack', label: 'Discovered Attack', desc: 'Unmasking a hidden threat' },
  { key: 'double_check', label: 'Double Check', desc: 'Two pieces checking at once' },
  { key: 'deflection', label: 'Deflection', desc: 'Luring defender away' },
  { key: 'backRankMate', label: 'Back Rank Mate', desc: 'Exploiting weak back rank' },
];

const SAMPLE_ANNOTATED_PGN = `1. e4 {Control the center immediately} e5 2. Nf3 {Develop knight and attack e5} Nc6 3. Bc4 {Eyeing the vulnerable f7 square} Nf6 4. Ng5 {Double attack on f7} d5 5. exd5 Nxd5 6. Nxf7 {Fried Liver sacrifice!} Kxf7 7. Qf3+ Ke6 8. Nc3`;

function fmtDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return String(iso);
  }
}

function fmtSeconds(sec) {
  const n = Number(sec);
  if (!Number.isFinite(n) || n <= 0) return '0s';
  if (n < 60) return `${Math.round(n)}s`;
  const m = Math.floor(n / 60);
  const s = Math.round(n % 60);
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

export function StudentGamesModal({ student, onClose, onAddGame }) {
  const sid = student.student_id || student.id || student._id;
  const name = student.student_name || student.name || student.email;
  const [state, setState] = useState({ loading: true, games: [], error: null });
  const [replayGame, setReplayGame] = useState(null);

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get(`/api/coach/students/${encodeURIComponent(sid)}/games?page=1&limit=50`)
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.games || res?.items || [];
        setState({ loading: false, games: list, error: null });
      })
      .catch((error) => setState({ loading: false, games: [], error }));
  }, [sid]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <div className="kp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
        <div className="kp-modal" style={{ maxWidth: 720 }} role="dialog" aria-modal="true">
          <div className="kp-card-head">
            <div>
              <div className="kp-eyebrow">Student Games</div>
              <h2 className="kp-h2">{name}</h2>
            </div>
            <div className="kp-row">
              <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" onClick={onAddGame}>
                + Add Game
              </button>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={onClose}>
                Close
              </button>
            </div>
          </div>

          {state.loading && <p className="kp-muted">Loading games…</p>}
          {state.error && <div className="kp-error" role="alert">{state.error.message}</div>}
          {!state.loading && !state.error && state.games.length === 0 && (
            <p className="kp-muted">No games recorded for this student yet.</p>
          )}
          {state.games.length > 0 && (
            <div>
              {state.games.map((g, idx) => (
                <div key={g.id || g._id || idx} className="kp-list-row">
                  <div>
                    <strong>{g.title || `${g.white_player || g.white || 'White'} vs ${g.black_player || g.black || 'Black'}`}</strong>
                    <div className="kp-hint">
                      {[
                        g.result && `Result: ${g.result}`,
                        g.event,
                        g.game_format || g.format,
                        g.round && `Round ${g.round}`,
                        g.accuracy != null && `${Number(g.accuracy).toFixed(1)}% acc`,
                        fmtDate(g.date || g.played_at || g.created_at),
                      ].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="kp-btn kp-btn-primary kp-btn-sm"
                    onClick={() => setReplayGame(g)}
                  >
                    Launch Board
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {replayGame && <GameReplayModal game={replayGame} onClose={() => setReplayGame(null)} />}
    </>
  );
}

export function AddGameModal({ student, onClose, onSaved }) {
  const sid = student.student_id || student.id || student._id;
  const name = student.student_name || student.name || student.email;
  const [form, setForm] = useState({
    white_player: name || '',
    black_player: '',
    game_format: 'Standard',
    date: new Date().toISOString().slice(0, 10),
    round: '',
    result: '1-0',
    its_me: 'white',
    pgn: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const handlePgnFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, pgn: String(reader.result || '') }));
    reader.readAsText(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.pgn.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await portalApi.post(`/api/coach/students/${encodeURIComponent(sid)}/games`, {
        white_player: form.white_player.trim() || undefined,
        black_player: form.black_player.trim() || undefined,
        game_format: form.game_format,
        date: form.date || undefined,
        round: form.round.trim() || undefined,
        result: form.result,
        its_me: form.its_me || undefined,
        pgn: form.pgn.trim(),
      });
      onSaved && onSaved();
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to add game.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="kp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="kp-modal" style={{ maxWidth: 620 }} role="dialog" aria-modal="true" onSubmit={submit}>
        <div className="kp-card-head">
          <div>
            <div className="kp-eyebrow">Add Game</div>
            <h2 className="kp-h2">{name}</h2>
          </div>
          <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={onClose}>Close</button>
        </div>

        <div className="kp-grid-2">
          <label className="kp-field">
            <span className="kp-label">White Player</span>
            <input
              type="text"
              className="kp-input"
              value={form.white_player}
              onChange={(e) => setForm({ ...form, white_player: e.target.value })}
            />
          </label>
          <label className="kp-field">
            <span className="kp-label">Black Player</span>
            <input
              type="text"
              className="kp-input"
              value={form.black_player}
              onChange={(e) => setForm({ ...form, black_player: e.target.value })}
            />
          </label>
        </div>

        <div className="kp-grid-4">
          <label className="kp-field">
            <span className="kp-label">Format</span>
            <select className="kp-select" value={form.game_format} onChange={(e) => setForm({ ...form, game_format: e.target.value })}>
              <option value="Standard">Standard</option>
              <option value="Rapid">Rapid</option>
              <option value="Blitz">Blitz</option>
            </select>
          </label>
          <label className="kp-field">
            <span className="kp-label">Date</span>
            <input
              type="date"
              className="kp-input"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </label>
          <label className="kp-field">
            <span className="kp-label">Round</span>
            <input
              type="text"
              className="kp-input"
              value={form.round}
              onChange={(e) => setForm({ ...form, round: e.target.value })}
              placeholder="e.g. 3"
            />
          </label>
          <label className="kp-field">
            <span className="kp-label">Result</span>
            <select className="kp-select" value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })}>
              <option value="1-0">1-0</option>
              <option value="0-1">0-1</option>
              <option value="1/2-1/2">1/2-1/2</option>
            </select>
          </label>
        </div>

        <label className="kp-field">
          <span className="kp-label">Student Side (`its_me`)</span>
          <select className="kp-select" value={form.its_me} onChange={(e) => setForm({ ...form, its_me: e.target.value })}>
            <option value="white">White</option>
            <option value="black">Black</option>
            <option value="">Unspecified</option>
          </select>
        </label>

        <div className="kp-row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
          <span className="kp-label">PGN *</span>
          <label className="kp-btn kp-btn-ghost kp-btn-sm" style={{ cursor: 'pointer' }}>
            Upload .pgn file
            <input type="file" accept=".pgn,.txt" style={{ display: 'none' }} onChange={handlePgnFile} />
          </label>
        </div>
        <textarea
          rows={6}
          className="kp-textarea"
          value={form.pgn}
          onChange={(e) => setForm({ ...form, pgn: e.target.value })}
          placeholder="1. e4 e5 2. Nf3 Nc6 3. Bb5 ..."
          required
        />

        {error && <div className="kp-error" role="alert">{error}</div>}

        <div className="kp-row" style={{ marginTop: 14 }}>
          <button type="submit" className="kp-btn kp-btn-primary" disabled={busy || !form.pgn.trim()}>
            {busy ? 'Saving…' : 'Save Game'}
          </button>
          <button type="button" className="kp-btn kp-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export function StudentInsightsModal({ student, onClose, onAssignHomework }) {
  const sid = student.student_id || student.id || student._id;
  const name = student.student_name || student.name || student.email;
  const [mode, setMode] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [state, setState] = useState({ loading: true, current: null, previous: null, error: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      if (mode === 'compare_30') {
        const [cur, prev] = await Promise.all([
          portalApi.get(`/api/coach/students/${encodeURIComponent(sid)}/dashboard?timeframe=30d`),
          portalApi.get(`/api/coach/students/${encodeURIComponent(sid)}/dashboard?timeframe=prev_30d`),
        ]);
        setState({ loading: false, current: cur, previous: prev, error: null });
      } else {
        const qs = new URLSearchParams();
        if (mode === 'custom') {
          if (startDate) qs.set('start_date', startDate);
          if (endDate) qs.set('end_date', endDate);
        } else {
          qs.set('timeframe', mode);
        }
        const cur = await portalApi.get(`/api/coach/students/${encodeURIComponent(sid)}/dashboard?${qs.toString()}`);
        setState({ loading: false, current: cur, previous: null, error: null });
      }
    } catch (error) {
      setState({ loading: false, current: null, previous: null, error });
    }
  }, [sid, mode, startDate, endDate]);

  useEffect(() => {
    load();
  }, [load]);

  const cur = state.current;
  const prev = state.previous;
  const curInsuff = cur?.status === 'insufficient_games';
  const prevInsuff = prev?.status === 'insufficient_games';
  const curAcc = cur?.accuracy?.overall ?? cur?.avg_accuracy ?? null;
  const prevAcc = prev?.accuracy?.overall ?? prev?.avg_accuracy ?? null;

  return (
    <div className="kp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="kp-modal" style={{ maxWidth: 960 }} role="dialog" aria-modal="true">
        <div className="kp-card-head">
          <div>
            <div className="kp-eyebrow">Deep Insights</div>
            <h2 className="kp-h2">{name}</h2>
          </div>
          <div className="kp-row">
            <Link to={`/coach/students/${encodeURIComponent(sid)}`} className="kp-btn kp-btn-ghost kp-btn-sm">
              Full Page ↗
            </Link>
            <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div className="kp-row" style={{ marginBottom: 14 }}>
          <select className="kp-select" style={{ width: 'auto' }} value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="all">All time</option>
            <option value="compare_30">Last 30 vs Previous 30</option>
            <option value="30d">Last 30 days</option>
            <option value="7d">Last 7 days</option>
            <option value="90d">Last 90 days</option>
            <option value="custom">Custom dates</option>
          </select>
          {mode === 'custom' && (
            <>
              <input type="date" className="kp-input" style={{ width: 'auto' }} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              <input type="date" className="kp-input" style={{ width: 'auto' }} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </>
          )}
        </div>

        {state.loading && <p className="kp-muted">Loading insights…</p>}
        {state.error && <div className="kp-error" role="alert">{state.error.message}</div>}

        {cur && (
          <>
            {mode === 'compare_30' && (
              <div className="kp-grid-3" style={{ marginBottom: 16 }}>
                <div className="kp-stat">
                  <div className="kp-stat-label">Last 30 Days</div>
                  <div className="kp-stat-val" style={{ fontSize: 22 }}>
                    {curInsuff ? 'Insufficient games' : curAcc != null ? `${Number(curAcc).toFixed(1)}%` : '—'}
                  </div>
                </div>
                <div className="kp-stat">
                  <div className="kp-stat-label">Previous 30 Days</div>
                  <div className="kp-stat-val" style={{ fontSize: 22 }}>
                    {prevInsuff ? 'Insufficient games' : prevAcc != null ? `${Number(prevAcc).toFixed(1)}%` : '—'}
                  </div>
                </div>
                <div className="kp-stat">
                  <div className="kp-stat-label">30-Day Delta</div>
                  <div className="kp-stat-val" style={{ fontSize: 22 }}>
                    {!curInsuff && !prevInsuff && curAcc != null && prevAcc != null
                      ? `${curAcc - prevAcc >= 0 ? '+' : ''}${(curAcc - prevAcc).toFixed(1)}%`
                      : '—'}
                  </div>
                </div>
              </div>
            )}

            {curInsuff ? (
              <p className="kp-muted">Fewer than 5 reviewed games in this window. Switch to All time or Last 90 days.</p>
            ) : (
              <StudentInsightsGrid
                dashboard={cur}
                previousDashboard={mode === 'compare_30' && !prevInsuff ? prev : null}
                onAssignPuzzle={() => onAssignHomework && onAssignHomework()}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function TacticalProgressModal({ student, onClose, onOpenAssign }) {
  const sid = student.student_id || student.id || student._id;
  const name = student.student_name || student.name || student.email;
  const [state, setState] = useState({ loading: true, data: null, error: null });

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get(`/api/coach/students/${encodeURIComponent(sid)}/puzzle_progress`)
      .then((data) => setState({ loading: false, data, error: null }))
      .catch((error) => setState({ loading: false, data: null, error }));
  }, [sid]);

  useEffect(() => {
    load();
  }, [load]);

  const d = state.data || {};
  const summary = d.summary || d;
  const rawMotifs = summary.motifs ?? d.motifs;
  const motifs = Array.isArray(rawMotifs)
    ? rawMotifs
    : rawMotifs && typeof rawMotifs === 'object'
    ? Object.entries(rawMotifs).map(([motif, val]) => ({
        motif,
        attempted: val?.attempted ?? val?.attempts ?? 0,
        solved: val?.solved ?? 0,
        accuracy:
          val?.accuracy ??
          (val?.attempted ? Math.round(((val?.solved ?? 0) / val.attempted) * 100) : 0),
      }))
    : [];
  const attempts = Array.isArray(d.recent_attempts) ? d.recent_attempts : [];
  const assignments = Array.isArray(d.assignments) ? d.assignments : [];

  const overallAcc = summary.overall_accuracy ?? summary.accuracy ?? null;
  const totalSolved = summary.total_solved ?? summary.solved ?? 0;
  const totalAttempted = summary.total_attempted ?? summary.attempts ?? summary.total_attempts ?? 0;
  const totalTimeSec = summary.total_time_spent_seconds ?? summary.total_time_seconds ?? summary.total_study_time_seconds ?? 0;

  return (
    <div className="kp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="kp-modal" style={{ maxWidth: 820 }} role="dialog" aria-modal="true">
        <div className="kp-card-head">
          <div>
            <div className="kp-eyebrow">Tactical Scores &amp; Progress</div>
            <h2 className="kp-h2">{name}</h2>
          </div>
          <div className="kp-row">
            <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" onClick={onOpenAssign}>
              Assign New Homework
            </button>
            <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        {state.loading && <p className="kp-muted">Loading tactical progress…</p>}
        {state.error && <div className="kp-error" role="alert">{state.error.message}</div>}

        {state.data && (
          <>
            <div className="kp-grid-4" style={{ marginBottom: 16 }}>
              <div className="kp-stat">
                <div className="kp-stat-label">Overall Accuracy</div>
                <div className="kp-stat-val" style={{ fontSize: 22, color: '#1B7274' }}>
                  {overallAcc != null ? `${Number(overallAcc).toFixed(0)}%` : '—'}
                </div>
              </div>
              <div className="kp-stat">
                <div className="kp-stat-label">Solved / Attempted</div>
                <div className="kp-stat-val" style={{ fontSize: 22 }}>
                  {totalSolved} / {totalAttempted}
                </div>
              </div>
              <div className="kp-stat">
                <div className="kp-stat-label">Total Study Time</div>
                <div className="kp-stat-val" style={{ fontSize: 22 }}>
                  {fmtSeconds(totalTimeSec)}
                </div>
              </div>
              <div className="kp-stat">
                <div className="kp-stat-label">Avg Attempts / Tactic</div>
                <div className="kp-stat-val" style={{ fontSize: 22 }}>
                  {summary.avg_attempts != null ? Number(summary.avg_attempts).toFixed(1) : '—'}
                </div>
              </div>
            </div>

            {motifs.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <h3 className="kp-h3">Tactical Motif Mastery</h3>
                <div className="kp-bar-list" style={{ marginTop: 8 }}>
                  {motifs.map((m, idx) => {
                    const att = m.attempted ?? m.attempts ?? m.solved ?? 0;
                    const pct = Math.max(0, Math.min(100, Number(m.accuracy ?? (att ? (m.solved / att) * 100 : 0))));
                    return (
                      <div key={m.motif || idx}>
                        <div className="kp-bar-top">
                          <strong style={{ textTransform: 'capitalize' }}>{String(m.motif || '').replace(/_/g, ' ')}</strong>
                          <span><b>{pct.toFixed(0)}%</b> ({m.solved}/{att})</span>
                        </div>
                        <div className="kp-bar-track">
                          <div className="kp-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {attempts.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <h3 className="kp-h3">Recent Solves &amp; Study Attempts</h3>
                <div className="kp-table-wrap" style={{ marginTop: 8 }}>
                  <table className="kp-table">
                    <thead>
                      <tr><th>Puzzle</th><th>Motif</th><th>Mode</th><th>Attempts</th><th>Score</th><th>Time</th><th>Result</th><th>Date</th></tr>
                    </thead>
                    <tbody>
                      {attempts.map((a, idx) => (
                        <tr key={a.id || idx}>
                          <td><code>{a.puzzle_id || '—'}</code></td>
                          <td style={{ textTransform: 'capitalize' }}>{String(a.motif || '—').replace(/_/g, ' ')}</td>
                          <td>{a.mode || 'solve'}</td>
                          <td>{a.attempts ?? 1}</td>
                          <td>{a.accuracy != null ? `${Number(a.accuracy).toFixed(0)}%` : '—'}</td>
                          <td>{fmtSeconds(a.time_spent_seconds)}</td>
                          <td>
                            <span className={`kp-badge ${a.solved ? 'kp-badge-good' : 'kp-badge-bad'}`}>
                              {a.solved ? 'Solved' : 'Failed'}
                            </span>
                          </td>
                          <td className="kp-hint">{fmtDate(a.timestamp || a.attempted_at || a.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {assignments.length > 0 && (
              <div>
                <h3 className="kp-h3">Coach Assigned Homework Ledger</h3>
                {assignments.map((hw, i) => (
                  <div key={hw.assignment_id || i} className="kp-list-row">
                    <div>
                      <strong>{hw.custom_title || hw.motif || 'Assignment'}</strong>
                      <div className="kp-hint">{hw.count ? `${hw.count} puzzles · ` : ''}{fmtDate(hw.assigned_at)}</div>
                    </div>
                    <span className={`kp-badge ${hw.status === 'completed' ? 'kp-badge-good' : 'kp-badge-warn'}`}>
                      {hw.status || 'pending'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function AssignHomeworkModal({ student, onClose, onAssigned }) {
  const sid = student.student_id || student.id || student._id;
  const name = student.student_name || student.name || student.email;
  const [hwMode, setHwMode] = useState('motif'); // 'motif' | 'custom'
  const [motif, setMotif] = useState('fork');
  const [count, setCount] = useState(5);
  const [customTitle, setCustomTitle] = useState('');
  const [customPgn, setCustomPgn] = useState('');
  const [customHint, setCustomHint] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const handlePgnFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCustomPgn(String(reader.result || ''));
    reader.readAsText(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload =
        hwMode === 'motif'
          ? { motif, count }
          : {
              motif: 'Coach Assigned Puzzles / Games to study',
              custom_title: customTitle.trim(),
              custom_pgn: customPgn.trim(),
              custom_hint: customHint.trim() || undefined,
            };
      await portalApi.post(`/api/coach/students/${encodeURIComponent(sid)}/assign_puzzle`, payload);
      onAssigned && onAssigned();
      onClose();
    } catch (err) {
      setError(err?.message || 'Could not assign homework.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="kp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="kp-modal" style={{ maxWidth: 640 }} role="dialog" aria-modal="true" onSubmit={submit}>
        <div className="kp-card-head">
          <div>
            <div className="kp-eyebrow">Assign Tactical Homework</div>
            <h2 className="kp-h2">{name}</h2>
          </div>
          <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={onClose}>Close</button>
        </div>

        <div className="kp-tabs" style={{ marginBottom: 16 }}>
          <button type="button" className={`kp-tab${hwMode === 'motif' ? ' active' : ''}`} onClick={() => setHwMode('motif')}>
            Curated Tactical Motifs
          </button>
          <button type="button" className={`kp-tab${hwMode === 'custom' ? ' active' : ''}`} onClick={() => setHwMode('custom')}>
            Custom PGN Study
          </button>
        </div>

        {hwMode === 'motif' ? (
          <>
            <div className="kp-grid-2" style={{ gap: 10, marginBottom: 16 }}>
              {CURATED_MOTIFS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMotif(m.key)}
                  style={{
                    textAlign: 'left',
                    padding: 12,
                    borderRadius: 12,
                    border: motif === m.key ? '2px solid #1B7274' : '1px solid #DFE5E4',
                    background: motif === m.key ? '#E7F5F4' : '#fff',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#0E1A24' }}>{m.label}</div>
                  <div className="kp-hint">{m.desc}</div>
                </button>
              ))}
            </div>
            <div style={{ marginBottom: 16 }}>
              <span className="kp-label" style={{ display: 'block', marginBottom: 8 }}>Number of Practice Puzzles</span>
              <div className="kp-row">
                {[3, 5, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`kp-btn kp-btn-sm ${count === n ? 'kp-btn-primary' : 'kp-btn-ghost'}`}
                    onClick={() => setCount(n)}
                  >
                    {n} Puzzles
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <label className="kp-field">
              <span className="kp-label">Exercise Title *</span>
              <input
                type="text"
                className="kp-input"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. Tuesday Tactical Challenge: Knight Fork"
                required
              />
            </label>
            <div className="kp-row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
              <span className="kp-label">PGN Notation *</span>
              <div className="kp-row">
                <button
                  type="button"
                  className="kp-btn kp-btn-ghost kp-btn-sm"
                  onClick={() => setCustomPgn(SAMPLE_ANNOTATED_PGN)}
                >
                  Insert Example Annotated PGN
                </button>
                <label className="kp-btn kp-btn-ghost kp-btn-sm" style={{ cursor: 'pointer' }}>
                  Upload .pgn file
                  <input type="file" accept=".pgn,.txt" style={{ display: 'none' }} onChange={handlePgnFile} />
                </label>
              </div>
            </div>
            <textarea
              rows={5}
              className="kp-textarea"
              value={customPgn}
              onChange={(e) => setCustomPgn(e.target.value)}
              placeholder="1. e4 {Opening note} e5 2. Nf3 {Attacking e5}..."
              required
            />
            <label className="kp-field" style={{ marginTop: 12 }}>
              <span className="kp-label">Coach Hint / Directive (optional)</span>
              <input
                type="text"
                className="kp-input"
                value={customHint}
                onChange={(e) => setCustomHint(e.target.value)}
                placeholder="e.g. Find the tactical motif exploiting the loose knight on d4."
              />
            </label>
          </>
        )}

        {error && <div className="kp-error" role="alert">{error}</div>}
        <div className="kp-row" style={{ marginTop: 14 }}>
          <button
            type="submit"
            className="kp-btn kp-btn-primary"
            disabled={busy || (hwMode === 'custom' && (!customTitle.trim() || !customPgn.trim()))}
          >
            {busy ? 'Assigning…' : 'Assign Homework to Student'}
          </button>
          <button type="button" className="kp-btn kp-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export function EditStudentNotesModal({ student, coaches = [], onClose, onSaved, onRemoved }) {
  const sid = student.student_id || student.id || student._id;
  const [form, setForm] = useState({
    name: student.name || student.student_name || '',
    dob: student.dob || '',
    level: student.level || 'Beginner',
    batch: student.batch || '',
    status: student.status || 'active',
    coach_id: student.coach_id || '',
  });
  const [notes, setNotes] = useState(Array.isArray(student.coach_notes) ? student.coach_notes : []);
  const [noteText, setNoteText] = useState('');
  const [noteBusy, setNoteBusy] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [error, setError] = useState(null);

  const refreshNotes = useCallback(() => {
    portalApi
      .get(`/api/coach/students/${encodeURIComponent(sid)}/dashboard?timeframe=all`)
      .then((res) => {
        const list = Array.isArray(res?.notes) ? res.notes : Array.isArray(res?.coach_notes) ? res.coach_notes : [];
        if (list.length >= 0) setNotes(list);
      })
      .catch(() => {});
  }, [sid]);

  useEffect(() => {
    refreshNotes();
  }, [refreshNotes]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaveBusy(true);
    setError(null);
    try {
      await portalApi.put(`/api/coach/students/${encodeURIComponent(sid)}`, {
        name: form.name.trim() || undefined,
        dob: form.dob.trim() || undefined,
        level: form.level,
        batch: form.batch.trim(),
        status: form.status,
      });
      if (form.coach_id && form.coach_id !== (student.coach_id || '')) {
        await portalApi.post(`/api/enterprise/user/${encodeURIComponent(sid)}/assign_coach`, {
          coach_id: form.coach_id,
        });
      }
      onSaved && onSaved();
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to update student.');
    } finally {
      setSaveBusy(false);
    }
  };

  const addNote = async () => {
    if (!noteText.trim()) return;
    setNoteBusy(true);
    setError(null);
    try {
      await portalApi.post(`/api/coach/students/${encodeURIComponent(sid)}/notes`, { text: noteText.trim() });
      setNoteText('');
      refreshNotes();
      onSaved && onSaved();
    } catch (err) {
      setError(err?.message || 'Failed to add note.');
    } finally {
      setNoteBusy(false);
    }
  };

  const deleteNote = async (noteId) => {
    setError(null);
    try {
      await portalApi.del(`/api/coach/students/${encodeURIComponent(sid)}/notes/${encodeURIComponent(noteId)}`);
      refreshNotes();
      onSaved && onSaved();
    } catch (err) {
      setError(err?.message || 'Failed to delete note.');
    }
  };

  const removeStudent = async () => {
    if (!window.confirm(`Remove ${form.name || student.email} from your academy?`)) return;
    setError(null);
    try {
      await portalApi.del(`/api/coach/students/${encodeURIComponent(sid)}`);
      onRemoved && onRemoved();
      onClose();
    } catch (err) {
      setError(err?.message || 'Could not remove student.');
    }
  };

  return (
    <div className="kp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="kp-modal" style={{ maxWidth: 640 }} role="dialog" aria-modal="true" onSubmit={saveProfile}>
        <div className="kp-card-head">
          <div>
            <div className="kp-eyebrow">Edit Student Profile &amp; Coach Notes</div>
            <h2 className="kp-h2">{form.name || student.email}</h2>
          </div>
          <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={onClose}>Close</button>
        </div>

        <div className="kp-grid-2">
          <label className="kp-field">
            <span className="kp-label">Student Name</span>
            <input type="text" className="kp-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="kp-field">
            <span className="kp-label">Date of Birth (DOB)</span>
            <input type="date" className="kp-input" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
          </label>
        </div>

        <div className="kp-grid-3">
          <label className="kp-field">
            <span className="kp-label">Level</span>
            <select className="kp-select" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
              {['Beginner', 'Intermediate', 'Advanced', 'Tournament'].map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </label>
          <label className="kp-field">
            <span className="kp-label">Batch / Group</span>
            <input type="text" className="kp-input" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} />
          </label>
          <label className="kp-field">
            <span className="kp-label">Enrollment Status</span>
            <select className="kp-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">active</option>
              <option value="disabled">disabled</option>
            </select>
          </label>
        </div>

        <label className="kp-field">
          <span className="kp-label">Assigned Coach</span>
          {coaches.length > 0 ? (
            <select className="kp-select" value={form.coach_id} onChange={(e) => setForm({ ...form, coach_id: e.target.value })}>
              <option value="">Keep current</option>
              {coaches.map((c) => {
                const cid = c.coach_id || c.id || c._id;
                return <option key={cid} value={cid}>{c.name || c.email}</option>;
              })}
            </select>
          ) : (
            <input
              type="text"
              className="kp-input"
              value={form.coach_id}
              onChange={(e) => setForm({ ...form, coach_id: e.target.value })}
              placeholder="Coach user ID (optional)"
            />
          )}
        </label>

        <div style={{ background: '#F8FAFA', border: '1px solid #E4E8E7', borderRadius: 12, padding: 14, marginBottom: 14 }}>
          <h3 className="kp-h3">Coach Notes &amp; Study Instructions</h3>
          {notes.length === 0 ? (
            <p className="kp-hint" style={{ marginBottom: 10 }}>No coach notes yet.</p>
          ) : (
            <div style={{ marginBottom: 10 }}>
              {notes.map((n, idx) => {
                const nid = n.id || n._id || n.note_id;
                return (
                  <div key={nid || idx} className="kp-list-row">
                    <div>
                      <div className="kp-hint">Coach Note #{idx + 1} · {fmtDate(n.created_at)}</div>
                      <p style={{ fontSize: 13.5 }}>{n.text || n.note || n.content}</p>
                    </div>
                    {nid && (
                      <button type="button" className="kp-btn kp-btn-danger kp-btn-sm" onClick={() => deleteNote(nid)}>
                        Delete
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          <div className="kp-row">
            <input
              type="text"
              className="kp-input"
              style={{ flex: 1 }}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add coach note (e.g. Solve 5 tactics daily)"
            />
            <button type="button" className="kp-btn kp-btn-dark kp-btn-sm" disabled={noteBusy || !noteText.trim()} onClick={addNote}>
              {noteBusy ? 'Adding…' : '+ Add Note'}
            </button>
          </div>
        </div>

        {error && <div className="kp-error" role="alert">{error}</div>}

        <div className="kp-row" style={{ justifyContent: 'space-between', marginTop: 14 }}>
          <button type="button" className="kp-btn kp-btn-danger kp-btn-sm" onClick={removeStudent}>
            Remove from Academy
          </button>
          <div className="kp-row">
            <button type="button" className="kp-btn kp-btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="kp-btn kp-btn-primary" disabled={saveBusy}>
              {saveBusy ? 'Saving…' : 'Save Details'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

