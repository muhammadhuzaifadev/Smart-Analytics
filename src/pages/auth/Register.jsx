import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, User, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import '../../styles/auth.css';

const categories = ['Technology', 'Retail', 'Finance', 'Healthcare', 'Education', 'Manufacturing', 'Other'];

export default function Register() {
  const navigate = useNavigate();
  const { register, loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [shake, setShake] = useState(false);
  const [form, setForm] = useState({
    businessName: '', businessCategory: '',
    fullName: '', workEmail: '', password: '', confirmPassword: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (serverError) setServerError('');
  };

  const triggerShake = () => { setShake(true); setTimeout(() => setShake(false), 500); };

  // Disposable/fake email domains list
  const BLOCKED_DOMAINS = [
    'mailinator.com', 'tempmail.com', 'guerrillamail.com', 'throwam.com',
    'sharklasers.com', 'guerrillamailblock.com', 'grr.la', 'guerrillamail.info',
    'guerrillamail.biz', 'guerrillamail.de', 'guerrillamail.net', 'guerrillamail.org',
    'spam4.me', 'trashmail.com', 'trashmail.me', 'trashmail.net', 'trashmail.at',
    'trashmail.io', 'trashmail.xyz', 'yopmail.com', 'yopmail.fr', 'cool.fr.nf',
    'jetable.fr.nf', 'nospam.ze.tc', 'nomail.xl.cx', 'mega.zik.dj', 'speed.1s.fr',
    'courriel.fr.nf', 'moncourrier.fr.nf', 'monemail.fr.nf', 'monmail.fr.nf',
    'dispostable.com', 'mailnull.com', 'spamgourmet.com', 'spamgourmet.net',
    'spamgourmet.org', 'spamgourmet.com', 'fakeinbox.com', 'mailnesia.com',
    'maildrop.cc', 'discard.email', 'spamspot.com', 'spamthisplease.com',
    'tempinbox.com', 'throwam.com', 'throwam.com', 'getnada.com', 'mohmal.com',
    'temp-mail.org', 'tempail.com', 'tempr.email', 'dispostable.com',
    '10minutemail.com', '10minutemail.net', '10minutemail.org', 'minutemail.com',
    'emailondeck.com', 'getairmail.com', 'filzmail.com', 'spamevader.net',
  ];

  const validate = () => {
    const e = {};
    if (!form.businessName.trim()) e.businessName = 'Business name is required.';
    if (!form.businessCategory) e.businessCategory = 'Please select a category.';
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.workEmail.trim()) e.workEmail = 'Work email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.workEmail)) e.workEmail = 'Please enter a valid email.';
    else {
      const domain = form.workEmail.split('@')[1]?.toLowerCase();
      if (BLOCKED_DOMAINS.includes(domain)) e.workEmail = 'Disposable email addresses are not allowed. Please use a real email.';
    }
    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters.';
    else if (!/(?=.*[A-Z])/.test(form.password)) e.password = 'Must contain at least one uppercase letter.';
    else if (!/(?=.*[0-9])/.test(form.password)) e.password = 'Must contain at least one number.';
    if (!form.confirmPassword) e.confirmPassword = 'Please confirm your password.';
    else if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    if (!agreed) e.agreed = 'You must agree to the Terms of Service.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const ve = validate();
    if (Object.keys(ve).length > 0) { setErrors(ve); triggerShake(); return; }
    setLoading(true);
    try {
      await register(form);
      // Show verification message instead of navigating to dashboard
      navigate('/verify-email');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setServerError('An account with this email already exists.');
      } else if (err.code === 'auth/invalid-email') {
        setServerError('Please enter a valid email address.');
      } else if (err.code === 'auth/weak-password') {
        setServerError('Password is too weak. Please choose a stronger password.');
      } else {
        setServerError(err.message || 'Registration failed. Please try again.');
      }
      triggerShake();
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message || 'Google Sign-in failed. Please try again.');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  // Password strength indicator
  const getPasswordStrength = () => {
    const p = form.password;
    if (!p) return null;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 1) return { label: 'Weak', color: '#dc2626', width: '25%' };
    if (score === 2) return { label: 'Fair', color: '#d97706', width: '50%' };
    if (score === 3) return { label: 'Good', color: '#2563eb', width: '75%' };
    return { label: 'Strong', color: '#16a34a', width: '100%' };
  };
  const strength = getPasswordStrength();

  return (
    <div className="register-page">
      <div className="register-topbar">
        <div className="register-logo">
          <div className="auth-logo-icon small"><span>◆</span></div>
          <span className="auth-logo-text dark">Smart Analytics</span>
        </div>
        <p className="register-topbar-text">Already have an account? <Link to="/login" className="auth-link">Login</Link></p>
      </div>

      <div className="register-body">
        <form className={`register-card ${shake ? 'shake' : ''}`} onSubmit={handleSubmit} noValidate>
          <h2 className="register-title">Create your business account</h2>
          <p className="register-subtitle">Join thousands of businesses using Smart Analytics to optimize their growth and performance.</p>

          <button type="button" className="auth-google-btn" onClick={handleGoogle} disabled={loading}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign up with Google
          </button>

          <div className="auth-divider" style={{ margin: '4px 0 16px' }}><span>Or fill the form below</span></div>

          {/* Business Details */}
          <div className="register-section">
            <div className="register-section-header">
              <Store size={16} className="register-section-icon" />
              <span>BUSINESS DETAILS</span>
            </div>
            <div className="register-grid-2">
              <Input label="Business Name" name="businessName" placeholder="Acme Inc."
                value={form.businessName} onChange={handleChange} error={errors.businessName} />
              <div className="input-group">
                <label className="input-label">Business Category</label>
                <select name="businessCategory" value={form.businessCategory} onChange={handleChange}
                  className={`input-field select-field ${errors.businessCategory ? 'input-err' : ''}`}>
                  <option value="">Select a category</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.businessCategory && <span className="input-error-msg">{errors.businessCategory}</span>}
              </div>
            </div>
          </div>

          {/* Owner Info */}
          <div className="register-section">
            <div className="register-section-header">
              <User size={16} className="register-section-icon" />
              <span>OWNER INFORMATION</span>
            </div>
            <div className="register-grid-2">
              <Input label="Full Name" name="fullName" placeholder="John Doe"
                value={form.fullName} onChange={handleChange} error={errors.fullName} />
              <Input label="Work Email" name="workEmail" type="email" placeholder="name@company.com"
                icon={<Mail size={14} />} value={form.workEmail} onChange={handleChange} error={errors.workEmail} />
              <div className="input-group">
                <Input label="Password" name="password" type="password" placeholder="Min. 8 characters"
                  value={form.password} onChange={handleChange} error={errors.password} />
                {strength && !errors.password && (
                  <div className="password-strength">
                    <div className="strength-bar-bg">
                      <div className="strength-bar" style={{ width: strength.width, background: strength.color }} />
                    </div>
                    <span style={{ color: strength.color, fontSize: 11, fontWeight: 600 }}>{strength.label}</span>
                  </div>
                )}
              </div>
              <Input label="Confirm Password" name="confirmPassword" type="password" placeholder="Repeat password"
                value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
            </div>
          </div>

          <label className={`auth-terms ${errors.agreed ? 'terms-error' : ''}`}>
            <input type="checkbox" checked={agreed} onChange={e => { setAgreed(e.target.checked); if (errors.agreed) setErrors(p => ({ ...p, agreed: '' })); }} />
            <span>I agree to the <Link to="/terms" className="auth-link">Terms of Service</Link> and <Link to="/privacy" className="auth-link">Privacy Policy</Link>, and I consent to receiving product updates.</span>
          </label>
          {errors.agreed && <span className="input-error-msg" style={{ marginTop: -8 }}>{errors.agreed}</span>}

          <Button type="submit" fullWidth size="lg" loading={loading}>
            Register Business →
          </Button>

        </form>
      </div>
    </div>
  );
}