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
import TournamentCompanion from './TournamentCompanion';
import OpsAdmin from './OpsAdmin';
import TacticsPractice from './TacticsPractice';
import { GameReplayModal } from './InteractiveBoard';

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
  expect(fetchMock.mock.calls.some(([u]) => u.includes('/api/student/academy_dashboard?timeframe=all'))).toBe(true);

  fireEvent.click(screen.getByRole('button', { name: /Mark Done/i }));
  await waitFor(() => {
    expect(fetchMock.mock.calls.some(([u, o]) => u.endsWith('/api/student/assigned_puzzles/hw1/complete') && o?.method === 'POST')).toBe(true);
  });
  await screen.findByText('Completed');
});

test('CoachStudentDetail defaults to all timeframe and switches to 30d vs prev_30d handling insufficient_games', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  const fetchMock = jest.fn(async (url) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({ id: 'c1', email: 'c@example.com', name: 'Coach', roles: ['coach'], academy_id: 'a1', terms_accepted: true });
    }
    if (url.includes('/api/coach/students/st1/dashboard?timeframe=all')) {
      return jsonResponse({
        student_name: 'Meera',
        games_analyzed: 14,
        accuracy: { overall: 81.2, opening: 86, middlegame: 79, endgame: 78 },
      });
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
  global.fetch = fetchMock;

  render(
    <MemoryRouter initialEntries={['/coach/students/st1']}>
      <AuthProvider>
        <Routes>
          <Route path="/coach/students/:studentId" element={<CoachStudentDetail />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText(/Overall:\s*81\.2%/i);
  await screen.findByText('86%');
  expect(fetchMock.mock.calls.some(([u]) => u.includes('/api/coach/students/st1/dashboard?timeframe=all'))).toBe(true);

  fireEvent.change(screen.getByLabelText(/Timeframe:/i), { target: { value: 'compare_30' } });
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
  expect(JSON.parse(call[1].body)).toEqual({ join_code: 'ABC123' });
});

test('CoachPortal generates 48h share link, pre-approve invite_link via query params, and processes join requests with request_ids', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  const fetchMock = jest.fn(async (url, opts) => {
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
      return jsonResponse({ requests: [{ request_id: 'req1', student_name: 'Kabir', status: 'pending' }] });
    }
    if (url.endsWith('/api/enterprise/academy/acad1/requests/process') && opts?.method === 'POST') {
      return jsonResponse({ ok: true });
    }
    if (url.endsWith('/api/enterprise/academy/acad1')) {
      return jsonResponse({ name: 'Apex Chess', owner_email: 'c@example.com', is_active: true });
    }
    if (url.endsWith('/api/enterprise/academy/acad1/share_link') && opts?.method === 'POST') {
      return jsonResponse({ share_url: 'https://kibitzz.in/join/share?token=s48h' });
    }
    if (url.includes('/api/enterprise/academy/acad1/invite?') && opts?.method === 'POST') {
      return jsonResponse({ invite_link: 'https://kibitzz.in/join?token=inv1', status: 'pending' });
    }
    return jsonResponse({}, 404);
  });
  global.fetch = fetchMock;

  render(
    <MemoryRouter initialEntries={['/coach']}>
      <AuthProvider>
        <CoachPortal />
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findAllByText('Apex Chess');
  fireEvent.click(screen.getByRole('tab', { name: /Academy Settings & Invites/i }));
  await screen.findByText(/Pre-approve \/ Add by email/i);
  await screen.findByText(/send an email automatically/i);

  fireEvent.click(screen.getByRole('button', { name: /Generate 48h Share Link/i }));
  await screen.findByText('https://kibitzz.in/join/share?token=s48h');

  fireEvent.change(screen.getByPlaceholderText('player@example.com'), { target: { value: 'new@example.com' } });
  fireEvent.click(screen.getByRole('button', { name: /Pre-approve & get link/i }));
  await screen.findByText('https://kibitzz.in/join?token=inv1');

  const inviteCall = fetchMock.mock.calls.find(([u]) => u.includes('/api/enterprise/academy/acad1/invite?'));
  expect(inviteCall[0]).toContain('email=new%40example.com');
  expect(inviteCall[0]).toContain('role=player');

  fireEvent.click(screen.getByRole('tab', { name: /Student Roster & Join Requests/i }));
  await screen.findByText('Kabir');
  fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
  await waitFor(() => {
    const procCall = fetchMock.mock.calls.find(([u]) => u.endsWith('/api/enterprise/academy/acad1/requests/process'));
    expect(JSON.parse(procCall[1].body)).toEqual({ request_ids: ['req1'], action: 'approve' });
  });
});

test('CoachStudentDetail adds/deletes notes via {text} and /notes/{id} and assigns motif homework', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  const fetchMock = jest.fn(async (url, opts) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({ id: 'c1', email: 'c@example.com', name: 'Coach', roles: ['coach'], academy_id: 'a1', terms_accepted: true });
    }
    if (url.includes('/api/coach/students/st1/dashboard')) {
      return jsonResponse({
        student_name: 'Meera',
        notes: [{ id: 'n1', text: 'Practice endgames' }],
      });
    }
    if (url.includes('/api/coach/students/st1/games')) return jsonResponse({ games: [] });
    if (url.includes('/api/coach/students/st1/assigned_puzzles')) return jsonResponse({ assignments: [] });
    if (url.includes('/api/coach/students/st1/puzzle_progress')) return jsonResponse({ assignments: [] });
    if (url.endsWith('/api/tactics/catalog')) return jsonResponse({ motifs: ['fork', 'pin'] });
    if (url.endsWith('/api/coach/students/st1/notes') && opts?.method === 'POST') return jsonResponse({ id: 'n2' });
    if (url.endsWith('/api/coach/students/st1/notes/n1') && opts?.method === 'DELETE') return jsonResponse({ ok: true });
    if (url.endsWith('/api/coach/students/st1/assign_puzzle') && opts?.method === 'POST') return jsonResponse({ ok: true });
    return jsonResponse({}, 404);
  });
  global.fetch = fetchMock;

  render(
    <MemoryRouter initialEntries={['/coach/students/st1']}>
      <AuthProvider>
        <Routes>
          <Route path="/coach/students/:studentId" element={<CoachStudentDetail />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText('Meera');
  fireEvent.click(screen.getByRole('tab', { name: /Coach Notes/i }));
  await screen.findByText('Practice endgames');

  fireEvent.change(screen.getByPlaceholderText(/Lucena/i), { target: { value: 'Study pins' } });
  fireEvent.click(screen.getByRole('button', { name: /Save note/i }));
  await waitFor(() => {
    const call = fetchMock.mock.calls.find(([u, o]) => u.endsWith('/api/coach/students/st1/notes') && o?.method === 'POST');
    expect(JSON.parse(call[1].body)).toEqual({ text: 'Study pins' });
  });

  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await waitFor(() => {
    expect(fetchMock.mock.calls.some(([u, o]) => u.endsWith('/api/coach/students/st1/notes/n1') && o?.method === 'DELETE')).toBe(true);
  });

  fireEvent.click(screen.getByRole('tab', { name: /Homework/i }));
  fireEvent.click(screen.getByRole('button', { name: /Assign puzzle/i }));
  await waitFor(() => {
    const hwCall = fetchMock.mock.calls.find(([u, o]) => u.endsWith('/api/coach/students/st1/assign_puzzle') && o?.method === 'POST');
    expect(JSON.parse(hwCall[1].body)).toMatchObject({ motif: 'fork', count: 5 });
  });
});

