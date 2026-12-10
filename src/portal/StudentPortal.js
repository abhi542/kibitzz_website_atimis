import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { portalApi } from './apiClient';
import { useAuth } from './AuthContext';
import AppShell from './AppShell';
import { StudentInsightsGrid } from './InsightsWidgets';
import TacticsPractice from './TacticsPractice';
import { GameReplayModal } from './InteractiveBoard';

const TIMEFRAMES = [
  { key: 'all', label: 'All time' },
  { key: '30d', label: 'Last 30 days' },
  { key: '7d', label: 'Last 7 days' },
  { key: '90d', label: 'Last 90 days' },
  { key: 'prev_30d', label: 'Previous 30 days' },
];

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

export default function StudentPortal() {
  const { user, refreshUser, logout } = useAuth();
  const [tab, setTab] = useState('homework'); // 'homework' | 'progress' | 'games' | 'tactics' | 'account'
  const [timeframe, setTimeframe] = useState('all');
  const [dashState, setDashState] = useState({ loading: true, data: null, error: null });
  const [hwState, setHwState] = useState({ loading: true, data: null, error: null });
  const [tacticsStatsState, setTacticsStatsState] = useState({ loading: false, data: null, error: null });
  const [completingId, setCompletingId] = useState(null);
  const [hwError, setHwError] = useState(null);

  const [practiceTarget, setPracticeTarget] = useState({ motif: '', puzzleId: '', puzzle: null });
  const [replayGame, setReplayGame] = useState(null);

  // Quick join-by-code state when not enrolled
  const [joinCode, setJoinCode] = useState('');
  const [joinBusy, setJoinBusy] = useState(false);
  const [joinError, setJoinError] = useState(null);

  // Account & personal stats state
  const [myStatsState, setMyStatsState] = useState({ loading: false, data: null, error: null });
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMsg, setAiMsg] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [keepGames, setKeepGames] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [accountError, setAccountError] = useState(null);

  useEffect(() => {
    document.title = 'Student Classroom | Kibitzz';
  }, []);

  const loadDashboard = useCallback((tf) => {
    setDashState((s) => ({ ...s, loading: true, error: null }));
    const qs = tf ? `?timeframe=${encodeURIComponent(tf)}` : '';
    portalApi
      .get(`/api/student/academy_dashboard${qs}`)
      .then((data) => setDashState({ loading: false, data, error: null }))
      .catch((error) => setDashState({ loading: false, data: null, error }));
  }, []);

  const loadHomework = useCallback(() => {
    setHwState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get('/api/student/assigned_puzzles')
      .then((data) => setHwState({ loading: false, data, error: null }))
      .catch((error) => setHwState({ loading: false, data: null, error }));
  }, []);

  const loadTacticsStats = useCallback(() => {
    setTacticsStatsState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get('/api/tactics/puzzle/stats')
      .then((data) => setTacticsStatsState({ loading: false, data, error: null }))
      .catch((error) => {
        if (error?.status === 404) {
          loadDashboard(timeframe);
          setTacticsStatsState({ loading: false, data: null, error: null });
        } else {
          setTacticsStatsState({ loading: false, data: null, error });
        }
      });
  }, [loadDashboard, timeframe]);

  const loadMyStats = useCallback(() => {
    setMyStatsState((s) => ({ ...s, loading: true, error: null }));
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    portalApi
      .get(`/api/users/me/stats?tz=${encodeURIComponent(tz)}`)
      .then((data) => setMyStatsState({ loading: false, data, error: null }))
      .catch((error) => setMyStatsState({ loading: false, data: null, error }));
  }, []);

  useEffect(() => {
    loadDashboard(timeframe);
  }, [timeframe, loadDashboard]);

  useEffect(() => {
    loadHomework();
  }, [loadHomework]);

  useEffect(() => {
    if (tab === 'progress' && !tacticsStatsState.data && !tacticsStatsState.loading) {
      loadTacticsStats();
    }
    if (tab === 'account' && !myStatsState.data && !myStatsState.loading) {
      loadMyStats();
    }
  }, [tab, tacticsStatsState.data, tacticsStatsState.loading, loadTacticsStats, myStatsState.data, myStatsState.loading, loadMyStats]);

  const completeHomework = async (hw) => {
    const assignmentId = hw.assignment_id || hw.id || hw._id;
    setCompletingId(assignmentId);
    setHwError(null);
    try {
      await portalApi.post(`/api/student/assigned_puzzles/${encodeURIComponent(assignmentId)}/complete`, {
        solved_count: hw.solved_count ?? hw.count ?? undefined,
        time_spent_seconds: hw.time_spent_seconds ?? undefined,
      });
      loadHomework();
      loadDashboard(timeframe);
    } catch (err) {
      setHwError(err?.message || 'Could not mark assignment as complete.');
    } finally {
      setCompletingId(null);
    }
  };

  const submitJoinCode = async (e) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (!cleaned) return;
    setJoinBusy(true);
    setJoinError(null);
    try {
      await portalApi.post('/api/enterprise/academy/join_by_code', { join_code: cleaned });
      setJoinCode('');
      await refreshUser().catch(() => {});
      loadDashboard(timeframe);
    } catch (err) {
      setJoinError(err?.message || 'Invalid or expired join code.');
    } finally {
      setJoinBusy(false);
    }
  };

  const openPracticeForPuzzle = (p, fallbackMotif = '') => {
    const hasInlinePuzzle = !!(p && (p.fen || p.solution_san || p.moves_with_notes || p.pgn));
    setPracticeTarget({
      motif: p?.motif || fallbackMotif || p?.theme || '',
      puzzleId: p?.puzzle_id || p?.id || (p?.custom_pgn ? p?.assignment_id : '') || '',
      puzzle: hasInlinePuzzle ? { ...p, motif: p?.motif || fallbackMotif || p?.theme } : null,
    });
    setTab('tactics');
  };

  const toggleAiConsent = async (granted) => {
    setAiBusy(true);
    setAiMsg(null);
    setAccountError(null);
    try {
      await portalApi.post('/api/users/me/ai-consent', { granted, version: 1 });
      await refreshUser();
      setAiMsg(granted ? 'AI coaching summaries enabled.' : 'AI coaching summaries disabled.');
    } catch (err) {
      setAccountError(err?.message || 'Could not update AI consent preference.');
    } finally {
      setAiBusy(false);
    }
  };

  const deleteAccount = async (e) => {
    e.preventDefault();
    if (deleteConfirm.trim().toUpperCase() !== 'DELETE') return;
    setDeleteBusy(true);
    setAccountError(null);
    try {
      await portalApi.del(`/api/users/me?keep_games=${keepGames ? 'true' : 'false'}`);
      logout();
    } catch (err) {
      setAccountError(err?.message || 'Could not delete account.');
      setDeleteBusy(false);
    }
  };

  const d = dashState.data || {};
  const academy = d.academy || (d.academy_name ? { name: d.academy_name } : null);
  const academyWebsite = d.academy_website || d.academy?.website || null;
  const enrolled = d.enrolled !== undefined ? d.enrolled : !!(user?.academy_id || academy);
  const academyStatus = d.membership_status || d.status || (enrolled ? 'active' : 'none');
  const insights = d.game_insights || (d.accuracy_by_phase || d.accuracy || d.playing_style ? d : {});
  const gamesReviewed =
    insights.games_analyzed ??
    d.total_games ??
    insights.games_reviewed ??
    insights.reviewed_games ??
    d.games_count ??
    null;
  const avgAccuracy =
    (typeof insights.accuracy === 'object' && insights.accuracy !== null ? insights.accuracy.overall : insights.accuracy) ??
    insights.avg_accuracy ??
    insights.average_accuracy ??
    d.avg_accuracy ??
    null;
  const coachName = d.coach_name || d.coach?.name || null;
  const coachEmail = d.coach_email || d.coach?.email || null;
  const studentDisplayName = d.student_name || user?.name || 'Player';
  const notes = Array.isArray(d.coach_notes) ? d.coach_notes : Array.isArray(d.notes) ? d.notes : [];
  const recentGames = Array.isArray(d.recent_games) ? d.recent_games : [];
  const puzzlePerf = tacticsStatsState.data
    ? { ...(d.puzzle_performance || {}), ...tacticsStatsState.data }
    : d.puzzle_performance || {};

  const assignments =
    (Array.isArray(hwState.data)
      ? hwState.data
      : hwState.data?.assignments || hwState.data?.puzzles || hwState.data?.items) ||
    (Array.isArray(d.assigned_puzzles) ? d.assigned_puzzles : []);

  const pendingHw = assignments.filter((a) => String(a.status || '').toLowerCase() !== 'completed');
  const completedHw = assignments.filter((a) => String(a.status || '').toLowerCase() === 'completed');

  const rawMotifs = puzzlePerf.motifs ?? puzzlePerf.by_motif ?? tacticsStatsState.data?.motifs;
  const motifBars = Array.isArray(rawMotifs)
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
  const recentAttempts = Array.isArray(puzzlePerf.recent_attempts)
    ? puzzlePerf.recent_attempts
    : Array.isArray(tacticsStatsState.data?.recent_attempts)
    ? tacticsStatsState.data.recent_attempts
    : [];
  const tacticsAccuracy = puzzlePerf.overall_accuracy ?? puzzlePerf.accuracy ?? null;
  const tacticsSolved = puzzlePerf.total_solved ?? puzzlePerf.solved ?? 0;
  const tacticsAttempted = puzzlePerf.total_attempted ?? puzzlePerf.attempts ?? puzzlePerf.attempted ?? puzzlePerf.total_attempts ?? 0;
  const tacticsTimeSec = puzzlePerf.total_time_spent_seconds ?? puzzlePerf.total_study_time_seconds ?? puzzlePerf.total_time_seconds ?? puzzlePerf.time_spent_seconds ?? 0;

  const myStats = myStatsState.data || {};

  return (
    <AppShell
      eyebrow={academy?.name ? `${academy.name} · Student & Parent Classroom` : 'Player Classroom'}
      title={`Welcome, ${studentDisplayName}`}
      subtitle={
        [
          d.batch && `Batch: ${d.batch}`,
          d.level && `Level: ${d.level}`,
          d.dob && `DOB: ${d.dob}`,
        ]
          .filter(Boolean)
          .join(' · ') || 'Personalized coaching, tactical homework, and game performance insights.'
      }
      actions={
        <div className="kp-row">
          {academyWebsite && (
            <a href={academyWebsite} target="_blank" rel="noreferrer" className="kp-btn kp-btn-ghost kp-btn-sm">
              Official Academy Website ↗
            </a>
          )}
          <select
            className="kp-select"
            style={{ width: 'auto' }}
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            aria-label="Insights timeframe"
          >
            {TIMEFRAMES.map((t) => (
              <option key={t.key} value={t.key}>{t.label}</option>
            ))}
          </select>
          <Link to="/join" className="kp-btn kp-btn-ghost kp-btn-sm">
            Join academy
          </Link>
        </div>
      }
    >
      {dashState.error && (
        <div className="kp-error" role="alert">
          {dashState.error.message}
        </div>
      )}

      {/* Pending Approval or Not Enrolled Gate */}
      {!dashState.loading && academyStatus === 'pending' && (
        <section className="kp-card kp-card-dark" style={{ marginBottom: 18 }}>
          <div className="kp-card-head" style={{ marginBottom: 8 }}>
            <div>
              <div className="kp-eyebrow">Pending Coach Approval</div>
              <h2 className="kp-h2">Your join request for {academy?.name || 'the academy'} is waiting for approval</h2>
              <p className="kp-muted">Once your coach approves your request, your homework, notes, and academy games will appear here.</p>
            </div>
            <button type="button" className="kp-btn kp-btn-gold kp-btn-sm" onClick={() => loadDashboard(timeframe)}>
              Refresh Status
            </button>
          </div>
        </section>
      )}

      {!dashState.loading && !enrolled && academyStatus !== 'pending' && (
        <section className="kp-card" style={{ marginBottom: 18 }}>
          <div className="kp-card-head">
            <div>
              <div className="kp-eyebrow">Join an Academy</div>
              <h2 className="kp-h2">Enter your 6-character academy code</h2>
              <p className="kp-hint">Or open the 48-hour share link provided by your coach.</p>
            </div>
          </div>
          <form onSubmit={submitJoinCode} className="kp-row">
            <input
              type="text"
              className="kp-input"
              style={{ maxWidth: 220, fontFamily: 'ui-monospace, Menlo, monospace', letterSpacing: '0.1em', textTransform: 'uppercase' }}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 12))}
              placeholder="e.g. KIB123"
              required
            />
            <button type="submit" className="kp-btn kp-btn-primary kp-btn-sm" disabled={joinBusy || joinCode.trim().length < 4}>
              {joinBusy ? 'Joining…' : 'Join Academy'}
            </button>
          </form>
          {joinError && <div className="kp-error" role="alert">{joinError}</div>}
        </section>
      )}

      {/* Academy Status + Top Metrics */}
      <div className="kp-grid-4" style={{ marginBottom: 18 }}>
        <div className="kp-stat">
          <div className="kp-stat-top">
            <div className="kp-stat-label">Academy</div>
            <span className="kp-stat-icon" aria-hidden="true">♔</span>
          </div>
          <div className="kp-stat-val" style={{ fontSize: 20 }}>
            {academy?.name || (enrolled ? 'Enrolled' : 'Not enrolled')}
          </div>
          <div className="kp-stat-sub">
            {academyStatus === 'pending' && <span className="kp-badge kp-badge-warn">Pending approval</span>}
            {academyStatus === 'disabled' && <span className="kp-badge kp-badge-bad">Disabled</span>}
            {academyStatus === 'active' && <span className="kp-badge kp-badge-good">Active Enrolled</span>}
            {academyStatus === 'none' && <Link to="/join">Enter a 6-char code →</Link>}
          </div>
        </div>

        <div className="kp-stat">
          <div className="kp-stat-top">
            <div className="kp-stat-label">Head Coach</div>
            <span className="kp-stat-icon gold" aria-hidden="true">✦</span>
          </div>
          <div className="kp-stat-val" style={{ fontSize: 20 }}>{coachName || 'Unassigned'}</div>
          <div className="kp-stat-sub">
            {coachEmail || (d.batch ? `Batch: ${d.batch}` : d.level ? `Level: ${d.level}` : 'Academy mentor')}
          </div>
        </div>

        <div className="kp-stat">
          <div className="kp-stat-top">
            <div className="kp-stat-label">Games Reviewed</div>
            <span className="kp-stat-icon navy" aria-hidden="true">♟</span>
          </div>
          <div className="kp-stat-val">{gamesReviewed != null ? gamesReviewed : '—'}</div>
          <div className="kp-stat-sub">{TIMEFRAMES.find((t) => t.key === timeframe)?.label}</div>
        </div>

        <div className="kp-stat">
          <div className="kp-stat-top">
            <div className="kp-stat-label">Avg Accuracy</div>
            <span className="kp-stat-icon" aria-hidden="true">♛</span>
          </div>
          <div className="kp-stat-val">
            {avgAccuracy != null ? `${Number(avgAccuracy).toFixed(1)}%` : '—'}
          </div>
          <div className="kp-stat-sub">
            {pendingHw.length} pending homework{pendingHw.length === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {/* Coach Notes & Directives */}
      <section className="kp-card">
        <div className="kp-card-head" style={{ marginBottom: 10 }}>
          <div>
            <h2 className="kp-h2">Coach&apos;s Observations &amp; Directives</h2>
            <p className="kp-hint">Notes left by your coach for study focus</p>
          </div>
        </div>
        {notes.length === 0 ? (
          <p className="kp-muted">No coach notes added yet. Your coach will log strategic observations here.</p>
        ) : (
          <div>
            {notes.map((n, idx) => (
              <div key={n.id || n._id || idx} className="kp-list-row">
                <div>
                  <div className="kp-hint" style={{ fontWeight: 700, color: '#B7791F' }}>
                    Coach Note #{idx + 1} · {fmtDate(n.created_at)}{n.author_name ? ` · ${n.author_name}` : ''}
                  </div>
                  <p style={{ marginTop: 4 }}>{n.text || n.note || n.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Deep Insights Grid */}
      {dashState.loading && !dashState.data ? (
        <div className="kp-card"><p className="kp-muted">Loading your game insights…</p></div>
      ) : insights.status === 'insufficient_games' ? (
        <div className="kp-card">
          <h2 className="kp-h2">Insights coming soon</h2>
          <p className="kp-muted">
            {insights.message || 'Review at least 5 games in this window to unlock your full phase, piece, and blunder heatmap insights.'}
          </p>
        </div>
      ) : (
        <div style={{ marginBottom: 20 }}>
          <StudentInsightsGrid
            dashboard={insights}
            onPracticePuzzle={(p) => openPracticeForPuzzle(p, p?.motif)}
          />
        </div>
      )}

      {/* Student Tabs */}
      <div className="kp-tabs" role="tablist">
        {[
          ['homework', `Assigned Homework (${assignments.length})`],
          ['progress', 'Tactical Progress'],
          ['games', `My Games (${recentGames.length})`],
          ['tactics', 'Interactive Tactics Lab'],
          ['account', 'Account & Stats'],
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

      {tab === 'homework' && (
        <section className="kp-card">
          <div className="kp-card-head">
            <div>
              <h2 className="kp-h2">Assigned Homework &amp; Puzzles</h2>
              <p className="kp-hint">Practice individual puzzles on the interactive board or mark sets complete</p>
            </div>
            <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadHomework}>
              Refresh
            </button>
          </div>

          {hwError && <div className="kp-error" role="alert">{hwError}</div>}
          {hwState.loading && !hwState.data && !assignments.length && <p className="kp-muted">Loading assigned homework…</p>}
          {hwState.error && <div className="kp-error" role="alert">{hwState.error.message}</div>}

          {!hwState.loading && !hwState.error && assignments.length === 0 && (
            <div className="kp-empty-state">
              <div className="kp-empty-icon">🎉</div>
              <p className="kp-muted">All caught up! No pending homework assignments right now.</p>
            </div>
          )}

          {assignments.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[...pendingHw, ...completedHw].map((hw) => {
                const id = hw.assignment_id || hw.id || hw._id;
                const isDone = String(hw.status || '').toLowerCase() === 'completed';
                const title = hw.custom_title || hw.title || hw.motif || hw.theme || hw.puzzle_theme || 'Chess Training Assignment';
                const subPuzzles = Array.isArray(hw.puzzles) ? hw.puzzles : [];
                return (
                  <div key={id} style={{ border: '1px solid #E4E8E7', borderRadius: 14, padding: 16 }}>
                    <div className="kp-row" style={{ justifyContent: 'space-between' }}>
                      <div style={{ flex: 1, minWidth: 220 }}>
                        <div className="kp-row" style={{ gap: 8 }}>
                          <strong style={{ textTransform: 'capitalize', fontSize: 16 }}>{String(title).replace(/_/g, ' ')}</strong>
                          <span className={`kp-badge ${isDone ? 'kp-badge-good' : 'kp-badge-warn'}`}>
                            {isDone ? 'Completed' : hw.status || 'Assigned'}
                          </span>
                          {(hw.count || subPuzzles.length > 0) && (
                            <span className="kp-badge kp-badge-info">{hw.count || subPuzzles.length} puzzles</span>
                          )}
                        </div>
                        {(hw.custom_hint || hw.note || hw.instructions || hw.description) && (
                          <p className="kp-muted" style={{ marginTop: 4 }}>
                            {hw.custom_hint || hw.note || hw.instructions || hw.description}
                          </p>
                        )}
                        <p className="kp-hint" style={{ marginTop: 4 }}>
                          Assigned {fmtDate(hw.assigned_at || hw.created_at)}
                          {hw.due_date && ` · Due ${fmtDate(hw.due_date)}`}
                          {hw.completed_at && ` · Completed ${fmtDate(hw.completed_at)}`}
                        </p>
                      </div>
                      <div className="kp-row">
                        {(hw.motif || hw.theme || hw.puzzle_id || hw.custom_pgn) && subPuzzles.length === 0 && (
                          <button
                            type="button"
                            className="kp-btn kp-btn-ghost kp-btn-sm"
                            onClick={() => openPracticeForPuzzle(hw, hw.motif || hw.theme)}
                          >
                            Practice
                          </button>
                        )}
                        {!isDone && id && (
                          <button
                            type="button"
                            className="kp-btn kp-btn-primary kp-btn-sm"
                            disabled={completingId === id}
                            onClick={() => completeHomework(hw)}
                          >
                            {completingId === id ? 'Completing…' : 'Mark Done'}
                          </button>
                        )}
                      </div>
                    </div>

                    {subPuzzles.length > 0 && (
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #EEF1F0' }}>
                        <div className="kp-grid-3">
                          {subPuzzles.map((sp, spIdx) => (
                            <div key={sp.puzzle_id || sp.id || spIdx} style={{ background: '#F8FAFA', border: '1px solid #E4E8E7', borderRadius: 10, padding: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 13 }}>{sp.title || `Puzzle #${spIdx + 1}`}</div>
                                {sp.rating && <div className="kp-hint">Rating {sp.rating}</div>}
                              </div>
                              <button
                                type="button"
                                className="kp-btn kp-btn-primary kp-btn-sm"
                                onClick={() => openPracticeForPuzzle(sp, hw.motif)}
                              >
                                Practice
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {tab === 'progress' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="kp-grid-4">
            <div className="kp-stat">
              <div className="kp-stat-label">Tactics Accuracy</div>
              <div className="kp-stat-val" style={{ color: '#1B7274' }}>
                {tacticsAccuracy != null ? `${Number(tacticsAccuracy).toFixed(0)}%` : '—'}
              </div>
            </div>
            <div className="kp-stat">
              <div className="kp-stat-label">Solved / Attempted</div>
              <div className="kp-stat-val">
                {tacticsSolved} / {tacticsAttempted}
              </div>
            </div>
            <div className="kp-stat">
              <div className="kp-stat-label">Total Study Time</div>
              <div className="kp-stat-val">
                {fmtSeconds(tacticsTimeSec)}
              </div>
            </div>
            <div className="kp-stat">
              <div className="kp-stat-label">Avg Attempts / Tactic</div>
              <div className="kp-stat-val">
                {puzzlePerf.avg_attempts != null ? Number(puzzlePerf.avg_attempts).toFixed(1) : '—'}
              </div>
            </div>
          </div>

          <section className="kp-card">
            <div className="kp-card-head">
              <div>
                <h2 className="kp-h2">Tactical Motif Mastery</h2>
                <p className="kp-hint">Per-motif accuracy breakdown</p>
              </div>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadTacticsStats}>
                Refresh
              </button>
            </div>
            {motifBars.length === 0 ? (
              <p className="kp-muted">No motif attempts recorded yet.</p>
            ) : (
              <div className="kp-bar-list">
                {motifBars.map((m, i) => {
                  const att = m.attempted ?? m.attempts ?? m.total ?? m.solved ?? 0;
                  const pct = Math.max(0, Math.min(100, Number(m.accuracy ?? m.accuracy_pct ?? (att ? (m.solved / att) * 100 : 0))));
                  return (
                    <div key={m.motif || i}>
                      <div className="kp-bar-top">
                        <strong style={{ textTransform: 'capitalize' }}>{String(m.motif || m.name || 'Motif').replace(/_/g, ' ')}</strong>
                        <span>
                          <b>{pct.toFixed(0)}%</b>
                          {m.solved != null && <span className="kp-hint"> ({m.solved}/{att})</span>}
                        </span>
                      </div>
                      <div className="kp-bar-track">
                        <div className={`kp-bar-fill ${pct < 60 ? 'bad' : pct < 75 ? 'warn' : ''}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="kp-card">
            <h2 className="kp-h2">Recent Solves &amp; Study Attempts</h2>
            {recentAttempts.length === 0 ? (
              <p className="kp-muted">No recent puzzle attempts logged yet.</p>
            ) : (
              <div className="kp-table-wrap">
                <table className="kp-table">
                  <thead>
                    <tr>
                      <th>Puzzle</th>
                      <th>Motif</th>
                      <th>Mode</th>
                      <th>Attempts</th>
                      <th>Accuracy</th>
                      <th>Time</th>
                      <th>Result</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAttempts.map((a, idx) => (
                      <tr key={a.id || idx}>
                        <td><code>{a.puzzle_id || '—'}</code></td>
                        <td style={{ textTransform: 'capitalize' }}>{String(a.motif || '—').replace(/_/g, ' ')}</td>
                        <td><span className="kp-badge kp-badge-info">{a.mode || 'solve'}</span></td>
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
            )}
          </section>
        </div>
      )}

      {tab === 'games' && (
        <section className="kp-card">
          <div className="kp-card-head">
            <div>
              <h2 className="kp-h2">My Academy Games</h2>
              <p className="kp-hint">Launch any digitized or coach-added game onto the interactive replay board</p>
            </div>
          </div>
          {recentGames.length === 0 ? (
            <p className="kp-muted">No academy games found yet.</p>
          ) : (
            <div>
              {recentGames.map((g, idx) => (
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
                    Launch on Board
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'tactics' && (
        <TacticsPractice
          key={`${practiceTarget.motif}:${practiceTarget.puzzleId}`}
          initialMotif={practiceTarget.motif}
          initialPuzzleId={practiceTarget.puzzleId}
          initialPuzzle={practiceTarget.puzzle}
          initialStats={d.puzzle_performance}
          onStatsRefresh={() => loadDashboard(timeframe)}
          onBack={() => setTab('homework')}
        />
      )}

      {tab === 'account' && (
        <div className="kp-grid-2">
          <section className="kp-card">
            <div className="kp-card-head">
              <div>
                <div className="kp-eyebrow">Your Usage</div>
                <h2 className="kp-h2">Personal Stats</h2>
              </div>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadMyStats}>
                Refresh
              </button>
            </div>
            {myStatsState.loading && !myStatsState.data && <p className="kp-muted">Loading stats…</p>}
            {myStatsState.error && <div className="kp-error" role="alert">{myStatsState.error.message}</div>}
            <div className="kp-grid-2">
              <div className="kp-stat">
                <div className="kp-stat-label">Total Games</div>
                <div className="kp-stat-val">{myStats.total_games ?? myStats.games_count ?? '—'}</div>
              </div>
              <div className="kp-stat">
                <div className="kp-stat-label">Plan</div>
                <div className="kp-stat-val" style={{ fontSize: 22, textTransform: 'capitalize' }}>
                  {user?.plan || myStats.plan || 'Free'}
                </div>
              </div>
            </div>
          </section>

          <section className="kp-card">
            <div className="kp-eyebrow">Privacy &amp; Account</div>
            <h2 className="kp-h2">Preferences &amp; Data</h2>

            {aiMsg && <div className="kp-note kp-note-good">{aiMsg}</div>}
            {accountError && <div className="kp-error" role="alert">{accountError}</div>}

            <label className="kp-check" style={{ marginTop: 12 }}>
              <input
                type="checkbox"
                checked={!!user?.ai_consent}
                disabled={aiBusy}
                onChange={(e) => toggleAiConsent(e.target.checked)}
              />
              <span>
                Allow AI-generated coaching explanations and game summaries on uploaded scoresheets.
              </span>
            </label>

            <hr style={{ border: 0, borderTop: '1px solid #E4E8E7', margin: '20px 0' }} />

            <h3 className="kp-h3" style={{ color: '#B42318' }}>Delete Account</h3>
            <p className="kp-hint" style={{ marginBottom: 12 }}>
              Permanently delete your Kibitzz account. Type <code>DELETE</code> to confirm.
            </p>
            <form onSubmit={deleteAccount}>
              <label className="kp-check">
                <input
                  type="checkbox"
                  checked={keepGames}
                  onChange={(e) => setKeepGames(e.target.checked)}
                />
                <span>Retain anonymized game records (`keep_games=true`)</span>
              </label>
              <div className="kp-row">
                <input
                  type="text"
                  className="kp-input"
                  style={{ maxWidth: 200 }}
                  value={deleteConfirm}
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                  placeholder="Type DELETE"
                />
                <button
                  type="submit"
                  className="kp-btn kp-btn-danger kp-btn-sm"
                  disabled={deleteBusy || deleteConfirm.trim().toUpperCase() !== 'DELETE'}
                >
                  {deleteBusy ? 'Deleting…' : 'Delete my account'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {replayGame && <GameReplayModal game={replayGame} onClose={() => setReplayGame(null)} />}
    </AppShell>
  );
}
