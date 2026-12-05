// Resolves the base URL for the FastAPI backend.
//
// Every backend route lives under `/api/...`. The hosted API URL is often
// configured as just the service origin (for example
// `https://skinmatch-ai-api.onrender.com`), which made every request — product
// lists, details and image lookups — hit `/products` instead of `/api/products`
// and return `{"detail":"Not Found"}`. The base is therefore normalized so it
// always ends in `/api`, whichever form was configured.
//
// When no URL is configured in a production build, requests go to the
// same-origin `/api` path, which Netlify proxies to the hosted API (see
// `public/_redirects`).
const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const localApiUrl = import.meta.env.DEV ? "http://127.0.0.1:8000/api" : "/api";

function normalizeApiBase(value) {
  const trimmed = String(value || "").trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return /\/api$/i.test(trimmed) ? trimmed : `${trimmed}/api`;
}

export const API_BASE_URL = normalizeApiBase(configuredApiUrl || localApiUrl);

export function apiUrl(path = "") {
  const normalizedPath = String(path).replace(/^\/+/, "");
  return normalizedPath ? `${API_BASE_URL}/${normalizedPath}` : API_BASE_URL;
}

// Fetches JSON from the API. The free hosted API sleeps when idle, so the first
// request after a quiet period can be slow; callers can show a "waking up"
// message using `onSlow`.
export async function fetchJson(path, { signal, onSlow, slowAfterMs = 6000, ...init } = {}) {
  const slowTimer = onSlow ? setTimeout(onSlow, slowAfterMs) : null;
  try {
    const response = await fetch(apiUrl(path), { signal, ...init });
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    if (!response.ok) {
      const detail = typeof data?.detail === "string" ? data.detail : data?.detail?.message;
      const error = new Error(detail && detail !== "Not Found" ? detail : "The product service could not complete this request.");
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    if (error instanceof TypeError) {
      throw new Error("We couldn't reach the product service. Please check your connection and try again.");
    }
    throw error;
  } finally {
    if (slowTimer) clearTimeout(slowTimer);
  }
}
