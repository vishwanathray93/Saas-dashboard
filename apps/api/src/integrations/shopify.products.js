const axios = require('axios');

'use strict';

// const axios = require('axios');

async function fetchProducts(storeUrl, accessToken) {

    let products = [];

    let nextUrl =
        `${storeUrl}/admin/api/2025-01/products.json?limit=250`;

    while (nextUrl) {

        const response = await axios.get(nextUrl, {

            headers: {
                'X-Shopify-Access-Token': accessToken,
                'Content-Type': 'application/json'
            }

        });

        products.push(...response.data.products);

        const link = response.headers.link;

        if (!link || !link.includes('rel="next"')) {

            nextUrl = null;

        } else {

            nextUrl = link
                .split(',')
                .find(x => x.includes('rel="next"'))
                .match(/<(.*)>/)[1];

        }

    }

    return products;
}

async function fetchProduct(productId, storeUrl, accessToken) {

    const response = await axios.get(

        `${storeUrl}/admin/api/2025-01/products/${productId}.json`,

        {

            headers: {
                'X-Shopify-Access-Token': accessToken
            }

        }

    );

    return response.data.product;
}

async function fetchCollections(storeUrl, accessToken) {

    const response = await axios.get(

        `${storeUrl}/admin/api/2025-01/custom_collections.json`,

        {

            headers: {
                'X-Shopify-Access-Token': accessToken
            }

        }

    );

    return response.data.custom_collections;
}

module.exports = {
    fetchProducts,
    fetchProduct,
    fetchCollections
};