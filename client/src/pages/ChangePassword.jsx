
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, ArrowRight } from 'lucide-react';
import api, { errorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function ChangePassword() {
  const { refreshUser, signOut } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (values.newPassword.length < 8) {
      setError('New password must contain at least 8 characters.');
      return;
    }

    if (values.newPassword !== values.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      await api.post('/auth/change-password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword
      });

      await refreshUser();
      navigate('/workspace', { replace: true });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <section className="auth-main" style={{ flex: 1 }}>
        <div className="auth-box">
          <div className="mobile-logo">people<b>first</b></div>
          <KeyRound size={32} />
          <small>ACCOUNT SECURITY</small>
          <h2>Change your password</h2>
          <p>
            Set a new password before continuing to your workspace.
          </p>

          <form className="auth-form" onSubmit={submit}>
            <label>
              Temporary password
              <input
                type="password"
                name="currentPassword"
                value={values.currentPassword}
                onChange={change}
                autoComplete="current-password"
                required
              />
            </label>

            <label>
              New password
              <input
                type="password"
                name="newPassword"
                value={values.newPassword}
                onChange={change}
                minLength="8"
                autoComplete="new-password"
                required
              />
            </label>

            <label>
              Confirm new password
              <input
                type="password"
                name="confirmPassword"
                value={values.confirmPassword}
                onChange={change}
                minLength="8"
                autoComplete="new-password"
                required
              />
            </label>

            {error && <div className="error">{error}</div>}

            <button className="btn primary full" disabled={busy}>
              {busy ? 'Updating…' : 'Update password'}
              <ArrowRight />
            </button>
          </form>

          <button
            className="btn pale full"
            style={{ marginTop: 12 }}
            onClick={() => {
              signOut();
              navigate('/login');
            }}
          >
            Sign out
          </button>
        </div>
      </section>
    </div>
  );
}
