# bCloud AI — Client Dashboard (AI Search SaaS)

A working client dashboard for the **Multi-Tenant AI Search SaaS**, driven by your real databases.

- **Frontend** — React + Vite. A database-backed login (e.g. `demo@bcloud.test` / `Password!234`) gates a pixel-faithful render of the provided dashboard. Every view is populated from the API.
- **Backend** — Node.js + Express. Dashboard data is fetched through **Prisma** (multi-schema models generated from your real DDL); login, health, and seed use **`node-postgres`** so the app always boots and login always works.

**How it's wired (and why):** the original dashboard cleanly separates its *data* (a `state` object) from its *rendering*. Rather than rewrite all nine views as React components (which risks visual drift and is large/untestable), the exact markup + script are preserved and the `state` is fed from one `GET /api/dashboard` payload. Result: identical UI, every list/table/figure live from the DB, and one fast round trip. Reads go through a Prisma repository layer (`src/repositories/*` + `prisma/*.prisma`); login/seed stay on raw SQL for reliability. If Prisma isn't generated yet, the dashboard degrades to built-in defaults instead of crashing — see `apps/api/prisma/README.md`.

```
ai-search-dashboard/
├─ apps/
│  ├─ web/                    # React + Vite frontend
│  │  └─ src/
│  │     ├─ api/              # client.js (fetch wrapper), endpoints.js
│  │     ├─ auth/             # AuthContext.jsx
│  │     ├─ dashboard/        # verbatim port: dashboard.css, markup.html, script.js
│  │     ├─ pages/            # Login.jsx, Dashboard.jsx
│  │     └─ styles/           # login.css
│  └─ api/                    # Express backend (node-postgres)
│     ├─ src/
│     │  ├─ db/               # pools.js (3 connection pools)
│     │  ├─ repositories/     # stores, products, support, account, overview, settings, auth
│     │  ├─ services/         # dashboardService.js (assembles the payload)
│     │  ├─ routes/           # auth.routes.js, dashboard.routes.js
│     │  ├─ middleware/       # auth.js (JWT)
│     │  └─ app.js, server.js
│     ├─ seed/                # seed.js (all 3 databases, idempotent)
│     ├─ scripts/             # create-client.js, create-demo.js
│     ├─ sql/                 # check.sql (verify schema is loaded)
│     └─ prisma/              # optional typed layer (db pull) — see prisma/README.md
└─ README.md
```

## Prerequisites

- **Node.js 18+** (the backend uses `node --watch`).
- **PostgreSQL** running locally with the three databases created and **your schema `.sql` files already run** against them:

  ```sql
  CREATE DATABASE saas_db;
  CREATE DATABASE search_db;
  CREATE DATABASE analytics_db;
  ```

  Connection strings live in `apps/api/.env` (defaults assume Postgres user `postgres` / password `Password!23` on `localhost:5432`). Edit them to match your setup. The `?schema=` suffix is ignored at runtime (queries use fully-qualified table names); it only matters for the optional Prisma path.

## Run it (two terminals)

### 1) Backend — `apps/api`

Login is **database-backed**: it authenticates against your real `auth.users` table (bcrypt password, `status='Active'`). There is no self-signup — logins are created by an admin. The seed below creates a demo login plus demo data so everything renders.

```bash
cd apps/api
npm install

# (first, make sure your schema .sql files have been run against the 3 DBs — see "Check your DB")

# seed all three databases (idempotent) — also creates the demo login demo@bcloud.test / Password!234
npm run seed

# generate the Prisma clients the dashboard reads through (one-time; reads the schema files only)
npm i -D prisma && npm i @prisma/client
npm run prisma:generate

# start the API on http://localhost:4000
npm run dev
```

