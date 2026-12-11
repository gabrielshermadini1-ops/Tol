import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CompareVsOverlay from '../components/CompareVsOverlay';
import {
  filterProductsByName,
  getConditionClass,
  useProducts,
} from '../hooks/useProducts';

function ProductsPage({
  isAuthenticated = false,
  isAdmin = false,
  searchQuery = '',
  onClearSearch,
  justAddedId = null,
  onAddToCart,
}) {
  const navigate = useNavigate();
  const { products, loading, error, reload } = useProducts();
  const [authWarningId, setAuthWarningId] = useState(null);
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [vsPair, setVsPair] = useState(null);
  const redirectTimerRef = useRef(null);
  const compareTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
      if (compareTimerRef.current) {
        clearTimeout(compareTimerRef.current);
      }
    };
  }, []);

  const handleCompareClick = (product) => {
    if (vsPair) return;

    const alreadySelected = selectedForCompare.some(
      (item) => item._id === product._id
    );
    if (alreadySelected) {
      setSelectedForCompare((prev) =>
        prev.filter((item) => item._id !== product._id)
      );
      return;
    }

    if (selectedForCompare.length === 0) {
      setSelectedForCompare([product]);
      return;
    }

    if (selectedForCompare.length === 1) {
      const firstPhone = selectedForCompare[0];
      const pair = [firstPhone, product];
      setSelectedForCompare(pair);
      setVsPair(pair);

      if (compareTimerRef.current) {
        clearTimeout(compareTimerRef.current);
      }
      compareTimerRef.current = setTimeout(() => {
        navigate(`/compare?ids=${firstPhone._id},${product._id}`);
      }, 1700);
    }
  };

  const handleCartClick = (product) => {
    if (!isAuthenticated) {
      setAuthWarningId(product._id);
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
      redirectTimerRef.current = setTimeout(() => {
        navigate('/register', {
          state: {
            authRequiredMessage:
              'კალათაში პროდუქტის დასამატებლად საჭიროა რეგისტრაცია.',
          },
        });
      }, 650);
      return;
    }

    onAddToCart?.(product);
  };

  const filteredProducts = filterProductsByName(products, searchQuery);
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <section className="products-page">
      <div className="hero-banner">
        <div className="hero-content">
          <span className="hero-tag">Electronic Market</span>
          <h1>შენი ტექნიკის ონლაინ მაღაზია</h1>
          <p>
            აღმოაჩინე ხარისხიანი სმარტფონები და გაჯეტები საუკეთესო ფასად,
            მარტივი ძებნითა და სრული მართვით.
          </p>
          <div className="hero-actions">
            <a href="#catalog" className="refresh-btn hero-btn">
              კატალოგის ნახვა
            </a>
            {isAdmin && (
              <Link to="/manage" className="secondary-btn hero-link-btn">
                პროდუქტების მართვა
              </Link>
            )}
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-device-card">
            <div className="device-screen" />
            <div className="device-base" />
          </div>
        </div>
      </div>

      <div className="features-strip">
        <div className="feature-item">
          <span className="feature-icon">🛡️</span>
          <div>
            <strong>შემოწმებული</strong>
            <p>ტექნიკური კონტროლი</p>
          </div>
        </div>
        <div className="feature-item">
          <span className="feature-icon">🚚</span>
          <div>
            <strong>სწრაფი მიწოდება</strong>
            <p>მთელი ქვეყნის მასშტაბით</p>
          </div>
        </div>
        <div className="feature-item">
          <span className="feature-icon">💳</span>
          <div>
            <strong>საუკეთესო ფასი</strong>
            <p>პირდაპირ კატალოგიდან</p>
          </div>
        </div>
        <div className="feature-item">
          <span className="feature-icon">⚡</span>
          <div>
            <strong>მარტივი მართვა</strong>
            <p>დამატება და რედაქტირება</p>
          </div>
        </div>
      </div>

      <div id="catalog" className="section-header">
        <div>
          <h2>პროდუქტები</h2>
          {!loading && !error && (
            <p className="subtitle">
              ნაჩვენებია {filteredProducts.length} პროდუქტი
              {hasSearch ? ` (ძებნა: "${searchQuery.trim()}")` : ''}
            </p>
          )}
        </div>

        <button
          type="button"
          className="secondary-btn"
          onClick={reload}
          disabled={loading}
        >
          განახლება
        </button>
      </div>

      {authWarningId && (
        <div className="auth-toast" role="alert">
          🔒 კალათაში დამატებისთვის საჭიროა რეგისტრაცია — გადამისამართება...
        </div>
      )}

      {loading && (
        <section className="status-box" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>პროდუქტები იტვირთება...</p>
        </section>
      )}

      {!loading && error && (
        <section className="status-box status-error" role="alert">
          <h2>შეცდომა</h2>
          <p>{error}</p>
          <button type="button" className="retry-btn" onClick={reload}>
            თავიდან ცდა
          </button>
        </section>
      )}

      {!loading && !error && products.length === 0 && (
        <section className="status-box status-empty">
          <h2>სია ცარიელია</h2>
          <p>ბაზაში პროდუქტები ჯერ არ არის დამატებული.</p>
        </section>
      )}

      {!loading &&
        !error &&
        products.length > 0 &&
        filteredProducts.length === 0 && (
          <section className="status-box status-empty">
            <h2>პროდუქტი ვერ მოიძებნა</h2>
            <p>„{searchQuery.trim()}“ სახელით პროდუქტი არ მოიძებნა.</p>
            {onClearSearch && (
              <button
                type="button"
                className="refresh-btn"
                onClick={onClearSearch}
              >
                ძებნის გასუფთავება
              </button>
            )}
          </section>
        )}

      {!loading && !error && filteredProducts.length > 0 && (
        <section className="products-grid" aria-label="პროდუქტების სია">
          {filteredProducts.map((product) => {
            const isCompareSelected = selectedForCompare.some(
              (item) => item._id === product._id
            );

            return (
              <article
                key={product._id}
                className={
                  isCompareSelected
                    ? 'product-card compare-selected'
                    : 'product-card'
                }
              >
                <div className="product-image-wrap">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="product-image"
                  />
                  <span
                    className={`condition-badge ${getConditionClass(product.condition)}`}
                  >
                    {product.condition}
                  </span>
                </div>

                <div className="product-body">
                  <div className="product-meta-row">
                    <span className="product-category">
                      მდგომარეობა: {product.condition}
                    </span>
                    <button
                      type="button"
                      className={
                        isCompareSelected ? 'compare-btn active' : 'compare-btn'
                      }
                      onClick={() => handleCompareClick(product)}
                      aria-pressed={isCompareSelected}
                      aria-label={`${product.name} — შედარება`}
                      title={
                        isCompareSelected
                          ? 'შედარებიდან მოხსნა'
                          : 'შედარებისთვის არჩევა'
                      }
                    >
                      <svg
                        className="compare-icon"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M16 3h5v5" />
                        <path d="M4 20L21 3" />
                        <path d="M21 16v5h-5" />
                        <path d="M15 15l6 6" />
                        <path d="M4 4l5 5" />
                      </svg>
                    </button>
                  </div>
                  <h3 className="product-title">{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  <p className="product-specs">{product.specs}</p>
                  <div className="product-footer">
                    <span className="product-price">${product.price}</span>
                    <button
                      type="button"
                      className={
                        authWarningId === product._id
                          ? 'add-to-cart-btn auth-required'
                          : justAddedId === product._id
                            ? 'add-to-cart-btn added'
                            : 'add-to-cart-btn'
                      }
                      onClick={() => handleCartClick(product)}
                    >
                      {authWarningId === product._id
                        ? '🔒 რეგისტრაციაა საჭირო'
                        : justAddedId === product._id
                          ? '✓ დაემატა'
                          : 'კალათაში დამატება'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {selectedForCompare.length === 1 && !vsPair && (
        <div className="compare-selection-bar" role="status">
          <div className="compare-selection-info">
            <span className="compare-count-pill">1 / 2</span>
            <span>
              არჩეულია: <strong>{selectedForCompare[0].name}</strong> — აირჩიე
              მეორე ტელეფონი შესადარებლად
            </span>
          </div>
          <button
            type="button"
            className="secondary-btn compare-clear-btn"
            onClick={() => setSelectedForCompare([])}
          >
            გაუქმება
          </button>
        </div>
      )}

      <CompareVsOverlay phoneA={vsPair?.[0]} phoneB={vsPair?.[1]} />
    </section>
  );
}

export default ProductsPage;
