import { useState } from 'react';
import { loginUser } from '../api.js';

export function StaffLoginPage({ onBack, onAuthSuccess }) {
  const [role, setRole] = useState('DOCTOR');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isDoctor = role === 'DOCTOR';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginUser({ role, identifier, password });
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
          <h2 style={{ margin: '0 0 6px' }}>
            {isDoctor ? 'Doctor Portal' : 'Nursing Station'}
          </h2>
          <p className="small-note" style={{ marginBottom: 18 }}>
            Staff accounts are created by Admin.
          </p>

          <div className="tabs" role="tablist" aria-label="Staff Role">
            <button
              type="button"
              role="tab"
              aria-selected={isDoctor}
              className={`tab-btn ${isDoctor ? 'active' : ''}`}
              onClick={() => {
                setRole('DOCTOR');
                setError('');
              }}
            >
              Doctor
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isDoctor}
              className={`tab-btn ${!isDoctor ? 'active' : ''}`}
              onClick={() => {
                setRole('NURSE');
                setError('');
              }}
            >
              Nurse
            </button>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div>
              <label className="field-label" htmlFor="staff-id">
                {isDoctor ? 'Doctor ID or Email' : 'Nurse ID or Email'}
              </label>
              <input
                id="staff-id"
                className="input"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={isDoctor ? 'e.g., MMC-45821' : 'e.g., NUR-204'}
                required
              />
            </div>

            <div>
              <label className="field-label" htmlFor="staff-pw">
                Password
              </label>
              <div className="pw-row">
                <input
                  id="staff-pw"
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
              style={{ background: isDoctor ? 'var(--doctor)' : 'var(--nurse)' }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : `Sign In as ${isDoctor ? 'Doctor' : 'Nurse'}`}
            </button>

            <button
              type="button"
              className="btn-demo"
              onClick={() => {
                setIdentifier(isDoctor ? 'MMC-45821' : 'NUR-204');
                setPassword('Demo@1234');
              }}
            >
              {isDoctor ? 'Fill Demo Doctor (MMC-45821)' : 'Fill Demo Nurse (NUR-204)'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
