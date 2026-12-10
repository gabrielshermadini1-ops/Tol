import { Link } from 'react-router-dom';
import {
  filterProductsByName,
  getConditionClass,
  useProducts,
} from '../hooks/useProducts';

function ProductsPage({ isAuthenticated = false, searchQuery = '', onClearSearch }) {
  const { products, loading, error, reload } = useProducts();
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
            {isAuthenticated && (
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
          {filteredProducts.map((product) => (
            <article key={product._id} className="product-card">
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
                <span className="product-category">მდგომარეობა: {product.condition}</span>
                <h3 className="product-title">{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <p className="product-specs">{product.specs}</p>
                <div className="product-footer">
                  <span className="product-price">${product.price}</span>
                  <button type="button" className="add-to-cart-btn">
                    კალათაში დამატება
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </section>
  );
}

export default ProductsPage;
