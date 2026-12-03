// Django REST API client (JWT).
// All authenticated, public recovery, and refresh requests share the selected server.
import { getApiBaseUrl } from './serverConnection';

const ACCESS_KEY = "farmiq.access";
const REFRESH_KEY = "farmiq.refresh";

export const tokens = {
  get access() {
    return localStorage.getItem(ACCESS_KEY);
  },
  get refresh() {
    return localStorage.getItem(REFRESH_KEY);
  },
  set(access: string, refresh?: string) {
    localStorage.setItem(ACCESS_KEY, access);
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

async function refreshAccess(): Promise<boolean> {
  const refresh = tokens.refresh;
  if (!refresh) return false;
  const res = await fetch(`${getApiBaseUrl()}/api/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) return false;
  const data = await res.json();
  tokens.set(data.access);
  return true;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const doFetch = () => {
    const headers = new Headers(init.headers || {});
    if (!headers.has("Content-Type") && init.body && !(init.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }
    if (tokens.access) headers.set("Authorization", `Bearer ${tokens.access}`);
    return fetch(`${getApiBaseUrl()}${path}`, { ...init, headers });
  };
  let res = await doFetch();
  if (res.status === 401 && (await refreshAccess())) {
    res = await doFetch();
  }
  return res;
}

export async function api<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await apiFetch(path, init);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return (await res.json()) as T;
}

export async function loginWithPassword(email: string, password: string) {
  const res = await fetch(`${getApiBaseUrl()}/api/auth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: email, password }),
  });
  if (!res.ok) throw new Error("Invalid credentials");
  const data = await res.json();
  tokens.set(data.access, data.refresh);
  return data as { access: string; refresh: string };
}

export async function fetchMe() {
  return api<any>("/api/me/");
}

export function logoutTokens() {
  tokens.clear();
}

export { getApiBaseUrl };

// Recovery is public: never attach or refresh a possibly expired sign-in token.
async function recoveryRequest(path: string, body: Record<string, string>) {
  let res: Response;
  try {
    res = await fetch(`${getApiBaseUrl()}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Please try again later.');
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(typeof data.detail === 'string' ? data.detail : 'Unable to reset your password. Please try again later.');
  }
}

export function requestPasswordReset(email: string) {
  return recoveryRequest('/api/auth/password-reset/', { email: email.trim() });
}

export function confirmPasswordReset(uid: string, token: string, password: string) {
  return recoveryRequest('/api/auth/password-reset/confirm/', { uid, token, password });
}