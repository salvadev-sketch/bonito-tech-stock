import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); setMenuOpen(false); };

  const links = user ? (
    <>
      <span style={{ fontSize: 14, color: '#4b5563' }}>👋 {user.name} <span style={{ fontSize: 11, color: '#9ca3af' }}>({user.role})</span></span>
      <button onClick={handleLogout} className="btn btn-danger btn-sm">Logout</button>
    </>
  ) : null;

  return (
    <nav style={{ background: 'white', borderBottom: '1px solid #e5e7eb', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64, position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => setMenuOpen(false)}>
        <div style={{ width: 36, height: 36, background: '#2563eb', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 16 }}>S</div>
        <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: 18, fontWeight: 700, color: '#2563eb' }}>Stock Tracker</span>
      </Link>

      <div className="navbar-links-desktop">{links}</div>

      <button
        className="navbar-hamburger"
        onClick={() => setMenuOpen(o => !o)}
        style={{ background: 'none', fontSize: 24, color: '#2563eb', padding: 4 }}
        aria-label="Toggle menu"
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      {menuOpen && (
        <div style={{ position: 'absolute', top: 64, left: 0, right: 0, background: 'white', borderBottom: '1px solid #e5e7eb', boxShadow: '0 4px 6px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 10, padding: 16 }}>
          {links}
        </div>
      )}
    </nav>
  );
}
