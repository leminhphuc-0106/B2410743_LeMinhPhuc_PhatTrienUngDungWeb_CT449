import { TOKEN_KEY } from "./api.service";

const SESSION_KEY = "library_session";

export function saveSession({ token, account, role }) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }

  const session = { account, role, loggedInAt: new Date().toISOString() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

  return session;
}

export function getSession() {
  const raw = localStorage.getItem(SESSION_KEY);

  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_KEY);
}
