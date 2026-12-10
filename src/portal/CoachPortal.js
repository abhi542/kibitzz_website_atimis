import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { portalApi } from './apiClient';
import { useAuth } from './AuthContext';
import AppShell from './AppShell';
import {
  AddGameModal,
  AssignHomeworkModal,
  EditStudentNotesModal,
  StudentGamesModal,
  StudentInsightsModal,
  TacticalProgressModal,
} from './CoachModals';

function getInitials(name, email) {
  const src = String(name || email || '?').trim();
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return src.slice(0, 2).toUpperCase();
}

function accuracyBadgeClass(acc) {
  const n = Number(acc);
  if (!Number.isFinite(n)) return 'kp-badge-info';
  if (n >= 80) return 'kp-badge-good';
  if (n >= 65) return 'kp-badge-warn';
  return 'kp-badge-bad';
}

function fmtAcc(v) {
  const n = Number(v);
  return Number.isFinite(n) ? `${n.toFixed(1)}%` : '—';
}

function CopyField({ value, label }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(label || 'Copy link', value);
    }
  };
  return (
    <div className="kp-code-box">
      <span>{value}</span>
      <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={copy}>
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  );
}

export default function CoachPortal() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview'); // 'overview' | 'roster' | 'settings'

  const [overviewState, setOverviewState] = useState({ loading: true, data: null, error: null });
  const [studentsState, setStudentsState] = useState({ loading: true, data: null, error: null });
  const [requestsState, setRequestsState] = useState({ loading: false, data: null, error: null });

  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [rosterMsg, setRosterMsg] = useState(null);

  // Active student modal: { type: 'games' | 'add_game' | 'insights' | 'progress' | 'assign' | 'edit', student }
  const [modal, setModal] = useState(null);

  // Academy settings state (GET/PUT /api/enterprise/academy/{academy_id})
  const [academyState, setAcademyState] = useState({ loading: false, data: null, error: null });
  const [academyForm, setAcademyForm] = useState({
    name: '',
    owner_email: '',
    contact_email: '',
    address: '',
    phone_number: '',
    website: '',
    is_active: true,
  });
  const [academySaveBusy, setAcademySaveBusy] = useState(false);
  const [academySaveMsg, setAcademySaveMsg] = useState(null);
  const [academySaveError, setAcademySaveError] = useState(null);

  // Share link + pre-approval state
  const [shareLinkData, setShareLinkData] = useState(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [shareError, setShareError] = useState(null);

  const [singleEmail, setSingleEmail] = useState('');
  const [singleRole, setSingleRole] = useState('player');
  const [bulkEmails, setBulkEmails] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteError, setInviteError] = useState(null);
  const [inviteResults, setInviteResults] = useState([]);

  const [reqBusyId, setReqBusyId] = useState(null);
  const [reqError, setReqError] = useState(null);

  useEffect(() => {
    document.title = 'Coach Classroom | Kibitzz';
  }, []);

  const loadOverview = useCallback(() => {
    setOverviewState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get('/api/coach/overview')
      .then((data) => setOverviewState({ loading: false, data, error: null }))
      .catch((error) => setOverviewState({ loading: false, data: null, error }));
  }, []);

  const loadStudents = useCallback(() => {
    setStudentsState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get('/api/coach/students')
      .then((data) => setStudentsState({ loading: false, data, error: null }))
      .catch((error) => setStudentsState({ loading: false, data: null, error }));
  }, []);

  const academyId =
    overviewState.data?.academy_id ||
    overviewState.data?.academy?.id ||
    overviewState.data?.academy?._id ||
    user?.academy_id ||
    null;

  const loadRequests = useCallback((aid) => {
    if (!aid) return;
    setRequestsState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get(`/api/enterprise/academy/${encodeURIComponent(aid)}/requests`)
      .then((data) => setRequestsState({ loading: false, data, error: null }))
      .catch((error) => setRequestsState({ loading: false, data: null, error }));
  }, []);

  const loadAcademyDetails = useCallback((aid) => {
    if (!aid) return;
    setAcademyState((s) => ({ ...s, loading: true, error: null }));
    portalApi
      .get(`/api/enterprise/academy/${encodeURIComponent(aid)}`)
      .then((data) => {
        setAcademyState({ loading: false, data, error: null });
        const ac = data?.academy || data || {};
        setAcademyForm({
          name: ac.name || '',
          owner_email: ac.owner_email || '',
          contact_email: ac.contact_email || '',
          address: ac.address || '',
          phone_number: ac.phone_number || '',
          website: ac.website || '',
          is_active: ac.is_active ?? true,
        });
      })
      .catch((error) => setAcademyState({ loading: false, data: null, error }));
  }, []);

  useEffect(() => {
    loadOverview();
    loadStudents();
  }, [loadOverview, loadStudents]);

  useEffect(() => {
    if (academyId) {
      loadRequests(academyId);
      loadAcademyDetails(academyId);
    }
  }, [academyId, loadRequests, loadAcademyDetails]);

  const ov = overviewState.data || {};
  const students = Array.isArray(studentsState.data)
    ? studentsState.data
    : studentsState.data?.students || studentsState.data?.items || [];
  const coaches = ov.coaches || studentsState.data?.coaches || [];
  const joinRequests = Array.isArray(requestsState.data)
    ? requestsState.data
    : requestsState.data?.requests || requestsState.data?.items || [];
  const pendingRequests = joinRequests.filter((r) => !r.status || String(r.status).toLowerCase() === 'pending');

  const batches = [...new Set(students.map((s) => s.batch).filter(Boolean))];
  const levels = [...new Set(students.map((s) => s.level).filter(Boolean))];
  const statuses = [...new Set(['active', 'disabled', ...students.map((s) => s.status).filter(Boolean)])];

  const filteredStudents = students.filter((s) => {
    if (batchFilter && s.batch !== batchFilter) return false;
    if (levelFilter && s.level !== levelFilter) return false;
    if (statusFilter && String(s.status || '').toLowerCase() !== statusFilter.toLowerCase()) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(s.student_name || s.name || '').toLowerCase().includes(q) ||
      String(s.email || '').toLowerCase().includes(q) ||
      String(s.batch || '').toLowerCase().includes(q) ||
      String(s.level || '').toLowerCase().includes(q)
    );
  });

  const generateShareLink = async () => {
    if (!academyId) return;
    setShareBusy(true);
    setShareError(null);
    try {
      const res = await portalApi.post(`/api/enterprise/academy/${encodeURIComponent(academyId)}/share_link`, {});
      setShareLinkData(res);
    } catch (err) {
      setShareError(err?.message || 'Could not generate 48h share link.');
    } finally {
      setShareBusy(false);
    }
  };

  const submitSingleInvite = async (e) => {
    e.preventDefault();
    if (!academyId || !singleEmail.trim()) return;
    setInviteBusy(true);
    setInviteError(null);
    try {
      const qs = new URLSearchParams({
        email: singleEmail.trim(),
        role: singleRole,
      });
      const res = await portalApi.post(
        `/api/enterprise/academy/${encodeURIComponent(academyId)}/invite?${qs.toString()}`,
        {},
      );
      const link = res?.invite_link || (res?.token ? `${window.location.origin}/join?token=${res.token}` : null);
      setInviteResults((prev) => [
        { email: singleEmail.trim(), role: singleRole, invite_link: link, status: res?.status || 'pre-approved' },
        ...prev,
      ]);
      setSingleEmail('');
    } catch (err) {
      setInviteError(err?.message || 'Could not pre-approve email.');
    } finally {
      setInviteBusy(false);
    }
  };

  const submitBulkInvite = async (e) => {
    e.preventDefault();
    if (!academyId || !bulkEmails.trim()) return;
    const emails = bulkEmails
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!emails.length) return;
    setInviteBusy(true);
    setInviteError(null);
    try {
      const res = await portalApi.post(`/api/enterprise/academy/${encodeURIComponent(academyId)}/invite_bulk`, {
        emails,
        role: 'player',
      });
      const details = Array.isArray(res?.details) ? res.details : [];
      if (details.length) {
        setInviteResults((prev) => [...details, ...prev]);
      } else if (res?.invite_link) {
        setInviteResults((prev) => [{ email: emails.join(', '), invite_link: res.invite_link }, ...prev]);
      }
      setBulkEmails('');
    } catch (err) {
      setInviteError(err?.message || 'Bulk pre-approval failed.');
    } finally {
      setInviteBusy(false);
    }
  };

  const processRequests = async (requestIds, action, busyKey) => {
    if (!academyId || !requestIds.length) return;
    setReqBusyId(busyKey);
    setReqError(null);
    try {
      await portalApi.post(`/api/enterprise/academy/${encodeURIComponent(academyId)}/requests/process`, {
        request_ids: requestIds,
        action,
      });
      loadRequests(academyId);
      loadStudents();
      loadOverview();
    } catch (err) {
      setReqError(err?.message || `Failed to ${action} request.`);
    } finally {
      setReqBusyId(null);
    }
  };

  const saveAcademySettings = async (e) => {
    e.preventDefault();
    if (!academyId) return;
    setAcademySaveBusy(true);
    setAcademySaveError(null);
    setAcademySaveMsg(null);
    try {
      await portalApi.put(`/api/enterprise/academy/${encodeURIComponent(academyId)}`, {
        name: academyForm.name.trim(),
        owner_email: academyForm.owner_email.trim() || undefined,
        contact_email: academyForm.contact_email.trim() || undefined,
        address: academyForm.address.trim() || undefined,
        phone_number: academyForm.phone_number.trim() || undefined,
        website: academyForm.website.trim() || undefined,
        is_active: !!academyForm.is_active,
      });
      setAcademySaveMsg('Academy settings saved.');
      loadAcademyDetails(academyId);
      loadOverview();
    } catch (err) {
      setAcademySaveError(err?.message || 'Could not update academy settings.');
    } finally {
      setAcademySaveBusy(false);
    }
  };

  const academyName = ov.academy_name || ov.academy?.name || academyForm.name || 'Academy Coach Classroom';
  const academyWebsite = ov.academy_website || academyForm.website || ov.website || ov.academy?.website || null;
  const joinCode = ov.join_code || ov.academy?.join_code || null;
  const overviewStudents = Array.isArray(ov.students) ? ov.students : students;
  const totalStudents = ov.total_students ?? ov.student_count ?? students.length;
  const totalGames = ov.total_games ?? ov.games_reviewed ?? '—';
  const avgAccuracy = ov.average_accuracy ?? ov.avg_accuracy ?? null;

  return (
    <AppShell
      eyebrow="Enterprise Academy · Coach Classroom"
      title={academyName}
      subtitle="Academy performance overview, student roster, tactical homework, and onboarding."
      actions={
        <div className="kp-row">
          {academyWebsite && (
            <a href={academyWebsite} target="_blank" rel="noreferrer" className="kp-btn kp-btn-ghost kp-btn-sm">
              Official Academy Website ↗
            </a>
          )}
          {joinCode && (
            <span className="kp-badge kp-badge-gold" title="6-character academy join code">
              Code: <strong style={{ fontFamily: 'ui-monospace, Menlo, monospace', letterSpacing: '0.08em' }}>{joinCode}</strong>
            </span>
          )}
          {academyId && (
            <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" onClick={() => setTab('settings')}>
              + Invite / 48h Share Link
            </button>
          )}
        </div>
      }
    >
      <div className="kp-tabs" role="tablist">
        {[
          ['overview', 'Academy Overview'],
          ['roster', `Student Roster & Join Requests${pendingRequests.length ? ` (${pendingRequests.length})` : ''}`],
          ['settings', 'Academy Settings & Invites'],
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

      {tab === 'overview' && (
        <>
          {overviewState.loading && !overviewState.data && (
            <div className="kp-card"><p className="kp-muted">Loading coach overview…</p></div>
          )}
          {overviewState.error && <div className="kp-error" role="alert">{overviewState.error.message}</div>}

          <div className="kp-grid-4" style={{ marginBottom: 18 }}>
            <div className="kp-stat">
              <div className="kp-stat-top">
                <div className="kp-stat-label">Academy Name</div>
                <span className="kp-stat-icon" aria-hidden="true">🏛</span>
              </div>
              <div className="kp-stat-val" style={{ fontSize: 20 }}>{academyName}</div>
              <div className="kp-stat-sub">Enterprise tenant</div>
            </div>
            <div className="kp-stat">
              <div className="kp-stat-top">
                <div className="kp-stat-label">Enrolled Students</div>
                <span className="kp-stat-icon gold" aria-hidden="true">♞</span>
              </div>
              <div className="kp-stat-val">{totalStudents}</div>
              <div className="kp-stat-sub">{pendingRequests.length} pending request{pendingRequests.length === 1 ? '' : 's'}</div>
            </div>
            <div className="kp-stat">
              <div className="kp-stat-top">
                <div className="kp-stat-label">Total Scanned / Entered Games</div>
                <span className="kp-stat-icon navy" aria-hidden="true">♟</span>
              </div>
              <div className="kp-stat-val">{totalGames}</div>
              <div className="kp-stat-sub">Across academy roster</div>
            </div>
            <div className="kp-stat">
              <div className="kp-stat-top">
                <div className="kp-stat-label">Academy Average Accuracy</div>
                <span className="kp-stat-icon" aria-hidden="true">🎯</span>
              </div>
              <div className="kp-stat-val">{avgAccuracy != null ? `${Number(avgAccuracy).toFixed(1)}%` : '—'}</div>
              <div className="kp-stat-sub">Stockfish analyzed games</div>
            </div>
          </div>

          <section className="kp-card">
            <div className="kp-card-head">
              <div>
                <h2 className="kp-h2">Student Performance Overview</h2>
                <p className="kp-hint">Detailed breakdown of games entered, overall accuracy, game phases, and White/Black splits</p>
              </div>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadOverview}>
                Refresh
              </button>
            </div>

            {overviewStudents.length === 0 ? (
              <div className="kp-empty-state">
                <div className="kp-empty-icon">♟</div>
                <p className="kp-muted">No students on your roster yet. Generate a 48h share link to onboard players.</p>
              </div>
            ) : (
              <div className="kp-table-wrap">
                <table className="kp-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Games (Reviewed)</th>
                      <th>Overall Acc</th>
                      <th>Opening</th>
                      <th>Middlegame</th>
                      <th>Endgame</th>
                      <th>White</th>
                      <th>Black</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overviewStudents.map((s) => {
                      const sid = s.student_id || s.id || s._id;
                      const name = s.student_name || s.name || s.email;
                      const gamesCount = s.games_count ?? s.total_games ?? 0;
                      const revCount = s.reviewed_count ?? s.analyzed_games ?? 0;
                      const accObj = typeof s.accuracy === 'object' && s.accuracy !== null ? s.accuracy : null;
                      const overallAcc = accObj ? accObj.overall : (s.overall_accuracy ?? s.avg_accuracy ?? s.accuracy);
                      const opAcc = accObj?.opening ?? s.opening_accuracy ?? s.opening ?? s.phase_accuracy?.opening;
                      const midAcc = accObj?.middlegame ?? s.middlegame_accuracy ?? s.middlegame ?? s.phase_accuracy?.middlegame;
                      const endAcc = accObj?.endgame ?? s.endgame_accuracy ?? s.endgame ?? s.phase_accuracy?.endgame;
                      const wGames = accObj?.white?.games ?? s.white_games ?? s.as_white?.games;
                      const wAcc = accObj?.white?.accuracy ?? s.white_accuracy ?? s.as_white?.accuracy;
                      const bGames = accObj?.black?.games ?? s.black_games ?? s.as_black?.games;
                      const bAcc = accObj?.black?.accuracy ?? s.black_accuracy ?? s.as_black?.accuracy;

                      return (
                        <tr key={sid}>
                          <td>
                            <div className="kp-student-cell">
                              <span className="kp-student-avatar">{getInitials(name, s.email)}</span>
                              <div>
                                <button
                                  type="button"
                                  className="bb-linkbtn"
                                  style={{ fontWeight: 700, textAlign: 'left' }}
                                  onClick={() => setModal({ type: 'games', student: s })}
                                >
                                  {name}
                                </button>
                                {s.email && <div className="kp-hint">{s.email}</div>}
                              </div>
                            </div>
                          </td>
                          <td>
                            <b>{gamesCount}</b> <span className="kp-hint">({revCount})</span>
                          </td>
                          <td>
                            {overallAcc != null ? (
                              <span className={`kp-badge ${accuracyBadgeClass(overallAcc)}`}>{fmtAcc(overallAcc)}</span>
                            ) : '—'}
                          </td>
                          <td>{fmtAcc(opAcc)}</td>
                          <td>{fmtAcc(midAcc)}</td>
                          <td>{fmtAcc(endAcc)}</td>
                          <td className="kp-hint">
                            {wAcc != null ? `${fmtAcc(wAcc)}` : '—'}
                            {wGames != null ? ` (${wGames}g)` : ''}
                          </td>
                          <td className="kp-hint">
                            {bAcc != null ? `${fmtAcc(bAcc)}` : '—'}
                            {bGames != null ? ` (${bGames}g)` : ''}
                          </td>
                          <td>
                            <div className="kp-row" style={{ gap: 6 }}>
                              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setModal({ type: 'games', student: s })}>
                                Games
                              </button>
                              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setModal({ type: 'add_game', student: s })}>
                                + Add
                              </button>
                              <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" onClick={() => setModal({ type: 'insights', student: s })}>
                                Insights
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {tab === 'roster' && (
        <>
          {/* Pending Join Requests */}
          <section className="kp-card">
            <div className="kp-card-head">
              <div>
                <h2 className="kp-h2">Pending Join Requests ({pendingRequests.length})</h2>
                <p className="kp-hint">Students who requested to join via your 48-hour invite link or academy code</p>
              </div>
              <div className="kp-row">
                {pendingRequests.length > 0 && (
                  <button
                    type="button"
                    className="kp-btn kp-btn-primary kp-btn-sm"
                    disabled={reqBusyId === 'all'}
                    onClick={() =>
                      processRequests(
                        pendingRequests.map((r) => r.request_id || r.id || r._id).filter(Boolean),
                        'approve',
                        'all',
                      )
                    }
                  >
                    {reqBusyId === 'all' ? 'Approving…' : 'Approve All'}
                  </button>
                )}
                {academyId && (
                  <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => loadRequests(academyId)}>
                    Refresh
                  </button>
                )}
              </div>
            </div>

            {reqError && <div className="kp-error" role="alert">{reqError}</div>}
            {requestsState.loading && !requestsState.data && <p className="kp-muted">Loading join requests…</p>}
            {requestsState.error && <div className="kp-error" role="alert">{requestsState.error.message}</div>}

            {!requestsState.loading && !requestsState.error && joinRequests.length === 0 && (
              <p className="kp-muted">No pending join requests right now.</p>
            )}

            {joinRequests.length > 0 && (
              <div>
                {joinRequests.map((r) => {
                  const rid = r.request_id || r.id || r._id;
                  const status = String(r.status || 'pending').toLowerCase();
                  const name = r.user_name || r.student_name || r.name || r.user_email || r.email;
                  const email = r.user_email || r.email;
                  const pic = r.user_picture || r.picture;
                  return (
                    <div key={rid} className="kp-list-row">
                      <div className="kp-student-cell">
                        {pic ? (
                          <img src={pic} alt="" className="kp-avatar" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="kp-student-avatar">{getInitials(name, email)}</span>
                        )}
                        <div>
                          <div className="kp-row" style={{ gap: 8 }}>
                            <strong>{name}</strong>
                            <span className={`kp-badge ${status === 'approved' ? 'kp-badge-good' : status === 'rejected' ? 'kp-badge-bad' : 'kp-badge-warn'}`}>
                              {status}
                            </span>
                          </div>
                          <div className="kp-hint" style={{ marginTop: 4 }}>
                            {[email, r.level && `Level: ${r.level}`, r.batch && `Batch: ${r.batch}`, r.dob && `DOB: ${r.dob}`]
                              .filter(Boolean)
                              .join(' · ')}
                          </div>
                        </div>
                      </div>
                      {status === 'pending' && (
                        <div className="kp-row">
                          <button
                            type="button"
                            className="kp-btn kp-btn-primary kp-btn-sm"
                            disabled={reqBusyId === rid}
                            onClick={() => processRequests([rid], 'approve', rid)}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="kp-btn kp-btn-danger kp-btn-sm"
                            disabled={reqBusyId === rid}
                            onClick={() => processRequests([rid], 'reject', rid)}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Student Roster Cards with 6 Action Buttons */}
          <section className="kp-card">
            <div className="kp-card-head">
              <div>
                <h2 className="kp-h2">Student Roster &amp; Insights</h2>
                <p className="kp-hint">Inspect performance, launch games onto chessboard, assign homework, and manage profiles</p>
              </div>
              <div className="kp-row">
                {batches.length > 0 && (
                  <select className="kp-select" style={{ width: 'auto' }} value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)} aria-label="Filter by batch">
                    <option value="">All Batches</option>
                    {batches.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                )}
                {levels.length > 0 && (
                  <select className="kp-select" style={{ width: 'auto' }} value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} aria-label="Filter by level">
                    <option value="">All Levels</option>
                    {levels.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                )}
                <select className="kp-select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
                  <option value="">All Statuses</option>
                  {statuses.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
                <input
                  type="search"
                  className="kp-input"
                  style={{ width: 210 }}
                  placeholder="Search student…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadStudents}>
                  Refresh
                </button>
              </div>
            </div>

            {rosterMsg && <div className="kp-note kp-note-good">{rosterMsg}</div>}
            {studentsState.loading && !studentsState.data && <p className="kp-muted">Loading roster…</p>}
            {studentsState.error && <div className="kp-error" role="alert">{studentsState.error.message}</div>}

            {!studentsState.loading && !studentsState.error && filteredStudents.length === 0 && (
              <p className="kp-muted">No matching students found.</p>
            )}

            {filteredStudents.length > 0 && (
              <div className="kp-grid-3">
                {filteredStudents.map((s) => {
                  const sid = s.student_id || s.id || s._id;
                  const name = s.student_name || s.name || s.email || 'Unnamed student';
                  const acc = s.avg_accuracy ?? s.average_accuracy ?? s.accuracy;
                  const notesArr = Array.isArray(s.coach_notes) ? s.coach_notes : [];
                  const latestNote = notesArr[0]?.text || notesArr[0]?.note || (typeof s.coach_notes === 'string' ? s.coach_notes : null);
                  const stStatus = String(s.status || 'active').toLowerCase();

                  return (
                    <article key={sid} style={{ border: '1px solid #DFE5E4', borderRadius: 16, padding: 16, background: '#FAFBFB', display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div className="kp-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div className="kp-student-cell">
                          {s.picture ? (
                            <img src={s.picture} alt="" className="kp-avatar" referrerPolicy="no-referrer" />
                          ) : (
                            <span className="kp-student-avatar">{getInitials(name, s.email)}</span>
                          )}
                          <div>
                            <Link to={`/coach/students/${encodeURIComponent(sid)}`} style={{ fontWeight: 800, fontSize: 15 }}>
                              {name}
                            </Link>
                            {s.email && <div className="kp-hint">{s.email}</div>}
                          </div>
                        </div>
                        <span className={`kp-badge ${stStatus === 'active' ? 'kp-badge-good' : 'kp-badge-bad'}`}>
                          {stStatus}
                        </span>
                      </div>

                      <div className="kp-row" style={{ gap: 6 }}>
                        {s.batch && <span className="kp-badge kp-badge-info">{s.batch}</span>}
                        {s.level && <span className="kp-badge kp-badge-gold">{s.level}</span>}
                        {s.dob && <span className="kp-hint">{s.dob}</span>}
                      </div>

                      <div className="kp-grid-3" style={{ gap: 8 }}>
                        <div style={{ background: '#fff', border: '1px solid #E4E8E7', borderRadius: 10, padding: '8px 10px' }}>
                          <div className="kp-hint">Games</div>
                          <b>{s.games_count ?? s.total_games ?? '—'}</b>
                        </div>
                        <div style={{ background: '#fff', border: '1px solid #E4E8E7', borderRadius: 10, padding: '8px 10px' }}>
                          <div className="kp-hint">Analyzed</div>
                          <b>{s.reviewed_count ?? s.analyzed_games ?? '—'}</b>
                        </div>
                        <div style={{ background: '#fff', border: '1px solid #E4E8E7', borderRadius: 10, padding: '8px 10px' }}>
                          <div className="kp-hint">Accuracy</div>
                          <b>{acc != null ? fmtAcc(acc) : '—'}</b>
                        </div>
                      </div>

                      {latestNote && (
                        <div className="kp-note kp-note-info" style={{ margin: 0, padding: '8px 10px', fontSize: 12.5 }}>
                          {latestNote}
                        </div>
                      )}

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6, marginTop: 'auto' }}>
                        <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setModal({ type: 'games', student: s })}>
                          Games ({s.games_count ?? s.total_games ?? 0})
                        </button>
                        <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setModal({ type: 'insights', student: s })}>
                          Insights
                        </button>
                        <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setModal({ type: 'progress', student: s })}>
                          Tactical Progress
                        </button>
                        <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" onClick={() => setModal({ type: 'assign', student: s })}>
                          Assign Homework
                        </button>
                        <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setModal({ type: 'add_game', student: s })}>
                          + Add Game
                        </button>
                        <button type="button" className="kp-btn kp-btn-dark kp-btn-sm" onClick={() => setModal({ type: 'edit', student: s })}>
                          Edit Student &amp; Notes
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      {tab === 'settings' && (
        <div className="kp-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <section className="kp-card kp-card-dark" style={{ marginBottom: 0 }}>
              <div className="kp-eyebrow">Recommended</div>
              <h2 className="kp-h2">48-Hour Shareable Invite Link</h2>
              <p className="kp-muted" style={{ marginBottom: 16 }}>
                Share one link in your WhatsApp group or batch chat. Students open it, sign in with Google, and submit
                their profile into your Join Requests queue.
              </p>
              <button
                type="button"
                className="kp-btn kp-btn-gold"
                disabled={!academyId || shareBusy}
                onClick={generateShareLink}
              >
                {shareBusy ? 'Generating…' : shareLinkData ? 'Generate new 48h Share Link' : 'Generate 48h Share Link'}
              </button>
              {shareError && <div className="kp-error" role="alert">{shareError}</div>}
              {shareLinkData?.share_url && (
                <div style={{ marginTop: 16 }}>
                  <CopyField value={shareLinkData.share_url} label="48h Share Link" />
                  {shareLinkData.expires_at && (
                    <p className="kp-hint" style={{ marginTop: 6 }}>
                      Expires {new Date(shareLinkData.expires_at).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </section>

            <section className="kp-card" style={{ marginBottom: 0 }}>
              <h2 className="kp-h2">Pre-approve / Add by email</h2>
              <div className="kp-note kp-note-info" style={{ marginBottom: 14 }}>
                <strong>Note:</strong> Pre-approving saves a pending invite and generates a copyable{' '}
                <code>invite_link</code> — it does <strong>not</strong> send an email automatically. Share the copyable
                link below directly (or use the 48h share link).
              </div>

              {inviteError && <div className="kp-error" role="alert">{inviteError}</div>}

              <form onSubmit={submitSingleInvite} style={{ marginBottom: 20 }}>
                <div className="kp-grid-2">
                  <label className="kp-field">
                    <span className="kp-label">Email address</span>
                    <input
                      type="email"
                      className="kp-input"
                      value={singleEmail}
                      onChange={(e) => setSingleEmail(e.target.value)}
                      placeholder="player@example.com"
                      required
                    />
                  </label>
                  <label className="kp-field">
                    <span className="kp-label">Role</span>
                    <select className="kp-select" value={singleRole} onChange={(e) => setSingleRole(e.target.value)}>
                      <option value="player">Player / Student</option>
                      <option value="coach">Coach</option>
                    </select>
                  </label>
                </div>
                <button type="submit" className="kp-btn kp-btn-dark kp-btn-sm" disabled={!academyId || inviteBusy}>
                  {inviteBusy ? 'Saving…' : 'Pre-approve & get link'}
                </button>
              </form>

              <form onSubmit={submitBulkInvite}>
                <label className="kp-field">
                  <span className="kp-label">Bulk pre-approve players (comma or newline separated)</span>
                  <textarea
                    rows={3}
                    className="kp-textarea"
                    value={bulkEmails}
                    onChange={(e) => setBulkEmails(e.target.value)}
                    placeholder={'student1@example.com\nstudent2@example.com'}
                  />
                </label>
                <button type="submit" className="kp-btn kp-btn-ghost kp-btn-sm" disabled={!academyId || inviteBusy || !bulkEmails.trim()}>
                  {inviteBusy ? 'Saving…' : 'Bulk pre-approve & generate links'}
                </button>
              </form>

              {inviteResults.length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <h3 className="kp-h3">Generated Invite Links</h3>
                  {inviteResults.map((item, idx) => (
                    <div key={`${item.email}-${idx}`} style={{ marginBottom: 10 }}>
                      <div className="kp-hint" style={{ marginBottom: 4 }}>
                        <strong>{item.email}</strong>
                        {item.role ? ` (${item.role})` : ''}
                        {item.status ? ` · ${item.status}` : ''}
                      </div>
                      {item.invite_link ? (
                        <CopyField value={item.invite_link} label={`Invite link for ${item.email}`} />
                      ) : (
                        <p className="kp-hint">Pre-approved (no invite_link returned)</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <form className="kp-card" style={{ marginBottom: 0, alignSelf: 'start' }} onSubmit={saveAcademySettings}>
            <div className="kp-card-head">
              <div>
                <h2 className="kp-h2">Academy Details &amp; Settings</h2>
                <p className="kp-hint">Update your academy branding, contact details, and location</p>
              </div>
              {academyState.loading && <span className="kp-hint">Loading…</span>}
            </div>

            {academyState.error && <div className="kp-error" role="alert">{academyState.error.message}</div>}

            <label className="kp-field">
              <span className="kp-label">Academy Name *</span>
              <input
                type="text"
                className="kp-input"
                value={academyForm.name}
                onChange={(e) => setAcademyForm({ ...academyForm, name: e.target.value })}
                required
              />
            </label>

            <label className="kp-field">
              <span className="kp-label">Head Coach Email (Owner)</span>
              <input
                type="email"
                className="kp-input"
                value={academyForm.owner_email}
                onChange={(e) => setAcademyForm({ ...academyForm, owner_email: e.target.value })}
              />
            </label>

            <div className="kp-grid-2">
              <label className="kp-field">
                <span className="kp-label">Contact Email</span>
                <input
                  type="email"
                  className="kp-input"
                  value={academyForm.contact_email}
                  onChange={(e) => setAcademyForm({ ...academyForm, contact_email: e.target.value })}
                />
              </label>
              <label className="kp-field">
                <span className="kp-label">Phone Number</span>
                <input
                  type="text"
                  className="kp-input"
                  value={academyForm.phone_number}
                  onChange={(e) => setAcademyForm({ ...academyForm, phone_number: e.target.value })}
                />
              </label>
            </div>

            <label className="kp-field">
              <span className="kp-label">Academy Website URL</span>
              <input
                type="url"
                className="kp-input"
                value={academyForm.website}
                onChange={(e) => setAcademyForm({ ...academyForm, website: e.target.value })}
                placeholder="https://..."
              />
            </label>

            <label className="kp-field">
              <span className="kp-label">Academy Location / Address</span>
              <input
                type="text"
                className="kp-input"
                value={academyForm.address}
                onChange={(e) => setAcademyForm({ ...academyForm, address: e.target.value })}
              />
            </label>

            <label className="kp-check">
              <input
                type="checkbox"
                checked={!!academyForm.is_active}
                onChange={(e) => setAcademyForm({ ...academyForm, is_active: e.target.checked })}
              />
              <span>Academy is active and accepting student registrations</span>
            </label>

            {academySaveMsg && <div className="kp-note kp-note-good">{academySaveMsg}</div>}
            {academySaveError && <div className="kp-error" role="alert">{academySaveError}</div>}

            <button type="submit" className="kp-btn kp-btn-primary" disabled={!academyId || academySaveBusy || !academyForm.name.trim()}>
              {academySaveBusy ? 'Saving…' : 'Update Academy Details'}
            </button>
          </form>
        </div>
      )}

      {/* 6 Student Action Modals */}
      {modal?.type === 'games' && (
        <StudentGamesModal
          student={modal.student}
          onClose={() => setModal(null)}
          onAddGame={() => setModal({ type: 'add_game', student: modal.student })}
        />
      )}
      {modal?.type === 'add_game' && (
        <AddGameModal
          student={modal.student}
          onClose={() => setModal(null)}
          onSaved={() => {
            setRosterMsg('Game added to student profile.');
            loadStudents();
            loadOverview();
          }}
        />
      )}
      {modal?.type === 'insights' && (
        <StudentInsightsModal
          student={modal.student}
          onClose={() => setModal(null)}
          onAssignHomework={() => setModal({ type: 'assign', student: modal.student })}
        />
      )}
      {modal?.type === 'progress' && (
        <TacticalProgressModal
          student={modal.student}
          onClose={() => setModal(null)}
          onOpenAssign={() => setModal({ type: 'assign', student: modal.student })}
        />
      )}
      {modal?.type === 'assign' && (
        <AssignHomeworkModal
          student={modal.student}
          onClose={() => setModal(null)}
          onAssigned={() => setRosterMsg('Homework assigned to student.')}
        />
      )}
      {modal?.type === 'edit' && (
        <EditStudentNotesModal
          student={modal.student}
          coaches={coaches}
          onClose={() => setModal(null)}
          onSaved={() => {
            setRosterMsg('Student details updated.');
            loadStudents();
          }}
          onRemoved={() => {
            setRosterMsg('Student removed from academy.');
            loadStudents();
            loadOverview();
          }}
        />
      )}
    </AppShell>
  );
}
