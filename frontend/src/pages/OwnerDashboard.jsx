import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';

const C = {
  bg: '#0D1B2A', surface: '#1E2D3D', surfaceHover: '#243547',
  accent: '#F5A623', accentDim: 'rgba(245,166,35,0.15)',
  red: '#C0392B', redDim: 'rgba(192,57,43,0.15)',
  text: '#F8F9FA', textMuted: '#8A9BB0',
  border: 'rgba(255,255,255,0.07)',
};

const TABS = ['overview', 'products', 'stock in', 'stock out', 'movements', 'audit', 'team'];
const TAB_LABELS = { overview: 'Overview', products: 'Products', 'stock in': 'Stock In', 'stock out': 'Stock Out', movements: 'Movements', audit: 'Audit', team: 'Team' };
const TAB_ICONS = { overview: '⬡', products: '▦', 'stock in': '⬇', 'stock out': '⬆', movements: '⟲', audit: '◧', team: '◎' };

const RESPONSIVE_CSS = `
  .bts-app { overflow-x: hidden; }
  .bts-hamburger { display: none; }
  .bts-backdrop { display: none; }
  @media (max-width: 880px) {
    .bts-sidebar { transform: translateX(-100%); transition: transform 0.25s ease; box-shadow: 2px 0 24px rgba(0,0,0,0.4); }
    .bts-sidebar.bts-sidebar-open { transform: translateX(0); }
    .bts-main { margin-left: 0 !important; }
    .bts-hamburger { display: flex; }
    .bts-backdrop.bts-backdrop-open { display: block; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 90; }
    .bts-content { padding: 14px 12px !important; }
  }
`;

