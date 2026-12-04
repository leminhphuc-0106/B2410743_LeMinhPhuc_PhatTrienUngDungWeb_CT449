import { TOKEN_KEY } from "./api.service";

const SESSION_KEY = "library_session";
const USER_KEY = "library_user";

// Sự kiện phát ra mỗi khi trạng thái đăng nhập thay đổi.
export const AUTH_EVENT = "library:auth-change";

function emitAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}

// Chuẩn hóa dữ liệu phiên đăng nhập thành một đối tượng thống nhất.
export function normalizeSession(session) {
  if (!session) return null;

  const account = session.account || {};
  const role =
    account.ChucVu === "admin" || session.role === "admin"
      ? "admin"
      : session.role === "staff" || Boolean(account.HoTenNV)
        ? "staff"
        : "reader";
  const isStaff = role === "staff" || role === "admin";
  const name =
    account.HoTenNV ||
    [account.HoLot, account.Ten].filter(Boolean).join(" ") ||
    account.Email ||
    "Tài khoản";

  return {
    ...session,
    account,
    role,
    isStaff,
    id: String(account.id || account.MSNV || account.MaDocGia || ""),
    name,
    email: account.Email || "",
    initials: name.trim().charAt(0).toUpperCase(),
  };
}

export function saveSession({ token, account, role }) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }

  const session = { account, role, loggedInAt: new Date().toISOString() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

  const normalized = normalizeSession(session);
  localStorage.setItem(
    USER_KEY,
    JSON.stringify({
      id: normalized.id,
      name: normalized.name,
      email: normalized.email,
      role: normalized.role,
    })
  );

  emitAuthChange();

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

// Trả về người dùng hiện tại đã được chuẩn hóa để dùng trong giao diện.
export function getCurrentUser() {
  return normalizeSession(getSession());
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function isAuthenticated() {
  return Boolean(getToken() && getSession());
}

export function getRole() {
  return getCurrentUser()?.role || "";
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(USER_KEY);
  emitAuthChange();
}
