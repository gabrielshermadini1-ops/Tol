import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from '../api/products';
import {
  filterProductsByName,
  getConditionClass,
  useProducts,
} from '../hooks/useProducts';

const SCORE_FIELDS = [
  { key: 'cpu', label: 'CPU', short: 'CPU' },
  { key: 'gpu', label: 'GPU', short: 'GPU' },
  { key: 'camera', label: 'Camera', short: 'CAM' },
  { key: 'display', label: 'Display', short: 'DISP' },
  { key: 'battery', label: 'Battery', short: 'BAT' },
  { key: 'performance', label: 'Performance', short: 'PERF' },
  { key: 'build_quality', label: 'Build Quality', short: 'BUILD' },
  { key: 'software', label: 'Software', short: 'SW' },
];

function createEmptyScores() {
  return Object.fromEntries(SCORE_FIELDS.map(({ key }) => [key, '']));
}

const INITIAL_FORM = {
  name: '',
  description: '',
  specs: '',
  price: '',
  condition: '',
  image: '',
  scores: createEmptyScores(),
};

function ManageProductsPage({ token = '', searchQuery = '', onClearSearch }) {
  const { products, setProducts, loading, error, reload } = useProducts();
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const filteredProducts = filterProductsByName(products, searchQuery);
  const hasSearch = searchQuery.trim().length > 0;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleScoreChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      scores: { ...prev.scores, [name]: value },
    }));
  };

  const resetForm = () => {
    setForm({ ...INITIAL_FORM, scores: createEmptyScores() });
    setEditingId(null);
  };

  const startEditing = (product) => {
    setEditingId(product._id);
    const nextScores = Object.fromEntries(
      SCORE_FIELDS.map(({ key }) => {
        const val = product.scores?.[key];
        return [key, val !== undefined && val !== null ? String(val) : ''];
      })
    );

    setForm({
      name: product.name || '',
      description: product.description || '',
      specs: product.specs || '',
      price: product.price !== undefined ? String(product.price) : '',
      condition: product.condition || '',
      image: product.image || '',
      scores: nextScores,
    });
    setFeedback({ type: '', message: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback({ type: '', message: '' });

    const parsedPrice = Number(form.price);
    if (form.price === '' || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFeedback({ type: 'error', message: 'ფასი უნდა იყოს 0 ან მეტი რიცხვი.' });
      return;
    }

    const parsedScores = {};
    for (const { key, label } of SCORE_FIELDS) {
      const raw = String(form.scores[key] ?? '').trim();
      if (!raw) {
        setFeedback({
          type: 'error',
          message: `შეფასების ველი „${label}“ სავალდებულოა და ცარიელი არ უნდა დარჩეს.`,
        });
        return;
      }

      const num = Number(raw);
      if (!Number.isFinite(num) || num < 0 || num > 10) {
        setFeedback({
          type: 'error',
          message: `შეფასების ველი „${label}“ უნდა იყოს რიცხვი 0-დან 10-მდე.`,
        });
        return;
      }
      parsedScores[key] = num;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      specs: form.specs.trim(),
      price: parsedPrice,
      condition: form.condition.trim(),
      image: form.image.trim(),
      scores: parsedScores,
    };

    setSubmitting(true);
    try {
      if (editingId) {
        const response = await updateProduct(editingId, payload, token);
        setProducts((prev) =>
          prev.map((item) => (item._id === editingId ? response.data : item))
        );
        setFeedback({ type: 'success', message: 'პროდუქტი წარმატებით განახლდა.' });
      } else {
        const response = await createProduct(payload, token);
        setProducts((prev) => [response.data, ...prev]);
        setFeedback({ type: 'success', message: 'ახალი პროდუქტი დაემატა.' });
      }
      resetForm();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'ოპერაცია ვერ შესრულდა';
      setFeedback({ type: 'error', message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('ნამდვილად გსურთ ამ პროდუქტის წაშლა?')) {
      return;
    }

    setFeedback({ type: '', message: '' });
    setDeletingId(id);

    try {
      await deleteProduct(id, token);
      setProducts((prev) => prev.filter((item) => item._id !== id));
      if (editingId === id) {
        resetForm();
      }
      setFeedback({ type: 'success', message: 'პროდუქტი წაიშალა.' });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'პროდუქტის წაშლა ვერ მოხერხდა';
      setFeedback({ type: 'error', message });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="manage-layout">
      <div className="section-header">
        <div>
          <h1>პროდუქტების მართვა</h1>
          <p className="subtitle">დაამატე, შეცვალე ან წაშალე პროდუქტები ბაზაში</p>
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

      <form className="product-form" onSubmit={handleSubmit}>
        <h2>{editingId ? 'პროდუქტის რედაქტირება' : 'ახალი პროდუქტის დამატება'}</h2>

        {!token && (
          <div className="feedback-banner feedback-error" role="status">
            დამატების, რედაქტირებისა და წაშლისთვის საჭიროა ავტორიზაცია —{' '}
            <Link to="/login" className="auth-switch-link">
              შესვლა
            </Link>
          </div>
        )}

        {feedback.message && (
          <div
            className={`feedback-banner ${
              feedback.type === 'error' ? 'feedback-error' : 'feedback-success'
            }`}
            role={feedback.type === 'error' ? 'alert' : 'status'}
          >
            {feedback.message}
          </div>
        )}

        <div className="form-grid">
          <label className="form-field">
            <span>დასახელება</span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="მაგ: Apple iPhone 13"
              required
            />
          </label>

          <label className="form-field">
            <span>ფასი ($)</span>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="მაგ: 650"
              min="0"
              step="any"
              required
            />
          </label>

          <label className="form-field">
            <span>მდგომარეობა</span>
            <input
              type="text"
              name="condition"
              value={form.condition}
              onChange={handleChange}
              placeholder="მაგ: A"
              required
            />
          </label>

          <label className="form-field">
            <span>სურათის URL</span>
            <input
              type="url"
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="https://..."
              required
            />
          </label>

          <label className="form-field form-field-full">
            <span>მახასიათებლები (specs)</span>
            <input
              type="text"
              name="specs"
              value={form.specs}
              onChange={handleChange}
              placeholder="მაგ: 128GB, 4GB RAM, 12MP camera, 5G"
              required
            />
          </label>

          <label className="form-field form-field-full">
            <span>აღწერა</span>
            <textarea
              name="description"
              rows="3"
              value={form.description}
              onChange={handleChange}
              placeholder="პროდუქტის მოკლე აღწერა..."
              required
            />
          </label>
        </div>

        <fieldset className="scores-fieldset">
          <legend>შეფასებები — Scores (0 – 10, ყველა სავალდებულოა)</legend>
          <div className="scores-grid">
            {SCORE_FIELDS.map(({ key, label }) => (
              <label key={key} className="form-field">
                <span>{label}</span>
                <input
                  type="number"
                  name={key}
                  value={form.scores[key]}
                  onChange={handleScoreChange}
                  placeholder="0 - 10"
                  min="0"
                  max="10"
                  step="0.1"
                  required
                />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="form-actions">
          <button type="submit" className="refresh-btn" disabled={submitting}>
            {submitting
              ? 'ინახება...'
              : editingId
                ? 'ცვლილებების შენახვა'
                : 'პროდუქტის დამატება'}
          </button>

          {editingId && (
            <button
              type="button"
              className="secondary-btn"
              onClick={resetForm}
              disabled={submitting}
            >
              გაუქმება
            </button>
          )}
        </div>
      </form>

      <section className="manage-list-section">
        <h2 className="section-title">
          არსებული პროდუქტები ({filteredProducts.length})
        </h2>

        {loading && (
          <div className="status-box" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p>პროდუქტები იტვირთება...</p>
          </div>
        )}

        {!loading && error && (
          <div className="status-box status-error" role="alert">
            <h2>შეცდომა</h2>
            <p>{error}</p>
            <button type="button" className="retry-btn" onClick={reload}>
              თავიდან ცდა
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="status-box status-empty">
            <h2>სია ცარიელია</h2>
            <p>ბაზაში პროდუქტები ჯერ არ არის დამატებული.</p>
          </div>
        )}

        {!loading &&
          !error &&
          products.length > 0 &&
          filteredProducts.length === 0 && (
            <div className="status-box status-empty">
              <h2>პროდუქტი ვერ მოიძებნა</h2>
              <p>„{searchQuery.trim()}“ სახელით პროდუქტი არ მოიძებნა.</p>
              {hasSearch && onClearSearch && (
                <button
                  type="button"
                  className="refresh-btn"
                  onClick={onClearSearch}
                >
                  ძებნის გასუფთავება
                </button>
              )}
            </div>
          )}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className="manage-list">
            {filteredProducts.map((product) => (
              <article key={product._id} className="manage-item">
                <img
                  src={product.image}
                  alt={product.name}
                  className="manage-thumb"
                />

                <div className="manage-info">
                  <div className="manage-info-top">
                    <h3>{product.name}</h3>
                    <span className="product-price">${product.price}</span>
                  </div>
                  <p className="manage-meta">
                    <span
                      className={`condition-badge-inline ${getConditionClass(product.condition)}`}
                    >
                      {product.condition}
                    </span>{' '}
                    · {product.specs}
                  </p>
                  <p className="manage-desc">{product.description}</p>
                  {product.scores && (
                    <div className="manage-scores">
                      {SCORE_FIELDS.map(({ key, short }) => (
                        <span key={key} className="score-pill">
                          {short}: {product.scores[key] ?? '—'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="manage-actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => startEditing(product)}
                    disabled={deletingId === product._id}
                  >
                    რედაქტირება
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => handleDelete(product._id)}
                    disabled={deletingId === product._id}
                  >
                    {deletingId === product._id ? 'იშლება...' : 'წაშლა'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default ManageProductsPage;
