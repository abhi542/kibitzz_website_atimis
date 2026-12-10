import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import Home from './pages/Home';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
// import Demo from './pages/Demo'; // Demo page disabled until it is ready (also re-enable the route below and in scripts/prerender.js)
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import { LeaderboardIndex, LeaderboardPage } from './pages/Leaderboards';
import { AuthProvider, ProtectedRoute, defaultPortalPath, useAuth } from './portal/AuthContext';
import { JoinPage, ShareJoinPage } from './portal/JoinFlow';

// Lazy-loaded portals and organiser console so the landing page bundle stays lean.
const AdminApp = lazy(() => import('./admin/AdminApp'));
const StudentPortal = lazy(() => import('./portal/StudentPortal'));
const CoachPortal = lazy(() => import('./portal/CoachPortal'));
const CoachStudentDetail = lazy(() => import('./portal/CoachStudentDetail'));
const TournamentCompanion = lazy(() => import('./portal/TournamentCompanion'));
const OpsAdmin = lazy(() => import('./portal/OpsAdmin'));

function PortalRedirect() {
  const { user } = useAuth();
  const target = defaultPortalPath(user);

  useEffect(() => {
    if (target === '/ops') {
      window.location.replace('/ops');
    }
  }, [target]);

  if (target === '/ops') {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <p>Redirecting to Platform Ops… <a href="/ops">Open Platform Ops</a></p>
      </div>
    );
  }
  return <Navigate to={target} replace />;
}

// Routes live in their own component so scripts/prerender.js can render them
// inside a StaticRouter at build time.
export function AppRoutes() {
  return (
    <AuthProvider>
      <div style={{ overflowX: 'hidden' }}>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            {/* <Route path="/demo" element={<Demo />} /> */}
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />

            {/* Public Tournament Pages */}
            <Route path="/leaderboards" element={<LeaderboardIndex />} />
            <Route path="/leaderboards/:slug" element={<LeaderboardPage />} />
            <Route path="/t" element={<LeaderboardIndex />} />
            <Route path="/t/:slug" element={<LeaderboardPage />} />

            {/* Google OAuth Classroom & Academy Join Flows */}
            <Route path="/login" element={<ProtectedRoute><PortalRedirect /></ProtectedRoute>} />
            <Route path="/portal" element={<ProtectedRoute><PortalRedirect /></ProtectedRoute>} />
            <Route path="/classroom" element={<ProtectedRoute><PortalRedirect /></ProtectedRoute>} />
            <Route path="/join" element={<JoinPage />} />
            <Route path="/join/share" element={<ShareJoinPage />} />
            <Route path="/student" element={<ProtectedRoute><StudentPortal /></ProtectedRoute>} />
            <Route path="/coach" element={<ProtectedRoute requireRole="coach"><CoachPortal /></ProtectedRoute>} />
            <Route path="/coach/students/:studentId" element={<ProtectedRoute requireRole="coach"><CoachStudentDetail /></ProtectedRoute>} />
            <Route path="/parent" element={<ProtectedRoute><TournamentCompanion /></ProtectedRoute>} />
            <Route path="/ops" element={<ProtectedRoute requirePlatformAdmin><OpsAdmin /></ProtectedRoute>} />

            {/* Brilliancy Board Tournament Organiser Console (email/password + bb_admin_token) */}
            <Route path="/admin/*" element={<AdminApp />} />
          </Routes>
        </Suspense>
      </div>
    </AuthProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
