'use strict';

const stores = require('../repositories/storesRepo');
const products = require('../repositories/productsRepo');
const support = require('../repositories/supportRepo');
const account = require('../repositories/accountRepo');
const overview = require('../repositories/overviewRepo');
const settings = require('../repositories/settingsRepo');

async function safe(label, fn, fallback) {
  try {
    return await fn();
  } catch (err) {
    console.error(`[dashboard] ${label} failed:`, err.message);
    return fallback;
  }
}

// The two metered plans the billing UI models. searchesUsed is filled from real search volume.
function buildPlan(searchesUsed) {
  return {
    purchased: 'premium',
    searchesUsed,
    projection: searchesUsed,
    plans: {
      premium: { name: 'Premium', free: 10000, rate: 0.4, base: 0 },
      enterprise: { name: 'Enterprise', free: 10000, rate: 1.1, base: 0 },
    },
  };
}

async function buildDashboard(tenantId) {
  const [
    storeList,
    productList,
    ticketList,
    teamList,
    topSearches,
    zeroResults,
    perf,
    synonyms,
    profile,
    kpis,
    series,
  ] = await Promise.all([
    safe('stores', () => stores.getStores(tenantId)),
    safe('products', () => products.getProducts(tenantId)),
    safe('tickets', () => support.getTickets(tenantId)),
    safe('team', () => account.getTeam(tenantId)),
    safe('topSearches', () => overview.getTopSearches(tenantId)),
    safe('zeroResults', () => overview.getZeroResults(tenantId)),
    safe('perf', () => overview.getPerformance(tenantId)),
    safe('synonyms', () => settings.getSynonyms()),
    safe('profile', () => account.getProfile(tenantId)),
    safe('kpis', () => overview.getKpis(tenantId)),
    safe('series', () => overview.getDailySeries(tenantId)),
  ]);

  const state = {};
  if (storeList && storeList.length) {
    state.stores = storeList;
    state.activeStore = storeList[0].name;
  }
  if (productList && productList.length) state.products = productList;
  if (ticketList && ticketList.length) state.tickets = ticketList;
  if (teamList && teamList.length) state.team = teamList;
  if (topSearches && topSearches.length) state.topSearches = topSearches;
  if (zeroResults && zeroResults.length) state.zeroResults = zeroResults;
  if (perf && perf.length) state.perf = perf;
  if (synonyms && synonyms.length) state.synonyms = synonyms;
  if (kpis && kpis.totalSearches != null) state.plan = buildPlan(kpis.totalSearches);

  return {
    state,
    account: profile || null,
    kpis:
      kpis && kpis.totalSearches != null
        ? { revenue: kpis.revenue, searches: kpis.searches, ctr: kpis.ctr, conversion: kpis.conversion }
        : undefined,
    volData: series || undefined,
  };
}

module.exports = { buildDashboard };
