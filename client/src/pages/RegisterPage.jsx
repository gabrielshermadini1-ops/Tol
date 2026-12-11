import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/auth';
import AuthForm from '../components/AuthForm';

function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const authRequiredMessage = location.state?.authRequiredMessage || '';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('პაროლი უნდა შედგებოდეს მინიმუმ 6 სიმბოლოსგან.');
      return;
    }

    if (password !== confirmPassword) {
      setError('პაროლები არ ემთხვევა ერთმანეთს.');
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({
        email: email.trim(),
        password,
      });
      navigate('/login', {
        replace: true,
        state: { message: 'რეგისტრაცია წარმატებით დასრულდა. ახლა შედით სისტემაში.' },
      });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'რეგისტრაცია ვერ მოხერხდა';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthForm
      title="რეგისტრაცია"
      subtitle="შექმენი ახალი ანგარიში e-shop-ში"
      submitLabel="რეგისტრაცია"
      loadingLabel="მიმდინარეობს რეგისტრაცია..."
      submitting={submitting}
      error={error}
      warningMessage={authRequiredMessage}
      email={email}
      password={password}
      confirmPassword={confirmPassword}
      showConfirmPassword
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onConfirmPasswordChange={setConfirmPassword}
      onSubmit={handleSubmit}
      footerText="უკვე გაქვს ანგარიში?"
      footerLinkText="შესვლა"
      footerLinkTo="/login"
    />
  );
}

export default RegisterPage;