test('TournamentCompanion handles parent tournament join, player claim, and parent consent', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  const fetchMock = jest.fn(async (url, opts) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({ id: 'p1', email: 'parent@example.com', name: 'Parent Name', roles: ['player'], terms_accepted: true });
    }
    if (url.endsWith('/api/t/join') && opts?.method === 'POST') {
      return jsonResponse({ tournament: { id: 't1', name: 'State Open 2026', slug: 'state-open-2026' } });
    }
    if (url.endsWith('/api/t/t1/my-players')) {
      return jsonResponse({
        players: [{ claim_id: 'c1', display_name: 'Aarav', relationship: 'parent', status: 'pending', needs_parent_consent: true }],
      });
    }
    if (url.endsWith('/api/t/t1/my-boards')) return jsonResponse({ boards: [] });
    if (url.endsWith('/api/t/t1/my-results')) return jsonResponse({ results: [] });
    if (url.endsWith('/api/claims/c1/parent-consent') && opts?.method === 'POST') {
      return jsonResponse({ ok: true });
    }
    return jsonResponse({}, 404);
  });
  global.fetch = fetchMock;

  render(
    <MemoryRouter initialEntries={['/parent']}>
      <AuthProvider>
        <TournamentCompanion />
      </AuthProvider>
    </MemoryRouter>,
  );

  const input = await screen.findByPlaceholderText(/tournament join code or slug/i);
  fireEvent.change(input, { target: { value: 'state-open-2026' } });
  fireEvent.click(screen.getByRole('button', { name: /Open Tournament/i }));

  await screen.findByText('Aarav');
  fireEvent.click(screen.getByRole('button', { name: /Grant Parent Consent/i }));
  await waitFor(() => {
    const cCall = fetchMock.mock.calls.find(([u]) => u.endsWith('/api/claims/c1/parent-consent'));
    expect(JSON.parse(cCall[1].body)).toEqual({ parent_name: 'Parent Name' });
  });
});