export default function OwnerDashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [summary, setSummary] = useState({});
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [phoneModels, setPhoneModels] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [movements, setMovements] = useState([]);
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState('');

  const fetchAll = async () => {
    const [s, p, c, pm, ls, m, u] = await Promise.all([
      api.get('/reports/summary'),
      api.get('/products'),
      api.get('/categories'),
      api.get('/phone-models'),
      api.get('/products/alerts/low-stock'),
      api.get('/stock/movements'),
      api.get('/auth/users'),
    ]);
    setSummary(s.data); setProducts(p.data); setCategories(c.data); setPhoneModels(pm.data);
    setLowStock(ls.data); setMovements(m.data); setUsers(u.data);
  };

  useEffect(() => { fetchAll(); }, []);

  const flash = (text) => { setMsg(text); setTimeout(() => setMsg(''), 4000); };

  return (
    <div className="bts-app" style={{ fontFamily: "'Inter','Segoe UI',system-ui,sans-serif", background: 'var(--gray-50)', minHeight: '100vh', display: 'flex', fontSize: '14px' }}>
      <style>{RESPONSIVE_CSS}</style>

      <div className={`bts-backdrop ${sidebarOpen ? 'bts-backdrop-open' : ''}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`bts-sidebar ${sidebarOpen ? 'bts-sidebar-open' : ''}`} style={{ width: '220px', flexShrink: 0, background: C.surface, borderRight: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100 }}>
        <div style={{ padding: '24px 20px 20px', borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div style={{ width: '36px', height: '36px', background: C.accent, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: C.bg, fontWeight: '900', flexShrink: 0 }}>B</div>
            <div style={{ fontSize: '15px', fontWeight: '800', color: C.text, lineHeight: 1.2, letterSpacing: '0.04em' }}>BONITO TECH</div>
          </div>
          <div style={{ fontSize: '10px', color: C.textMuted, letterSpacing: '0.08em', textTransform: 'uppercase', paddingLeft: '46px' }}>Stock Tracker</div>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
          <div style={{ fontSize: '10px', color: C.textMuted, letterSpacing: '0.12em', textTransform: 'uppercase', padding: '0 8px', marginBottom: '8px' }}>Menu</div>
          {TABS.map(t => (
            <div
              key={t}
              onClick={() => { setTab(t); setSidebarOpen(false); }}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', borderRadius: '8px',
                cursor: 'pointer', marginBottom: '2px',
                background: tab === t ? C.accentDim : 'transparent',
                borderLeft: tab === t ? `3px solid ${C.accent}` : '3px solid transparent',
                color: tab === t ? C.accent : C.textMuted,
                fontWeight: tab === t ? '600' : '400', fontSize: '13.5px', transition: 'all 0.15s', userSelect: 'none',
              }}
            >
              <span style={{ fontSize: '16px', width: '18px', textAlign: 'center', flexShrink: 0 }}>{TAB_ICONS[t]}</span>
              {TAB_LABELS[t]}
            </div>
          ))}
        </nav>

        <div style={{ padding: '16px 12px', borderTop: `1px solid ${C.border}` }}>
          <div onClick={logout} title="Click to logout" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: C.accentDim, borderRadius: '10px', cursor: 'pointer' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: C.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '800', color: C.bg, flexShrink: 0 }}>
              {user?.name?.slice(0, 2).toUpperCase() || 'OW'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '12px', fontWeight: '700', color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'Owner'}</div>
              <div style={{ fontSize: '10px', color: C.textMuted }}>Click to logout</div>
            </div>
            <span style={{ color: C.textMuted, fontSize: '12px' }}>⏻</span>
          </div>
        </div>
      </aside>

      <main className="bts-main" style={{ marginLeft: '220px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: '0 28px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="bts-hamburger" onClick={() => setSidebarOpen(true)} style={{ alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '8px', cursor: 'pointer', fontSize: '18px', color: C.text }}>☰</div>
            <div style={{ fontSize: '17px', fontWeight: '700', color: C.text, textTransform: 'capitalize' }}>{TAB_LABELS[tab]}</div>
          </div>
        </div>

        <div className="bts-content" style={{ padding: '24px 28px', flex: 1, background: 'var(--gray-50)' }}>
          {msg && <div style={{ background: msg.startsWith('❌') ? C.redDim : 'rgba(74,155,127,0.15)', color: msg.startsWith('❌') ? '#E57373' : '#4A9B7F', padding: '10px 16px', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>{msg}</div>}

          {tab === 'overview' && <Overview summary={summary} lowStock={lowStock} />}
          {tab === 'products' && <Products products={products} categories={categories} phoneModels={phoneModels} refresh={fetchAll} flash={flash} />}
          {tab === 'stock in' && <StockIn products={products} refresh={fetchAll} flash={flash} />}
          {tab === 'stock out' && <StockOut products={products} refresh={fetchAll} flash={flash} />}
          {tab === 'movements' && <Movements movements={movements} />}
          {tab === 'audit' && <Audit products={products} refresh={fetchAll} flash={flash} />}
          {tab === 'team' && <Team users={users} refresh={fetchAll} flash={flash} />}
        </div>
      </main>
    </div>
  );
}

function Overview({ summary, lowStock }) {
  return (
    <div>
      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card"><div className="value">{summary.totalProducts ?? '-'}</div><div className="label">Products</div></div>
        <div className="stat-card"><div className="value" style={{ color: '#dc2626' }}>{summary.lowStockCount ?? 0}</div><div className="label">Low Stock Items</div></div>
        <div className="stat-card"><div className="value" style={{ color: '#16a34a' }}>+{summary.todayIn ?? 0}</div><div className="label">Stock In Today</div></div>
        <div className="stat-card"><div className="value" style={{ color: '#dc2626' }}>-{summary.todayOut ?? 0}</div><div className="label">Stock Out Today</div></div>
      </div>
      {lowStock.length > 0 && (
        <div className="card" style={{ borderLeft: '4px solid #f59e0b', background: '#fffbeb' }}>
          <h3 style={{ fontWeight: 600, marginBottom: 10, color: '#92400e' }}>⚠️ Low Stock ({lowStock.length})</h3>
          {lowStock.map(p => (
            <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #fef3c7', fontSize: 14 }}>
              <span>{p.name}</span>
              <span style={{ color: '#92400e', fontWeight: 600 }}>{p.stock} left (threshold: {p.lowStockThreshold})</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Products({ products, categories, phoneModels, refresh, flash }) {
  const empty = { name: '', sku: '', category: '', stock: 0, lowStockThreshold: 5, compatibleModels: [] };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [newCat, setNewCat] = useState('');
  const [showCatForm, setShowCatForm] = useState(false);
  const [modelSearch, setModelSearch] = useState('');



  const submit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, compatibleModels: form.category === 'Batteries' ? [] : form.compatibleModels };
      if (editingId) await api.put(`/products/${editingId}`, payload);
      else await api.post('/products', payload);
      setForm(empty); setEditingId(null);
      flash(`✅ Product ${editingId ? 'updated' : 'added'}`);
      refresh();
    } catch (err) { flash(`❌ ${err.response?.data?.message || 'Failed'}`); }
  };

  const edit = (p) => { setForm({ name: p.name, sku: p.sku || '', category: p.category, stock: p.stock, lowStockThreshold: p.lowStockThreshold, compatibleModels: (p.compatibleModels || []).map(m => m._id) }); setEditingId(p._id); };

  const toggleModel = (id) => {
    setForm(prev => ({
      ...prev,
      compatibleModels: prev.compatibleModels.includes(id)
        ? prev.compatibleModels.filter(m => m !== id)
        : [...prev.compatibleModels, id],
    }));
  };

  const filteredModels = phoneModels.filter(m =>
    m.phoneName.toLowerCase().includes(modelSearch.toLowerCase()) || m.modelNumber.toLowerCase().includes(modelSearch.toLowerCase())
  );

  const remove = async (id) => {
    if (!confirm('Remove this product?')) return;
    await api.delete(`/products/${id}`);
    flash('✅ Product removed');
    refresh();
  };

  const removeCategory = async (cat) => {
    if (!confirm(`Delete category "${cat.name}"? Products already in this category will keep their tag but won't appear under any tab until reassigned.`)) return;
    try {
      await api.delete(`/categories/${cat._id}`);
      if (form.category === cat.name) setForm(f => ({ ...f, category: '' }));
      flash('✅ Category deleted');
      refresh();
    } catch (err) { flash(`❌ ${err.response?.data?.message || 'Failed'}`); }
  };

  const addCategory = async () => {
    if (!newCat.trim()) return;
    try {
      await api.post('/categories', { name: newCat.trim() });
      setNewCat(''); setShowCatForm(false);
      flash('✅ Category added');
      refresh();
    } catch (err) { flash(`❌ ${err.response?.data?.message || 'Failed'}`); }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 20 }}>
      <div className="card">
        <h3 style={{ fontWeight: 600, marginBottom: 16 }}>{editingId ? 'Edit Product' : 'Add Product'}</h3>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label>Name</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label>SKU (optional)</label>
            <input type="text" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} />
          </div>
          <div>
            <label>Category</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value, compatibleModels: e.target.value === 'Batteries' ? [] : form.compatibleModels })} required style={{ flex: 1 }}>
                <option value="">Select category</option>
                {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
              </select>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowCatForm(s => !s)}>+ Category</button>
            </div>
            {showCatForm && (
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input type="text" placeholder="New category name" value={newCat} onChange={e => setNewCat(e.target.value)} />
                <button type="button" className="btn btn-primary btn-sm" onClick={addCategory}>Add</button>
              </div>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {categories.map(c => (
                <span key={c._id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, background: '#f3f4f6', borderRadius: 6, padding: '3px 6px 3px 10px' }}>
                  {c.name}
                  <button type="button" onClick={() => removeCategory(c)} title={`Delete ${c.name}`}
                    style={{ background: 'none', border: 'none', color: '#dc2626', fontWeight: 700, cursor: 'pointer', padding: '0 2px' }}>×</button>
                </span>
              ))}
            </div>
          </div>
          {form.category !== 'Batteries' && (
          <div>
              <label>Compatible Phone Models ({form.compatibleModels.length} selected)</label>
              <input type="text" placeholder="Search model..." value={modelSearch} onChange={e => setModelSearch(e.target.value)} style={{ marginBottom: 8 }} />
              <div style={{ maxHeight: 180, overflowY: 'auto', border: '1.5px solid #e5e7eb', borderRadius: 8, padding: 8 }}>
                {filteredModels.map(m => (
                  <label key={m._id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', fontSize: 13, fontWeight: 400 }}>
                    <input type="checkbox" checked={form.compatibleModels.includes(m._id)} onChange={() => toggleModel(m._id)} style={{ width: 'auto' }} />
                    {m.phoneName} <span style={{ color: '#9ca3af' }}>({m.modelNumber})</span>
                  </label>
                ))}
              </div>
          </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><label>Initial Stock</label><input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} disabled={!!editingId} /></div>
            <div><label>Low Stock Alert At</label><input type="number" value={form.lowStockThreshold} onChange={e => setForm({ ...form, lowStockThreshold: e.target.value })} /></div>
          </div>
          {editingId && <p style={{ fontSize: 12, color: '#9ca3af' }}>To change stock quantity, use Stock In / Stock Out / Audit instead.</p>}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editingId ? 'Update' : 'Add'} Product</button>
            {editingId && <button type="button" className="btn btn-secondary" onClick={() => { setForm(empty); setEditingId(null); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card table-wrap">
        <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Products ({products.length})</h3>
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td style={{ color: p.stock <= p.lowStockThreshold ? '#dc2626' : 'inherit', fontWeight: p.stock <= p.lowStockThreshold ? 600 : 400 }}>{p.stock}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => edit(p)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(p._id)}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StockIn({ products, refresh, flash }) {
  const [form, setForm] = useState({ productId: '', quantity: 1, reason: 'PURCHASE', note: '' });
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/stock/in', form);
      flash('✅ Stock in recorded');
      setForm({ productId: '', quantity: 1, reason: 'PURCHASE', note: '' });
      refresh();
    } catch (err) { flash(`❌ ${err.response?.data?.message || 'Failed'}`); }
  };
  return (
    <div className="card" style={{ maxWidth: 460 }}>
      <h3 style={{ fontWeight: 600, marginBottom: 16 }}>📥 Stock In (Receiving)</h3>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <label>Product</label>
          <select value={form.productId} onChange={e => setForm({ ...form, productId: e.target.value })} required>
            <option value="">Select product</option>
            {products.map(p => <option key={p._id} value={p._id}>{p.name} (current: {p.stock})</option>)}
          </select>
        </div>
        <div><label>Quantity Received</label><input type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required /></div>
        <div>
          <label>Reason</label>
          <select value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}>
            <option value="PURCHASE">New Purchase</option>
            <option value="RETURN">Customer Return</option>
            <option value="CORRECTION">Correction</option>
          </select>
        </div>
        <div><label>Note (optional)</label><textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} style={{ height: 60, resize: 'none' }} /></div>
        <button type="submit" className="btn btn-success btn-lg">Record Stock In</button>
      </form>
    </div>
  );
}

