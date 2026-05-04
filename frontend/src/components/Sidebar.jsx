import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProjects } from '../api';

const NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="1" width="5" height="5" rx="1.5" fill="currentColor" opacity=".9"/><rect x="8" y="1" width="5" height="5" rx="1.5" fill="currentColor" opacity=".6"/><rect x="1" y="8" width="5" height="5" rx="1.5" fill="currentColor" opacity=".6"/><rect x="8" y="8" width="5" height="5" rx="1.5" fill="currentColor" opacity=".3"/></svg> },
  { path: '/projects', label: 'Projects', icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 4h12v8a1 1 0 01-1 1H2a1 1 0 01-1-1V4zm0 0V3a1 1 0 011-1h3.5L6 4H1" stroke="currentColor" strokeWidth="1.3" fill="none"/></svg> },
  { path: '/calendar', label: 'Calendar', icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="2" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.3" fill="none"/><path d="M4 1v2M10 1v2M1 6h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> },
  { path: '/analytics', label: 'Analytics', icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 11l3.5-5L7 8.5 10.5 4 13 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg> },
];

export default function Sidebar({ onSearchClick }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const isActive = (path) => location.pathname === path || (path !== '/dashboard' && location.pathname.startsWith(path));

  useEffect(() => {
    getProjects().then(r => setProjects(r.data.slice(0, 5))).catch(() => {});
  }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const DOT_COLORS = ['#c9a227', '#3b82f6', '#9333ea', '#16a34a', '#ea580c'];

  return (
    <aside style={{
      width: 230,
      background: '#0a1628',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      height: '100vh',
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid rgba(255,255,255,.07)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(145deg,#e8b831,#c9a227)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 3px 10px rgba(201,162,39,.3)' }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect x="2" y="2" width="8" height="8" rx="2" fill="#0a1628"/>
            <rect x="12" y="2" width="8" height="8" rx="2" fill="#0a1628" opacity=".7"/>
            <rect x="2" y="12" width="8" height="8" rx="2" fill="#0a1628" opacity=".7"/>
            <rect x="12" y="14" width="8" height="2.5" rx="1.25" fill="#0a1628" opacity=".9"/>
            <rect x="12" y="18.5" width="5" height="2.5" rx="1.25" fill="#0a1628" opacity=".5"/>
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: '#fff', lineHeight: 1.1, letterSpacing: '-0.01em' }}>
            Task<span style={{ color: '#e8b831' }}>Flow</span>
          </div>
          <div style={{ fontSize: 9, color: 'rgba(255,255,255,.3)', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 500, marginTop: 2 }}>Enterprise Suite</div>
        </div>
      </div>

      {/* Navigation */}
      <div style={{ flex: 1, padding: '10px 8px', overflowY: 'auto', scrollbarWidth: 'none' }}>

        {/* Search */}
        <button onClick={onSearchClick} style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 9,
          padding: '8px 12px', borderRadius: 8, marginBottom: 8,
          background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)',
          color: 'rgba(255,255,255,.4)', fontSize: 12, cursor: 'pointer',
          fontFamily: "'DM Sans',sans-serif", transition: 'all .15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,.08)'; e.currentTarget.style.color = 'rgba(255,255,255,.6)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.05)'; e.currentTarget.style.color = 'rgba(255,255,255,.4)'; }}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="5.5" cy="5.5" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M9 9l3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
          <span style={{ flex: 1, textAlign: 'left' }}>Search...</span>
          <span style={{ background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.15)', borderRadius: 4, padding: '1px 5px', fontSize: 9, fontWeight: 700 }}>⌘K</span>
        </button>

        {/* Section label */}
        <div style={{ fontSize: 9, color: 'rgba(255,255,255,.2)', padding: '8px 10px 4px', textTransform: 'uppercase', letterSpacing: '0.16em', fontWeight: 700 }}>Workspace</div>

        {/* Nav items */}
        {NAV.map(item => {
          const active = isActive(item.path);
          return (
            <Link key={item.path} to={item.path} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', borderRadius: 8, marginBottom: 2,
                background: active ? 'linear-gradient(135deg,rgba(201,162,39,.2),rgba(201,162,39,.08))' : 'transparent',
                border: `1px solid ${active ? 'rgba(201,162,39,.25)' : 'transparent'}`,
                color: active ? '#e8b831' : 'rgba(255,255,255,.45)',
                fontSize: 13, fontWeight: active ? 600 : 500,
                cursor: 'pointer', transition: 'all .15s', letterSpacing: '0.01em',
              }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,.06)'; e.currentTarget.style.color = 'rgba(255,255,255,.8)'; }}}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,.45)'; }}}
              >
                <span style={{ opacity: active ? 1 : 0.7, display: 'flex', alignItems: 'center' }}>{item.icon}</span>
                {item.label}
              </div>
            </Link>
          );
        })}

        {/* Active Projects */}
        {projects.length > 0 && (
          <>
            <div style={{ fontSize: 9, color: 'rgba(255,255,255,.2)', padding: '14px 10px 4px', textTransform: 'uppercase', letterSpacing: '0.16em', fontWeight: 700 }}>Active Projects</div>
            {projects.map((proj, i) => (
              <Link key={proj.id} to={`/projects/${proj.id}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 9,
                  padding: '7px 12px', borderRadius: 7, marginBottom: 1,
                  color: location.pathname === `/projects/${proj.id}` ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.35)',
                  fontSize: 12, fontWeight: 500, cursor: 'pointer', transition: 'all .15s',
                  background: location.pathname === `/projects/${proj.id}` ? 'rgba(255,255,255,.06)' : 'transparent',
                }}
                  onMouseEnter={e => { e.currentTarget.style.color = 'rgba(255,255,255,.7)'; e.currentTarget.style.background = 'rgba(255,255,255,.04)'; }}
                  onMouseLeave={e => {
                    e.currentTarget.style.color = location.pathname === `/projects/${proj.id}` ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.35)';
                    e.currentTarget.style.background = location.pathname === `/projects/${proj.id}` ? 'rgba(255,255,255,.06)' : 'transparent';
                  }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: DOT_COLORS[i % DOT_COLORS.length], flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{proj.name}</span>
                </div>
              </Link>
            ))}
          </>
        )}

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,.06)', margin: '12px 4px' }} />

        {/* Extra links */}
        {[
          { label: 'Activity Log', icon: <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2"/><path d="M6 3.5v3l2 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> },
          { label: 'Team Members', icon: <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="4.5" cy="3.5" r="2.5" stroke="currentColor" strokeWidth="1.2"/><path d="M0 10c0-2.5 2-3.5 4.5-3.5S9 7.5 9 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/><circle cx="9.5" cy="3.5" r="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M9 7.5c1.5 0 3 .8 3 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg> },
        ].map(item => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 12px', borderRadius: 7, color: 'rgba(255,255,255,.25)', fontSize: 12, cursor: 'pointer', marginBottom: 1, transition: 'all .15s' }}
            onMouseEnter={e => { e.currentTarget.style.color = 'rgba(255,255,255,.5)'; e.currentTarget.style.background = 'rgba(255,255,255,.04)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,.25)'; e.currentTarget.style.background = 'transparent'; }}
          >
            <span style={{ display: 'flex', alignItems: 'center' }}>{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>

      {/* User footer */}
      <div style={{ padding: '12px 14px', borderTop: '1px solid rgba(255,255,255,.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(145deg,#e8b831,#c9a227)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#0a1628', flexShrink: 0, letterSpacing: '0.02em' }}>
          {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.85)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,.3)', fontWeight: 400 }}>Administrator</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 5px #22c55e' }} />
          <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,.3)', fontSize: 11, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", padding: 0, transition: 'color .15s' }}
            onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,.7)'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,.3)'}
          >Logout</button>
        </div>
      </div>
    </aside>
  );
}