test('StudentPortal unwraps game_insights with accuracy.overall, top_blundered_squares, classification, and motif-keyed recommended_puzzles', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  global.fetch = jest.fn(async (url) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({ id: 'u1', email: 's@example.com', name: 'Abhinav', roles: ['player'], academy_id: 'a1', terms_accepted: true });
    }
    if (url.includes('/api/student/academy_dashboard')) {
      return jsonResponse({
        enrolled: true,
        status: 'active',
        academy_name: "Bhatt's Chess Academy",
        coach_name: 'Coach Abhinav',
        total_games: 8,
        game_insights: {
          status: 'ok',
          games_analyzed: 8,
          accuracy: { overall: 74.7, opening: 77.1, middlegame: 74.7, endgame: 0 },
          playing_style: {
            classification: 'Developing',
            description: 'Analyzed 8/10 games.',
            games_analyzed: 8,
            required_games: 10,
          },
          top_blundered_squares: [
            { square: 'b4', errors: 3 },
            { square: 'c3', errors: 1 },
          ],
          recommended_puzzles: {
            fork: {
              motif: 'fork',
              theory_link: 'https://lichess.org/practice',
              puzzles_link: 'https://lichess.org/training/fork',
              puzzles: [{ title: 'Knight Fork Drill', difficulty: 'Intermediate', hint: 'Check royal forks' }],
            },
          },
        },
      });
    }
    if (url.endsWith('/api/student/assigned_puzzles')) return jsonResponse({ assignments: [] });
    return jsonResponse({}, 404);
  });

  render(
    <MemoryRouter initialEntries={['/student']}>
      <AuthProvider>
        <StudentPortal />
      </AuthProvider>
    </MemoryRouter>,
  );

  const accMatches = await screen.findAllByText('74.7%');
  expect(accMatches.length).toBeGreaterThanOrEqual(2);
  await screen.findByText('Developing');
  await screen.findByText('8 / 10 games');
  const b4Matches = await screen.findAllByText('b4');
  expect(b4Matches.length).toBeGreaterThanOrEqual(2);
  const countMatches = await screen.findAllByText('3');
  expect(countMatches.length).toBeGreaterThanOrEqual(2);
  await screen.findByText('Knight Fork Drill');
  // Overall is displayed in the badge rather than as a phase bar row
  expect(screen.getByText(/Overall: 74.7%/i)).toBeInTheDocument();
});

