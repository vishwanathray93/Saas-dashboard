import { useState } from 'react';
import { connectShopify, syncShopify } from '../../api/shopify';

export default function ShopifyForm({ tenantId, workspaceId, onSuccess }) {

    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({

        storeName: '',

        storeUrl: '',

        accessToken: ''

    });

    const change = (e) => {

        setForm({

            ...form,

            [e.target.name]: e.target.value

        });

    };

    const submit = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);

            const result = await connectShopify({

                tenantId,

                workspaceId,

                ...form

            });

            await syncShopify(result.storeId);

            alert('Store connected successfully');

            if (onSuccess) {

                onSuccess();

            }

        } catch (err) {

            alert(err.message);

        } finally {

            setLoading(false);

        }

    };

    return (

        <form onSubmit={submit}>

            <input
                name="storeName"
                placeholder="Store Name"
                value={form.storeName}
                onChange={change}
                required
            />

            <input
                name="storeUrl"
                placeholder="https://store.myshopify.com"
                value={form.storeUrl}
                onChange={change}
                required
            />

            <input
                name="accessToken"
                placeholder="Shopify Admin API Token"
                value={form.accessToken}
                onChange={change}
                required
            />

            <button
                type="submit"
                disabled={loading}
            >
                {loading ? 'Connecting...' : 'Connect Store'}
            </button>

        </form>

    );

}