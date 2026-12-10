import { useCallback, useEffect, useState } from 'react';
import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { setUnauthorizedHandler } from './api/axios';
import ProductsPage from './pages/ProductsPage';
import ManageProductsPage from './pages/ManageProductsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function getInitialTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') {
    return saved;
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

function getInitialAuth() {
  const token = localStorage.getItem('token') || '';
  const rawUser = localStorage.getItem('user');
  let user = null;

  if (rawUser) {
    try {
      user = JSON.parse(rawUser);
    } catch {
      user = null;
    }
  }

  return { token, user };
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [searchQuery, setSearchQuery] = useState('');
  const [auth, setAuth] = useState(getInitialAuth);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogin = (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setAuth({ token, user });
  };

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth({ token: '', user: null });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(handleLogout);
    return () => setUnauthorizedHandler(null);
  }, [handleLogout]);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-top">
          <NavLink to="/" className="brand">
            e-shop<span className="brand-dot">.</span>
          </NavLink>

          <div className="search-box" role="search">
            <input
              type="search"
              className="search-input"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="მოძებნე პროდუქტი სახელით..."
              aria-label="პროდუქტების ძებნა სახელით"
            />
            {searchQuery ? (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="ძებნის გასუფთავება"
              >
                ×
              </button>
            ) : (
              <span className="search-icon" aria-hidden="true">
                🔍
              </span>
            )}
          </div>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'დღის რეჟიმზე გადართვა' : 'ღამის რეჟიმზე გადართვა'
            }
          >
            {theme === 'dark' ? '☀️ Day' : '🌙 Night'}
          </button>
        </div>

        <nav className="accent-navbar" aria-label="მთავარი ნავიგაცია">
          <div className="container nav-inner">
            <div className="nav-links">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  isActive ? 'nav-link active' : 'nav-link'
                }
              >
                პროდუქტები
              </NavLink>
              {auth.token && (
                <NavLink
                  to="/manage"
                  className={({ isActive }) =>
                    isActive ? 'nav-link active' : 'nav-link'
                  }
                >
                  პროდუქტების მართვა
                </NavLink>
              )}
            </div>

            <div className="nav-auth">
              {auth.token ? (
                <>
                  <span className="nav-user-email">
                    {auth.user?.email || 'ავტორიზებული'}
                  </span>
                  <button
                    type="button"
                    className="nav-logout-btn"
                    onClick={handleLogout}
                  >
                    გასვლა
                  </button>
                </>
              ) : (
                <>
                  <NavLink
                    to="/login"
                    className={({ isActive }) =>
                      isActive ? 'nav-link active' : 'nav-link'
                    }
                  >
                    შესვლა
                  </NavLink>
                  <NavLink
                    to="/register"
                    className={({ isActive }) =>
                      isActive ? 'nav-link active' : 'nav-link'
                    }
                  >
                    რეგისტრაცია
                  </NavLink>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main className="container app-container">
        <Routes>
          <Route
            path="/"
            element={
              <ProductsPage
                isAuthenticated={Boolean(auth.token)}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            }
          />
          <Route
            path="/manage"
            element={
              <ProtectedRoute token={auth.token}>
                <ManageProductsPage
                  token={auth.token}
                  searchQuery={searchQuery}
                  onClearSearch={() => setSearchQuery('')}
                />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