function StockOut({ products, refresh, flash }) {
  const [form, setForm] = useState({ productId: '', quantity: 1, reason: 'SALE', note: '' });
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/stock/out', form);
      flash('✅ Stock out recorded');
      setForm({ productId: '', quantity: 1, reason: 'SALE', note: '' });
      refresh();
    } catch (err) { flash(`❌ ${err.response?.data?.message || 'Failed'}`); }
  };
  return (
    <div className="card" style={{ maxWidth: 460 }}>
      <h3 style={{ fontWeight: 600, marginBottom: 16 }}>📤 Stock Out</h3>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <label>Product</label>
          <select value={form.productId} onChange={e => setForm({ ...form, productId: e.target.value })} required>
            <option value="">Select product</option>
            {products.map(p => <option key={p._id} value={p._id}>{p.name} (current: {p.stock})</option>)}
          </select>
        </div>
        <div><label>Quantity</label><input type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required /></div>
        <div>
          <label>Reason</label>
          <select value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}>
            <option value="SALE">Sale</option>
            <option value="DAMAGE">Damaged</option>
            <option value="CORRECTION">Correction</option>
          </select>
        </div>
        <div><label>Note (optional)</label><textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} style={{ height: 60, resize: 'none' }} /></div>
        <button type="submit" className="btn btn-danger btn-lg">Record Stock Out</button>
      </form>
    </div>
  );
}

