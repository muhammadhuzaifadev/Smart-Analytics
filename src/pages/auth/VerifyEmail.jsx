import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sendEmailVerification, onAuthStateChanged, reload } from 'firebase/auth';
import { auth } from '../../firebase';
import Button from '../../components/common/Button';
import '../../styles/auth.css';

export default function VerifyEmail() {
  const navigate          = useNavigate();
  const [loading, setLoading]     = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const [checking, setChecking]   = useState(false);
  const [user, setUser]           = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (!u) { navigate('/register'); return; }
      if (u.emailVerified) { navigate('/dashboard'); return; }
      setUser(u);
    });
    return () => unsubscribe();
  }, [navigate]);

  // Auto check every 5 seconds if user verified
  useEffect(() => {
    const interval = setInterval(async () => {
      if (auth.currentUser) {
        await reload(auth.currentUser);
        if (auth.currentUser.emailVerified) {
          navigate('/dashboard');
        }
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [navigate]);

  // Resend verification email
  const handleResend = async () => {
    setLoading(true);
    setResendMsg('');
    try {
      await sendEmailVerification(auth.currentUser);
      setResendMsg('✅ Verification email sent! Check your inbox.');
    } catch (err) {
      if (err.code === 'auth/too-many-requests') {
        setResendMsg('⚠️ Too many attempts. Please wait a few minutes.');
      } else {
        setResendMsg('⚠️ Failed to send. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Manual check button
  const handleCheckVerification = async () => {
    setChecking(true);
    try {
      await reload(auth.currentUser);
      if (auth.currentUser.emailVerified) {
        navigate('/dashboard');
      } else {
        setResendMsg('⚠️ Email not verified yet. Please check your inbox.');
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="auth-centered-page">
      <div className="auth-centered-card" style={{ textAlign: 'center' }}>

        <div className="auth-centered-logo" style={{ justifyContent: 'center' }}>
          <div className="auth-logo-icon small"><span>◆</span></div>
          <span className="auth-logo-text dark">Smart Analytics</span>
        </div>

        <div style={{ fontSize: 56, margin: '16px 0' }}>📧</div>

        <h2 className="auth-title">Verify your email</h2>
        <p className="auth-subtitle">
          We sent a verification link to <strong>{user?.email}</strong>. Please check your inbox and click the link to activate your account.
        </p>

        <div className="auth-success-tips" style={{ textAlign: 'left', margin: '20px 0' }}>
          <p>📌 Check your <strong>spam/junk</strong> folder too</p>
          <p>⏱ Link expires in <strong>24 hours</strong></p>
          <p>🔄 Page auto-checks every 5 seconds</p>
        </div>

        {resendMsg && (
          <div className={`auth-toast-msg ${resendMsg.startsWith('✅') ? 'success' : 'warning'}`}>
            {resendMsg}
          </div>
        )}

        <Button fullWidth size="lg" loading={checking} onClick={handleCheckVerification} style={{ marginBottom: 12 }}>
          I've verified my email ✓
        </Button>

        <button className="auth-resend-btn" onClick={handleResend} disabled={loading}>
          {loading ? 'Sending...' : 'Resend verification email'}
        </button>

        <button
          onClick={() => { auth.signOut(); navigate('/login'); }}
          style={{ marginTop: 16, background: 'none', border: 'none', color: '#6b7280', fontSize: 13, cursor: 'pointer' }}
        >
          ← Back to Login
        </button>

      </div>
    </div>
  );
}