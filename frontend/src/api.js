const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const localApiUrl = import.meta.env.DEV ? "http://127.0.0.1:8000/api" : "";

export const API_BASE_URL = (
  configuredApiUrl || localApiUrl
).replace(/\/+$/, "");

export function apiUrl(path = "") {
  if (!API_BASE_URL) {
    throw new Error("The hosted API URL is missing. Set VITE_API_BASE_URL in the site settings, then redeploy.");
  }
  const normalizedPath = String(path).replace(/^\/+/, "");
  return normalizedPath ? `${API_BASE_URL}/${normalizedPath}` : API_BASE_URL;
}
