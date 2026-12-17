import { useState } from 'react';
import { loginUser } from '../api.js';

export function AdminLoginPage({ onBack, onAuthSuccess }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginUser({ role: 'ADMIN', identifier, password });
      onAuthSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="main-area">
      <div className="wrap auth-center">
        <button type="button" className="back-link" onClick={onBack}>
          ← Back to Patient Home
        </button>

        <div className="auth-card">
          <h2 style={{ margin: '0 0 6px' }}>Admin Console</h2>
          <p className="small-note" style={{ marginBottom: 18 }}>
            Hospital administration &amp; staff management
          </p>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div>
              <label className="field-label" htmlFor="admin-id">
                Admin ID or Email
              </label>
              <input
                id="admin-id"
                className="input"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g., ADM-001 or admin.arogyacare@gmail.com"
                required
              />
            </div>

            <div>
              <label className="field-label" htmlFor="admin-pw">
                Password
              </label>
              <div className="pw-row">
                <input
                  id="admin-pw"
                  className="input"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="pw-toggle"
                  onClick={() => setShowPw((v) => !v)}
                >
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && <div className="msg-error">{error}</div>}

            <button
              type="submit"
              className="btn"
              style={{ background: 'var(--admin)' }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In as Admin'}
            </button>

            <button
              type="button"
              className="btn-demo"
              onClick={() => {
                setIdentifier('ADM-001');
                setPassword('Demo@1234');
              }}
            >
              Fill Demo Admin (ADM-001)
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
