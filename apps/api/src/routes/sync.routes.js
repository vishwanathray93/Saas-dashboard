'use strict';

const express = require('express');

const router = express.Router();

const syncService = require('../services/sync.service');

router.post('/shopify/:storeId', async (req, res) => {

    try {

        const result = await syncService.startShopifySync(
            req.params.storeId
        );

        res.json(result);

    } catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

});

module.exports = router;