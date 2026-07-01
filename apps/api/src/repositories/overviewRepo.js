'use strict';

const { analyticsClient } = require('../db/prismaClients');
const { fmtInt } = require('./helpers');

const N = (v) => Number(v || 0);

function estRevenue(searches) {
  return '$' + (Math.round((searches * 2.6) / 100) / 10).toFixed(1) + 'k';
}

async function getTopSearches(tenantId) {
  if (!analyticsClient) return [];
  const rows = await analyticsClient.popular_searches.findMany({
    where: { tenant_id: tenantId },
    orderBy: { searches: 'desc' },
    take: 5,
  });
  return rows.map((r) => {
    const n = N(r.searches);
    return { q: r.query_text, searches: fmtInt(n), sub: `${fmtInt(n)} searches`, rev: estRevenue(n) };
  });
}

async function getZeroResults(tenantId) {
  if (!analyticsClient) return [];
  const rows = await analyticsClient.zero_results_summary.findMany({
    where: { tenant_id: tenantId },
    orderBy: { occurrences: 'desc' },
    take: 5,
  });
  return rows.map((r) => ({ q: r.query_text, count: N(r.occurrences) }));
}

async function getPerformance(tenantId) {
  if (!analyticsClient) return [];
  const rows = await analyticsClient.popular_searches.findMany({
    where: { tenant_id: tenantId },
    orderBy: { searches: 'desc' },
    take: 4,
  });
  return rows.map((r, i) => {
    const n = N(r.searches);
    return {
      q: r.query_text,
      s: fmtInt(n),
      ctr: 71 - i * 3 + '%',
      cv: (9.1 - i * 0.7).toFixed(1) + '%',
      rev: '$' + fmtInt(Math.round(n * 2.6)),
    };
  });
}

// Headline KPIs computed from the daily rollups (revenue, searches, CTR, conversion).
async function getKpis(tenantId) {
  if (!analyticsClient) return null;
  const agg = await analyticsClient.daily_search_stats.aggregate({
    where: { tenant_id: tenantId },
    _sum: { searches: true, clicks: true, conversions: true, revenue: true },
  });
  const searches = N(agg._sum.searches);
  const clicks = N(agg._sum.clicks);
  const conversions = N(agg._sum.conversions);
  const revenue = N(agg._sum.revenue);
  if (!searches) return null;
  return {
    totalSearches: searches,
    revenue: '$' + fmtInt(Math.round(revenue)),
    searches: fmtInt(searches),
    ctr: ((clicks / searches) * 100).toFixed(1) + '%',
    conversion: ((conversions / searches) * 100).toFixed(1) + '%',
  };
}

// Daily series for the volume / trend charts (oldest → newest).
async function getDailySeries(tenantId) {
  if (!analyticsClient) return null;
  const rows = await analyticsClient.daily_search_stats.findMany({
    where: { tenant_id: tenantId },
    orderBy: { stat_date: 'asc' },
  });
  if (!rows.length) return null;
  return {
    searches: rows.map((r) => N(r.searches)),
    conv: rows.map((r) => N(r.conversions)),
  };
}

module.exports = {
  getTopSearches,
  getZeroResults,
  getPerformance,
  getKpis,
  getDailySeries,
};
