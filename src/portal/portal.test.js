import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

jest.mock('react-router-dom', () => {
  const { TextDecoder, TextEncoder } = require('util');
  if (!global.TextEncoder) global.TextEncoder = TextEncoder;
  if (!global.TextDecoder) global.TextDecoder = TextDecoder;
  return require('react-router');
});
import {
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  clearTokens,
  getAccessToken,
  portalApi,
  setAuthFailureHandler,
  setTokens,
} from './apiClient';
import { AuthProvider, ProtectedRoute } from './AuthContext';
import { ShareJoinPage, JoinPage } from './JoinFlow';
import StudentPortal from './StudentPortal';
import CoachPortal from './CoachPortal';
import CoachStudentDetail from './CoachStudentDetail';

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 410 ? 'Gone' : 'OK',
    headers: { get: () => 'application/json' },
    json: async () => body,
  };
}

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  clearTokens();
  jest.restoreAllMocks();
});

test('apiClient refreshes token once on 401 and retries original request', async () => {
  setTokens({ access_token: 'old_access', refresh_token: 'ref_123' });
  window.sessionStorage.setItem('bb_admin_token', 'admin_secret');

  const fetchMock = jest.fn(async (url) => {
    if (url.endsWith('/api/student/academy_dashboard')) {
      if (fetchMock.mock.calls.filter(([u]) => u.endsWith('/api/student/academy_dashboard')).length === 1) {
        return jsonResponse({ detail: 'Expired' }, 401);
      }
      return jsonResponse({ academy_name: 'Kibitzz Academy' }, 200);
    }
    if (url.endsWith('/api/auth/refresh')) {
      return jsonResponse({ access_token: 'new_access', refresh_token: 'ref_456' }, 200);
    }
    return jsonResponse({}, 404);
  });
  global.fetch = fetchMock;

  const data = await portalApi.get('/api/student/academy_dashboard');
  expect(data.academy_name).toBe('Kibitzz Academy');
  expect(getAccessToken()).toBe('new_access');
  expect(window.localStorage.getItem(REFRESH_TOKEN_KEY)).toBe('ref_456');
  // Brilliancy admin token remains untouched
  expect(window.sessionStorage.getItem('bb_admin_token')).toBe('admin_secret');

  const refreshCall = fetchMock.mock.calls.find(([u]) => u.endsWith('/api/auth/refresh'));
  expect(JSON.parse(refreshCall[1].body)).toEqual({ refresh_token: 'ref_123' });
});

test('apiClient clears tokens and invokes onAuthFailure when refresh fails', async () => {
  setTokens({ access_token: 'old_access', refresh_token: 'bad_ref' });
  const onFail = jest.fn();
  setAuthFailureHandler(onFail);

  global.fetch = jest.fn(async (url) => {
    if (url.endsWith('/api/users/me')) return jsonResponse({ detail: 'Unauthorized' }, 401);
    if (url.endsWith('/api/auth/refresh')) return jsonResponse({ detail: 'Invalid refresh' }, 401);
    return jsonResponse({}, 404);
  });

  await expect(portalApi.get('/api/users/me')).rejects.toMatchObject({ status: 401 });
  expect(window.localStorage.getItem(ACCESS_TOKEN_KEY)).toBeNull();
  expect(window.localStorage.getItem(REFRESH_TOKEN_KEY)).toBeNull();
  expect(onFail).toHaveBeenCalledTimes(1);
});

test('AuthContext blocks protected view behind TermsGate until terms accepted', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  let accepted = false;
  global.fetch = jest.fn(async (url, opts) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({
        id: 'u1',
        email: 'player@example.com',
        name: 'Aarav',
        roles: ['player'],
        terms_accepted: accepted,
      });
    }
    if (url.endsWith('/api/users/accept-terms') && opts?.method === 'POST') {
      accepted = true;
      return jsonResponse({ ok: true });
    }
    return jsonResponse({}, 200);
  });

  render(
    <MemoryRouter initialEntries={['/student']}>
      <AuthProvider>
        <ProtectedRoute>
          <div>Protected Student Content</div>
        </ProtectedRoute>
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText(/Accept Terms to continue/i);
  expect(screen.queryByText('Protected Student Content')).not.toBeInTheDocument();

  const checkboxes = screen.getAllByRole('checkbox');
  fireEvent.click(checkboxes[0]);
  fireEvent.click(screen.getByRole('button', { name: /Accept & Continue/i }));

  await screen.findByText('Protected Student Content');
});

