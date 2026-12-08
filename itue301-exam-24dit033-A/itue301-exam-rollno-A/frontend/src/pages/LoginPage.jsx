import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../utils/api.js';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await apiFetch('/auth/register', { method: 'POST', body: form });
      }
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email: form.email, password: form.password },
      });
      login(res.customer, res.token);
      navigate(res.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>SwiftParcel</span>
        </div>
        <div className="auth-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-heading">
            <span>{mode === 'login' ? 'Welcome back' : 'Create an account'}</span>
            <h1>{mode === 'login' ? 'Welcome Back' : 'Create your account'}</h1>
            <p>{mode === 'login' ? 'Sign in to manage your shipments.' : 'Enter your details to get started.'}</p>
          </div>
          {mode === 'register' && (
            <div className="form-row">
              <label>Full name<input name="name" value={form.name} onChange={onChange} placeholder="Enter your name" required /></label>
              <label>Phone<input name="phone" value={form.phone} onChange={onChange} placeholder="+91 00000 00000" /></label>
            </div>
          )}
          <label>Email address<input type="email" name="email" value={form.email} onChange={onChange} placeholder="you@example.com" autoComplete="email" required /></label>
          <label>Password
            <span className="password-field">
              <input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={onChange} placeholder="Minimum 6 characters" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={6} />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="primary-button" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </section>
    </div>
  );
}
