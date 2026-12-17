export function Header({ user, onNavigate, onLogout }) {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <button
          type="button"
          className="brand"
          onClick={() => onNavigate(user ? 'dashboard' : 'login')}
        >
          <span className="logo-box" aria-hidden="true">+</span>
          <span>
            <span className="brand-title">ArogyaCare HMS</span>
            <span className="brand-sub">24/7 Multi-Specialty Hospital</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          {user ? (
            <button type="button" className="footer-btn" onClick={onLogout}>
              Sign Out
            </button>
          ) : (
            <>
              <button
                type="button"
                className="nav-btn"
                onClick={() => onNavigate('login')}
              >
                Patient Login
              </button>
              <button
                type="button"
                className="nav-btn nav-btn-primary"
                onClick={() => onNavigate('register')}
              >
                Register
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