test('Role router denies coach route to player without probing /api/coach/overview', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  const fetchMock = jest.fn(async (url) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({
        id: 'u2',
        email: 'student@example.com',
        name: 'Diya',
        roles: ['player'],
        terms_accepted: true,
      });
    }
    return jsonResponse({}, 200);
  });
  global.fetch = fetchMock;

  render(
    <MemoryRouter initialEntries={['/coach']}>
      <AuthProvider>
        <ProtectedRoute requireRole="coach">
          <div>Coach Secret</div>
        </ProtectedRoute>
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText(/Coach or Academy Admin Access Required/i);
  expect(fetchMock.mock.calls.some(([u]) => u.includes('/api/coach/overview'))).toBe(false);
});

test('ShareJoinPage handles 410 expired share link gracefully', async () => {
  global.fetch = jest.fn(async (url) => {
    if (url.includes('/api/enterprise/academy/share_link/expired123')) {
      return jsonResponse({ detail: 'Link expired' }, 410);
    }
    return jsonResponse({}, 404);
  });

  render(
    <MemoryRouter initialEntries={['/join/share?token=expired123']}>
      <AuthProvider>
        <Routes>
          <Route path="/join/share" element={<ShareJoinPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText(/This share link has expired/i);
});

test('StudentPortal loads academy_dashboard and assigned_puzzles and completes homework', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  let completed = false;
  const fetchMock = jest.fn(async (url, opts) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({ id: 'u1', email: 's@example.com', name: 'Rohan', roles: ['player'], academy_id: 'a1', terms_accepted: true });
    }
    if (url.includes('/api/student/academy_dashboard')) {
      return jsonResponse({
        academy_name: 'Bangalore Chess Academy',
        coach_name: 'Coach Anand',
        games_reviewed: 12,
        avg_accuracy: 81.4,
        accuracy_by_phase: { opening: 85, middlegame: 80, endgame: 78 },
      });
    }
    if (url.endsWith('/api/student/assigned_puzzles')) {
      return jsonResponse({
        assignments: [
          { assignment_id: 'hw1', title: 'Knight Forks', status: completed ? 'completed' : 'assigned' },
        ],
      });
    }
    if (url.endsWith('/api/student/assigned_puzzles/hw1/complete') && opts?.method === 'POST') {
      completed = true;
      return jsonResponse({ status: 'completed' });
    }
    return jsonResponse({}, 404);
  });
  global.fetch = fetchMock;

  render(
    <MemoryRouter initialEntries={['/student']}>
      <AuthProvider>
        <StudentPortal />
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText('Bangalore Chess Academy');
  await screen.findByText('Knight Forks');

  fireEvent.click(screen.getByRole('button', { name: /Mark complete/i }));
  await waitFor(() => {
    expect(fetchMock.mock.calls.some(([u, o]) => u.endsWith('/api/student/assigned_puzzles/hw1/complete') && o?.method === 'POST')).toBe(true);
  });
  await screen.findByText('Completed');
});

