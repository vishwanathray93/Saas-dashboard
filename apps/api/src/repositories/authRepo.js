'use strict';

const { saasPool } = require('../db/pools');

async function findUserByEmail(email) {
  const { rows } = await saasPool.query(
    `SELECT u.id, u.tenant_id, u.first_name, u.last_name, u.email,
            u.password_hash, u.status, u.user_type
       FROM auth.users u
      WHERE u.email = $1
      LIMIT 1`,
    [email]
  );
  return rows[0] || null;
}

async function getTenant(tenantId) {
  if (!tenantId) return null;
  const { rows } = await saasPool.query(
    `SELECT id, name, company_name, slug, status
       FROM tenant.tenants
      WHERE id = $1
      LIMIT 1`,
    [tenantId]
  );
  return rows[0] || null;
}

async function touchLastLogin(userId) {
  await saasPool.query(`UPDATE auth.users SET last_login_at = NOW() WHERE id = $1`, [userId]);
}

module.exports = { findUserByEmail, getTenant, touchLastLogin };
