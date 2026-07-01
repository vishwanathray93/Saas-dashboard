const shopify = require('./src/integrations/shopify');

(async () => {
  const result = await shopify.verifyCredentials(
    'https://your-store.myshopify.com',
    'shpat_xxxxxxxxxxxxxxxxx'
  );

  console.log(result);
})();