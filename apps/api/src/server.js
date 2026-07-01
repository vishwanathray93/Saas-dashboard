'use strict';

require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 4000;
const WEB_ORIGIN = process.env.WEB_ORIGIN || 'http://localhost:5173';

app.listen(PORT, '0.0.0.0', () => {
  console.log('========================================');
  console.log(`🚀 API Server Running`);
  console.log(`📍 Local   : http://localhost:${PORT}`);
  console.log(`🌐 Host    : 0.0.0.0:${PORT}`);
  console.log(`🔒 CORS    : ${WEB_ORIGIN}`);
  console.log('========================================');
});