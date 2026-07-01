import { request } from './client';

export function connectShopify(data) {
    return request('/api/stores/connect/shopify', {
        method: 'POST',
        auth: true,
        body: data
    });
}

export function syncShopify(storeId) {
    return request(`/api/sync/shopify/${storeId}`, {
        method: 'POST',
        auth: true
    });
}