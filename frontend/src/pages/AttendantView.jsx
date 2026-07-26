import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function AttendantView() {
  const [tab, setTab] = useState('sell');
  const [products, setProducts] = useState([]);
  const [mine, setMine] = useState([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ productId: '', quantity: 1, reason: 'SALE', note: '' });

  const fetchAll = async () => {
    const [p, m] = await Promise.all([api.get('/products'), api.get('/stock/movements/mine')]);
    setProducts(p.data); setMine(m.data);
  };
  useEffect(() => { fetchAll(); }, []);

  const flash = (text) => { setMsg(text); setTimeout(() => setMsg(''), 4000); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/stock/out', form);
      flash('✅ Recorded successfully');
      setForm({ productId: '', quantity: 1, reason: 'SALE', note: '' });
      fetchAll();
    } catch (err) { flash(`❌ ${err.response?.data?.message || 'Failed'}`); }
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '24px 16px' }}>
      <h1 style={{ fontFamily: "'Poppins', sans-serif", fontSize: 22, color: '#2563eb', marginBottom: 16 }}>BONITO TECH — Shop</h1>
      {msg && <div style={{ background: msg.startsWith('❌') ? '#fee2e2' : '#dcfce7', color: msg.startsWith('❌') ? '#991b1b' : '#166534', padding: '10px 16px', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>{msg}</div>}

      <div className="tab-bar">
        <button className={`tab-btn ${tab === 'sell' ? 'active' : ''}`} onClick={() => setTab('sell')}>Record Sale</button>
        <button className={`tab-btn ${tab === 'stock' ? 'active' : ''}`} onClick={() => setTab('stock')}>Current Stock</button>
        <button className={`tab-btn ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>My History</button>
      </div>

      {tab === 'sell' && (
        <div className="card">
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label>Product Sold</label>
              <select value={form.productId} onChange={e => setForm({ ...form, productId: e.target.value })} required>
                <option value="">Select product</option>
                {products.map(p => <option key={p._id} value={p._id} disabled={p.stock === 0}>{p.name} ({p.stock} in stock)</option>)}
              </select>
            </div>
            <div>
              <label>Quantity Sold</label>
              <input type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required />
            </div>
            <div>
              <label>Reason</label>
              <select value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}>
                <option value="SALE">Sale</option>
                <option value="DAMAGE">Damaged</option>
              </select>
            </div>
            <div>
              <label>Note (optional)</label>
              <textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} style={{ height: 60, resize: 'none' }} />
            </div>
            <button type="submit" className="btn btn-primary btn-lg">✅ Confirm</button>
          </form>
        </div>
      )}

      {tab === 'stock' && (
        <div className="card">
          {products.map(p => (
            <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f3f4f6', fontSize: 14 }}>
              <span>{p.name}</span>
              <span style={{ fontWeight: 600, color: p.stock <= p.lowStockThreshold ? '#dc2626' : '#1f2937' }}>{p.stock}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'history' && (
        <div className="card">
          {mine.length === 0 ? <p style={{ color: '#9ca3af', fontSize: 14 }}>No recorded activity yet.</p> : mine.map(m => (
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
    </div>
  );
}
