'use strict';

const {
    saasClient,
    searchClient
} = require('../db/prismaClients');
const { relativeTime } = require('./helpers');

// catalog.products.status → dashboard index-status label.
function indexLabel(status) {
  switch ((status || '').toLowerCase()) {
    case 'active':
      return 'Indexed';
    case 'draft':
      return 'Pending';
    case 'archived':
    case 'deleted':
      return 'Error';
    default:
      return 'Indexed';
  }
}

// Products joined (in app code) to their first variant, USD price, and category.
async function getProducts(tenantId) {
  if (!searchClient) return [];

  const products = await searchClient.products.findMany({
    where: { tenant_id: tenantId },
    orderBy: { title: 'asc' },
  });
  if (!products.length) return [];

  const productIds = products.map((p) => p.id);
  const categoryIds = [...new Set(products.map((p) => p.category_id).filter(Boolean))];

  const variants = await searchClient.product_variants.findMany({
    where: { product_id: { in: productIds } },
    orderBy: { created_at: 'asc' },
  });
  const firstVariant = {};
  for (const v of variants) if (!firstVariant[v.product_id]) firstVariant[v.product_id] = v;

  const variantIds = Object.values(firstVariant).map((v) => v.id);
  const prices = variantIds.length
    ? await searchClient.product_prices.findMany({
        where: { variant_id: { in: variantIds }, currency: 'USD' },
      })
    : [];
  const priceBy = Object.fromEntries(prices.map((p) => [p.variant_id, p]));

  const cats = categoryIds.length
    ? await searchClient.categories.findMany({ where: { id: { in: categoryIds } } })
    : [];
  const catBy = Object.fromEntries(cats.map((c) => [c.id, c.name]));

  return products.map((p) => {
    const v = firstVariant[p.id];
    const pr = v ? priceBy[v.id] : null;
    return {
      id: p.id,
      name: p.title,
      sku: (v && v.sku) || '—',
      cat: (p.category_id && catBy[p.category_id]) || 'Uncategorized',
      price: pr ? Number(pr.price) : 0,
      inv: v && v.inventory_qty != null ? v.inventory_qty : 0,
      index: indexLabel(p.status),
      updated: relativeTime(p.updated_at),
    };
  });
}

async function deleteStoreProducts(storeId) {
    return searchClient.products.deleteMany({
        where: {
            store_id: storeId
        }
    });
}
async function updateSyncStatus(
    storeId,
    status,
    percentage = 0
) {

    return saasClient.store_sync_status.upsert({

        where: {
            store_id: storeId
        },

        update: {
            sync_status: status,
            updated_at: new Date()
        },

        create: {

            store_id: storeId,

            sync_status: status,

            updated_at: new Date()

        }

    });

}

    async function bulkInsertProducts(storeId, tenantId, products) {

        for (const p of products) {

          const product = await searchClient.products.upsert({

        where: {

            store_id_external_product_id: {

                store_id: storeId,

                external_product_id: String(p.id)

            }

        },

        update: {

            title: p.title,

            description: p.body_html || null,

            handle: p.handle,

            image_url: p.image?.src || null,

            updated_at: new Date()

        },

        create: {

            tenant_id: tenantId,

            store_id: storeId,

            external_product_id: String(p.id),

            title: p.title,

            description: p.body_html || null,

            handle: p.handle,

            image_url: p.image?.src || null,

            product_url: null

        }

    });

                for (const variant of p.variants) {

          
                    let dbVariant = await searchClient.product_variants.findFirst({

            where: {

                product_id: product.id,

                external_variant_id: String(variant.id)

            }

        });

        if (dbVariant) {

            dbVariant =
                await searchClient.product_variants.update({

                    where: {

                        id: dbVariant.id

                    },

                    data: {

                        sku: variant.sku,

                        barcode: variant.barcode,

                        option1: variant.option1,

                        option2: variant.option2,

                        option3: variant.option3,

                        inventory_qty:
                            variant.inventory_quantity || 0,

                        updated_at: new Date()

                    }

                });

        } else {

            dbVariant =
                await searchClient.product_variants.create({

                    data: {

                        product_id: product.id,

                        external_variant_id: String(variant.id),

                        sku: variant.sku,

                        barcode: variant.barcode,

                        option1: variant.option1,

                        option2: variant.option2,

                        option3: variant.option3,

                        inventory_qty:
                            variant.inventory_quantity || 0

                    }

                });

        }
                  await searchClient.product_prices.upsert({

            where: {

                variant_id_currency: {

                    variant_id: dbVariant.id,

                    currency: "USD"

                }

            },

            update: {

                price: Number(variant.price || 0),

                compare_at_price:
                    variant.compare_at_price
                        ? Number(variant.compare_at_price)
                        : null

            },

            create: {

                variant_id: dbVariant.id,

                currency: "USD",

                price: Number(variant.price || 0),

                compare_at_price:
                    variant.compare_at_price
                        ? Number(variant.compare_at_price)
                        : null

            }

        });

                }
              await syncProductImages(
                product.id,
                p.images || []
            );

        }

    }

async function syncProductImages(productId, images = []) {

    if (!images.length) {
        return;
    }

    // Remove old images
    await searchClient.product_images.deleteMany({
        where: {
            product_id: productId
        }
    });

    // Insert new images
    for (let i = 0; i < images.length; i++) {

        const img = images[i];

        await searchClient.product_images.create({

            data: {

                product_id: productId,

                image_url: img.src,

                alt_text: img.alt || null,

                position: img.position || (i + 1),

                is_primary: i === 0

            }

        });

    }

}
module.exports = {

    getProducts,

    deleteStoreProducts,

    updateSyncStatus,

    bulkInsertProducts,
 syncProductImages
};
