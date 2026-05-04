import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await login(form.email, form.password); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.message || 'Invalid email or password'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#f9fafb' }}>
      {/* Left — branding panel */}
      <div style={{ width: '45%', background: '#0a1628', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '48px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', bottom: '-15%', right: '-10%', width: '60%', height: '60%', background: 'radial-gradient(ellipse, rgba(201,162,39,.12), transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '20%', left: '-5%', width: '40%', height: '40%', background: 'radial-gradient(ellipse, rgba(30,58,95,.8), transparent 70%)', pointerEvents: 'none' }} />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(145deg, #e8b831, #c9a227)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(201,162,39,.4)' }}>
            <svg width="24" height="24" viewBox="0 0 22 22" fill="none">
              <rect x="2" y="2" width="8" height="8" rx="2" fill="#0a1628"/>
              <rect x="12" y="2" width="8" height="8" rx="2" fill="#0a1628" opacity=".7"/>
              <rect x="2" y="12" width="8" height="8" rx="2" fill="#0a1628" opacity=".7"/>
              <rect x="12" y="14" width="8" height="2.5" rx="1.25" fill="#0a1628"/>
              <rect x="12" y="18.5" width="5" height="2.5" rx="1.25" fill="#0a1628" opacity=".5"/>
            </svg>
          </div>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: '#fff', letterSpacing: '-0.01em' }}>Task<span style={{ color: '#e8b831' }}>Flow</span></div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,.3)', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 500 }}>Enterprise Suite</div>
          </div>
        </div>

        {/* Headline */}
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 42, fontWeight: 700, color: '#fff', lineHeight: 1.15, letterSpacing: '-0.03em', marginBottom: 20 }}>
            Manage your<br /><span style={{ color: '#e8b831' }}>team's work</span><br />beautifully.
          </div>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,.45)', lineHeight: 1.7, fontWeight: 400, maxWidth: 320 }}>
            A premium workspace for high-performing teams. Projects, tasks, analytics — all in one place.
          </p>
        </div>

        {/* Social proof */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex' }}>
            {['#0a1628','#1d4ed8','#9333ea','#0a1628'].map((bg, i) => (
              <div key={i} style={{ width: 32, height: 32, borderRadius: 8, background: bg, border: '2px solid rgba(255,255,255,.2)', marginLeft: i > 0 ? -8 : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: i === 0 ? '#e8b831' : 'white' }}>
                {['AK','PR','RJ','+4'][i]}
              </div>
            ))}
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.7)' }}>Trusted by growing teams</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,.3)', marginTop: 1 }}>Join thousands of users worldwide</div>
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <div style={{ marginBottom: 36 }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: '#0a1628', letterSpacing: '-0.02em', marginBottom: 6 }}>Welcome back</div>
            <p style={{ fontSize: 14, color: '#6b7280', fontWeight: 400 }}>Sign in to your TaskFlow workspace</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" required placeholder="you@company.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="form-group" style={{ marginBottom: 28 }}>
              <label>Password</label>
              <input type="password" required placeholder="••••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 14 }} disabled={loading}>
              {loading ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />Signing in...</> : 'Sign In →'}
            </button>
          </form>

          <div style={{ marginTop: 24, padding: '16px', background: '#f9fafb', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }}>
            <div style={{ fontWeight: 600, color: '#374151', marginBottom: 4 }}>Demo credentials</div>
            <div style={{ color: '#6b7280' }}>Email: demo@example.com · Password: demo1234</div>
          </div>

          <p style={{ marginTop: 22, textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
            No account? <Link to="/signup" style={{ color: '#0a1628', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 2 }}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
