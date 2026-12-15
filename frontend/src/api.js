const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const localApiUrl = import.meta.env.DEV ? "http://127.0.0.1:8000/api" : "";

function normalizeApiUrl(url) {
  const trimmed = String(url || "").trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  // The API serves every route under /api. Accept a base URL with or without
  // that suffix so a missing "/api" in the site settings cannot break calls.
  return /\/api$/i.test(trimmed) ? trimmed : `${trimmed}/api`;
}

export const API_BASE_URL = normalizeApiUrl(configuredApiUrl || localApiUrl);

export function apiUrl(path = "") {
  if (!API_BASE_URL) {
    throw new Error("The hosted API URL is missing. Set VITE_API_BASE_URL in the site settings, then redeploy.");
  }
  const normalizedPath = String(path).replace(/^\/+/, "");
  return normalizedPath ? `${API_BASE_URL}/${normalizedPath}` : API_BASE_URL;
}
