import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { search } from '../api';

const STATUS_COLORS = { todo: '#888780', in_progress: '#378ADD', done: '#22c55e' };
const PRI_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#22c55e' };

export default function GlobalSearch({ onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ tasks: [], projects: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const debounceRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (query.length < 2) { setResults({ tasks: [], projects: [] }); return; }
    setLoading(true);
    debounceRef.current = setTimeout(() => {
      search(query).then(r => setResults(r.data)).finally(() => setLoading(false));
    }, 300);
  }, [query]);

  const go = (path) => { navigate(path); onClose(); };
  const total = results.tasks.length + results.projects.length;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 80 }} onClick={onClose}>
      <div style={{ background: 'white', borderRadius: 14, width: '100%', maxWidth: 560, overflow: 'hidden', boxShadow: '0 25px 60px rgba(0,0,0,0.25)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: '1px solid #e2e8f0' }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="7.5" cy="7.5" r="6" stroke="#94a3b8" strokeWidth="1.5"/><path d="M13 13l3 3" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round"/></svg>
          <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tasks, projects..." style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, fontFamily: 'inherit' }} onKeyDown={e => e.key === 'Escape' && onClose()} />
          <kbd style={{ padding: '2px 6px', background: '#f1f5f9', borderRadius: 4, fontSize: 11, color: '#64748b', border: '1px solid #e2e8f0' }}>ESC</kbd>
        </div>

        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
          {loading && <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>Searching...</div>}
          {!loading && query.length >= 2 && total === 0 && (
            <div style={{ padding: '30px 20px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>No results for "{query}"</div>
          )}
          {!loading && query.length < 2 && (
            <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>Type at least 2 characters to search</div>
          )}
          {results.projects.length > 0 && (
            <div>
              <div style={{ padding: '8px 16px 4px', fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Projects</div>
              {results.projects.map(p => (
                <div key={p.id} onClick={() => go(`/projects/${p.id}`)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#eff0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>📁</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                    {p.description && <div style={{ fontSize: 12, color: '#64748b' }}>{p.description.slice(0, 60)}...</div>}
                  </div>
                  <span style={{ fontSize: 11, padding: '2px 8px', background: p.role === 'admin' ? '#eff0fe' : '#f1f5f9', borderRadius: 20, color: p.role === 'admin' ? '#4f46e5' : '#64748b' }}>{p.role}</span>
                </div>
              ))}
            </div>
          )}
          {results.tasks.length > 0 && (
            <div>
              <div style={{ padding: '8px 16px 4px', fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tasks</div>
              {results.tasks.map(t => (
                <div key={t.id} onClick={() => go(`/projects/${t.project_id}`)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', cursor: 'pointer', background: 'white' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                  <div style={{ width: 4, height: 32, borderRadius: 2, background: PRI_COLORS[t.priority], flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{t.title}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>in {t.project_name}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 20, background: '#f1f5f9', color: STATUS_COLORS[t.status], fontWeight: 600 }}>{t.status.replace('_',' ')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ padding: '8px 16px', borderTop: '1px solid #f1f5f9', display: 'flex', gap: 12, fontSize: 11, color: '#94a3b8' }}>
          <span>↑↓ Navigate</span>
          <span>↵ Open</span>
          <span>ESC Close</span>
        </div>
      </div>
    </div>
  );
}
