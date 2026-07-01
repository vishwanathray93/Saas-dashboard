'use strict';

/**
 * Create (or update) a client login — the "super admin mints credentials" flow.
 *
 * Inserts a tenant.tenants row (if one doesn't already exist for the derived slug) and an
 * auth.users row under it, with a bcrypt-hashed password, status='Active', user_type='Owner'.
 * The client then logs into the dashboard with this email + password.
 *
 * Idempotent on email: re-running with the same email updates the password (handy for resets).
 *
 * CLI usage (run from apps/api):
 *   node scripts/create-client.js --email maya@lumen.com --password "S3cret!" \
 *        --first Maya --last Lindqvist --company "Lumen Apparel"
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { saasPool: pool } = require('../src/db/pools');

function slugify(s) {
  return (
    String(s)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'tenant'
  );
}

async function createClient({ email, password, firstName, lastName, company }) {
  if (!email || !password) throw new Error('email and password are required');

  const hash = await bcrypt.hash(password, 10);
  const slug = slugify(company || String(email).split('@')[0]);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1) tenant — find by slug or create.
    let tenantId;
    const existing = await client.query(`SELECT id FROM tenant.tenants WHERE slug = $1 LIMIT 1`, [slug]);
    if (existing.rows.length) {
      tenantId = existing.rows[0].id;
    } else {
      const created = await client.query(
        `INSERT INTO tenant.tenants (name, slug, status, company_name, currency_code)
         VALUES ($1, $2, 'Active', $3, 'USD')
         RETURNING id`,
        [company || email, slug, company || null]
      );
      tenantId = created.rows[0].id;
    }

    // 2) user — upsert by email (email is CITEXT UNIQUE).
    const u = await client.query(
      `INSERT INTO auth.users
         (tenant_id, first_name, last_name, email, password_hash, status, user_type, email_verified)
       VALUES ($1, $2, $3, $4, $5, 'Active', 'Owner', TRUE)
       ON CONFLICT (email) DO UPDATE
         SET password_hash = EXCLUDED.password_hash,
             status        = 'Active',
             tenant_id     = EXCLUDED.tenant_id,
             first_name    = EXCLUDED.first_name,
             last_name     = EXCLUDED.last_name
       RETURNING id, (xmax = 0) AS created`,
      [tenantId, firstName || null, lastName || null, email, hash]
    );
    const userId = u.rows[0].id;
    const created = u.rows[0].created;

    // 3) link tenant owner if not already set.
    await client.query(
      `UPDATE tenant.tenants SET owner_user_id = $1 WHERE id = $2 AND owner_user_id IS NULL`,
      [userId, tenantId]
    );

    await client.query('COMMIT');
    return { userId, tenantId, created };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// --- minimal CLI ------------------------------------------------------------
function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      out[key] = val;
    }
  }
  return out;
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2));
  createClient({
    email: args.email,
    password: args.password,
    firstName: args.first,
    lastName: args.last,
    company: args.company,
  })
    .then((r) => {
      console.log(`\n✓ client ${r.created ? 'created' : 'updated'}`);
      console.log(`  email     : ${args.email}`);
      console.log(`  userId    : ${r.userId}`);
      console.log(`  tenantId  : ${r.tenantId}`);
      console.log('\nThe client can now log in with this email + the password you set.\n');
    })
    .catch((err) => {
      console.error('\n✗ failed:', err.message);
      if (/relation .*auth\.users.* does not exist/i.test(err.message)) {
        console.error('  → auth.users not found. Run your schema .sql files against this database first.\n');
      }
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

module.exports = { createClient };
