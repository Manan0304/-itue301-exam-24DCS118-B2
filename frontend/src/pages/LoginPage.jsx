import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/api/v1/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to continue');
      if (mode === 'register') {
        setMode('login');
        setError('Account created. Please sign in.');
      } else {
        login(data.customer, data.token);
        navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="login-layout">
      <section className="login-photo" role="img" aria-label="Courier van on a delivery route">
        <div className="photo-overlay">
          <span className="eyebrow light">Fast. Reliable. Visible.</span>
          <h1>Every parcel,<br />one clear journey.</h1>
          <p>Book, monitor and manage deliveries with one simple dashboard.</p>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-box">
          <span className="eyebrow">Welcome to SwiftParcel</span>
          <h2>{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h2>
          <div className="auth-tabs">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
            <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
          </div>
          <form onSubmit={submit} className="form-stack">
            {mode === 'register' && (
              <><label>Full name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></label>
              <label>Phone<input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label></>
            )}
            <label>Email address<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></label>
            <label>Password<input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></label>
            {error && <p className={error.includes('created') ? 'notice success' : 'notice'}>{error}</p>}
            <button className="button primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          </form>
        </div>
      </section>
    </main>
  );
}
