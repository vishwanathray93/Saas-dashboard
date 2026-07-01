'use strict';

const { decrypt } = require('../utils/crypto');
const storesRepo = require('../repositories/storesRepo');
const productsRepo = require('../repositories/productsRepo');
const shopifyProducts = require('../integrations/shopify.products');

/**
 * Initial Shopify Product Sync
 */
async function startShopifySync(storeId) {

    // Load Store + Credentials
    const store = await storesRepo.getStoreConnection(storeId);

    if (!store) {
        throw new Error('Store not found.');
    }

    // Update Status
    await productsRepo.updateSyncStatus(
        storeId,
        'Running',
        5
    );

    // Decrypt Admin API Token
    const accessToken = decrypt(
        store.api_key
    );

    // Fetch Products
    const products = await shopifyProducts.fetchProducts(
        store.primary_domain,
        accessToken
    );

    // Remove Existing Products
    await productsRepo.deleteStoreProducts(
        storeId
    );

    // Save Products
    await productsRepo.bulkInsertProducts(
        storeId,
        store.tenant_id,
        products
    );

    // Finish
    await productsRepo.updateSyncStatus(
        storeId,
        'Completed',
        100
    );

    return {

        success: true,

        totalProducts: products.length

    };

}

module.exports = {

    startShopifySync

};