> Remove `?schema=sl_demo` from the three `*_DATABASE_URL` values before `prisma:generate`/runtime
> (multiSchema uses each schema file's `schemas` list). The app still boots and login still works even
> if you skip Prisma — the dashboard just shows built-in defaults until the clients are generated.

The seed populates the demo tenant across `saas_db` (tenant, team users, stores, sync status, API key, support tickets), `search_db` (categories, products, variants, prices, synonyms), and `analytics_db` (popular searches, zero-result searches). It only inserts where empty, so re-running is safe.

To mint a real client login the way the admin would (separate from the demo):

```bash
npm run create:client -- --email maya@lumen.com --password "S3cret!" \
     --first Maya --last Lindqvist --company "Lumen Apparel"
```

This inserts a `tenant.tenants` row (if needed) and an `auth.users` row under it, bcrypt-hashed. Re-running with the same email resets that user's password.

> **Prisma** is optional and not used at runtime. To generate typed models from your real schema via introspection, see [`prisma/README.md`](apps/api/prisma/README.md).

### 2) Frontend — `apps/web`

```bash
cd apps/web
npm install
npm run dev      # opens http://localhost:5173
```

## Check your DB

The app needs your real tables to exist. Confirm with:

```bash
cd apps/api
psql "postgresql://postgres:Password!23@localhost:5432/saas_db" -f sql/check.sql
```

If the first query returns `NULL`s, the schema `.sql` files haven't been run on that database yet — run them first. If the second query returns no rows, run `npm run seed`.

## Log in

| Field    | Value               |
| -------- | ------------------- |
| Email    | `demo@bcloud.test`  |
| Password | `Password!234`      |

After logging in you'll see the full dashboard. **Sign out** is in the bottom-left of the sidebar.

## Verify connectivity

With the backend running:

```bash
# DB connectivity
curl http://localhost:4000/api/health      # -> {"ok":true,"database":"connected"}

# log in and fetch the current user
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@bcloud.test","password":"Password!234"}' | sed -E 's/.*"token":"([^"]+)".*/\1/')

curl -s http://localhost:4000/api/auth/me -H "Authorization: Bearer $TOKEN"

# the full dashboard payload (every view's data)
curl -s http://localhost:4000/api/dashboard -H "Authorization: Bearer $TOKEN"
```

## How the dashboard was ported

To keep the dashboard **byte-for-byte identical** to the provided file, it was split into three pieces rather than rewritten in JSX:

- `dashboard/dashboard.css` — the original `<style>` block, imported by Vite.
- `dashboard/markup.html` — the original `<body>` markup, imported as a raw string (`?raw`) and rendered with `dangerouslySetInnerHTML`.
- `dashboard/script.js` — the original `<script>`, re-exported as `initDashboard(serverData)`. `Dashboard.jsx` fetches `GET /api/dashboard`, then calls it once with the live data; the script overlays that onto its defaults, so the UI always renders even if a section is unavailable.

`React.StrictMode` is intentionally omitted so the imperative init runs exactly once.

## API endpoints

| Method | Path              | Auth | Purpose                                              |
| ------ | ----------------- | ---- | ---------------------------------------------------- |
| POST   | `/api/auth/login` | —    | Authenticate against `auth.users`, return JWT        |
| GET    | `/api/auth/me`    | JWT  | Current user (re-read fresh from the DB)             |
| GET    | `/api/dashboard`  | JWT  | Full UI payload for the tenant (every view's data)  |
| GET    | `/api/health`     | —    | Database connectivity (`SELECT 1`)                  |

## What's live from the DB vs. still to wire

**Live from your database now** (through Prisma, scoped to the logged-in tenant):

- **Stores** — `store.stores` + `store_sync_status` + per-store product counts (from the search DB).
- **Products** — `catalog.products` joined to category/variant/USD price; index status from `products.status`.
- **Support** — `support.support_tickets` + threaded `support_messages`.
- **Account** — team (`auth.users`), company profile (`tenant.tenants`), widget API key (`api.api_keys`).
- **Overview** — top searches & zero-result searches (`analytics.*`), a performance table, the **headline KPIs** (revenue / searches / CTR / conversion from `daily_search_stats`), and the **volume + trend charts** (30-day `daily_search_stats` series).
- **Billing** — usage figures driven by **real total search volume** (`daily_search_stats`) through the metered plan math.
- **Search Settings** — synonyms (`config.synonyms`).

**Still on built-in defaults (next pass, same pattern):**

- The conversion-funnel detail card and the response-time / sessions KPIs.
- **Write-backs** — create ticket, invite member, save settings, change plan currently update the UI only; persisting them to the DB is the next step.

## Notes

- This delivers the dashboard reading **live tenant data** end-to-end. The data layer is `node-postgres` behind a repository pattern; a typed Prisma layer is available via introspection (`prisma/README.md`).
- **`npm run seed`** writes real rows (demo tenant, team, stores, 8 products with variants/prices, support tickets, synonyms, search analytics) and creates the demo login. It's idempotent.
- **Login is database-backed**: it verifies email + bcrypt password against `auth.users` and requires `status='Active'`. Logins are created by an admin (`npm run create:client`, or the seed for the demo user) — no self-signup.
- Cross-database references (e.g. `products.store_id` → `stores.id`) are plain UUID columns; joins across databases happen in the app layer.
- `prisma db push` is used instead of migrations, and targets an isolated `sl_demo` schema so it never reconciles (or drops) objects in your existing schemas. Switch to `prisma migrate` when you want versioned schema history.
