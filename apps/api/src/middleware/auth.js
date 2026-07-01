'use strict';

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function signToken(user) {
  return jwt.sign({ sub: user.id, tid: user.tenant_id, email: user.email }, JWT_SECRET, {
    expiresIn: '7d',
  });
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return sendError(res, 401, 'NO_TOKEN', 'Missing bearer token.');
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return sendError(res, 401, 'BAD_TOKEN', 'Invalid or expired token.');
  }
}

module.exports = { sendError, signToken, requireAuth, JWT_SECRET };
