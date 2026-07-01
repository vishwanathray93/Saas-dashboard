# Prisma — the dashboard read layer

The dashboard's data is fetched through **Prisma** (`src/repositories/*` use the three generated
clients). Models are hand-written in `saas.prisma`, `search.prisma`, and `analytics.prisma` from
the real database DDL, with `multiSchema` and `@@schema(...)` per model.

Login, the health check, and the seed deliberately stay on raw SQL (`src/db/pools.js`) so the app
**always boots and login always works** — even before Prisma is generated. If the generated clients
are missing, `src/db/prismaClients.js` exports `null`, every dashboard read returns empty, and the UI
falls back to its built-in defaults instead of crashing. Generate the clients and real data appears.

## Setup (one time)

Prisma is intentionally **not** in the default dependencies, so a plain `npm install` stays fast and
offline-friendly. Install it, then generate:

```bash
cd apps/api
npm i -D prisma
npm i @prisma/client
npm run prisma:generate
```

`prisma:generate` runs `prisma generate` for all three schema files, emitting clients to
`src/generated/{saas,search,analytics}`. `generate` reads the schema files only — it does **not**
need a database connection.

> **`?schema=` note:** with `multiSchema`, the `schemas = [...]` list in each `.prisma` file selects
> which schemas are used — not the URL's `?schema=` param. Remove `?schema=sl_demo` from the three
> `*_DATABASE_URL` values before running anything that connects (it's harmless for `generate`, which
> doesn't connect, and harmless for the SQL pools, which use fully-qualified table names).

## Keeping models in sync with your DB

The hand-written models cover the tables the dashboard reads. To regenerate **all** models from your
live database by introspection (and pick up any columns/tables not modeled here):

```bash
npm run prisma:pull       # prisma db pull for all three schemas
npm run prisma:generate
```

## How a repository uses Prisma

```js
const { searchClient } = require('../db/prismaClients');

async function getProducts(tenantId) {
  if (!searchClient) return []; // not generated yet → UI defaults
  const products = await searchClient.products.findMany({
    where: { tenant_id: tenantId },
    orderBy: { title: 'asc' },
  });
  // variants / prices / categories fetched and joined in app code (cross-table, multi-DB safe)
  // ...map to the UI shape...
}
```

Models are scalar-only (no relations) on purpose: joins are done with a few `findMany` calls and
merged in code, which keeps generation robust and makes the cross-database joins (search ↔ saas)
explicit. Add relations with `prisma db pull` if you prefer `include`.
