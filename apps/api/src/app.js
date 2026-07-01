'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');

const { saasPool } = require('./db/pools');
const authRoutes = require('./routes/auth.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const storesRoutes = require('./routes/stores.routes');
const syncRoutes = require('./routes/sync.routes');

const app = express();

// Allow localhost and any ngrok frontend
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);

    if (origin === 'http://localhost:5173') {
      return callback(null, true);
    }

    if (/^https:\/\/.*\.ngrok-free\.app$/.test(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
}));

app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await saasPool.query('SELECT 1');

    res.json({
      ok: true,
      database: 'connected',
    });
  } catch (err) {
    res.status(503).json({
      ok: false,
      database: 'error',
      detail: err.message,
    });
  }
});

/* ===========================
   API Routes
=========================== */

app.use('/api/auth', authRoutes);
app.use('/api', dashboardRoutes);
app.use('/api/stores', storesRoutes);
app.use('/api/sync', syncRoutes);

/* ===========================
   Root
=========================== */

app.get('/', (req, res) => {
  res.json({
    name: 'AI Search SaaS — Client Portal API',
    auth: 'database-backed (auth.users)',
    endpoints: [
      '/api/auth/login',
      '/api/auth/me',
      '/api/dashboard',
      '/api/stores',
      '/api/health',
    ],
  });
});

module.exports = app;