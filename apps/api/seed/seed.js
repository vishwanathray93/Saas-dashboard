'use strict';

/**
 * Seeds the REAL multi-schema databases with demo data for the "Lumen Apparel" tenant, so the
 * dashboard has something to render. Idempotent: each section only inserts when empty, and users
 * are upserted by email — safe to run repeatedly.
 *
 * Also creates the demo LOGIN (demo@bcloud.test / Password!234), so running this is enough; you
 * don't separately need `npm run create:demo`.
 *
 *   saas_db      : tenant.tenants, auth.users, store.stores, store.store_sync_status,
 *                  api.api_keys, support.support_tickets, support.support_messages
 *   search_db    : catalog.categories, catalog.products, catalog.product_variants,
 *                  catalog.product_prices, config.synonym_groups, config.synonyms
 *   analytics_db : analytics.popular_searches, analytics.zero_results_summary
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { saasPool, searchPool, analyticsPool, closeAll } = require('../src/db/pools');

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'Password!234';
const TENANT_SLUG = 'lumen-apparel';
const TENANT_NAME = 'Lumen Apparel';

function slugify(s) {
  return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'tenant';
}

// ----------------------------------------------------------------------------
// saas_db
// ----------------------------------------------------------------------------
async function seedSaas(hash) {
  // tenant: find or create
  let tenantId;
  const t = await saasPool.query(`SELECT id FROM tenant.tenants WHERE slug = $1 LIMIT 1`, [TENANT_SLUG]);
  if (t.rows.length) {
    tenantId = t.rows[0].id;
  } else {
    const ins = await saasPool.query(
      `INSERT INTO tenant.tenants (name, slug, status, company_name, currency_code)
       VALUES ($1, $2, 'Active', $3, 'USD') RETURNING id`,
      [TENANT_NAME, TENANT_SLUG, TENANT_NAME]
    );
    tenantId = ins.rows[0].id;
  }

  // users (team) — upsert by email
  const users = [
    { email: 'demo@bcloud.test', first: 'Maya', last: 'Lindqvist', type: 'Owner' },
    { email: 'jonas@lumen.com', first: 'Jonas', last: 'Thorne', type: 'Manager' },
    { email: 'aisha@lumen.com', first: 'Aisha', last: 'Kahn', type: 'Viewer' },
  ];
  let ownerId = null;
  for (const u of users) {
    const r = await saasPool.query(
      `INSERT INTO auth.users (tenant_id, first_name, last_name, email, password_hash, status, user_type, email_verified)
       VALUES ($1, $2, $3, $4, $5, 'Active', $6, TRUE)
       ON CONFLICT (email) DO UPDATE
         SET tenant_id = EXCLUDED.tenant_id, first_name = EXCLUDED.first_name,
             last_name = EXCLUDED.last_name, password_hash = EXCLUDED.password_hash,
             status = 'Active', user_type = EXCLUDED.user_type
       RETURNING id`,
      [tenantId, u.first, u.last, u.email, hash, u.type]
    );
    if (u.type === 'Owner') ownerId = r.rows[0].id;
  }
  if (ownerId) {
    await saasPool.query(
      `UPDATE tenant.tenants SET owner_user_id = $1 WHERE id = $2 AND owner_user_id IS NULL`,
      [ownerId, tenantId]
    );
  }

  // stores
  const storeDefs = [
    { name: 'Lumen — Main', platform: 'Shopify', domain: 'lumen.myshopify.com', sync: 'Completed' },
    { name: 'Lumen — EU', platform: 'Shopify', domain: 'eu.lumen.com', sync: 'Completed' },
    { name: 'Lumen — Outlet', platform: 'Shopify', domain: 'outlet.lumen.com', sync: 'Running' },
  ];
  const haveStores = await saasPool.query(`SELECT COUNT(*)::int AS n FROM store.stores WHERE tenant_id = $1`, [tenantId]);
  if (haveStores.rows[0].n === 0) {
    for (const s of storeDefs) {
      const r = await saasPool.query(
        `INSERT INTO store.stores (tenant_id, name, platform, status, primary_domain, currency_code, is_live)
         VALUES ($1, $2, $3, 'Active', $4, 'USD', TRUE) RETURNING id`,
        [tenantId, s.name, s.platform, s.domain]
      );
      const storeId = r.rows[0].id;
      const lastSync = s.sync === 'Completed' ? "NOW() - INTERVAL '14 minutes'" : 'NULL';
      await saasPool.query(
        `INSERT INTO store.store_sync_status (store_id, last_product_sync, sync_status)
         VALUES ($1, ${lastSync}, $2)
         ON CONFLICT (store_id) DO NOTHING`,
        [storeId, s.sync]
      );
    }
  }

  // resolve main store id (first by created_at)
  const main = await saasPool.query(
    `SELECT id FROM store.stores WHERE tenant_id = $1 ORDER BY created_at ASC LIMIT 1`,
    [tenantId]
  );
  const mainStoreId = main.rows[0] ? main.rows[0].id : null;

  // api key
  const haveKey = await saasPool.query(`SELECT COUNT(*)::int AS n FROM api.api_keys WHERE tenant_id = $1`, [tenantId]);
  if (haveKey.rows[0].n === 0 && mainStoreId) {
    await saasPool.query(
      `INSERT INTO api.api_keys (tenant_id, store_id, name, api_key, api_secret_hash, status)
       VALUES ($1, $2, 'Storefront widget key', $3, $4, 'Active')`,
      [tenantId, mainStoreId, 'sl_live_8fd2a4c1e7b39042', hash]
    );
  }

  // support tickets + messages
  const haveTickets = await saasPool.query(
    `SELECT COUNT(*)::int AS n FROM support.support_tickets WHERE tenant_id = $1`,
    [tenantId]
  );
  if (haveTickets.rows[0].n === 0 && ownerId) {
    const tickets = [
      {
        num: 'ST-2041', subject: 'Search returns no results after sync', priority: 'High', status: 'Open',
        desc: 'After last night\u2019s sync, "ceramic vase" returns nothing, but the products exist.',
        msgs: [{ internal: false, text: 'After last night\u2019s sync, "ceramic vase" returns nothing, but the products exist.' }],
      },
      {
        num: 'ST-2018', subject: 'How do I add synonyms in bulk?', priority: 'Low', status: 'InProgress',
        desc: 'Is there a way to import a synonyms list as CSV?',
        msgs: [
          { internal: false, text: 'Is there a way to import a synonyms list as CSV?' },
          { internal: true, text: 'Not yet via UI \u2014 send us the list and we\u2019ll bulk-load it. CSV import is on the roadmap.' },
        ],
      },
      {
        num: 'ST-1990', subject: 'Widget styling on product pages', priority: 'Medium', status: 'Resolved',
        desc: 'Can the widget match our product page font?',
        msgs: [
          { internal: false, text: 'Can the widget match our product page font?' },
          { internal: true, text: 'Done \u2014 added a font-family override in your appearance settings.' },
        ],
      },
    ];
    for (const tk of tickets) {
      const r = await saasPool.query(
        `INSERT INTO support.support_tickets
           (tenant_id, store_id, user_id, ticket_number, subject, description, priority, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [tenantId, mainStoreId, ownerId, tk.num, tk.subject, tk.desc, tk.priority, tk.status]
      );
      const ticketId = r.rows[0].id;
      for (const m of tk.msgs) {
        await saasPool.query(
          `INSERT INTO support.support_messages (ticket_id, sender_id, message, is_internal)
           VALUES ($1, $2, $3, $4)`,
          [ticketId, ownerId, m.text, m.internal]
        );
      }
    }
  }

  return { tenantId, mainStoreId, ownerId };
}

// ----------------------------------------------------------------------------
// search_db
// ----------------------------------------------------------------------------
async function seedSearch(tenantId, storeId) {
  if (!storeId) {
    console.warn('[seed] no main store id — skipping search_db product seed.');
    return;
  }

  // categories
  const catNames = ['Outerwear', 'Dresses', 'Knitwear', 'Tops', 'Accessories', 'Layering'];
  const haveCats = await searchPool.query(`SELECT COUNT(*)::int AS n FROM catalog.categories WHERE tenant_id = $1`, [tenantId]);
  if (haveCats.rows[0].n === 0) {
    for (const name of catNames) {
      await searchPool.query(
        `INSERT INTO catalog.categories (tenant_id, store_id, name, slug) VALUES ($1, $2, $3, $4)`,
        [tenantId, storeId, name, slugify(name)]
      );
    }
  }
  const catRows = await searchPool.query(`SELECT id, name FROM catalog.categories WHERE tenant_id = $1`, [tenantId]);
  const catId = Object.fromEntries(catRows.rows.map((c) => [c.name, c.id]));

  // products + variant + price. status drives the dashboard's index label:
  // Active->Indexed, Draft->Pending, Archived->Error.
  const products = [
    { ext: 'SKU-APX-0142', title: 'Alpine Down Parka', cat: 'Outerwear', price: 189.0, inv: 42, status: 'Active' },
    { ext: 'SKU-DRS-0087', title: 'Coastal Midi Dress', cat: 'Dresses', price: 112.0, inv: 128, status: 'Active' },
    { ext: 'SKU-JKT-0231', title: 'Summit Fleece Jacket', cat: 'Outerwear', price: 98.0, inv: 0, status: 'Draft' },
    { ext: 'SKU-SWT-0419', title: 'Merino Wool Sweater', cat: 'Knitwear', price: 76.0, inv: 88, status: 'Active' },
    { ext: 'SKU-SHT-0312', title: 'Linen Resort Shirt', cat: 'Tops', price: 64.0, inv: 17, status: 'Archived' },
    { ext: 'SKU-VST-0055', title: 'Trailline Insulated Vest', cat: 'Layering', price: 76.0, inv: 30, status: 'Active' },
    { ext: 'SKU-ACC-0190', title: 'Panama Straw Hat', cat: 'Accessories', price: 42.0, inv: 64, status: 'Active' },
    { ext: 'SKU-DRS-0102', title: 'Linen Wrap Sundress', cat: 'Dresses', price: 89.0, inv: 22, status: 'Draft' },
  ];
  const haveProducts = await searchPool.query(`SELECT COUNT(*)::int AS n FROM catalog.products WHERE tenant_id = $1`, [tenantId]);
  if (haveProducts.rows[0].n === 0) {
    for (const p of products) {
      const pr = await searchPool.query(
        `INSERT INTO catalog.products
           (tenant_id, store_id, external_product_id, category_id, title, status, availability, searchable)
         VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE) RETURNING id`,
        [tenantId, storeId, p.ext, catId[p.cat] || null, p.title, p.status, p.inv > 0 ? 'InStock' : 'OutOfStock']
      );
      const productId = pr.rows[0].id;
      const v = await searchPool.query(
        `INSERT INTO catalog.product_variants (product_id, sku, inventory_qty, availability)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [productId, p.ext, p.inv, p.inv > 0 ? 'InStock' : 'OutOfStock']
      );
      await searchPool.query(
        `INSERT INTO catalog.product_prices (variant_id, currency, price)
         VALUES ($1, 'USD', $2) ON CONFLICT (variant_id, currency) DO NOTHING`,
        [v.rows[0].id, p.price]
      );
    }
  }

  // synonyms (config schema is global / not tenant-scoped)
  let groupId;
  const g = await searchPool.query(`SELECT id FROM config.synonym_groups WHERE name = 'Default' LIMIT 1`);
  if (g.rows.length) {
    groupId = g.rows[0].id;
  } else {
    const ins = await searchPool.query(
      `INSERT INTO config.synonym_groups (name) VALUES ('Default') RETURNING id`
    );
    groupId = ins.rows[0].id;
  }
  const haveSyn = await searchPool.query(`SELECT COUNT(*)::int AS n FROM config.synonyms WHERE group_id = $1`, [groupId]);
  if (haveSyn.rows[0].n === 0) {
    const syns = [
      ['sneakers', 'trainers'],
      ['jumper', 'sweater'],
      ['mac', 'raincoat'],
      ['petite', 'small fit'],
    ];
    for (const [term, syn] of syns) {
      await searchPool.query(
        `INSERT INTO config.synonyms (group_id, term, synonym, bidirectional)
         VALUES ($1, $2, $3, TRUE) ON CONFLICT (group_id, term, synonym) DO NOTHING`,
        [groupId, term, syn]
      );
    }
  }
}

// ----------------------------------------------------------------------------
// analytics_db
// ----------------------------------------------------------------------------
async function seedAnalytics(tenantId, storeId) {
  if (!storeId) {
    console.warn('[seed] no main store id — skipping analytics seed.');
    return;
  }

  const havePop = await analyticsPool.query(
    `SELECT COUNT(*)::int AS n FROM analytics.popular_searches WHERE tenant_id = $1`,
    [tenantId]
  );
  if (havePop.rows[0].n === 0) {
    const pop = [
      ['black dress', 2410], ['linen shirt', 1980], ['rain jacket', 1640],
      ['wool sweater', 1510], ['running shorts', 1290],
    ];
    for (const [q, n] of pop) {
      await analyticsPool.query(
        `INSERT INTO analytics.popular_searches (tenant_id, store_id, query_text, searches, stat_date)
         VALUES ($1, $2, $3, $4, CURRENT_DATE)`,
        [tenantId, storeId, q, n]
      );
    }
  }

  const haveZero = await analyticsPool.query(
    `SELECT COUNT(*)::int AS n FROM analytics.zero_results_summary WHERE tenant_id = $1`,
    [tenantId]
  );
  if (haveZero.rows[0].n === 0) {
    const zero = [
      ['petite blazers', 214], ['tall sizes', 168], ['vegan leather boots', 131], ['matching sets', 96],
    ];
    for (const [q, n] of zero) {
      await analyticsPool.query(
        `INSERT INTO analytics.zero_results_summary (tenant_id, store_id, query_text, occurrences, stat_date)
         VALUES ($1, $2, $3, $4, CURRENT_DATE)`,
        [tenantId, storeId, q, n]
      );
    }
  }

  // 30 days of daily rollups → drives the volume/trend charts, the Overview KPIs, and (via total
  // searches) the Billing usage numbers. Same daily shape as the original demo for visual parity.
  const haveDaily = await analyticsPool.query(
    `SELECT COUNT(*)::int AS n FROM analytics.daily_search_stats WHERE tenant_id = $1`,
    [tenantId]
  );
  if (haveDaily.rows[0].n === 0) {
    const daily = [
      1200, 1340, 1180, 1520, 1610, 1490, 1720, 1880, 1640, 2010, 2180, 1990, 2240, 2340, 2120,
      2080, 1960, 2150, 2240, 2010, 1880, 2090, 2210, 2280, 2140, 2010, 2190, 2310, 2180, 2240,
    ];
    for (let i = 0; i < daily.length; i++) {
      const s = daily[i];
      const clicks = Math.round(s * 0.642);
      const conversions = Math.round(s * 0.078);
      const revenue = Math.round(conversions * 38); // ~$38 avg order value
      const daysAgo = daily.length - 1 - i; // i=0 → 29 days ago, last → today
      await analyticsPool.query(
        `INSERT INTO analytics.daily_search_stats
           (tenant_id, store_id, stat_date, searches, clicks, conversions, revenue)
         VALUES ($1, $2, CURRENT_DATE - $3::int, $4, $5, $6, $7)
         ON CONFLICT (tenant_id, store_id, stat_date) DO NOTHING`,
        [tenantId, storeId, daysAgo, s, clicks, conversions, revenue]
      );
    }
  }

  const haveConv = await analyticsPool.query(
    `SELECT COUNT(*)::int AS n FROM analytics.conversion_summary WHERE tenant_id = $1`,
    [tenantId]
  );
  if (haveConv.rows[0].n === 0) {
    await analyticsPool.query(
      `INSERT INTO analytics.conversion_summary
         (tenant_id, store_id, summary_date, add_to_cart, checkouts, purchases, conversion_rate)
       VALUES ($1, $2, CURRENT_DATE, $3, $4, $5, $6)`,
      [tenantId, storeId, 33474, 8200, 4067, 7.8]
    );
  }
}

// ----------------------------------------------------------------------------
async function main() {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  console.log('[seed] saas_db …');
  const { tenantId, mainStoreId } = await seedSaas(hash);
  console.log(`[seed]   tenant=${tenantId} mainStore=${mainStoreId}`);

  console.log('[seed] search_db …');
  await seedSearch(tenantId, mainStoreId);

  console.log('[seed] analytics_db …');
  await seedAnalytics(tenantId, mainStoreId);

  console.log('\n[seed] done.');
  console.log('  demo login : demo@bcloud.test / ' + DEMO_PASSWORD + '\n');
}

main()
  .catch((err) => {
    console.error('\n[seed] failed:', err.message);
    if (/does not exist/i.test(err.message)) {
      console.error('  → A table/schema is missing. Run your schema .sql files against the databases first.\n');
    }
    process.exitCode = 1;
  })
  .finally(() => closeAll());