test('CoachStudentDetail fetches 30d and prev_30d and handles insufficient_games', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  global.fetch = jest.fn(async (url) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({ id: 'c1', email: 'c@example.com', name: 'Coach', roles: ['coach'], academy_id: 'a1', terms_accepted: true });
    }
    if (url.includes('/api/coach/students/st1/dashboard?timeframe=30d')) {
      return jsonResponse({
        student_name: 'Meera',
        avg_accuracy: 84.5,
        games_reviewed: 8,
        accuracy_by_phase: { opening: 88, middlegame: 82, endgame: 83 },
      });
    }
    if (url.includes('/api/coach/students/st1/dashboard?timeframe=prev_30d')) {
      return jsonResponse({
        status: 'insufficient_games',
        games_reviewed: 3,
      });
    }
    if (url.includes('/api/coach/students/st1/games')) return jsonResponse({ games: [] });
    if (url.includes('/api/coach/students/st1/puzzle_progress')) return jsonResponse({ assignments: [] });
    return jsonResponse({}, 404);
  });

  render(
    <MemoryRouter initialEntries={['/coach/students/st1']}>
      <AuthProvider>
        <Routes>
          <Route path="/coach/students/:studentId" element={<CoachStudentDetail />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText('Last 30 Days vs Previous 30 Days');
  await screen.findByText('84.5%');
  await screen.findByText('Insufficient games');
});

test('JoinPage supports 6-char join code submission', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  const fetchMock = jest.fn(async (url, opts) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({ id: 'u1', email: 's@example.com', name: 'Sanya', roles: ['player'], terms_accepted: true });
    }
    if (url.endsWith('/api/enterprise/academy/join_by_code') && opts?.method === 'POST') {
      return jsonResponse({ academy_name: 'Knight Academy' });
    }
    return jsonResponse({}, 404);
  });
  global.fetch = fetchMock;

  render(
    <MemoryRouter initialEntries={['/join']}>
      <AuthProvider>
        <JoinPage />
      </AuthProvider>
    </MemoryRouter>,
  );

  const input = await screen.findByPlaceholderText(/e\.g\. KIB123/i);
  fireEvent.change(input, { target: { value: 'abc123' } });
  fireEvent.click(screen.getByRole('button', { name: /Join Academy/i }));

  await screen.findByText(/Joined academy!/i);
  const call = fetchMock.mock.calls.find(([u]) => u.endsWith('/api/enterprise/academy/join_by_code'));
  expect(JSON.parse(call[1].body).code).toBe('ABC123');
});

test('CoachPortal generates 48h share link and pre-approve invite_link without claiming email sent', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  global.fetch = jest.fn(async (url, opts) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({ id: 'c1', email: 'c@example.com', name: 'Coach', roles: ['coach'], academy_id: 'acad1', terms_accepted: true });
    }
    if (url.endsWith('/api/coach/overview')) {
      return jsonResponse({ academy_id: 'acad1', academy_name: 'Apex Chess', student_count: 1, join_code: 'APEX01' });
    }
    if (url.endsWith('/api/coach/students')) {
      return jsonResponse({ students: [{ student_id: 'st1', student_name: 'Meera', batch: 'U13', level: 'Intermediate' }] });
    }
    if (url.endsWith('/api/enterprise/academy/acad1/requests')) {
      return jsonResponse({ requests: [] });
    }
    if (url.endsWith('/api/enterprise/academy/acad1/share_link') && opts?.method === 'POST') {
      return jsonResponse({ share_url: 'https://kibitzz.in/join/share?token=s48h' });
    }
    if (url.endsWith('/api/enterprise/academy/acad1/invite') && opts?.method === 'POST') {
      return jsonResponse({ invite_link: 'https://kibitzz.in/join?token=inv1', status: 'pending' });
    }
    return jsonResponse({}, 404);
  });

  render(
    <MemoryRouter initialEntries={['/coach']}>
      <AuthProvider>
        <CoachPortal />
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText('Apex Chess');
  fireEvent.click(screen.getByRole('tab', { name: /Share Link & Pre-approve/i }));
  await screen.findByText(/Pre-approve \/ Add by email/i);
  await screen.findByText(/send an email automatically/i);

  fireEvent.click(screen.getByRole('button', { name: /Generate 48h Share Link/i }));
  await screen.findByText('https://kibitzz.in/join/share?token=s48h');

  fireEvent.change(screen.getByPlaceholderText('player@example.com'), { target: { value: 'new@example.com' } });
  fireEvent.click(screen.getByRole('button', { name: /Pre-approve & get link/i }));
  await screen.findByText('https://kibitzz.in/join?token=inv1');
});

