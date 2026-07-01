'use strict';

/**
 * Creates a known DEMO client login for testing, by calling the same code path a super-admin uses.
 * Run from apps/api:  npm run create:demo
 *
 *   email    : demo@bcloud.test
 *   password : Password!234
 *
 * Re-running just resets the demo password (idempotent).
 */

const { createClient } = require('./create-client');
const { saasPool: pool } = require('../src/db/pools');

createClient({
  email: 'demo@bcloud.test',
  password: 'Password!234',
  firstName: 'Maya',
  lastName: 'Lindqvist',
  company: 'Lumen Apparel',
})
  .then((r) => {
    console.log(`\n✓ demo client ${r.created ? 'created' : 'updated'}`);
    console.log('  email    : demo@bcloud.test');
    console.log('  password : Password!234');
    console.log(`  userId   : ${r.userId}`);
    console.log(`  tenantId : ${r.tenantId}`);
    console.log('\nLog in at the dashboard with demo@bcloud.test / Password!234\n');
  })
  .catch((err) => {
    console.error('\n✗ failed:', err.message);
    if (/relation .*auth\.users.* does not exist/i.test(err.message)) {
      console.error('  → auth.users not found. Run your schema .sql files against saas_db first.\n');
    }
    process.exitCode = 1;
  })
  .finally(() => pool.end());
