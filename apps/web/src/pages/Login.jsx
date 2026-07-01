import { useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import '../styles/login.css';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await login(email.trim(), password);
      // On success the AuthProvider flips isAuthed → App swaps in <Dashboard/>.
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <div className="login-brand">
          <div className="login-mark" />
          <div>
            <div className="login-brand-name">bCloud AI</div>
            <div className="login-brand-sub">Client Portal</div>
          </div>
        </div>

        <div className="login-head">
          <div className="login-title">Sign in</div>
          <div className="login-desc">
            Use the email and password issued to you by your administrator.
          </div>
        </div>

        <div className="login-field">
          <label className="login-label" htmlFor="email">Email</label>
          <input
            id="email"
            className="inp-style"
            type="email"
            autoComplete="username"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
          />
        </div>

        <div className="login-field">
          <label className="login-label" htmlFor="password">Password</label>
          <input
            id="password"
            className="inp-style"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className="login-btn" type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>

        {error && <div className="login-error">{error}</div>}

        <div className="login-hint">
          <b>Demo login</b> (for testing)<br />
          Email <code>demo@bcloud.test</code><br />
          Password <code>Password!234</code>
        </div>
      </form>
    </div>
  );
}
