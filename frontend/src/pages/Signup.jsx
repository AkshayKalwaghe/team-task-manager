import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    try { await signup(form.name, form.email, form.password); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Signup failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9fafb', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32, justifyContent: 'center' }}>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: 'linear-gradient(145deg, #e8b831, #c9a227)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(201,162,39,.3)' }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="2" y="2" width="8" height="8" rx="2" fill="#0a1628"/><rect x="12" y="2" width="8" height="8" rx="2" fill="#0a1628" opacity=".7"/><rect x="2" y="12" width="8" height="8" rx="2" fill="#0a1628" opacity=".7"/><rect x="12" y="14" width="8" height="2.5" rx="1.25" fill="#0a1628"/><rect x="12" y="18.5" width="5" height="2.5" rx="1.25" fill="#0a1628" opacity=".5"/></svg>
          </div>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 19, fontWeight: 700, color: '#0a1628', letterSpacing: '-0.01em' }}>Task<span style={{ color: '#c9a227' }}>Flow</span></div>
            <div style={{ fontSize: 9, color: '#9ca3af', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 500 }}>Enterprise Suite</div>
          </div>
        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '36px 36px' }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 700, color: '#0a1628', letterSpacing: '-0.02em', marginBottom: 4 }}>Create your account</div>
          <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 28 }}>Start managing your team's work today</p>

          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label>Full Name</label><input required placeholder="John Smith" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="form-group"><label>Work Email</label><input type="email" required placeholder="you@company.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
            <div className="form-row">
              <div className="form-group"><label>Password</label><input type="password" required placeholder="Min 6 characters" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} /></div>
              <div className="form-group"><label>Confirm Password</label><input type="password" required placeholder="Repeat password" value={form.confirm} onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} /></div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 14, marginTop: 8 }} disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account →'}
            </button>
          </form>
          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
            Already have an account? <Link to="/login" style={{ color: '#0a1628', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 2 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
