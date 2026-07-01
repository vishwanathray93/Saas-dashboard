// Base HTTP client. The backend URL can be overridden with VITE_API_URL.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function token() {
  return localStorage.getItem('sl_token') || null;
}

export async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const t = token();
    if (t) headers.Authorization = `Bearer ${t}`;
  }

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(`Cannot reach the API server at ${BASE}. Is the backend running?`);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* no/invalid JSON body */
  }

  if (!res.ok) {
    const msg = (data && data.error && data.error.message) || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

export const API_BASE = BASE;
