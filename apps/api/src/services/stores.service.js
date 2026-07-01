'use strict';

const storesRepo = require('../repositories/storesRepo');
const shopify = require('../integrations/shopify');
const { encrypt } = require('../utils/crypto');

async function getStores(query, tenantId) {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 20);

  return storesRepo.getStores({
    tenantId,
    page,
    limit,
    search: query.search || '',
    platform: query.platform || '',
    status: query.status || '',
  });
}

async function connectShopify(payload) {
  const {
    tenantId,
    workspaceId,
    storeName,
    storeUrl,
    accessToken,
    syncProducts = true,
    syncCollections = true,
    syncInventory = true,
    syncImages = true,
  } = payload;

  if (!tenantId) {
    throw new Error('Tenant ID is required.');
  }

  if (!storeName) {
    throw new Error('Store name is required.');
  }

  if (!storeUrl) {
    throw new Error('Store URL is required.');
  }

  if (!accessToken) {
    throw new Error('Shopify Admin API Token is required.');
  }

  // Verify Shopify credentials
  const verification = await shopify.verifyCredentials(
    storeUrl,
    accessToken
  );

  if (!verification.success) {
    throw new Error(verification.message);
  }

  // Find Shopify integration
  const integration =
    await storesRepo.findIntegrationByPlatform('Shopify');

  if (!integration) {
    throw new Error(
      'Shopify integration record not found.'
    );
  }

  // Create Store
  const store = await storesRepo.createStore({
    tenantId,
    workspaceId,
    storeName,
    storeUrl,
  });

  // Link Store ↔ Integration
  const storeIntegration =
    await storesRepo.createStoreIntegration({
      storeId: store.id,
      integrationId: integration.id,
    });

  // Save encrypted credentials
  await storesRepo.saveCredentials({
    storeIntegrationId: storeIntegration.id,
    apiKey: encrypt(accessToken),
    metadata: {
      syncProducts,
      syncCollections,
      syncInventory,
      syncImages,
    },
  });

  // Initialize sync status
  await storesRepo.createStoreSyncStatus(store.id);

  // Queue initial sync
  await storesRepo.createInitialSyncJob(
    storeIntegration.id
  );

  return {
    success: true,
    storeId: store.id,
    integrationId: storeIntegration.id,
    shop: verification.shop,
  };
}

module.exports = {
  getStores,
  connectShopify,
};