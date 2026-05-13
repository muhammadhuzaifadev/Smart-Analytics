import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { auth } from '../../firebase';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import '../../styles/auth.css';

export default function ResetPassword() {
  const navigate                      = useNavigate();
  const [searchParams]                = useSearchParams();
  const oobCode                       = searchParams.get('oobCode'); // Firebase reset code from email link

  const [form, setForm]               = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors]           = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading]         = useState(false);
  const [verifying, setVerifying]     = useState(true);
  const [codeValid, setCodeValid]     = useState(false);
  const [success, setSuccess]         = useState(false);
  const [shake, setShake]             = useState(false);

  const triggerShake = () => { setShake(true); setTimeout(() => setShake(false), 500); };

  // Verify reset code on page load
  useEffect(() => {
    if (!oobCode) {
      setVerifying(false);
      setCodeValid(false);
      return;
    }
    verifyPasswordResetCode(auth, oobCode)
      .then(() => { setCodeValid(true); setVerifying(false); })
      .catch(() => { setCodeValid(false); setVerifying(false); });
  }, [oobCode]);

  // Password strength
  const getStrength = () => {
    const p = form.password;
    if (!p) return null;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 1) return { label: 'Weak',   color: '#dc2626', width: '25%' };
    if (score === 2) return { label: 'Fair',   color: '#d97706', width: '50%' };
    if (score === 3) return { label: 'Good',   color: '#2563eb', width: '75%' };
    return             { label: 'Strong', color: '#16a34a', width: '100%' };
  };
  const strength = getStrength();

  const validate = () => {
    const e = {};
    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters.';
    else if (!/(?=.*[A-Z])/.test(form.password)) e.password = 'Must contain at least one uppercase letter.';
    else if (!/(?=.*[0-9])/.test(form.password)) e.password = 'Must contain at least one number.';
    if (!form.confirmPassword) e.confirmPassword = 'Please confirm your password.';
    else if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ve = validate();
    if (Object.keys(ve).length > 0) { setErrors(ve); triggerShake(); return; }

    setLoading(true);
    setServerError('');
    try {
      await confirmPasswordReset(auth, oobCode, form.password);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000); // auto redirect after 3s
    } catch (err) {
      if (err.code === 'auth/expired-action-code') {
        setServerError('This reset link has expired. Please request a new one.');
      } else if (err.code === 'auth/invalid-action-code') {
        setServerError('Invalid reset link. Please request a new one.');
      } else {
        setServerError('Something went wrong. Please try again.');
      }
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  // ── Loading State ──────────────────────────────────────────
  if (verifying) {
    return (
      <div className="auth-centered-page">
        <div className="auth-centered-card" style={{ textAlign: 'center' }}>
          <div style={{ width: 40, height: 40, border: '3px solid #e5e7eb', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-muted)' }}>Verifying reset link...</p>
        </div>
      </div>
    );
  }

  // ── Invalid Link State ─────────────────────────────────────
  if (!codeValid) {
    return (
      <div className="auth-centered-page">
        <div className="auth-centered-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⛔</div>
          <h2 className="auth-title">Invalid or Expired Link</h2>
          <p className="auth-subtitle">This password reset link is invalid or has expired. Please request a new one.</p>
          <Link to="/forgot-password">
            <Button fullWidth size="lg" style={{ marginTop: 16 }}>Request New Link</Button>
          </Link>
          <Link to="/login" className="auth-back-link" style={{ marginTop: 16, display: 'block' }}>Back to Login</Link>
        </div>
      </div>
    );
  }

  // ── Success State ──────────────────────────────────────────
  if (success) {
    return (
      <div className="auth-centered-page">
        <div className="auth-centered-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
          <h2 className="auth-title">Password Reset!</h2>
          <p className="auth-subtitle">Your password has been updated successfully. Redirecting to login...</p>
          <div style={{ marginTop: 16 }}>
            <Link to="/login" className="auth-link">Go to Login now →</Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Reset Form ─────────────────────────────────────────────
  return (
    <div className="auth-centered-page">
      <div className={`auth-centered-card ${shake ? 'shake' : ''}`}>
        <div className="auth-centered-logo">
          <div className="auth-logo-icon small"><span>◆</span></div>
          <span className="auth-logo-text dark">Smart Analytics</span>
        </div>

        <div className="auth-lock-icon">🔒</div>
        <h2 className="auth-title">Set new password</h2>
        <p className="auth-subtitle">Your new password must be different from your previous password.</p>

        {serverError && <div className="auth-error-banner">⚠️ {serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="input-group">
            <Input
              label="New Password"
              type="password"
              name="password"
              placeholder="Min. 8 characters"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
            />
            {strength && !errors.password && (
              <div className="password-strength">
                <div className="strength-bar-bg">
                  <div className="strength-bar" style={{ width: strength.width, background: strength.color }} />
                </div>
                <span style={{ color: strength.color, fontSize: 11, fontWeight: 600 }}>{strength.label}</span>
              </div>
            )}
          </div>

          <Input
            label="Confirm New Password"
            type="password"
            name="confirmPassword"
            placeholder="Repeat password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />

          <div className="auth-password-rules">
            <p className={form.password.length >= 8 ? 'rule-met' : ''}>✓ At least 8 characters</p>
            <p className={/[A-Z]/.test(form.password) ? 'rule-met' : ''}>✓ One uppercase letter</p>
            <p className={/[0-9]/.test(form.password) ? 'rule-met' : ''}>✓ One number</p>
          </div>

          <Button type="submit" fullWidth size="lg" loading={loading} style={{ marginTop: 8 }}>
            Reset Password
          </Button>
        </form>
      </div>
    </div>
  );
}