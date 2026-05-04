import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onSearchClick }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };
  const isActive = (path) => location.pathname.startsWith(path);

  const links = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/projects', label: 'Projects' },
    { path: '/calendar', label: 'Calendar' },
    { path: '/analytics', label: 'Analytics' },
  ];

  const pathLabel = links.find(l => isActive(l.path))?.label || 'Dashboard';

  return (
    <nav style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 28px', display: 'flex', alignItems: 'center', height: '58px', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 4px rgba(10,22,40,.04)' }}>

      {/* Logo */}
      <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', marginRight: 28 }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(145deg, #e8b831, #c9a227)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 10px rgba(201,162,39,.3)', flexShrink: 0 }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect x="2" y="2" width="8" height="8" rx="2" fill="#0a1628"/>
            <rect x="12" y="2" width="8" height="8" rx="2" fill="#0a1628" opacity=".7"/>
            <rect x="2" y="12" width="8" height="8" rx="2" fill="#0a1628" opacity=".7"/>
            <rect x="12" y="14" width="8" height="2.5" rx="1.25" fill="#0a1628" opacity=".85"/>
            <rect x="12" y="18.5" width="5" height="2.5" rx="1.25" fill="#0a1628" opacity=".5"/>
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 17, fontWeight: 700, color: '#0a1628', lineHeight: 1.1, letterSpacing: '-0.01em' }}>
            Task<span style={{ color: '#c9a227' }}>Flow</span>
          </div>
          <div style={{ fontSize: 9, color: '#9ca3af', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 500 }}>Enterprise Suite</div>
        </div>
      </Link>

      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#9ca3af', fontWeight: 500 }}>
        <span>TaskFlow</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4 2l4 4-4 4" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round"/></svg>
        <span style={{ color: '#0a1628', fontWeight: 600 }}>{pathLabel}</span>
      </div>

      {/* Nav links */}
      <div style={{ display: 'flex', gap: 2, marginLeft: 24 }}>
        {links.map(l => (
          <Link key={l.path} to={l.path} style={{
            padding: '6px 14px', borderRadius: 7, fontSize: 13, fontWeight: isActive(l.path) ? 600 : 500,
            color: isActive(l.path) ? '#0a1628' : '#6b7280',
            background: isActive(l.path) ? '#f3f4f6' : 'transparent',
            textDecoration: 'none', transition: 'all .15s', letterSpacing: '0.01em',
          }}>
            {l.label}
          </Link>
        ))}
      </div>

      {/* Right */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={onSearchClick} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#f9fafb', border: '1.5px solid #e2e8f0', borderRadius: 8,
          padding: '7px 14px', cursor: 'pointer', transition: 'all .15s', fontFamily: "'DM Sans', sans-serif",
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#0a1628'}
          onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="5.5" cy="5.5" r="4.5" stroke="#9ca3af" strokeWidth="1.3"/><path d="M9 9l3 3" stroke="#9ca3af" strokeWidth="1.3" strokeLinecap="round"/></svg>
          <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 400 }}>Search...</span>
          <span style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 4, padding: '1px 5px', fontSize: 9, color: '#9ca3af', fontWeight: 700 }}>⌘K</span>
        </button>

        {/* Notifications */}
        <div style={{ width: 36, height: 36, background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }}>
          <svg width="16" height="16" viewBox="0 0 14 14" fill="none"><path d="M7 1a4 4 0 014 4v3l1 1.5H2L3 8V5a4 4 0 014-4z" stroke="#6b7280" strokeWidth="1.3"/><path d="M5.5 11.5a1.5 1.5 0 003 0" stroke="#6b7280" strokeWidth="1.3"/></svg>
          <div style={{ position: 'absolute', top: 6, right: 6, width: 7, height: 7, background: '#ef4444', borderRadius: '50%', border: '1.5px solid #fff' }} />
        </div>

        {/* User */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, background: '#f9fafb', border: '1.5px solid #e2e8f0', borderRadius: 9, padding: '5px 12px 5px 5px' }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: '#0a1628', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#e8b831', letterSpacing: '0.02em' }}>
            {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#0a1628' }}>{user?.name?.split(' ')[0]}</span>
        </div>

        <button onClick={handleLogout} style={{ padding: '7px 14px', background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 12, fontWeight: 500, color: '#6b7280', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", transition: 'all .15s' }}
          onMouseEnter={e => { e.currentTarget.style.color = '#0a1628'; e.currentTarget.style.borderColor = '#0a1628'; }}
          onMouseLeave={e => { e.currentTarget.style.color = '#6b7280'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
        >Logout</button>
      </div>
    </nav>
  );
}
