import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart2, Shield, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import '../../styles/auth.css';

export default function Login() {
  const navigate = useNavigate();
  const { login, loginWithGoogle, isAuthenticated, user, loading } = useAuth();
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [shake, setShake] = useState(false);

  // Already logged in — redirect karo
  useEffect(() => {
    if (!loading && isAuthenticated) {
      if (user?.provider === 'email' && user?.emailVerified === false) {
        navigate('/verify-email', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, loading, user, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (serverError) setServerError('');
  };

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Please enter a valid email address.';
    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters.';
    return e;
  };

  const triggerShake = () => { setShake(true); setTimeout(() => setShake(false), 500); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const ve = validate();
    if (Object.keys(ve).length > 0) { setErrors(ve); triggerShake(); return; }
    setSubmitting(true);
    try {
      const firebaseUser = await login({ email: form.email, password: form.password });
      if (!firebaseUser.emailVerified) {
        navigate('/verify-email');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.log('Login error:', err.code, err.message);
      if (
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/invalid-email'
      ) {
        setServerError('Invalid email or password. Please try again.');
      } else if (err.code === 'auth/too-many-requests') {
        setServerError('Too many failed attempts. Please wait a few minutes and try again.');
      } else if (err.code === 'auth/user-disabled') {
        setServerError('This account has been disabled. Please contact support.');
      } else {
        setServerError('Login failed. Please check your credentials and try again.');
      }
      triggerShake();
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message || 'Google Sign-in failed. Please try again.');
      triggerShake();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-split">
      <div className="auth-left" style={{
        backgroundImage: `url('/dashboard-bg.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}>
        <div className="auth-left-logo">
          <div className="auth-logo-icon"><span>◆</span></div>
          <span className="auth-logo-text">Smart Analytics</span>
        </div>
        <div className="auth-left-content">
          <h1 className="auth-left-headline">Turn your data into actionable insights.</h1>
          <div className="auth-features">
            <div className="auth-feature">
              <div className="auth-feature-icon" style={{ background: 'rgba(99,179,237,0.2)' }}>
                <BarChart2 size={18} color="#63b3ed" />
              </div>
              <div>
                <div className="auth-feature-title">Real-time Monitoring</div>
                <div className="auth-feature-desc">Track KPIs and metrics as they happen with our live dashboard engine.</div>
              </div>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon" style={{ background: 'rgba(72,187,120,0.2)' }}>
                <Shield size={18} color="#48bb78" />
              </div>
              <div>
                <div className="auth-feature-title">Enterprise Security</div>
                <div className="auth-feature-desc">Your data is protected with bank-grade encryption and role-based access.</div>
              </div>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon" style={{ background: 'rgba(246,173,85,0.2)' }}>
                <Mail size={18} color="#f6ad55" />
              </div>
              <div>
                <div className="auth-feature-title">Smart Reports</div>
                <div className="auth-feature-desc">Get automated insights and reports delivered straight to your inbox.</div>
              </div>
            </div>
          </div>
        </div>
        <div className="auth-left-footer">© 2024 Smart Analytics Inc. · Privacy · Terms</div>
      </div>

      <div className="auth-right">
        <form className={`auth-form ${shake ? 'shake' : ''}`} onSubmit={handleSubmit} noValidate>
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-subtitle">Please enter your details to sign in.</p>

          {serverError && (
            <div className="auth-error-banner">⚠️ {serverError}</div>
          )}

          <div className="auth-fields">
            <Input label="Email or Username" type="email" name="email" placeholder="name@company.com"
              value={form.email} onChange={handleChange} icon={<Mail size={14} />} error={errors.email} />
            <Input label="Password" type="password" name="password" placeholder="••••••••"
              value={form.password} onChange={handleChange} error={errors.password} />
          </div>

          <div className="auth-options">
            <label className="auth-remember">
              <input type="checkbox" name="remember" checked={form.remember} onChange={handleChange} />
              Remember me
            </label>
            <Link to="/forgot-password" className="auth-link">Forgot password?</Link>
          </div>

          <Button type="submit" fullWidth size="lg" loading={submitting}>Log In</Button>

          <div className="auth-divider"><span>Or continue with</span></div>

          <button type="button" className="auth-google-btn" onClick={handleGoogle} disabled={submitting}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign in with Google
          </button>

          <p className="auth-switch">Don't have an account? <Link to="/register" className="auth-link">Create Account</Link></p>
        </form>
      </div>
    </div>
  );
}