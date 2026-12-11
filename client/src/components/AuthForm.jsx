import { Link } from 'react-router-dom';

function AuthForm({
  title,
  subtitle,
  submitLabel,
  loadingLabel,
  submitting,
  error,
  successMessage,
  warningMessage,
  email,
  password,
  confirmPassword,
  showConfirmPassword = false,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onSubmit,
  footerText,
  footerLinkText,
  footerLinkTo,
}) {
  return (
    <section className="auth-wrapper">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="auth-header">
          <h1>{title}</h1>
          <p className="subtitle">{subtitle}</p>
        </div>

        {successMessage && (
          <div className="feedback-banner feedback-success" role="status">
            {successMessage}
          </div>
        )}

        {warningMessage && (
          <div
            className="feedback-banner feedback-warning auth-required-anim"
            role="alert"
          >
            🔒 {warningMessage}
          </div>
        )}

        {error && (
          <div className="feedback-banner feedback-error" role="alert">
            {error}
          </div>
        )}

        <div className="auth-fields">
          <label className="form-field">
            <span>ელ-ფოსტა</span>
            <input
              type="email"
              name="email"
              value={email}
              onChange={(event) => onEmailChange(event.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="form-field">
            <span>პაროლი</span>
            <input
              type="password"
              name="password"
              value={password}
              onChange={(event) => onPasswordChange(event.target.value)}
              placeholder="მინიმუმ 6 სიმბოლო"
              minLength={showConfirmPassword ? 6 : undefined}
              autoComplete={
                showConfirmPassword ? 'new-password' : 'current-password'
              }
              required
            />
          </label>

          {showConfirmPassword && (
            <label className="form-field">
              <span>გაიმეორეთ პაროლი</span>
              <input
                type="password"
                name="confirmPassword"
                value={confirmPassword}
                onChange={(event) => onConfirmPasswordChange(event.target.value)}
                placeholder="გაიმეორეთ პაროლი"
                minLength={6}
                autoComplete="new-password"
                required
              />
            </label>
          )}
        </div>

        <button
          type="submit"
          className="refresh-btn auth-submit-btn"
          disabled={submitting}
        >
          {submitting ? loadingLabel : submitLabel}
        </button>

        <p className="auth-footer">
          {footerText}{' '}
          <Link to={footerLinkTo} className="auth-switch-link">
            {footerLinkText}
          </Link>
        </p>
      </form>
    </section>
  );
}

export default AuthForm;
