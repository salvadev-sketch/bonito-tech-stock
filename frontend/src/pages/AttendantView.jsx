import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import api from '../utils/api';

const CATEGORY_ICONS = {
  'Screen Protectors': '🛡️',
  'Batteries': '🔋',
  'Anti-Shock Cases': '📱',
  'Phone Covers': '📲',
};

export default function AttendantView() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [view, setView] = useState('home'); // home | products | stock | history
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [mine, setMine] = useState([]);
  const [msg, setMsg] = useState('');
  const [saleForm, setSaleForm] = useState(null); // { product, quantity }

  const flash = (text) => { setMsg(text); setTimeout(() => setMsg(''), 4000); };

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data));
    api.get('/products').then(r => setAllProducts(r.data));
  }, []);

  const openCategory = (cat) => {
    setSelectedCategory(cat);
    setView('products');
  };

  const productsForView = allProducts.filter(p => {
    if (selectedCategory && p.category !== selectedCategory.name) return false;
    return true;
  });

  const confirmSale = async () => {
    if (!saleForm) return;
    try {
      await api.post('/stock/out', { productId: saleForm.product._id, quantity: saleForm.quantity, reason: 'SALE' });
      flash(`✅ ${t('soldMsg', saleForm.quantity, saleForm.product.name)}`);
      setSaleForm(null);
      const r = await api.get('/products');
      setAllProducts(r.data);
    } catch (err) { flash(`❌ ${err.response?.data?.message || t('saleFailed')}`); }
  };

  const goHome = () => { setView('home'); setSelectedCategory(null); setSaleForm(null); };

  const fetchMine = async () => {
    const r = await api.get('/stock/movements/mine');
    setMine(r.data);
    setView('history');
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '20px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
          <p style={{ fontSize: 13, color: '#6b7280' }}>👋 {user.name}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {view !== 'home' && <button className="btn btn-secondary btn-sm" onClick={goHome}>🏠 {t('home')}</button>}
          <button className="btn btn-danger btn-sm" onClick={logout}>{t('logout')}</button>
        </div>
      </div>

      {msg && <div style={{ background: msg.startsWith('❌') ? '#fee2e2' : '#dcfce7', color: msg.startsWith('❌') ? '#991b1b' : '#166534', padding: '10px 16px', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>{msg}</div>}

      {view === 'home' && (
        <>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 14 }}>{t('whatSelling')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
            {categories.map(cat => (
              <button key={cat._id} onClick={() => openCategory(cat)} className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: 24, background: 'white', border: '1.5px solid #e5e7eb' }}>
                <span style={{ fontSize: 32 }}>{CATEGORY_ICONS[cat.name] || '📦'}</span>
                <span style={{ fontSize: 13, fontWeight: 600, textAlign: 'center' }}>{cat.name}</span>
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setView('stock')}>📦 {t('viewStock')}</button>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={fetchMine}>🧾 {t('mySales')}</button>
          </div>
        </>
      )}

      {view === 'products' && (
        <>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>{selectedCategory.name}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {productsForView.map(p => (
              <button key={p._id} onClick={() => setSaleForm({ product: p, quantity: 1 })} disabled={p.stock === 0} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left', opacity: p.stock === 0 ? 0.5 : 1 }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 36 }}>{p.name}</p>
                  <p style={{ fontSize: 20, color: '#9ca3af' }}>{p.stock} {t('inStock')}</p>
                </div>
              </button>
            ))}
            {productsForView.length === 0 && <p style={{ color: '#9ca3af', fontSize: 14, textAlign: 'center', padding: 20 }}>{t('noProductsFound')}</p>}
          </div>
        </>
      )}

      {view === 'stock' && (
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>{t('currentStock')}</h2>
          {allProducts.map(p => (
            <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f3f4f6', fontSize: 14 }}>
              <span>{p.name}</span>
              <span style={{ fontWeight: 600, color: p.stock <= p.lowStockThreshold ? '#dc2626' : '#1f2937' }}>{p.stock}</span>
            </div>
          ))}
        </div>
      )}

      {view === 'history' && (
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>{t('mySalesHistory')}</h2>
          {mine.length === 0 ? <p style={{ color: '#9ca3af', fontSize: 14 }}>{t('noSalesYet')}</p> : mine.map(m => (
            <div key={m._id} style={{ padding: '10px 0', borderBottom: '1px solid #f3f4f6', fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 500 }}>{m.productName}</span>
                <span style={{ color: '#dc2626', fontWeight: 600 }}>-{m.quantity}</span>
              </div>
              <div style={{ color: '#9ca3af', marginTop: 2 }}>{new Date(m.createdAt).toLocaleString()} · {m.reason}</div>
            </div>
          ))}
        </div>
      )}

      {/* Sale confirmation modal */}
      {saleForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'flex-end', zIndex: 200 }}>
          <div style={{ background: 'white', width: '100%', borderRadius: '20px 20px 0 0', padding: 24 }}>
            <h3 style={{ fontWeight: 600, marginBottom: 16 }}>{t('confirmSale')}</h3>
            <p style={{ fontSize: 15, marginBottom: 4 }}>{saleForm.product.name}</p>
            <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>{saleForm.product.stock} {t('inStock')}</p>
            <label>{t('quantity')}</label>
            <input type="number" min="1" max={saleForm.product.stock} value={saleForm.quantity} onChange={e => setSaleForm({ ...saleForm, quantity: Number(e.target.value) })} style={{ marginBottom: 16 }} />
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSaleForm(null)}>{t('cancel')}</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={confirmSale}>✅ {t('confirmSaleBtn')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
