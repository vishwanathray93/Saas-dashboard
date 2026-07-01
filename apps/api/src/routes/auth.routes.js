'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');

const { findUserByEmail, getTenant, touchLastLogin } = require('../repositories/authRepo');
const { sendError, signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

function publicUser(user, tenant) {
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email;
  return {
    id: user.id,
    email: user.email,
    name: fullName,
    role: user.user_type,
    tenantId: user.tenant_id,
    company: tenant ? tenant.company_name || tenant.name : null,
  };
}

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return sendError(res, 400, 'MISSING_FIELDS', 'email and password are required.');
  }

  let user;
  try {
    user = await findUserByEmail(String(email).trim());
  } catch (err) {
    console.error('[login] database error:', err.message);
    return sendError(
      res,
      503,
      'DB_UNAVAILABLE',
      'Could not reach the user database. Is PostgreSQL running and the schema loaded?'
    );
  }

  if (!user) return sendError(res, 401, 'INVALID_CREDENTIALS', 'Incorrect email or password.');
  const ok = await bcrypt.compare(password, user.password_hash || '');
  if (!ok) return sendError(res, 401, 'INVALID_CREDENTIALS', 'Incorrect email or password.');
  if (user.status !== 'Active') {
    return sendError(res, 403, 'ACCOUNT_NOT_ACTIVE', `This account is ${user.status}.`);
  }

  const tenant = await getTenant(user.tenant_id).catch(() => null);
  touchLastLogin(user.id).catch(() => {});

  return res.json({ token: signToken(user), user: publicUser(user, tenant) });
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await findUserByEmail(req.user.email);
    if (!user) return sendError(res, 404, 'USER_NOT_FOUND', 'User no longer exists.');
    const tenant = await getTenant(user.tenant_id).catch(() => null);
    return res.json({ user: publicUser(user, tenant) });
  } catch (err) {
    return sendError(res, 503, 'DB_UNAVAILABLE', err.message);
  }
});

module.exports = router;
