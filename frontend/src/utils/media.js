const DEFAULT_BASE_URL = "http://localhost:5000";

export const API_BASE_URL = String(
  import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL
).replace(/\/+$/, "");

export function resolveMediaUrl(value) {
  const raw = String(value ?? "").trim();

  if (!raw) return "";

  if (
    /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(raw) ||
    /^(?:data|blob):/i.test(raw)
  ) {
    return raw;
  }

  let path = raw.replace(/\\/g, "/").replace(/^\.?\//, "");

  if (path.startsWith("upload/")) {
    path = `uploads/${path.slice("upload/".length)}`;
  }

  return `${API_BASE_URL}/${path}`;
}
