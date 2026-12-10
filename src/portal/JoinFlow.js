import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { portalApi } from './apiClient';
import { GoogleSignInButton, TermsGate, useAuth } from './AuthContext';
import AppShell from './AppShell';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Tournament', 'Rated'];

export function ShareJoinPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [linkState, setLinkState] = useState({ loading: true, data: null, error: null });
  const [form, setForm] = useState({
    student_name: '',
    dob: '',
    level: 'Intermediate',
    batch: '',
  });
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [joined, setJoined] = useState(null);

  useEffect(() => {
    document.title = 'Join Academy | Kibitzz';
  }, []);

  useEffect(() => {
    if (!token) {
      setLinkState({ loading: false, data: null, error: { status: 400, message: 'No share link token was provided.' } });
      return;
    }
    let active = true;
    setLinkState({ loading: true, data: null, error: null });
    portalApi
      .get(`/api/enterprise/academy/share_link/${encodeURIComponent(token)}`, { auth: false })
      .then((data) => {
        if (active) setLinkState({ loading: false, data, error: null });
      })
      .catch((err) => {
        if (active) setLinkState({ loading: false, data: null, error: err });
      });
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (user?.name && !form.student_name) {
      setForm((prev) => ({ ...prev, student_name: user.name }));
    }
  }, [user, form.student_name]);

  const set = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }));

  const handleJoin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setSubmitError(null);
    try {
      const payload = {
        student_name: form.student_name.trim(),
        dob: form.dob || undefined,
        level: form.level.trim() || undefined,
        batch: form.batch.trim() || undefined,
      };
      const res = await portalApi.post(
        `/api/enterprise/academy/share_link/${encodeURIComponent(token)}/join`,
        payload,
      );
      setJoined(res || { status: 'submitted' });
      refreshUser().catch(() => {});
    } catch (err) {
      setSubmitError(err?.message || 'Could not submit your academy join request.');
    } finally {
      setBusy(false);
    }
  };

  const academyName = linkState.data?.academy_name || linkState.data?.academy?.name || 'Academy';
  const expiredOrInvalid = linkState.error?.status === 410 || linkState.error?.status === 404;

  return (
    <AppShell eyebrow="Academy Share Link" title="Join Academy" subtitle="Complete your registration using your coach's 48-hour share link.">
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        {linkState.loading && (
          <div className="kp-card">
            <p className="kp-muted">Validating academy share link…</p>
          </div>
        )}

        {!linkState.loading && linkState.error && (
          <div className="kp-card">
            <div className="kp-eyebrow">Share Link</div>
            <h2 className="kp-h2">
              {linkState.error.status === 410 ? 'This share link has expired' : 'Invalid share link'}
            </h2>
            <p className="kp-muted" style={{ marginBottom: 16 }}>
              {expiredOrInvalid
                ? 'This 48-hour academy invite link is expired or no longer valid. Please ask your coach for a fresh share link or a 6-character academy code.'
                : linkState.error.message}
            </p>
            <div className="kp-row">
              <Link to="/join" className="kp-btn kp-btn-primary">Enter 6-character code instead</Link>
              <Link to="/student" className="kp-btn kp-btn-ghost">Student Classroom</Link>
            </div>
          </div>
        )}

        {!linkState.loading && !linkState.error && (
          <>
            <div className="kp-card">
              <div className="kp-eyebrow">Academy Invite</div>
              <h2 className="kp-h2">{academyName}</h2>
              {linkState.data?.coach_name && (
                <p className="kp-muted">Coach: <strong>{linkState.data.coach_name}</strong></p>
              )}
              {linkState.data?.expires_at && (
                <p className="kp-hint" style={{ marginTop: 4 }}>
                  Link valid until {new Date(linkState.data.expires_at).toLocaleString()}
                </p>
              )}
            </div>

            {authLoading ? (
              <div className="kp-card"><p className="kp-muted">Checking sign-in status…</p></div>
            ) : !user ? (
              <div className="kp-card">
                <h3 className="kp-h3">Step 1: Sign in with Google</h3>
                <p className="kp-muted" style={{ marginBottom: 16 }}>
                  Sign in with your Google account so your games and progress are linked to {academyName}.
                </p>
                <GoogleSignInButton />
              </div>
            ) : !user.terms_accepted ? (
              <TermsGate />
            ) : joined ? (
              <div className="kp-card">
                <div className="kp-note kp-note-good">
                  <strong>Request submitted!</strong>{' '}
                  {joined.message || `Your details have been sent to ${academyName}.`}
                </div>
                <div className="kp-row" style={{ marginTop: 16 }}>
                  <button type="button" className="kp-btn kp-btn-primary" onClick={() => navigate('/student')}>
                    Go to Student Classroom
                  </button>
                </div>
              </div>
            ) : (
              <form className="kp-card" onSubmit={handleJoin}>
                <h3 className="kp-h3" style={{ marginBottom: 14 }}>Step 2: Student details</h3>

                <label className="kp-field">
                  <span className="kp-label">Student full name *</span>
                  <input
                    type="text"
                    className="kp-input"
                    value={form.student_name}
                    onChange={set('student_name')}
                    placeholder="e.g. Aarav Sharma"
                    required
                  />
                </label>

                <label className="kp-field">
                  <span className="kp-label">Date of birth</span>
                  <input
                    type="date"
                    className="kp-input"
                    value={form.dob}
                    onChange={set('dob')}
                  />
                </label>

                <div className="kp-grid-2">
                  <label className="kp-field">
                    <span className="kp-label">Playing level</span>
                    <select className="kp-select" value={form.level} onChange={set('level')}>
                      {LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>{lvl}</option>
                      ))}
                    </select>
                  </label>

                  <label className="kp-field">
                    <span className="kp-label">Batch / Group (optional)</span>
                    <input
                      type="text"
                      className="kp-input"
                      value={form.batch}
                      onChange={set('batch')}
                      placeholder="e.g. Evening U-13"
                    />
                  </label>
                </div>

                {submitError && <div className="kp-error" role="alert">{submitError}</div>}

                <div className="kp-row" style={{ marginTop: 12 }}>
                  <button type="submit" className="kp-btn kp-btn-primary" disabled={busy || !form.student_name.trim()}>
                    {busy ? 'Submitting…' : `Join ${academyName}`}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}

export function JoinPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const inviteToken = params.get('token') || '';
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [inviteState, setInviteState] = useState({
    loading: !!inviteToken,
    data: null,
    error: null,
  });
  const [acceptBusy, setAcceptBusy] = useState(false);
  const [acceptError, setAcceptError] = useState(null);
  const [accepted, setAccepted] = useState(null);

  const [joinCode, setJoinCode] = useState('');
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeError, setCodeError] = useState(null);
  const [codeJoined, setCodeJoined] = useState(null);

  useEffect(() => {
    document.title = 'Join Academy | Kibitzz';
  }, []);

  useEffect(() => {
    if (!inviteToken) {
      setInviteState({ loading: false, data: null, error: null });
      return;
    }
    let active = true;
    setInviteState({ loading: true, data: null, error: null });
    portalApi
      .get(`/api/enterprise/invite/${encodeURIComponent(inviteToken)}`, { auth: false })
      .then((data) => {
        if (active) setInviteState({ loading: false, data, error: null });
      })
      .catch((err) => {
        if (active) setInviteState({ loading: false, data: null, error: err });
      });
    return () => {
      active = false;
    };
  }, [inviteToken]);

  const acceptInvite = async () => {
    setAcceptBusy(true);
    setAcceptError(null);
    try {
      const res = await portalApi.post(`/api/enterprise/invite/${encodeURIComponent(inviteToken)}/accept`, {});
      setAccepted(res || { status: 'accepted' });
      await refreshUser().catch(() => {});
    } catch (err) {
      setAcceptError(err?.message || 'Could not accept this invite.');
    } finally {
      setAcceptBusy(false);
    }
  };

  const submitCode = async (e) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (!cleaned) return;
    setCodeBusy(true);
    setCodeError(null);
    try {
      const res = await portalApi.post('/api/enterprise/academy/join_by_code', {
        join_code: cleaned,
      });
      setCodeJoined(res || { status: 'joined' });
      await refreshUser().catch(() => {});
    } catch (err) {
      setCodeError(err?.message || 'Invalid or expired join code.');
    } finally {
      setCodeBusy(false);
    }
  };

  if (inviteToken) {
    const academyName = inviteState.data?.academy_name || inviteState.data?.academy?.name || 'Academy';
    return (
      <AppShell eyebrow="Academy Invite" title="Accept Academy Invite" subtitle="Review your pre-approved academy invitation below.">
        <div style={{ maxWidth: 540, margin: '0 auto' }}>
          {inviteState.loading && (
            <div className="kp-card"><p className="kp-muted">Inspecting invite token…</p></div>
          )}

          {!inviteState.loading && inviteState.error && (
            <div className="kp-card">
              <h2 className="kp-h2">Invite unavailable</h2>
              <p className="kp-muted" style={{ marginBottom: 16 }}>
                {inviteState.error.message || 'This invite link is invalid or has already been used.'}
              </p>
              <Link to="/join" className="kp-btn kp-btn-primary">Join with a 6-character code</Link>
            </div>
          )}

          {!inviteState.loading && !inviteState.error && (
            <div className="kp-card">
              <div className="kp-eyebrow">Academy Invitation</div>
              <h2 className="kp-h2">{academyName}</h2>
              {inviteState.data?.role && (
                <p className="kp-muted">Role: <strong style={{ textTransform: 'capitalize' }}>{inviteState.data.role}</strong></p>
              )}
              {inviteState.data?.email && (
                <p className="kp-hint" style={{ marginTop: 4 }}>Pre-approved for: {inviteState.data.email}</p>
              )}

              <div style={{ marginTop: 20 }}>
                {authLoading ? (
                  <p className="kp-muted">Checking sign-in status…</p>
                ) : !user ? (
                  <>
                    <p className="kp-muted" style={{ marginBottom: 12 }}>
                      Sign in with Google to accept this invitation.
                    </p>
                    <GoogleSignInButton />
                  </>
                ) : !user.terms_accepted ? (
                  <TermsGate />
                ) : accepted ? (
                  <div className="kp-note kp-note-good">
                    <strong>Invitation accepted!</strong>{' '}
                    <div className="kp-row" style={{ marginTop: 12 }}>
                      <button
                        type="button"
                        className="kp-btn kp-btn-primary"
                        onClick={() => navigate(inviteState.data?.role === 'coach' || inviteState.data?.role === 'admin' ? '/coach' : '/student')}
                      >
                        Open Classroom
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {acceptError && <div className="kp-error" role="alert">{acceptError}</div>}
                    <button type="button" className="kp-btn kp-btn-primary" disabled={acceptBusy} onClick={acceptInvite}>
                      {acceptBusy ? 'Accepting…' : `Accept & Join ${academyName}`}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell eyebrow="Academy Code" title="Join an Academy" subtitle="Enter the 6-character academy code shared by your coach.">
      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        {authLoading ? (
          <div className="kp-card"><p className="kp-muted">Checking your session…</p></div>
        ) : !user ? (
          <div className="kp-card">
            <h2 className="kp-h2">Sign in first</h2>
            <p className="kp-muted" style={{ marginBottom: 16 }}>
              Sign in with Google before entering your 6-character academy code.
            </p>
            <GoogleSignInButton />
          </div>
        ) : !user.terms_accepted ? (
          <TermsGate />
        ) : codeJoined ? (
          <div className="kp-card">
            <div className="kp-note kp-note-good">
              <strong>Joined academy!</strong>{' '}
              {codeJoined.message || codeJoined.academy_name || 'Your membership is now active.'}
            </div>
            <div className="kp-row" style={{ marginTop: 14 }}>
              <Link to="/student" className="kp-btn kp-btn-primary">Go to Student Classroom</Link>
            </div>
          </div>
        ) : (
          <form className="kp-card" onSubmit={submitCode}>
            <div className="kp-eyebrow">Academy Code</div>
            <h2 className="kp-h2">Enter 6-character join code</h2>
            <p className="kp-muted" style={{ marginBottom: 16 }}>
              Ask your academy coach for their 6-character code or 48-hour share link.
            </p>

            <label className="kp-field">
              <span className="kp-label">Join code</span>
              <input
                type="text"
                className="kp-input"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 12))}
                placeholder="e.g. KIB123"
                maxLength={12}
                style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 18, letterSpacing: '0.12em', textTransform: 'uppercase' }}
                required
              />
            </label>

            {codeError && <div className="kp-error" role="alert">{codeError}</div>}

            <button type="submit" className="kp-btn kp-btn-primary" disabled={codeBusy || joinCode.trim().length < 4}>
              {codeBusy ? 'Joining…' : 'Join Academy'}
            </button>
          </form>
        )}
      </div>
    </AppShell>
  );
}

