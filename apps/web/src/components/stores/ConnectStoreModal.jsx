import { useState } from 'react';
import { api } from '../../api/endpoints.js'; // 🔧 ADAPT path if your api lives elsewhere

const SYNC_DEFAULTS = { products: true, collections: true, inventory: true, images: true };

export default function ConnectStoreModal({ open, onClose, onSuccess }) {
  const [method, setMethod] = useState('token');      // 'oauth' | 'token'
  const [storeName, setStoreName] = useState('');
  const [storeUrl, setStoreUrl] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [sync, setSync] = useState(SYNC_DEFAULTS);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  function validate() {
    if (!storeName.trim()) return 'Store name is required';
    if (!storeUrl.trim()) return 'Store URL is required';
    const host = storeUrl.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    const normalized = host.includes('.') ? host : `${host}.myshopify.com`;
    if (!normalized.endsWith('.myshopify.com'))
      return 'Use your Shopify admin URL, e.g. your-store.myshopify.com';
    if (method === 'token') {
      if (!accessToken.trim()) return 'Admin API access token is required';
      if (!accessToken.trim().startsWith('shpat_'))
        return 'Shopify admin tokens start with "shpat_"';
    }
    return '';
  }

  async function handleSubmit() {
    if (submitting) return;
    const v = validate();
    if (v) { setError(v); return; }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.connectShopify({
        storeName: storeName.trim(),
        storeUrl: storeUrl.trim(),
        accessToken: accessToken.trim(),
        syncOptions: sync,
      });
      onSuccess?.(res);   // parent re-fetches the store list
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Could not connect the store. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const toggleSync = (k) => setSync((s) => ({ ...s, [k]: !s[k] }));

  return (
    <div style={S.overlay} onMouseDown={onClose}>
      <div className="card" style={S.panel} onMouseDown={(e) => e.stopPropagation()}>
        <div style={S.head}>
          <div style={S.title}><span style={S.badge}>S</span>Connect Shopify store</div>
          <button style={S.x} onClick={onClose} aria-label="Close">×</button>
        </div>

        <label style={S.label}>Store Name *</label>
        <input className="inp-style" style={S.input} placeholder="Lumen Main"
          value={storeName} onChange={(e) => setStoreName(e.target.value)} autoFocus />

        <label style={S.label}>Store URL *</label>
        <input className="inp-style" style={S.input} placeholder="https://lumen.myshopify.com"
          value={storeUrl} onChange={(e) => setStoreUrl(e.target.value)} />

        <label style={S.label}>Connection Method</label>
        <div style={S.methods}>
          <button type="button" style={method === 'oauth' ? S.methodOn : S.method}
            onClick={() => setMethod('oauth')}>OAuth (Recommended)</button>
          <button type="button" style={method === 'token' ? S.methodOn : S.method}
            onClick={() => setMethod('token')}>Admin API Token</button>
        </div>

        {method === 'token' ? (
          <>
            <label style={S.label}>Admin API Access Token *</label>
            <input className="inp-style" style={S.input} type="password"
              placeholder="shpat_••••••••••••••••••••"
              value={accessToken} onChange={(e) => setAccessToken(e.target.value)} />
          </>
        ) : (
          <div style={S.note}>
            OAuth requires your Shopify app credentials + redirect URL. Use <b>Admin API Token</b> for
            now — OAuth is the next slice.
          </div>
        )}

        <label style={S.label}>Sync</label>
        <div style={S.syncRow}>
          {[['products','Products'],['collections','Collections'],['inventory','Inventory'],['images','Images']]
            .map(([k, lbl]) => (
              <label key={k} style={S.check}>
                <input type="checkbox" checked={sync[k]} onChange={() => toggleSync(k)} /> {lbl}
              </label>
          ))}
        </div>

        {error && <div style={S.error}>{error}</div>}

        <div style={S.actions}>
          <button style={S.cancel} onClick={onClose} disabled={submitting}>Cancel</button>
          <button style={{ ...S.connect, opacity: submitting || method === 'oauth' ? 0.6 : 1 }}
            onClick={handleSubmit} disabled={submitting || method === 'oauth'}>
            {submitting ? 'Connecting…' : 'Connect & Sync'}
          </button>
        </div>
      </div>
    </div>
  );
}

const PURPLE = '#A855F7';
const S = {
  overlay: { position:'fixed', inset:0, background:'rgba(17,17,20,.45)', backdropFilter:'blur(2px)', display:'grid', placeItems:'center', zIndex:200, padding:16 },
  panel: { width:'min(560px, 100%)', maxHeight:'90vh', overflow:'auto', padding:22, borderRadius:16 },
  head: { display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 },
  title: { display:'flex', alignItems:'center', gap:10, fontWeight:700, fontSize:17 },
  badge: { width:26, height:26, borderRadius:8, background:'#95BF47', color:'#fff', display:'grid', placeItems:'center', fontWeight:800, fontSize:14 },
  x: { border:'none', background:'transparent', fontSize:24, lineHeight:1, cursor:'pointer', color:'#8a8a93' },
  label: { display:'block', fontSize:12.5, fontWeight:600, color:'#5C5C66', margin:'12px 0 6px' },
  input: { width:'100%' },
  methods: { display:'flex', gap:8 },
  method: { flex:1, padding:'9px 10px', borderRadius:10, border:'1px solid #E5E5E0', background:'#fff', cursor:'pointer', fontSize:13, fontWeight:600, color:'#5C5C66' },
  methodOn: { flex:1, padding:'9px 10px', borderRadius:10, border:`1px solid ${PURPLE}`, background:'#FAF5FF', cursor:'pointer', fontSize:13, fontWeight:700, color:PURPLE },
  note: { background:'#FAF5FF', border:'1px solid #EAD9FB', color:'#6B4E8A', padding:'10px 12px', borderRadius:10, fontSize:12.5, marginTop:6 },
  syncRow: { display:'flex', flexWrap:'wrap', gap:'8px 16px' },
  check: { display:'flex', alignItems:'center', gap:6, fontSize:13, color:'#3f3f46', cursor:'pointer' },
  error: { marginTop:14, background:'#FEF2F2', border:'1px solid #FECACA', color:'#B91C1C', padding:'10px 12px', borderRadius:10, fontSize:13 },
  actions: { display:'flex', justifyContent:'flex-end', gap:10, marginTop:20 },
  cancel: { padding:'10px 16px', borderRadius:10, border:'1px solid #E5E5E0', background:'#fff', cursor:'pointer', fontWeight:600, fontSize:13.5 },
  connect: { padding:'10px 18px', borderRadius:10, border:'none', background:PURPLE, color:'#fff', cursor:'pointer', fontWeight:700, fontSize:13.5 },
};