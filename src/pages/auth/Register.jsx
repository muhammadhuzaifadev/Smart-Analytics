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
  const { register } = useAuth();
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

  const validate = () => {
    const e = {};
    if (!form.businessName.trim()) e.businessName = 'Business name is required.';
    if (!form.businessCategory) e.businessCategory = 'Please select a category.';
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.workEmail.trim()) e.workEmail = 'Work email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.workEmail)) e.workEmail = 'Please enter a valid email.';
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
      await new Promise(r => setTimeout(r, 800));
      register(form);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.');
      triggerShake();
    } finally { setLoading(false); }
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

          {serverError && <div className="auth-error-banner">⚠️ {serverError}</div>}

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

          <div className="register-footer-badges">
            <span className="register-ssl">🔒 256-bit SSL Secure</span>
            <span className="register-cards">VISA &nbsp; MASTERCARD &nbsp; STRIPE</span>
          </div>
        </form>
      </div>
    </div>
  );
}
