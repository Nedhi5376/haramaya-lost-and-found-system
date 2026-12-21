const TOKEN_KEY = "hu-lf-jwt";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");
export const USE_MOCK_API = String(import.meta.env.VITE_USE_MOCK_API ?? "true") !== "false";

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  constructor(status, message, errors = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

/**
 * Standard HTTP wrapper expecting ASP.NET Core ApiResponse<T>:
 * { success: boolean, message: string, data: T, errors?: Record<string, string[]> }
 */
export async function apiRequest(path, { method = "GET", body, isFormData = false, query } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    });
  }

  const headers = {};
  const token = getAuthToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData && body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const payload = await res.json().catch(() => ({
    success: res.ok,
    message: res.ok ? "OK" : "Unexpected server error.",
    data: null,
  }));

  if (!res.ok || payload?.success === false) {
    throw new ApiError(res.status, payload?.message || `Request failed (${res.status})`, payload?.errors || null);
  }

  return payload;
}
