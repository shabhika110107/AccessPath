// Auth service – demo credentials isolated here, never in components.
// Replace DEMO_ADMIN_* with environment variables or a real backend call.

const DEMO_ADMIN_USER = 'admin';
const DEMO_ADMIN_PASS = 'sece2024'; // demo only – replace with backend auth

const SESSION_KEY = 'ap_session';

export function login(username, password) {
  if (username === DEMO_ADMIN_USER && password === DEMO_ADMIN_PASS) {
    const session = { role: 'admin', username, ts: Date.now() };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { ok: true, role: 'admin' };
  }
  return { ok: false, error: 'Invalid credentials.' };
}

export function loginAsUser() {
  const session = { role: 'user', ts: Date.now() };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { role: 'user' };
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function isAdmin() {
  return getSession()?.role === 'admin';
}
