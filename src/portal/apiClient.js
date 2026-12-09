// Shared Kibitzz Portal API client (Google OAuth JWT + automatic refresh).
// Kept completely separate from src/admin/api.js (which uses bb_admin_token for
// Brilliancy Board organiser email/password login) so tokens never collide.

// Route portal calls through same-origin /api/* (proxied by vercel.json in prod
// and package.json proxy in local dev) so legacy REACT_APP_API_URL values in
// Vercel cannot redirect auth/portal calls to an older backend host.
const API_BASE = (process.env.REACT_APP_PORTAL_API_URL || '').replace(/\/+$/, '');

export const ACCESS_TOKEN_KEY = 'kibitzz_access_token';
export const REFRESH_TOKEN_KEY = 'kibitzz_refresh_token';

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (value == null || value === '') window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Storage blocked (e.g., private browsing)
  }
}

export function getAccessToken() {
  return readStorage(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return readStorage(REFRESH_TOKEN_KEY);
}

export function setTokens({ access_token, refresh_token } = {}) {
  if (access_token !== undefined) writeStorage(ACCESS_TOKEN_KEY, access_token);
  if (refresh_token !== undefined) writeStorage(REFRESH_TOKEN_KEY, refresh_token);
}

export function clearTokens() {
  writeStorage(ACCESS_TOKEN_KEY, null);
  writeStorage(REFRESH_TOKEN_KEY, null);
}

let onAuthFailure = () => {};
let onTermsRequired = () => {};

export function setAuthFailureHandler(fn) {
  onAuthFailure = typeof fn === 'function' ? fn : () => {};
}

export function setTermsRequiredHandler(fn) {
  onTermsRequired = typeof fn === 'function' ? fn : () => {};
}

export class PortalApiError extends Error {
  constructor(status, code, message, details, data) {
    super(message || `Request failed (${status})`);
    this.name = 'PortalApiError';
    this.status = status;
    this.code = code || `HTTP_${status}`;
    this.details = details;
    this.data = data;
  }
}

function parseErrorBody(status, statusText, data) {
  const errObj = data && typeof data.error === 'object' ? data.error : {};
  let detailMsg = '';
  let detailCode = '';

  if (typeof data?.detail === 'string') {
    detailMsg = data.detail;
    if (data.detail === 'TERMS_NOT_ACCEPTED') detailCode = 'TERMS_NOT_ACCEPTED';
  } else if (Array.isArray(data?.detail)) {
    detailMsg = data.detail.map((d) => d?.msg || JSON.stringify(d)).join('; ');
  } else if (data?.detail && typeof data.detail === 'object') {
    detailMsg = data.detail.message || data.detail.msg || JSON.stringify(data.detail);
    detailCode = data.detail.code || '';
  }

  const code = errObj.code || data?.code || detailCode || `HTTP_${status}`;
  const message = errObj.message || data?.message || detailMsg || statusText || `HTTP ${status}`;
  return { code, message, details: errObj.details || data?.details };
}

let refreshInFlight = null;

async function refreshAccessToken() {
  if (refreshInFlight) return refreshInFlight;
  const rt = getRefreshToken();
  if (!rt) return null;

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: rt }),
      });
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      if (!data?.access_token) return null;
      setTokens({
        access_token: data.access_token,
        refresh_token: data.refresh_token || rt,
      });
      return data.access_token;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

async function rawRequest(method, path, { body, formData, auth = true, headers: extraHeaders } = {}, retried = false) {
  const headers = { ...(extraHeaders || {}) };
  const token = auth ? getAccessToken() : null;
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let payload;
  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { method, headers, body: payload });
  } catch {
    throw new PortalApiError(
      0,
      'NETWORK',
      'Unable to reach Kibitzz servers. Please check your connection and try again.',
    );
  }

  // On 401 for an authenticated request, attempt one refresh + retry before logging out.
  if (res.status === 401 && auth && !retried) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return rawRequest(method, path, { body, formData, auth, headers: extraHeaders }, true);
    }
    clearTokens();
    onAuthFailure();
    const ct = res.headers.get('content-type') || '';
    const errData = ct.includes('json') ? await res.json().catch(() => ({})) : {};
    const parsed = parseErrorBody(res.status, res.statusText, errData);
    throw new PortalApiError(401, parsed.code, parsed.message, parsed.details, errData);
  }

  if (res.status === 401 && auth && retried) {
    clearTokens();
    onAuthFailure();
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('json') ? await res.json().catch(() => ({})) : await res.text().catch(() => '');

  if (!res.ok) {
    const parsed = typeof data === 'object' && data !== null
      ? parseErrorBody(res.status, res.statusText, data)
      : { code: `HTTP_${res.status}`, message: data || res.statusText };

    if (res.status === 403 && (parsed.code === 'TERMS_NOT_ACCEPTED' || String(parsed.message).includes('TERMS_NOT_ACCEPTED'))) {
      onTermsRequired();
    }

    throw new PortalApiError(res.status, parsed.code, parsed.message, parsed.details, data);
  }

  return data;
}

export const portalApi = {
  get: (path, opts) => rawRequest('GET', path, opts),
  post: (path, body, opts) => rawRequest('POST', path, { ...opts, body }),
  put: (path, body, opts) => rawRequest('PUT', path, { ...opts, body }),
  patch: (path, body, opts) => rawRequest('PATCH', path, { ...opts, body }),
  del: (path, opts) => rawRequest('DELETE', path, opts),
  upload: (path, formData, opts) => rawRequest('POST', path, { ...opts, formData }),
};

