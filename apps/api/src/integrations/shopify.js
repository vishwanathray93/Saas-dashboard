'use strict';

const axios = require('axios');

const SHOPIFY_API_VERSION =
  process.env.SHOPIFY_API_VERSION || '2025-01';

/**
 * Remove trailing slash
 */
function normalizeStoreUrl(url) {
  if (!url) return '';

  return url.trim().replace(/\/$/, '');
}

/**
 * Validate URL format
 */
function validateStoreUrl(storeUrl) {
  const url = normalizeStoreUrl(storeUrl);

  if (!/^https:\/\/.+\.myshopify\.com$/i.test(url)) {
    throw new Error(
      'Invalid Shopify store URL. Example: https://store.myshopify.com'
    );
  }

  return url;
}

/**
 * Axios client
 */
function client(storeUrl, accessToken) {
  const baseURL = `${validateStoreUrl(
    storeUrl
  )}/admin/api/${SHOPIFY_API_VERSION}`;

  return axios.create({
    baseURL,
    timeout: 30000,
    headers: {
      'X-Shopify-Access-Token': accessToken,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });
}

/**
 * Verify Admin API Token
 */
async function verifyCredentials(storeUrl, accessToken) {
  try {
    const api = client(storeUrl, accessToken);

    const { data } = await api.get('/shop.json');

    return {
      success: true,
      shop: data.shop,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err.response?.data?.errors ||
        err.message ||
        'Shopify authentication failed.',
    };
  }
}

/**
 * Shop Information
 */
async function getShop(storeUrl, accessToken) {
  const api = client(storeUrl, accessToken);

  const { data } = await api.get('/shop.json');

  return data.shop;
}

/**
 * Products
 */
async function getProducts(
  storeUrl,
  accessToken,
  limit = 250
) {
  const api = client(storeUrl, accessToken);

  const { data } = await api.get('/products.json', {
    params: {
      limit,
    },
  });

  return data.products || [];
}

/**
 * Collections
 */
async function getCollections(
  storeUrl,
  accessToken,
  limit = 250
) {
  const api = client(storeUrl, accessToken);

  const { data } = await api.get(
    '/custom_collections.json',
    {
      params: {
        limit,
      },
    }
  );

  return data.custom_collections || [];
}

/**
 * Inventory
 */
async function getInventoryLevels(
  storeUrl,
  accessToken,
  inventoryItemIds
) {
  const api = client(storeUrl, accessToken);

  const { data } = await api.get(
    '/inventory_levels.json',
    {
      params: {
        inventory_item_ids:
          inventoryItemIds.join(','),
      },
    }
  );

  return data.inventory_levels || [];
}

/**
 * Test connection
 */
async function ping(storeUrl, accessToken) {
  const result = await verifyCredentials(
    storeUrl,
    accessToken
  );

  return result.success;
}

module.exports = {
  normalizeStoreUrl,
  validateStoreUrl,
  verifyCredentials,
  getShop,
  getProducts,
  getCollections,
  getInventoryLevels,
  ping,
};