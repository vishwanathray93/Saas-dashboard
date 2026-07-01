-- Run this against saas_db to see what's actually there.
--   psql "postgresql://postgres:Password!23@localhost:5432/saas_db" -f sql/check.sql
-- (or paste into pgAdmin / DBeaver / TablePlus)

-- 1) Do the core tables exist?  A NULL means the table is missing
--    (i.e. the schema .sql files haven't been run on this database yet).
SELECT to_regclass('auth.users')     AS auth_users,
       to_regclass('tenant.tenants') AS tenant_tenants,
       to_regclass('store.stores')   AS store_stores;

-- 2) Is the demo user present?  (no rows = not created yet — run: npm run create:demo)
SELECT id, email, status, user_type, tenant_id
FROM auth.users
WHERE email = 'demo@bcloud.test';
