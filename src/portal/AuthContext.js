import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import appLogo from '../assets/kibitzz_logo.png';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  portalApi,
  setAuthFailureHandler,
  setTermsRequiredHandler,
  setTokens,
} from './apiClient';

const AuthContext = createContext(null);

export const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

export function getUserRoles(user) {
  if (!user) return [];
  const set = new Set();
  if (Array.isArray(user.roles)) {
    user.roles.forEach((r) => {
      if (r) set.add(String(r).toLowerCase());
    });
  }
  if (user.role) set.add(String(user.role).toLowerCase());
  return [...set];
}

export function isCoachOrAcademyAdmin(user) {
  if (!user) return false;
  const roles = getUserRoles(user);
  return roles.includes('coach') || roles.includes('admin');
}

export function defaultPortalPath(user) {
  if (!user) return '/login';
  if (isCoachOrAcademyAdmin(user)) return '/coach';
  if (user.is_platform_admin) return '/ops';
  return '/student';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => !!(getAccessToken() || getRefreshToken()));
  const [authError, setAuthError] = useState(null);

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
    setAuthError(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const me = await portalApi.get('/api/users/me');
    setUser(me);
    return me;
  }, []);

  useEffect(() => {
    setAuthFailureHandler(() => {
      setUser(null);
    });
    setTermsRequiredHandler(() => {
      setUser((prev) => (prev ? { ...prev, terms_accepted: false } : prev));
    });
  }, []);

  useEffect(() => {
    if (!getAccessToken() && !getRefreshToken()) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    portalApi
      .get('/api/users/me')
      .then((me) => {
        if (active) setUser(me);
      })
      .catch(() => {
        if (active) {
          clearTokens();
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const signInWithGoogle = useCallback(async (credential) => {
    setAuthError(null);
    let authRes;
    try {
      authRes = await portalApi.post('/api/auth/google', { id_token: credential }, { auth: false });
    } catch (err) {
      // Fallback if backend schema validates `credential` or `token` instead of `id_token`.
      if (err?.status === 422) {
        const msg = String(err.message || '').toLowerCase();
        if (msg.includes('credential')) {
          authRes = await portalApi.post('/api/auth/google', { credential }, { auth: false });
        } else if (msg.includes('token')) {
          authRes = await portalApi.post('/api/auth/google', { token: credential }, { auth: false });
        } else {
          throw err;
        }
      } else {
        throw err;
      }
    }

    if (!authRes?.access_token) {
      throw new Error('Google sign-in did not return an access token.');
    }

    setTokens({
      access_token: authRes.access_token,
      refresh_token: authRes.refresh_token || null,
    });

    const me = await portalApi.get('/api/users/me');
    setUser(me);
    return me;
  }, []);

  const acceptTerms = useCallback(async ({ ai_consent = true } = {}) => {
    await portalApi.post('/api/users/accept-terms', { terms_accepted: true, ai_consent });
    const me = await portalApi.get('/api/users/me');
    setUser(me);
    return me;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      setAuthError,
      googleClientId: GOOGLE_CLIENT_ID,
      signInWithGoogle,
      acceptTerms,
      refreshUser,
      logout,
      roles: getUserRoles(user),
      isCoach: isCoachOrAcademyAdmin(user),
      isPlatformAdmin: !!user?.is_platform_admin,
    }),
    [user, loading, authError, signInWithGoogle, acceptTerms, refreshUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

let gsiScriptPromise = null;
function loadGsiScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Sign-In'));
    document.head.appendChild(script);
  });
  return gsiScriptPromise;
}

export function GoogleSignInButton({ onSuccess, label = 'continue_with' }) {
  const { googleClientId, signInWithGoogle } = useAuth();
  const btnRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const callbackRef = useRef(null);

  callbackRef.current = async (response) => {
    if (!response?.credential) return;
    setBusy(true);
    setError(null);
    try {
      const me = await signInWithGoogle(response.credential);
      onSuccess && onSuccess(me);
    } catch (err) {
      setError(err?.message || 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!googleClientId || !btnRef.current) return undefined;
    let cancelled = false;
    loadGsiScript()
      .then(() => {
        if (cancelled || !btnRef.current || !window.google?.accounts?.id) return;
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (resp) => callbackRef.current?.(resp),
        });
        btnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(btnRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: label,
          width: 280,
        });
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [googleClientId, label]);

  if (!googleClientId) {
    return (
      <div className="kp-note kp-note-warn" role="alert">
        Google Sign-In is not configured yet (<code>REACT_APP_GOOGLE_CLIENT_ID</code> is missing).
      </div>
    );
  }

  return (
    <div className="kp-gsi-wrap">
      <div ref={btnRef} className="kp-gsi-btn" />
      {busy && <p className="kp-muted" style={{ marginTop: 8 }}>Signing in with Google…</p>}
      {error && <div className="kp-error" role="alert">{error}</div>}
    </div>
  );
}

export function SignInCard({ title = 'Sign in to Kibitzz', subtitle = 'Use your Google account to access your Kibitzz coaching and student classroom.', onSuccess }) {
  return (
    <div className="kp-auth-wrap">
      <div className="kp-card kp-auth-card">
        <div className="kp-auth-brand">
          <img src={appLogo} alt="Kibitzz logo" width="36" height="36" />
          <span>Kibit<em>zz</em></span>
        </div>
        <div className="kp-eyebrow">Kibitzz Classroom</div>
        <h1 className="kp-h1" style={{ fontSize: 28, marginBottom: 8 }}>{title}</h1>
        <p className="kp-muted" style={{ marginBottom: 22 }}>{subtitle}</p>
        <GoogleSignInButton onSuccess={onSuccess} />
        <p className="kp-hint" style={{ marginTop: 20 }}>
          By signing in, you agree to our <Link to="/terms">Terms of Service</Link> and{' '}
          <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}

export function TermsGate({ onAccepted }) {
  const { user, acceptTerms, logout } = useAuth();
  const [aiConsent, setAiConsent] = useState(user?.ai_consent ?? true);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!agreed) return;
    setBusy(true);
    setError(null);
    try {
      const me = await acceptTerms({ ai_consent: aiConsent });
      onAccepted && onAccepted(me);
    } catch (err) {
      setError(err?.message || 'Could not record terms acceptance. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="kp-auth-wrap">
      <form className="kp-card kp-auth-card" onSubmit={submit}>
        <div className="kp-auth-brand">
          <img src={appLogo} alt="Kibitzz logo" width="36" height="36" />
          <span>Kibit<em>zz</em></span>
        </div>
        <div className="kp-eyebrow">One last step</div>
        <h1 className="kp-h1" style={{ fontSize: 26, marginBottom: 8 }}>Accept Terms to continue</h1>
        <p className="kp-muted" style={{ marginBottom: 18 }}>
          Signed in as <strong>{user?.email || user?.name}</strong>. Please review and accept the Kibitzz Terms of
          Service and Privacy Policy before opening your classroom.
        </p>

        <label className="kp-check">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} required />
          <span>
            I have read and accept the{' '}
            <Link to="/terms" target="_blank" rel="noreferrer">Terms of Service</Link> and{' '}
            <Link to="/privacy" target="_blank" rel="noreferrer">Privacy Policy</Link>.
          </span>
        </label>

        <label className="kp-check">
          <input type="checkbox" checked={aiConsent} onChange={(e) => setAiConsent(e.target.checked)} />
          <span>
            Allow AI-generated coaching summaries and game analysis on my uploaded games.
          </span>
        </label>

        {error && <div className="kp-error" role="alert">{error}</div>}

        <div className="kp-row" style={{ marginTop: 18 }}>
          <button type="submit" className="kp-btn kp-btn-primary" disabled={!agreed || busy}>
            {busy ? 'Saving…' : 'Accept & Continue'}
          </button>
          <button type="button" className="kp-btn kp-btn-ghost" onClick={logout} disabled={busy}>
            Sign out
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProtectedRoute({ requireRole, requirePlatformAdmin = false, children }) {
  const { user, loading, isCoach, isPlatformAdmin } = useAuth();

  if (loading) {
    return (
      <div className="kp-auth-wrap">
        <div className="kp-card kp-auth-card">
          <p className="kp-muted">Checking your Kibitzz session…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <SignInCard />;
  }

  if (!user.terms_accepted) {
    return <TermsGate />;
  }

  if (requirePlatformAdmin && !isPlatformAdmin) {
    return (
      <div className="kp-auth-wrap">
        <div className="kp-card kp-auth-card">
          <h2>Platform Admin Access Required</h2>
          <p className="kp-muted" style={{ margin: '10px 0 18px' }}>
            Your account ({user.email}) does not have platform administrator permissions.
          </p>
          <Link to={defaultPortalPath(user)} className="kp-btn kp-btn-primary">
            Go to my classroom
          </Link>
        </div>
      </div>
    );
  }

  if (requireRole === 'coach' && !isCoach) {
    return (
      <div className="kp-auth-wrap">
        <div className="kp-card kp-auth-card">
          <h2>Coach or Academy Admin Access Required</h2>
          <p className="kp-muted" style={{ margin: '10px 0 18px' }}>
            Your account ({user.email}) is signed in as a player rather than a coach or academy admin.
          </p>
          <div className="kp-row">
            <Link to="/student" className="kp-btn kp-btn-primary">Open Student Classroom</Link>
            <Link to="/join" className="kp-btn kp-btn-ghost">Join an Academy</Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

