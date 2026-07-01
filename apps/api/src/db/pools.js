'use strict';

require('dotenv').config();
const { Pool } = require('pg');

// One pool per physical database. Tables are addressed with fully-qualified, schema-prefixed names
// (e.g. auth.users, catalog.products), so the ?schema= in the URL is irrelevant here.
function makePool(url, label) {
  if (!url) console.warn(`[pg] ${label} connection string is not set.`);
  const pool = new Pool({ connectionString: url, max: 10 });
  pool.on('error', (err) => console.error(`[pg:${label}] idle client error:`, err.message));
  return pool;
}

const saasPool = makePool(process.env.SAAS_DATABASE_URL, 'saas');
const searchPool = makePool(process.env.SEARCH_DATABASE_URL, 'search');
const analyticsPool = makePool(process.env.ANALYTICS_DATABASE_URL, 'analytics');

async function closeAll() {
  await Promise.allSettled([saasPool.end(), searchPool.end(), analyticsPool.end()]);
}

module.exports = { saasPool, searchPool, analyticsPool, closeAll };
