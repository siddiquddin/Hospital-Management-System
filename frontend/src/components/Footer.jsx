export function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-links">
          <span className="small-note" style={{ fontWeight: 700, color: 'var(--ink)' }}>
            Hospital staff?
          </span>
          <button type="button" className="footer-btn" onClick={() => onNavigate('staff')}>
            Staff Login (Doctor / Nurse)
          </button>
          <button type="button" className="footer-btn" onClick={() => onNavigate('admin')}>
            Admin Login
          </button>
        </div>
        <p className="small-note" style={{ marginTop: 12 }}>
          © 2026 ArogyaCare HMS · Basic React + Express + MongoDB Atlas Starter
        </p>
      </div>
    </footer>
  );
}
