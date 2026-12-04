export const PORTAL_ROLES = ["admin", "staff"];

export function isPortalRole(role) {
  return PORTAL_ROLES.includes(role);
}

// Mỗi cổng quản trị có một tiền tố đường dẫn riêng.
export function portalBasePath(role) {
  return role === "admin" ? "/admin" : "/staff";
}

// Trang mặc định sau khi đăng nhập của từng vai trò.
export function landingPath(role) {
  return isPortalRole(role) ? `${portalBasePath(role)}/dashboard` : "/";
}

// Mỗi vai trò có một đường dẫn hồ sơ cá nhân riêng.
export function profilePath(role) {
  return isPortalRole(role) ? `${portalBasePath(role)}/profile` : "/reader/profile";
}
