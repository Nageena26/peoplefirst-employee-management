
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Building2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api';

function Frame({ children }) {
  return (
    <div className="auth">
      <section className="auth-side">
        <div className="auth-logo">
          <Building2 /> people<b>first</b>
        </div>
        <div className="hero">
          <small>A BETTER WAY TO WORK TOGETHER</small>
          <h1>Your people.<br />Your progress.</h1>
          <p>
            A calm, clear space to manage your team and help everyone
            do their best work.
          </p>
          <span><ShieldCheck /> Secure team access, built in.</span>
        </div>
        <small className="side-foot">PEOPLEFIRST · TEAM WORKSPACE</small>
      </section>

      <section className="auth-main">
        <div className="auth-box">
          <div className="mobile-logo">people<b>first</b></div>
          <small>WELCOME BACK</small>
          <h2>Sign in to your workspace</h2>
          <p>Enter the credentials provided by your administrator.</p>
          {children}
        </div>
        <div className="auth-foot">
          © {new Date().getFullYear()} PeopleFirst. Teamwork, made clearer.
        </div>
      </section>
    </div>
  );
}

export function LoginPage() {
  const { user, signIn } = useAuth();
  const nav = useNavigate();

  const [v, setV] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/workspace" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');

    try {
      const loggedInUser = await signIn(v);
      nav(
        loggedInUser.mustChangePassword
          ? '/change-password'
          : '/workspace',
        { replace: true }
      );
    } catch (error) {
      setErr(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Frame>
      <form className="auth-form" onSubmit={submit}>
        <label>
          Work email
          <input
            type="email"
            autoComplete="username"
            value={v.email}
            onChange={(e) => setV({ ...v, email: e.target.value })}
            placeholder="you@company.com"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={v.password}
            onChange={(e) => setV({ ...v, password: e.target.value })}
            placeholder="Enter your password"
            required
          />
        </label>

        {err && <div className="error">{err}</div>}

        <button className="btn primary full" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'} <ArrowRight />
        </button>
      </form>
    </Frame>
  );
}
