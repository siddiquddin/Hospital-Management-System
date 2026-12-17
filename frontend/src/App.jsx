import { useEffect, useState } from 'react';
import { fetchMe, getSavedToken, saveToken } from './api.js';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { AdminLoginPage } from './pages/AdminLoginPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { StaffLoginPage } from './pages/StaffLoginPage.jsx';

export default function App() {
  const [page, setPage] = useState('login'); // 'login' | 'register' | 'staff' | 'admin' | 'dashboard'
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(Boolean(getSavedToken()));

  useEffect(() => {
    if (!getSavedToken()) return;
    fetchMe()
      .then((res) => {
        setUser(res.user);
        setPage('dashboard');
      })
      .catch(() => {
        saveToken('');
        setUser(null);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  function handleAuthSuccess(data) {
    saveToken(data.token);
    setUser(data.user);
    setPage('dashboard');
    window.scrollTo(0, 0);
  }

  function handleLogout() {
    saveToken('');
    setUser(null);
    setPage('login');
    window.scrollTo(0, 0);
  }

  return (
    <>
      <Header user={user} onNavigate={setPage} onLogout={handleLogout} />
      <main>
        {checkingSession ? (
          <div className="wrap main-area">
            <p className="small-note">Loading...</p>
          </div>
        ) : user && page === 'dashboard' ? (
          <DashboardPage user={user} />
        ) : page === 'staff' ? (
          <StaffLoginPage
            onBack={() => setPage('login')}
            onAuthSuccess={handleAuthSuccess}
          />
        ) : page === 'admin' ? (
          <AdminLoginPage
            onBack={() => setPage('login')}
            onAuthSuccess={handleAuthSuccess}
          />
        ) : (
          <AuthPage
            initialTab={page === 'register' ? 'register' : 'login'}
            onAuthSuccess={handleAuthSuccess}
          />
        )}
      </main>
      <Footer onNavigate={setPage} />
    </>
  );
}
