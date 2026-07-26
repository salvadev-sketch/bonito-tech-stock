import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

export default function Navbar() {
  const { lang, toggleLang } = useLanguage();
  return (
    <nav style={{ background: 'white', borderBottom: '1px solid #e5e7eb', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64, position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 36, height: 36, background: '#2563eb', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 16 }}>B</div>
        <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: 18, fontWeight: 700, color: '#2563eb' }}>BONITO TECH</span>
      </Link>
      <button
        onClick={toggleLang}
        title="Switch language / Hindura ururimi"
        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', background: '#f9fafb', fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer' }}
      >
        🌐 {lang === 'rn' ? 'English' : 'Kirundi'}
      </button>
    </nav>
  );
}
