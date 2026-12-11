import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/auth';
import AuthForm from '../components/AuthForm';

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const successMessage = location.state?.message || '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await loginUser({
        email: email.trim(),
        password,
      });
      onLogin(response.data.token, response.data.user);
      const targetRoute =
        response.data.user?.role === 'admin' ? '/manage' : '/';
      navigate(targetRoute, { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'შესვლა ვერ მოხერხდა';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthForm
      title="შესვლა"
      subtitle="შედი შენს ანგარიშზე პროდუქტების სამართავად"
      submitLabel="შესვლა"
      loadingLabel="მიმდინარეობს შესვლა..."
      submitting={submitting}
      error={error}
      successMessage={successMessage}
      email={email}
      password={password}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={handleSubmit}
      footerText="არ გაქვს ანგარიში?"
      footerLinkText="რეგისტრაცია"
      footerLinkTo="/register"
    />
  );
}

export default LoginPage;
