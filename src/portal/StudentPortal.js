import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { portalApi } from './apiClient';
import { useAuth } from './AuthContext';
import AppShell from './AppShell';
import { StudentInsightsGrid } from './InsightsWidgets';

const TIMEFRAMES = [
  { key: '30d', label: 'Last 30 days' },
  { key: '7d', label: 'Last 7 days' },
  { key: '90d', label: 'Last 90 days' },
  { key: 'all', label: 'All time' },
];

function fmtDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return String(iso);
  }
}

export default function StudentPortal() {
  const { user } = useAuth();
  const [timeframe, setTimeframe] = useState('30d');
  const [dashState, setDashState] = useState({ loading: true, data: null, error: null });
  const [hwState, setHwState] = useState({ loading: true, data: null, error: null });
  const [completingId, setCompletingId] = useState(null);
  const [hwError, setHwError] = useState(null);

  useEffect(() => {
    document.title = 'Student Portal | Kibitzz';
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

  useEffect(() => {
    loadDashboard(timeframe);
  }, [timeframe, loadDashboard]);

  useEffect(() => {
    loadHomework();
  }, [loadHomework]);

  const completeHomework = async (assignmentId) => {
    setCompletingId(assignmentId);
    setHwError(null);
    try {
      await portalApi.post(`/api/student/assigned_puzzles/${encodeURIComponent(assignmentId)}/complete`, {});
      loadHomework();
    } catch (err) {
      setHwError(err?.message || 'Could not mark assignment as complete.');
    } finally {
      setCompletingId(null);
    }
  };

  const d = dashState.data || {};
  const academy = d.academy || (d.academy_name ? { name: d.academy_name } : null);
  const academyStatus = d.membership_status || d.status || (user?.academy_id || academy ? 'active' : 'none');
  const summary = d.summary || d.stats || d;
  const gamesReviewed = summary.games_reviewed ?? summary.reviewed_games ?? summary.total_games ?? d.games_count ?? null;
  const avgAccuracy = summary.avg_accuracy ?? summary.average_accuracy ?? summary.accuracy ?? null;
  const coachName = d.coach_name || d.coach?.name || null;
  const notes = Array.isArray(d.notes) ? d.notes : Array.isArray(d.coach_notes) ? d.coach_notes : [];

  const assignments = Array.isArray(hwState.data)
    ? hwState.data
    : hwState.data?.assignments || hwState.data?.puzzles || hwState.data?.items || [];

  const pendingHw = assignments.filter((a) => String(a.status || '').toLowerCase() !== 'completed');
  const completedHw = assignments.filter((a) => String(a.status || '').toLowerCase() === 'completed');

  return (
    <AppShell
      title={`Welcome, ${user?.name || 'Player'}`}
      subtitle="Your academy status, game insights, and assigned homework."
      actions={
        <div className="kp-row">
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

      {/* Academy status + top metrics */}
      <div className="kp-grid-4" style={{ marginBottom: 18 }}>
        <div className="kp-stat">
          <div className="kp-stat-label">Academy</div>
          <div className="kp-stat-val" style={{ fontSize: 20 }}>
            {academy?.name || (user?.academy_id ? 'Enrolled' : 'Not enrolled')}
          </div>
          <div className="kp-stat-sub">
            {academyStatus === 'pending' && <span className="kp-badge kp-badge-warn">Pending approval</span>}
            {academyStatus === 'active' && <span className="kp-badge kp-badge-good">Active</span>}
            {academyStatus === 'none' && (
              <Link to="/join">Enter a 6-char code →</Link>
            )}
          </div>
        </div>

        <div className="kp-stat">
          <div className="kp-stat-label">Coach</div>
          <div className="kp-stat-val" style={{ fontSize: 20 }}>{coachName || 'Unassigned'}</div>
          <div className="kp-stat-sub">{d.batch ? `Batch: ${d.batch}` : d.level ? `Level: ${d.level}` : 'Academy mentor'}</div>
        </div>

        <div className="kp-stat">
          <div className="kp-stat-label">Games Reviewed</div>
          <div className="kp-stat-val">{gamesReviewed != null ? gamesReviewed : '—'}</div>
          <div className="kp-stat-sub">{TIMEFRAMES.find((t) => t.key === timeframe)?.label}</div>
        </div>

        <div className="kp-stat">
          <div className="kp-stat-label">Avg Accuracy</div>
          <div className="kp-stat-val">
            {avgAccuracy != null ? `${Number(avgAccuracy).toFixed(1)}%` : '—'}
          </div>
          <div className="kp-stat-sub">
            {pendingHw.length} pending homework{pendingHw.length === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {/* Assigned Homework */}
      <section className="kp-card">
        <div className="kp-card-head">
          <div>
            <h2 className="kp-h2">Assigned Homework</h2>
            <p className="kp-hint">Puzzles and training tasks assigned by your coach</p>
          </div>
          <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadHomework}>
            Refresh
          </button>
        </div>

        {hwError && <div className="kp-error" role="alert">{hwError}</div>}
        {hwState.loading && !hwState.data && <p className="kp-muted">Loading assigned homework…</p>}
        {hwState.error && <div className="kp-error" role="alert">{hwState.error.message}</div>}

        {!hwState.loading && !hwState.error && assignments.length === 0 && (
          <p className="kp-muted">No homework assigned yet. Keep scanning and reviewing your games in the Kibitzz app.</p>
        )}

        {assignments.length > 0 && (
          <div>
            {[...pendingHw, ...completedHw].map((hw) => {
              const id = hw.assignment_id || hw.id || hw._id;
              const isDone = String(hw.status || '').toLowerCase() === 'completed';
              const title = hw.title || hw.theme || hw.puzzle_theme || 'Chess Training Assignment';
              const url = hw.url || hw.puzzle_url || hw.lichess_url;
              return (
                <div key={id} className="kp-list-row">
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div className="kp-row" style={{ gap: 8 }}>
                      <strong style={{ textTransform: 'capitalize' }}>{String(title).replace(/_/g, ' ')}</strong>
                      <span className={`kp-badge ${isDone ? 'kp-badge-good' : 'kp-badge-warn'}`}>
                        {isDone ? 'Completed' : hw.status || 'Assigned'}
                      </span>
                      {hw.difficulty && <span className="kp-badge kp-badge-info">{hw.difficulty}</span>}
                    </div>
                    {(hw.note || hw.instructions || hw.description) && (
                      <p className="kp-muted" style={{ marginTop: 4 }}>{hw.note || hw.instructions || hw.description}</p>
                    )}
                    <p className="kp-hint" style={{ marginTop: 4 }}>
                      Assigned {fmtDate(hw.assigned_at || hw.created_at)}
                      {hw.due_date && ` · Due ${fmtDate(hw.due_date)}`}
                      {hw.completed_at && ` · Completed ${fmtDate(hw.completed_at)}`}
                    </p>
                  </div>
                  <div className="kp-row">
                    {url && (
                      <a href={url} target="_blank" rel="noreferrer" className="kp-btn kp-btn-ghost kp-btn-sm">
                        Open puzzle
                      </a>
                    )}
                    {!isDone && id && (
                      <button
                        type="button"
                        className="kp-btn kp-btn-primary kp-btn-sm"
                        disabled={completingId === id}
                        onClick={() => completeHomework(id)}
                      >
                        {completingId === id ? 'Completing…' : 'Mark complete'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Coach Notes (if included) */}
      {notes.length > 0 && (
        <section className="kp-card">
          <h2 className="kp-h2">Coach Notes</h2>
          {notes.map((n, idx) => (
            <div key={n.id || n._id || idx} className="kp-list-row">
              <div>
                <p>{n.note || n.text || n.content}</p>
                <p className="kp-hint">{fmtDate(n.created_at)}{n.author_name ? ` · ${n.author_name}` : ''}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Insights Widgets */}
      {dashState.loading && !dashState.data ? (
        <div className="kp-card"><p className="kp-muted">Loading your game insights…</p></div>
      ) : d.status === 'insufficient_games' ? (
        <div className="kp-card">
          <h2 className="kp-h2">Insights coming soon</h2>
          <p className="kp-muted">
            {d.message || 'Review at least 5 games in this window to unlock your full phase, piece, and blunder heatmap insights.'}
          </p>
        </div>
      ) : (
        <StudentInsightsGrid dashboard={d} />
      )}
    </AppShell>
  );
}