test('OpsAdmin lists academies and toggles academy status', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  const fetchMock = jest.fn(async (url, opts) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({ id: 'op1', email: 'ops@kibitzz.in', name: 'Platform Admin', is_platform_admin: true, terms_accepted: true });
    }
    if (url.endsWith('/api/enterprise/academies')) {
      return jsonResponse({
        academies: [{ id: 'ac1', name: "Bhatt's Chess Academy", owner_email: 'coach@example.com', is_active: true, student_count: 3 }],
      });
    }
    if (url.endsWith('/api/enterprise/academy/ac1/status') && opts?.method === 'PUT') {
      return jsonResponse({ ok: true });
    }
    return jsonResponse({}, 404);
  });
  global.fetch = fetchMock;

  render(
    <MemoryRouter initialEntries={['/ops']}>
      <AuthProvider>
        <OpsAdmin />
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText("Bhatt's Chess Academy");
  fireEvent.click(screen.getByRole('button', { name: 'Deactivate' }));
  await waitFor(() => {
    const call = fetchMock.mock.calls.find(([u]) => u.endsWith('/api/enterprise/academy/ac1/status'));
    expect(JSON.parse(call[1].body)).toEqual({ is_active: false });
  });
});

test('CoachPortal Overview renders nested accuracy object & requests user_name/user_email', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  global.fetch = jest.fn(async (url) => {
    if (url.endsWith('/api/users/me')) {
      return jsonResponse({ id: 'c1', email: 'c@example.com', name: 'Coach', roles: ['coach'], academy_id: 'acad1', terms_accepted: true });
    }
    if (url.endsWith('/api/coach/overview')) {
      return jsonResponse({
        academy_id: 'acad1',
        academy_name: 'Apex Chess',
        total_students: 1,
        total_games: 8,
        average_accuracy: 74.7,
        students: [
          {
            id: 'st1',
            name: 'Abhinav Bhatt!',
            email: 'a@example.com',
            games_count: 8,
            reviewed_count: 8,
            accuracy: {
              overall: 74.7,
              opening: 77.1,
              middlegame: 74.7,
              endgame: null,
              white: { games: 8, accuracy: 74.7 },
              black: { games: 0, accuracy: null },
            },
          },
        ],
      });
    }
    if (url.endsWith('/api/coach/students')) return jsonResponse({ students: [] });
    if (url.endsWith('/api/enterprise/academy/acad1/requests')) {
      return jsonResponse({
        requests: [{ id: 'req99', user_name: 'Riya', user_email: 'riya@example.com', level: 'Beginner', batch: 'B1' }],
      });
    }
    if (url.endsWith('/api/enterprise/academy/acad1')) return jsonResponse({ name: 'Apex Chess' });
    return jsonResponse({}, 404);
  });

  render(
    <MemoryRouter initialEntries={['/coach']}>
      <AuthProvider>
        <CoachPortal />
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText('Abhinav Bhatt!');
  await screen.findByText('77.1%');
  fireEvent.click(screen.getByRole('tab', { name: /Student Roster & Join Requests/i }));
  await screen.findByText('Riya');
  await screen.findByText(/riya@example\.com/i);
});

