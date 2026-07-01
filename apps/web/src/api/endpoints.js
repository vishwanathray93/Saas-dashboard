import { request } from "./client.js";

// FastAPI analytics service (the existing AI_Search_Tracking_System). Change this
// one line if it's hosted elsewhere.
const ANALYTICS_BASE = "http://127.0.0.1:8000";

// Self-contained GET for the analytics service. It does NOT go through request()
// (which prefixes the Node API base + attaches the dashboard JWT); the analytics
// service is a separate origin with open CORS. It also unwraps the { success, data }
// envelope your FastAPI returns, so callers get the inner data directly.
async function analyticsGet(path, params) {
  const qs = params ? "?" + new URLSearchParams(params).toString() : "";
  let res;
  try {
    res = await fetch(ANALYTICS_BASE + path + qs);
  } catch {
    throw new Error("Cannot reach the analytics service at " + ANALYTICS_BASE);
  }
  if (!res.ok) throw new Error("Analytics request failed (" + res.status + ")");
  const json = await res.json();
  // Unwrap { success, data }; tolerate a raw payload too.
  return json && typeof json === "object" && "data" in json ? json.data : json;
}

export const api = {
  login: (email, password) =>
    request("/api/auth/login", { method: "POST", body: { email, password } }),

  me: () => request("/api/auth/me", { auth: true }),

  health: () => request("/api/health"),

  dashboard: () => request("/api/dashboard", { auth: true }),

  // ==========================
  // Analytics APIs (FastAPI). Every windowed call takes `days` so the 7/30/90
  // toggle (and the Overview "last 30 days") re-scope correctly.
  // ==========================

  analyticsOverview: (days = 30) =>
    analyticsGet("/analytics/overview", { days }),

  analyticsTrend: (days = 30) =>
    analyticsGet("/analytics/search-trend", { days }),

  analyticsFunnel: (days = 30) =>
    analyticsGet("/analytics/conversion-funnel", { days }),

  analyticsTopSearches: (limit = 10, days = 30) =>
    analyticsGet("/analytics/top-searches", { limit, days }),

  analyticsNoResults: (limit = 8, days = 30) =>
    analyticsGet("/analytics/no-results", { limit, days }),

  analyticsProducts: (limit = 200, search = "") =>
    analyticsGet("/analytics/products", search ? { limit, search } : { limit }),

  analyticsTopProducts: (limit = 10) =>
    analyticsGet("/analytics/top-products", { limit }),

  analyticsRevenue: (days = 30) =>
    analyticsGet("/analytics/revenue", { days }),

  // Metered billing for the current calendar month (word-count based).
  analyticsBilling: (freeAllowance = 10000, ratePer1000 = 0.40) =>
    analyticsGet("/analytics/billing", { free_allowance: freeAllowance, rate_per_1000: ratePer1000 }),
};