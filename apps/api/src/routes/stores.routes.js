'use strict';

const express = require('express');

const router = express.Router();

const storesService = require('../services/stores.service');

router.get('/', async (req, res) => {
  try {
    // TODO:
    // Replace this with authenticated tenant later.
    const tenantId =
      req.user?.tenantId ||
      req.query.tenantId ||
      req.headers['x-tenant-id'];

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: 'Tenant ID is required',
      });
    }

    const result = await storesService.getStores(
      req.query,
      tenantId
    );

    res.json({
      success: true,
      ...result,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: 'Unable to load stores',
    });
  }
});
// ----------------------------------------
// Connect Shopify Store
// ----------------------------------------
router.post('/connect/shopify', async (req, res) => {
  try {
    const tenantId =
      req.user?.tenantId ||
      req.body.tenantId ||
      req.headers['x-tenant-id'];

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: 'Tenant ID is required.',
      });
    }

    const result = await storesService.connectShopify({
      tenantId,
      workspaceId: req.body.workspaceId,

      storeName: req.body.storeName,
      storeUrl: req.body.storeUrl,
      accessToken: req.body.accessToken,

      syncProducts: req.body.syncProducts,
      syncCollections: req.body.syncCollections,
      syncInventory: req.body.syncInventory,
      syncImages: req.body.syncImages,
    });

    res.status(201).json(result);

  } catch (err) {

    console.error('Shopify Connection Error:', err);

    res.status(500).json({
      success: false,
      message: err.message || 'Unable to connect Shopify store.',
    });

  }
});

module.exports = router;