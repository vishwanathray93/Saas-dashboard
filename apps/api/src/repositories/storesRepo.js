'use strict';

const { saasClient, searchClient } = require('../db/prismaClients');
const { saasPool } = require('../db/pools');
const { relativeTime, platformStyle } = require('./helpers');

function syncLabel(syncStatus) {
  const s = (syncStatus || '').toLowerCase();

  if (
    s === 'running' ||
    s === 'queued' ||
    s === 'pending' ||
    s === 'syncing'
  ) {
    return 'Syncing';
  }

  return 'Synced';
}

// Stores (SaaS DB) + Sync Status + Product Count
async function getStores({
  tenantId,
  page = 1,
  limit = 20,
  search = '',
  platform = '',
  status = '',
}) {
  if (!saasClient) {
    return {
      items: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
      },
    };
  }

  // -----------------------------
  // Build Prisma WHERE
  // -----------------------------
  const where = {
    tenant_id: tenantId,
    deleted_at: null,
  };

  if (search) {
    where.OR = [
      {
        name: {
          contains: search,
          mode: 'insensitive',
        },
      },
      {
        primary_domain: {
          contains: search,
          mode: 'insensitive',
        },
      },
    ];
  }

  if (platform) {
    where.platform = platform;
  }

  // -----------------------------
  // Total Count
  // -----------------------------
  const total = await saasClient.stores.count({
    where,
  });

  // -----------------------------
  // Stores
  // -----------------------------
  const stores = await saasClient.stores.findMany({
    where,
    orderBy: {
      created_at: 'asc',
    },
    skip: (page - 1) * limit,
    take: limit,
  });

  if (!stores.length) {
    return {
      items: [],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // -----------------------------
  // Sync Status
  // -----------------------------
  const ids = stores.map((store) => store.id);

  const syncRows = await saasClient.store_sync_status.findMany({
    where: {
      store_id: {
        in: ids,
      },
    },
  });

  const syncBy = Object.fromEntries(
    syncRows.map((row) => [row.store_id, row])
  );

  // -----------------------------
  // Product Counts
  // -----------------------------
  let counts = {};

  if (searchClient) {
    try {
      const grouped = await searchClient.products.groupBy({
        by: ['store_id'],
        where: {
          tenant_id: tenantId,
        },
        _count: {
          _all: true,
        },
      });

      counts = Object.fromEntries(
        grouped.map((g) => [g.store_id, g._count._all])
      );
    } catch (err) {
      console.error('Product count error:', err.message);
    }
  }

  // -----------------------------
  // Response Mapping
  // -----------------------------
  let items = stores.map((store) => {
    const sync = syncBy[store.id] || {};

    const label = syncLabel(sync.sync_status);

    const style = platformStyle(store.platform);

    return {
      id: store.id,
      name: store.name,
      platform: store.platform,
      domain: store.primary_domain || '—',

      products: counts[store.id] || 0,

      status: label,

      sync:
        label === 'Synced'
          ? relativeTime(sync.last_product_sync)
          : 'Syncing...',

      pct:
        label === 'Synced'
          ? 100
          : sync.sync_percentage || 62,

      bg: style.bg,
      letter: style.letter,
    };
  });

  // -----------------------------
  // Status Filter
  // -----------------------------
  if (status) {
    items = items.filter((item) => item.status === status);
  }

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
async function findIntegrationByPlatform(platform) {
  const { rows } = await saasPool.query(
    `
    SELECT *
    FROM api.integrations
    WHERE name=$1
      AND is_active=true
    LIMIT 1
    `,
    [platform]
  );

  return rows[0] || null;
}

async function createStore(data) {

    const { rows } = await saasPool.query(

`
INSERT INTO store.stores
(
tenant_id,
workspace_id,
name,
platform,
status,
primary_domain,
admin_url,
timezone,
currency_code,
locale,
is_live
)
VALUES
(
$1,
$2,
$3,
'Shopify',
'Active',
$4,
$5,
'UTC',
'USD',
'en',
TRUE
)
RETURNING *;
`,
[
data.tenantId,
data.workspaceId || null,
data.storeName,
data.storeUrl,
`${data.storeUrl}/admin`
]
);

return rows[0];

}

async function createStoreIntegration(data) {

const { rows } = await saasPool.query(

`
INSERT INTO api.store_integrations
(
store_id,
integration_id,
status
)
VALUES
(
$1,
$2,
'Active'
)
RETURNING *;
`,
[
data.storeId,
data.integrationId
]
);

return rows[0];

}

async function saveCredentials(data){

const { rows } = await saasPool.query(

`
INSERT INTO api.api_credentials
(
store_integration_id,
api_key,
metadata
)
VALUES
(
$1,
$2,
$3::jsonb
)
RETURNING *;
`,
[
data.storeIntegrationId,
data.apiKey,
JSON.stringify(data.metadata || {})
]
);

return rows[0];

}

async function createStoreSyncStatus(storeId){

await saasPool.query(

`
INSERT INTO store.store_sync_status
(
store_id,
sync_status
)
VALUES
(
$1,
'Pending'
)
`,
[
storeId
]
);

}

async function createInitialSyncJob(storeIntegrationId){

await saasPool.query(

`
INSERT INTO api.sync_jobs
(
store_integration_id,
job_type,
status
)
VALUES
(
$1,
'INITIAL_SYNC',
'Pending'
)
`,
[
storeIntegrationId
]
);

}
async function getStoreConnection(storeId) {

    const { rows } = await saasPool.query(
        `
        SELECT
            s.id,
            s.tenant_id,
            s.primary_domain,
            ac.api_key
        FROM store.stores s
        INNER JOIN api.store_integrations si
            ON si.store_id = s.id
        INNER JOIN api.api_credentials ac
            ON ac.store_integration_id = si.id
        WHERE s.id = $1
        LIMIT 1
        `,
        [storeId]
    );

    return rows[0] || null;
}

module.exports = {
  getStores,
  findIntegrationByPlatform,
  createStore,
  createStoreIntegration,
  saveCredentials,
  createStoreSyncStatus,
  createInitialSyncJob,
  getStoreConnection,
};