function Movements({ movements }) {
  return (
    <div className="card table-wrap">
      <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Movement History (last 500)</h3>
      <table>
        <thead><tr><th>Date</th><th>Product</th><th>Type</th><th>Qty</th><th>Reason</th><th>By</th><th>Note</th></tr></thead>
        <tbody>
          {movements.map(m => (
            <tr key={m._id}>
              <td>{new Date(m.createdAt).toLocaleString()}</td>
              <td>{m.productName}</td>
              <td><span className={`badge ${m.type === 'IN' ? 'badge-in' : 'badge-out'}`}>{m.type}</span></td>
              <td>{m.quantity}</td>
              <td>{m.reason}</td>
              <td>{m.recordedByName}</td>
              <td style={{ maxWidth: 200 }}>{m.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Audit({ products, refresh, flash }) {
  const [counts, setCounts] = useState({});
  const [results, setResults] = useState(null);
  const [note, setNote] = useState('');

  const setCount = (id, val) => setCounts(prev => ({ ...prev, [id]: val }));

  const submit = async () => {
    const payload = Object.entries(counts)
      .filter(([, v]) => v !== '' && v !== undefined)
      .map(([productId, countedQty]) => ({ productId, countedQty: Number(countedQty) }));
    if (payload.length === 0) return flash('❌ Enter at least one counted quantity');
    try {
      const res = await api.post('/stock/audit', { counts: payload, note });
      setResults(res.data.results);
      flash('✅ Audit applied — discrepancies corrected');
      setCounts({}); setNote('');
      refresh();
    } catch (err) { flash(`❌ ${err.response?.data?.message || 'Failed'}`); }
  };

  return (
    <div className="card table-wrap">
      <h3 style={{ fontWeight: 600, marginBottom: 6 }}>📋 Stock Evaluation / Audit</h3>
      <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16 }}>Enter what you physically counted at the shop. Any difference from the system record is automatically corrected and logged.</p>
      <table>
        <thead><tr><th>Product</th><th>System Stock</th><th>Counted Quantity</th></tr></thead>
        <tbody>
          {products.map(p => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.stock}</td>
              <td style={{ maxWidth: 120 }}>
                <input type="number" min="0" placeholder="—" value={counts[p._id] ?? ''} onChange={e => setCount(p._id, e.target.value)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 16 }}>
        <label>Note (optional — e.g. "Monthly evaluation")</label>
        <input type="text" value={note} onChange={e => setNote(e.target.value)} />
      </div>
      <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={submit}>Apply Audit</button>

      {results && (
        <div style={{ marginTop: 20 }}>
          <h4 style={{ fontWeight: 600, marginBottom: 8 }}>Results</h4>
          {results.map(r => (
            <div key={r.productId} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14, borderBottom: '1px solid #f3f4f6' }}>
              <span>{r.productName}</span>
              <span style={{ color: r.variance === 0 ? '#16a34a' : r.variance > 0 ? '#2563eb' : '#dc2626', fontWeight: 600 }}>
                {r.variance === 0 ? 'Matched ✓' : r.variance > 0 ? `+${r.variance} found` : `${r.variance} missing`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Team({ users, refresh, flash }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'attendant' });
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/users', form);
      flash('✅ User created');
      setForm({ name: '', email: '', password: '', role: 'attendant' });
      refresh();
    } catch (err) { flash(`❌ ${err.response?.data?.message || 'Failed'}`); }
  };
  const toggleActive = async (u) => {
    await api.patch(`/auth/users/${u._id}`, { isActive: !u.isActive });
    flash(`✅ ${u.name} ${u.isActive ? 'deactivated' : 'activated'}`);
    refresh();
  };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 20 }}>
      <div className="card">
        <h3 style={{ fontWeight: 600, marginBottom: 16 }}>Add Team Member</h3>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div><label>Name</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label>Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
          <div><label>Password</label><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} /></div>
          <div>
            <label>Role</label>
            <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="attendant">Shop Attendant (stock out only)</option>
              <option value="owner">Owner (full access)</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Add User</button>
        </form>
      </div>
      <div className="card table-wrap">
        <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Team</h3>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                <td>{u.isActive ? <span className="badge badge-in">Active</span> : <span className="badge badge-out">Inactive</span>}</td>
                <td><button className="btn btn-secondary btn-sm" onClick={() => toggleActive(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
