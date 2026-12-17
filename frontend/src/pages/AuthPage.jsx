import { useEffect, useState } from 'react';
import { loginUser, registerPatient } from '../api.js';

export function AuthPage({ initialTab = 'login', onAuthSuccess }) {
  const [tab, setTab] = useState(initialTab);
  const [showPw, setShowPw] = useState(false);

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTab(initialTab);
    setError('');
  }, [initialTab]);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginUser({
        role: 'PATIENT',
        identifier,
        password: loginPassword,
      });
      onAuthSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await registerPatient({
        fullName,
        mobile,
        email,
        password: regPassword,
      });
      onAuthSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="main-area">
      <div className="wrap hero-grid">
        <div>
          <span className="pill">24/7 Patient Care Portal</span>
          <h1>
            Your hospital visit, <span>one simple screen.</span>
          </h1>
          <p className="lead-text">
            Register in seconds with your mobile number to get your instant UHID, or sign in as a
            Patient, Doctor, Nurse, or Admin.
          </p>

          <div className="info-grid">
            <div className="card">
              <h3>Instant UHID</h3>
              <p>Patient registration automatically creates a unique Hospital ID.</p>
            </div>
            <div className="card">
              <h3>Role Portals</h3>
              <p>Separate Patient, Doctor, Nurse, and Admin sign-in flows.</p>
            </div>
            <div className="card">
              <h3>MongoDB Atlas</h3>
              <p>Accounts are stored securely in MongoDB with hashed passwords.</p>
            </div>
          </div>
        </div>

        <div className="auth-card">
          <div className="tabs" role="tablist" aria-label="Patient authentication">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              className={`tab-btn ${tab === 'login' ? 'active' : ''}`}
              onClick={() => {
                setTab('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              className={`tab-btn ${tab === 'register' ? 'active' : ''}`}
              onClick={() => {
                setTab('register');
                setError('');
              }}
            >
              Register
            </button>
          </div>

          {tab === 'login' ? (
            <form className="form-stack" onSubmit={handleLogin}>
              <div>
                <label className="field-label" htmlFor="patient-id">
                  Mobile Number, UHID, or Email
                </label>
                <input
                  id="patient-id"
                  className="input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g., 9876543210 or UHID-2026-1042"
                  required
                />
              </div>

              <div>
                <label className="field-label" htmlFor="patient-pw">
                  Password
                </label>
                <div className="pw-row">
                  <input
                    id="patient-pw"
                    className="input"
                    type={showPw ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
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

              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In as Patient'}
              </button>

              <button
                type="button"
                className="btn-demo"
                onClick={() => {
                  setIdentifier('9876543210');
                  setLoginPassword('Demo@1234');
                }}
              >
                Fill Demo Patient (Priya Sharma)
              </button>
            </form>
          ) : (
            <form className="form-stack" onSubmit={handleRegister}>
              <div>
                <label className="field-label" htmlFor="reg-name">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  className="input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Aarav Mehta"
                  required
                />
              </div>

              <div>
                <label className="field-label" htmlFor="reg-mobile">
                  Mobile Number (10 digits)
                </label>
                <input
                  id="reg-mobile"
                  className="input"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g., 9822011223"
                  required
                />
              </div>

              <div>
                <label className="field-label" htmlFor="reg-email">
                  Email (optional)
                </label>
                <input
                  id="reg-email"
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g., aarav@gmail.com"
                />
              </div>

              <div>
                <label className="field-label" htmlFor="reg-pw">
                  Create Password (min 6 characters)
                </label>
                <div className="pw-row">
                  <input
                    id="reg-pw"
                    className="input"
                    type={showPw ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="At least 6 characters"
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

              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Creating account...' : 'Register & Get UHID'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
