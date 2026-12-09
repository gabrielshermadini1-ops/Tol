import { useEffect, useState } from 'react';
import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import ProductsPage from './pages/ProductsPage';
import ManageProductsPage from './pages/ManageProductsPage';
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

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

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
              <NavLink
                to="/manage"
                className={({ isActive }) =>
                  isActive ? 'nav-link active' : 'nav-link'
                }
              >
                პროდუქტების მართვა
              </NavLink>
            </div>
            <span className="nav-promo">უფასო მიწოდება &amp; გარანტია</span>
          </div>
        </nav>
      </header>

      <main className="container app-container">
        <Routes>
          <Route
            path="/"
            element={
              <ProductsPage
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            }
          />
          <Route
            path="/manage"
            element={
              <ManageProductsPage
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
