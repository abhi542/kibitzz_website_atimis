import { Link, useLocation } from 'react-router-dom';
import appLogo from '../assets/kibitzz_logo.png';
import { useAuth } from './AuthContext';
import './portal.css';

export default function AppShell({ eyebrow, title, subtitle, actions, children }) {
  const { user, isCoach, isPlatformAdmin, roles, logout } = useAuth();
  const { pathname } = useLocation();

  const navItems = [
    ...(isCoach ? [{ to: '/coach', label: 'Coach Classroom', active: pathname.startsWith('/coach') }] : []),
    { to: '/student', label: 'Student Classroom', active: pathname.startsWith('/student') },
    { to: '/join', label: 'Join Academy', active: pathname.startsWith('/join') },
    { to: '/parent', label: 'Parent / Player', active: pathname.startsWith('/parent') },
    { to: '/leaderboards', label: 'Tournaments', active: pathname.startsWith('/leaderboards') || pathname.startsWith('/t/') },
  ];

  return (
    <div className="kp-shell">
      <header className="kp-topbar">
        <div className="kp-topbar-inner">
          <Link to="/" className="kp-brand">
            <img src={appLogo} alt="Kibitzz logo" width="36" height="36" />
            <span className="kp-brand-word">
              Kibit<span>zz</span>
            </span>
          </Link>

          <nav className="kp-nav" aria-label="Classroom navigation">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`kp-nav-link${item.active ? ' active' : ''}`}
                aria-current={item.active ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ))}
            {isPlatformAdmin && (
              <a href="/ops" className="kp-nav-link">
                Platform Ops
              </a>
            )}
          </nav>

          <div className="kp-user-bar">
            {user && (
              <>
                <div className="kp-user-pill">
                  {user.picture ? (
                    <img src={user.picture} alt="" className="kp-avatar" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="kp-avatar kp-avatar-fallback">
                      {(user.name || user.email || '?')[0].toUpperCase()}
                    </span>
                  )}
                  <div className="kp-user-meta">
                    <span className="kp-user-name">{user.name || user.email}</span>
                    <span className="kp-user-roles">
                      {roles.length ? roles.join(' · ') : 'player'}
                      {user.academy_id ? ' · academy' : ''}
                    </span>
                  </div>
                </div>
                <button type="button" className="kp-btn kp-btn-ghost kp-btn-sm" onClick={logout}>
                  Sign out
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {(title || subtitle || actions) && (
        <section className="kp-hero">
          <div className="kp-hero-glow" aria-hidden="true" />
          <div className="kp-hero-glow-left" aria-hidden="true" />
          <div className="kp-hero-inner">
            <div>
              {eyebrow && <div className="kp-eyebrow">{eyebrow}</div>}
              {title && <h1 className="kp-h1">{title}</h1>}
              {subtitle && <p className="kp-lead">{subtitle}</p>}
            </div>
            {actions && <div className="kp-head-actions">{actions}</div>}
          </div>
        </section>
      )}

      <main className="kp-main">{children}</main>
    </div>
  );
}