test('TacticsPractice solves solution_san with 85% accuracy on 2nd attempt and renders Learn Mode moves_with_notes', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  const fetchMock = jest.fn(async (url, opts) => {
    if (url.endsWith('/api/tactics/catalog')) return jsonResponse({ motifs: ['fork'] });
    if (url.endsWith('/api/tactics/puzzle/stats')) {
      return jsonResponse({
        total_attempted: 1,
        total_solved: 1,
        overall_accuracy: 100,
        motifs: { fork: { attempted: 1, solved: 1 } },
      });
    }
    if (url.endsWith('/api/tactics/puzzle/attempt') && opts?.method === 'POST') return jsonResponse({ ok: true });
    return jsonResponse({}, 404);
  });
  global.fetch = fetchMock;

  const samplePuzzle = {
    id: 'p1',
    title: 'Scholar Mate',
    motif: 'fork',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    solution_san: ['Qxf7#'],
    moves_with_notes: [{ san: 'Qxf7#', comment: 'Checkmate targeting the weak f7 pawn!' }],
  };

  render(
    <MemoryRouter initialEntries={['/student']}>
      <AuthProvider>
        <TacticsPractice initialPuzzle={samplePuzzle} />
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText('Scholar Mate');
  const input = screen.getByPlaceholderText(/Enter move/i);

  // Wrong first move -> 1/5
  fireEvent.change(input, { target: { value: 'Nf3' } });
  fireEvent.click(screen.getByRole('button', { name: /Check move/i }));
  await screen.findByText(/Not quite/i);

  // Correct second move -> 85% accuracy
  fireEvent.change(input, { target: { value: 'Qxf7#' } });
  fireEvent.click(screen.getByRole('button', { name: /Check move/i }));

  await screen.findByText('Puzzle Solved!');
  await screen.findByText('85%');
  await waitFor(() => {
    const attemptCall = fetchMock.mock.calls.find(([u]) => u.endsWith('/api/tactics/puzzle/attempt'));
    expect(JSON.parse(attemptCall[1].body)).toMatchObject({
      puzzle_id: 'p1',
      attempts: 2,
      solved: true,
      mode: 'solve',
      accuracy: 85,
    });
  });

  // Switch to Learn Mode and inspect moves_with_notes
  fireEvent.click(screen.getByRole('button', { name: /Review in Learn Mode/i }));
  await screen.findByText(/Checkmate targeting the weak f7 pawn!/i);
});

test('TacticsPractice falls back to academy_dashboard puzzle_performance when /api/tactics/puzzle/stats returns 404', async () => {
  setTokens({ access_token: 'tok', refresh_token: 'ref' });
  global.fetch = jest.fn(async (url) => {
    if (url.endsWith('/api/tactics/catalog')) return jsonResponse({ motifs: [] });
    if (url.endsWith('/api/tactics/puzzle/stats')) {
      return jsonResponse({ detail: "Puzzle 'stats' not found" }, 404);
    }
    if (url.includes('/api/student/academy_dashboard')) {
      return jsonResponse({
        enrolled: true,
        status: 'active',
        puzzle_performance: {
          total_attempted: 7,
          total_solved: 7,
          overall_accuracy: 100,
          motifs: { skewer: { attempted: 3, solved: 3 } },
        },
      });
    }
    return jsonResponse({}, 404);
  });

  render(
    <MemoryRouter initialEntries={['/student']}>
      <AuthProvider>
        <TacticsPractice />
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByText('100.0%');
  await screen.findByText(/Of 7 attempts/i);
  await screen.findByText('skewer');
  expect(screen.queryByText(/Puzzle 'stats' not found/i)).not.toBeInTheDocument();
});

test('GameReplayModal displays v1.1 brilliant classification and learning_moments', async () => {
  const sampleGame = {
    title: 'Club Match',
    pgn: '1. e4 e5 2. Nf3',
    moves: [
      { san: 'e4', classification: 'best', eval_before: '+0.2', best_move: 'e4', wp_loss: 0.0 },
      { san: 'e5', classification: 'great', eval_before: '+0.3', best_move: 'e5', wp_loss: 0.1 },
      { san: 'Nf3', classification: 'brilliant', eval_before: '+0.3', best_move: 'Nf3', wp_loss: 0.0 },
    ],
    learning_moments: [
      {
        fen_before: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        reason: 'Active piece development',
        explanation: 'Developing the knight attacks e5 immediately.',
        best_line: 'Nf3 Nc6 Bb5',
        refutation_line: 'Qh5 Nc6',
      },
    ],
  };

  render(<GameReplayModal game={sampleGame} onClose={() => {}} />);

  await screen.findByText('Club Match');
  const momentBtn = await screen.findByRole('button', { name: /Active piece development/i });
  fireEvent.click(momentBtn);

  await screen.findByText('Brilliant !!');
  await screen.findByText(/Developing the knight attacks e5 immediately\./i);
  await screen.findByText(/Nf3 Nc6 Bb5/i);
  await screen.findByText(/Qh5 Nc6/i);
});






