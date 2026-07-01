'use strict';

const express = require('express');
const { buildDashboard } = require('../services/dashboardService');
const { requireAuth, sendError } = require('../middleware/auth');

const router = express.Router();

// One call returns everything the UI needs, scoped to the logged-in user's tenant.
router.get('/dashboard', requireAuth, async (req, res) => {
  const tenantId = req.user.tid;
  if (!tenantId) return sendError(res, 400, 'NO_TENANT', 'This user is not attached to a tenant.');
  try {
    const payload = await buildDashboard(tenantId);
    return res.json(payload);
  } catch (err) {
    console.error('[dashboard] build failed:', err.message);
    return sendError(res, 503, 'DB_UNAVAILABLE', err.message);
  }
});

module.exports = router;
