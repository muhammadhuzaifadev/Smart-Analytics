import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../../firebase';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import '../../styles/auth.css';

export default function ForgotPassword() {
  const [email, setEmail]           = useState('');
  const [error, setError]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [shake, setShake]           = useState(false);

  const triggerShake = () => { setShake(true); setTimeout(() => setShake(false), 500); };

  const validate = () => {
    if (!email.trim()) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email address.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); triggerShake(); return; }

    setLoading(true);
    setError('');

    try {
      // Firebase — password reset email
      await sendPasswordResetEmail(auth, email, {
        url: `${window.location.origin}/login`, // redirect after reset
        handleCodeInApp: false,
      });
      setSubmitted(true);
    } catch (err) {
      // Security: don't reveal if email exists or not
      if (err.code === 'auth/user-not-found') {
        // Still show success — prevents email enumeration attack
        setSubmitted(true);
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many attempts. Please wait a few minutes and try again.');
        triggerShake();
      } else {
        setError('Something went wrong. Please try again.');
        triggerShake();
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Success State ──────────────────────────────────────────
  if (submitted) {
    return (
      <div className="auth-centered-page">
        <div className="auth-centered-card">
          <div className="auth-success-icon">✉️</div>
          <h2 className="auth-title">Check your email</h2>
          <p className="auth-subtitle">
            If an account exists for <strong>{email}</strong>, we've sent a password reset link. Check your inbox and spam folder.
          </p>
          <div className="auth-success-tips">
            <p>📌 Link expires in <strong>1 hour</strong></p>
            <p>🔒 For your security, do not share this link</p>
          </div>
          <button className="auth-resend-btn" onClick={() => setSubmitted(false)}>
            Didn't receive it? Try again
          </button>
          <Link to="/login" className="auth-back-link">
            <ArrowLeft size={14} /> Back to Login
          </Link>
        </div>
      </div>
    );
  }

  // ── Form State ─────────────────────────────────────────────
  return (
    <div className="auth-centered-page">
      <div className={`auth-centered-card ${shake ? 'shake' : ''}`}>
        <div className="auth-centered-logo">
          <div className="auth-logo-icon small"><span>◆</span></div>
          <span className="auth-logo-text dark">Smart Analytics</span>
        </div>

        <div className="auth-lock-icon">🔑</div>
        <h2 className="auth-title">Forgot your password?</h2>
        <p className="auth-subtitle">
          No worries! Enter your registered email and we'll send you a secure reset link.
        </p>

        {error && <div className="auth-error-banner">⚠️ {error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <Input
            label="Registered Email"
            type="email"
            name="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            icon={<Mail size={14} />}
            error={error}
          />

          <Button type="submit" fullWidth size="lg" loading={loading} style={{ marginTop: 8 }}>
            Send Reset Link
          </Button>
        </form>

        <Link to="/login" className="auth-back-link" style={{ marginTop: 20 }}>
          <ArrowLeft size={14} /> Back to Login
        </Link>
      </div>
    </div>
  );
}