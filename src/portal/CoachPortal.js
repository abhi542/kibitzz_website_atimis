import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { portalApi } from './apiClient';
import { useAuth } from './AuthContext';
import AppShell from './AppShell';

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
  const [tab, setTab] = useState('overview');

  const [overviewState, setOverviewState] = useState({ loading: true, data: null, error: null });
  const [studentsState, setStudentsState] = useState({ loading: true, data: null, error: null });
  const [requestsState, setRequestsState] = useState({ loading: false, data: null, error: null });

  const [search, setSearch] = useState('');
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState({ student_name: '', batch: '', level: '', coach_id: '' });
  const [rosterMsg, setRosterMsg] = useState(null);
  const [rosterError, setRosterError] = useState(null);
  const [rosterBusy, setRosterBusy] = useState(false);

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
    document.title = 'Coach Portal | Kibitzz';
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

  const loadRequests = useCallback(
    (aid) => {
      if (!aid) return;
      setRequestsState((s) => ({ ...s, loading: true, error: null }));
      portalApi
        .get(`/api/enterprise/academy/${encodeURIComponent(aid)}/requests`)
        .then((data) => setRequestsState({ loading: false, data, error: null }))
        .catch((error) => setRequestsState({ loading: false, data: null, error }));
    },
    [],
  );

  useEffect(() => {
    loadOverview();
    loadStudents();
  }, [loadOverview, loadStudents]);

  useEffect(() => {
    if (academyId) loadRequests(academyId);
  }, [academyId, loadRequests]);

  const ov = overviewState.data || {};
  const students = Array.isArray(studentsState.data)
    ? studentsState.data
    : studentsState.data?.students || studentsState.data?.items || [];
  const coaches = ov.coaches || studentsState.data?.coaches || [];
  const joinRequests = Array.isArray(requestsState.data)
    ? requestsState.data
    : requestsState.data?.requests || requestsState.data?.items || [];
  const pendingRequests = joinRequests.filter((r) => !r.status || String(r.status).toLowerCase() === 'pending');

  const filteredStudents = students.filter((s) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(s.student_name || s.name || '').toLowerCase().includes(q) ||
      String(s.email || '').toLowerCase().includes(q) ||
      String(s.batch || '').toLowerCase().includes(q) ||
      String(s.level || '').toLowerCase().includes(q)
    );
  });

  const openEdit = (st) => {
    setEditingStudent(st);
    setEditForm({
      student_name: st.student_name || st.name || '',
      batch: st.batch || '',
      level: st.level || '',
      coach_id: st.coach_id || '',
    });
    setRosterError(null);
    setRosterMsg(null);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    const sid = editingStudent.student_id || editingStudent.id || editingStudent._id;
    setRosterBusy(true);
    setRosterError(null);
    try {
      await portalApi.put(`/api/coach/students/${encodeURIComponent(sid)}`, {
        student_name: editForm.student_name.trim() || undefined,
        name: editForm.student_name.trim() || undefined,
        batch: editForm.batch.trim(),
        level: editForm.level.trim(),
      });
      if (editForm.coach_id && editForm.coach_id !== (editingStudent.coach_id || '')) {
        await portalApi.post(`/api/enterprise/user/${encodeURIComponent(sid)}/assign_coach`, {
          coach_id: editForm.coach_id,
        });
      }
      setEditingStudent(null);
      setRosterMsg('Student details updated.');
      loadStudents();
    } catch (err) {
      setRosterError(err?.message || 'Failed to update student.');
    } finally {
      setRosterBusy(false);
    }
  };

  const removeStudent = async (st) => {
    const sid = st.student_id || st.id || st._id;
    const label = st.student_name || st.name || st.email || 'this student';
    if (!window.confirm(`Remove ${label} from your roster?`)) return;
    setRosterError(null);
    setRosterMsg(null);
    try {
      await portalApi.del(`/api/coach/students/${encodeURIComponent(sid)}`);
      setRosterMsg(`Removed ${label}.`);
      loadStudents();
      loadOverview();
    } catch (err) {
      setRosterError(err?.message || 'Could not remove student.');
    }
  };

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
      const res = await portalApi.post(`/api/enterprise/academy/${encodeURIComponent(academyId)}/invite`, {
        email: singleEmail.trim(),
        role: singleRole,
      });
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

  const processRequest = async (reqItem, action) => {
    if (!academyId) return;
    const requestId = reqItem.request_id || reqItem.id || reqItem._id;
    setReqBusyId(requestId);
    setReqError(null);
    try {
      await portalApi.post(`/api/enterprise/academy/${encodeURIComponent(academyId)}/requests/process`, {
        request_id: requestId,
        action,
        approve: action === 'approve',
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

  const academyName = ov.academy_name || ov.academy?.name || 'Academy Coach Portal';

  return (
    <AppShell
      title={academyName}
      subtitle="Manage your student roster, review performance report cards, and onboard new players."
      actions={
        academyId && (
          <button type="button" className="kp-btn kp-btn-primary kp-btn-sm" onClick={() => setTab('invites')}>
            + Invite / 48h Share Link
          </button>
        )
      }
    >
      <div className="kp-tabs" role="tablist">
        {[
          ['overview', 'Overview'],
          ['roster', `Roster (${students.length})`],
          ['requests', `Join Requests${pendingRequests.length ? ` (${pendingRequests.length})` : ''}`],
          ['invites', 'Share Link & Pre-approve'],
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
              <div className="kp-stat-label">Students</div>
              <div className="kp-stat-val">{ov.student_count ?? ov.total_students ?? students.length}</div>
              <div className="kp-stat-sub">Active roster</div>
            </div>
            <div className="kp-stat">
              <div className="kp-stat-label">Pending Requests</div>
              <div className="kp-stat-val">{ov.pending_requests ?? pendingRequests.length}</div>
              <div className="kp-stat-sub">
                <button type="button" className="bb-linkbtn" onClick={() => setTab('requests')}>
                  Review requests →
                </button>
              </div>
            </div>
            <div className="kp-stat">
              <div className="kp-stat-label">Games Reviewed</div>
              <div className="kp-stat-val">{ov.total_games ?? ov.games_reviewed ?? '—'}</div>
              <div className="kp-stat-sub">Across academy students</div>
            </div>
            <div className="kp-stat">
              <div className="kp-stat-label">Academy Join Code</div>
              <div className="kp-stat-val" style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 24 }}>
                {ov.join_code || ov.academy?.join_code || '—'}
              </div>
              <div className="kp-stat-sub">6-character player code</div>
            </div>
          </div>

          <div className="kp-grid-2">
            <section className="kp-card">
              <div className="kp-card-head">
                <div>
                  <h2 className="kp-h2">Recent Students</h2>
                  <p className="kp-hint">Click any student to open their 30-day Report Card</p>
                </div>
                <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setTab('roster')}>
                  All students
                </button>
              </div>
              {students.length === 0 ? (
                <p className="kp-muted">No students on your roster yet. Share your 48h invite link to onboard players.</p>
              ) : (
                <div>
                  {students.slice(0, 6).map((s) => {
                    const sid = s.student_id || s.id || s._id;
                    return (
                      <div key={sid} className="kp-list-row">
                        <div>
                          <Link to={`/coach/students/${encodeURIComponent(sid)}`} style={{ fontWeight: 700 }}>
                            {s.student_name || s.name || s.email}
                          </Link>
                          <div className="kp-hint">
                            {[s.batch, s.level, s.games_count != null && `${s.games_count} games`].filter(Boolean).join(' · ') || 'Academy student'}
                          </div>
                        </div>
                        <Link to={`/coach/students/${encodeURIComponent(sid)}`} className="kp-btn kp-btn-ghost kp-btn-sm">
                          Report Card →
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="kp-card">
              <h2 className="kp-h2">Quick Onboarding</h2>
              <p className="kp-muted" style={{ marginBottom: 14 }}>
                The fastest way to add students is a 48-hour share link — players sign in with Google, fill in their
                name, batch, and level, and appear in Join Requests.
              </p>
              <div className="kp-row">
                <button
                  type="button"
                  className="kp-btn kp-btn-primary"
                  disabled={!academyId || shareBusy}
                  onClick={generateShareLink}
                >
                  {shareBusy ? 'Generating…' : 'Generate 48h Share Link'}
                </button>
                <button type="button" className="kp-btn kp-btn-ghost" onClick={() => setTab('invites')}>
                  Pre-approve by email
                </button>
              </div>
              {shareError && <div className="kp-error" role="alert">{shareError}</div>}
              {shareLinkData?.share_url && (
                <div style={{ marginTop: 14 }}>
                  <p className="kp-hint" style={{ marginBottom: 6 }}>Share this 48h link with students or parents:</p>
                  <CopyField value={shareLinkData.share_url} label="48h Share Link" />
                </div>
              )}
            </section>
          </div>
        </>
      )}

      {tab === 'roster' && (
        <section className="kp-card">
          <div className="kp-card-head">
            <div>
              <h2 className="kp-h2">Student Roster</h2>
              <p className="kp-hint">View report cards, edit batch/level, assign coaches, or remove students</p>
            </div>
            <div className="kp-row">
              <input
                type="search"
                className="kp-input"
                style={{ width: 240 }}
                placeholder="Search name, email, batch…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={loadStudents}>
                Refresh
              </button>
            </div>
          </div>

          {rosterMsg && <div className="kp-note kp-note-good">{rosterMsg}</div>}
          {rosterError && <div className="kp-error" role="alert">{rosterError}</div>}
          {studentsState.loading && !studentsState.data && <p className="kp-muted">Loading roster…</p>}
          {studentsState.error && <div className="kp-error" role="alert">{studentsState.error.message}</div>}

          {!studentsState.loading && !studentsState.error && filteredStudents.length === 0 && (
            <p className="kp-muted">No matching students found.</p>
          )}

          {filteredStudents.length > 0 && (
            <div className="kp-table-wrap">
              <table className="kp-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Batch</th>
                    <th>Level</th>
                    <th>Games</th>
                    <th>Avg Accuracy</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((s) => {
                    const sid = s.student_id || s.id || s._id;
                    const acc = s.avg_accuracy ?? s.average_accuracy ?? s.accuracy;
                    return (
                      <tr key={sid}>
                        <td>
                          <Link to={`/coach/students/${encodeURIComponent(sid)}`} style={{ fontWeight: 700 }}>
                            {s.student_name || s.name || s.email || 'Unnamed student'}
                          </Link>
                          {s.email && <div className="kp-hint">{s.email}</div>}
                        </td>
                        <td>{s.batch || '—'}</td>
                        <td>{s.level || '—'}</td>
                        <td>{s.games_count ?? s.reviewed_games ?? '—'}</td>
                        <td>{acc != null ? `${Number(acc).toFixed(1)}%` : '—'}</td>
                        <td>
                          <div className="kp-row" style={{ gap: 6 }}>
                            <Link to={`/coach/students/${encodeURIComponent(sid)}`} className="kp-btn kp-btn-primary kp-btn-sm">
                              Report Card
                            </Link>
                            <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => openEdit(s)}>
                              Edit
                            </button>
                            <button type="button" className="kp-btn kp-btn-danger kp-btn-sm" onClick={() => removeStudent(s)}>
                              Remove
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
      )}

      {tab === 'requests' && (
        <section className="kp-card">
          <div className="kp-card-head">
            <div>
              <h2 className="kp-h2">Pending Join Requests</h2>
              <p className="kp-hint">Students who submitted their details via your 48h share link or join code</p>
            </div>
            {academyId && (
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => loadRequests(academyId)}>
                Refresh
              </button>
            )}
          </div>

          {reqError && <div className="kp-error" role="alert">{reqError}</div>}
          {requestsState.loading && !requestsState.data && <p className="kp-muted">Loading join requests…</p>}
          {requestsState.error && <div className="kp-error" role="alert">{requestsState.error.message}</div>}

          {!requestsState.loading && !requestsState.error && joinRequests.length === 0 && (
            <p className="kp-muted">No join requests right now.</p>
          )}

          {joinRequests.length > 0 && (
            <div>
              {joinRequests.map((r) => {
                const rid = r.request_id || r.id || r._id;
                const status = String(r.status || 'pending').toLowerCase();
                return (
                  <div key={rid} className="kp-list-row">
                    <div>
                      <div className="kp-row" style={{ gap: 8 }}>
                        <strong>{r.student_name || r.name || r.email}</strong>
                        <span className={`kp-badge ${status === 'approved' ? 'kp-badge-good' : status === 'rejected' ? 'kp-badge-bad' : 'kp-badge-warn'}`}>
                          {status}
                        </span>
                      </div>
                      <div className="kp-hint" style={{ marginTop: 4 }}>
                        {[r.email, r.level && `Level: ${r.level}`, r.batch && `Batch: ${r.batch}`, r.dob && `DOB: ${r.dob}`]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </div>
                    {status === 'pending' && (
                      <div className="kp-row">
                        <button
                          type="button"
                          className="kp-btn kp-btn-primary kp-btn-sm"
                          disabled={reqBusyId === rid}
                          onClick={() => processRequest(r, 'approve')}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="kp-btn kp-btn-danger kp-btn-sm"
                          disabled={reqBusyId === rid}
                          onClick={() => processRequest(r, 'reject')}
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
      )}

      {tab === 'invites' && (
        <div className="kp-grid-2">
          <section className="kp-card">
            <div className="kp-eyebrow">Recommended</div>
            <h2 className="kp-h2">48-Hour Academy Share Link</h2>
            <p className="kp-muted" style={{ marginBottom: 14 }}>
              Share one link in your WhatsApp group or batch chat. Anyone who signs in with Google can submit their
              student details for your approval.
            </p>
            <button
              type="button"
              className="kp-btn kp-btn-primary"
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

          <section className="kp-card">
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
      )}

      {editingStudent && (
        <div className="kp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setEditingStudent(null)}>
          <form className="kp-modal" role="dialog" aria-modal="true" onSubmit={saveEdit}>
            <div className="kp-card-head">
              <h2 className="kp-h2">Edit Student</h2>
              <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={() => setEditingStudent(null)}>
                Close
              </button>
            </div>
            <label className="kp-field">
              <span className="kp-label">Student name</span>
              <input
                type="text"
                className="kp-input"
                value={editForm.student_name}
                onChange={(e) => setEditForm({ ...editForm, student_name: e.target.value })}
              />
            </label>
            <div className="kp-grid-2">
              <label className="kp-field">
                <span className="kp-label">Batch</span>
                <input
                  type="text"
                  className="kp-input"
                  value={editForm.batch}
                  onChange={(e) => setEditForm({ ...editForm, batch: e.target.value })}
                />
              </label>
              <label className="kp-field">
                <span className="kp-label">Level</span>
                <input
                  type="text"
                  className="kp-input"
                  value={editForm.level}
                  onChange={(e) => setEditForm({ ...editForm, level: e.target.value })}
                />
              </label>
            </div>
            <label className="kp-field">
              <span className="kp-label">Assign Coach ID {coaches.length > 0 ? '' : '(optional)'}</span>
              {coaches.length > 0 ? (
                <select
                  className="kp-select"
                  value={editForm.coach_id}
                  onChange={(e) => setEditForm({ ...editForm, coach_id: e.target.value })}
                >
                  <option value="">Keep current</option>
                  {coaches.map((c) => {
                    const cid = c.coach_id || c.id || c._id;
                    return (
                      <option key={cid} value={cid}>
                        {c.name || c.email}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <input
                  type="text"
                  className="kp-input"
                  value={editForm.coach_id}
                  onChange={(e) => setEditForm({ ...editForm, coach_id: e.target.value })}
                  placeholder="Enter coach user ID to reassign"
                />
              )}
            </label>
            {rosterError && <div className="kp-error" role="alert">{rosterError}</div>}
            <div className="kp-row" style={{ marginTop: 14 }}>
              <button type="submit" className="kp-btn kp-btn-primary" disabled={rosterBusy}>
                {rosterBusy ? 'Saving…' : 'Save changes'}
              </button>
              <button type="button" className="kp-btn kp-btn-ghost" onClick={() => setEditingStudent(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

