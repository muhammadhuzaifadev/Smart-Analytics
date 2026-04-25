import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, BarChart2, Search } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      fontFamily: "'DM Sans', sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Background grid pattern */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(37,99,235,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.06) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
        pointerEvents: 'none',
      }} />

      {/* Glow circles */}
      <div style={{
        position: 'absolute', top: '20%', left: '15%',
        width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '20%', right: '15%',
        width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />

      {/* Logo */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        marginBottom: 64, position: 'relative', zIndex: 1,
      }}>
        <div style={{
          width: 36, height: 36,
          background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(37,99,235,0.4)',
        }}>
          <BarChart2 size={18} color="#fff" />
        </div>
        <span style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 700, fontSize: 16, color: '#f1f5f9',
        }}>Smart Analytics</span>
      </div>

      {/* Main content */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 580 }}>

        {/* 404 number */}
        <div style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 'clamp(100px, 20vw, 180px)',
          fontWeight: 900,
          lineHeight: 1,
          marginBottom: 8,
          background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 40%, #818cf8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          letterSpacing: '-8px',
          filter: 'drop-shadow(0 0 40px rgba(37,99,235,0.3))',
        }}>404</div>

        {/* Divider line */}
        <div style={{
          width: 60, height: 3,
          background: 'linear-gradient(90deg, #2563eb, #818cf8)',
          borderRadius: 2, margin: '0 auto 28px',
        }} />

        <h1 style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 'clamp(22px, 4vw, 32px)',
          fontWeight: 800, color: '#f1f5f9',
          marginBottom: 14, lineHeight: 1.2,
        }}>Page Not Found</h1>

        <p style={{
          fontSize: 16, color: '#94a3b8',
          lineHeight: 1.7, marginBottom: 40,
        }}>
          Oops! The page you're looking for doesn't exist or has been moved.
          <br />Let's get you back to the right place.
        </p>

        {/* Action buttons */}
        <div style={{
          display: 'flex', gap: 12,
          justifyContent: 'center', flexWrap: 'wrap',
          marginBottom: 48,
        }}>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '13px 28px',
              background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              color: '#fff', border: 'none', borderRadius: 12,
              fontSize: 15, fontWeight: 700,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(37,99,235,0.4)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 8px 28px rgba(37,99,235,0.5)'; }}
            onMouseLeave={e => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 4px 20px rgba(37,99,235,0.4)'; }}
          >
            <Home size={16} /> Go to Dashboard
          </button>

          <button
            onClick={() => navigate(-1)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '13px 28px',
              background: 'rgba(255,255,255,0.06)',
              color: '#cbd5e1',
              border: '1.5px solid rgba(255,255,255,0.12)',
              borderRadius: 12,
              fontSize: 15, fontWeight: 600,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              cursor: 'pointer',
              transition: 'all 0.2s',
              backdropFilter: 'blur(10px)',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'; e.currentTarget.style.color = '#f1f5f9'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = '#cbd5e1'; }}
          >
            <ArrowLeft size={16} /> Go Back
          </button>
        </div>

        {/* Quick links */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.08)',
          paddingTop: 28,
        }}>
          <p style={{ fontSize: 13, color: '#475569', marginBottom: 14 }}>
            Or navigate to:
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              { label: 'Dashboard',       path: '/dashboard' },
              { label: 'Report Insight',  path: '/reports/insights' },
              { label: 'Payments',        path: '/payment' },
              { label: 'Support',         path: '/support' },
              { label: 'Settings',        path: '/settings' },
            ].map(link => (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                style={{
                  padding: '7px 16px',
                  background: 'rgba(37,99,235,0.1)',
                  color: '#93c5fd',
                  border: '1px solid rgba(37,99,235,0.25)',
                  borderRadius: 20,
                  fontSize: 13, fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  fontFamily: "'DM Sans', sans-serif",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(37,99,235,0.2)'; e.currentTarget.style.borderColor = 'rgba(37,99,235,0.5)'; e.currentTarget.style.color = '#bfdbfe'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(37,99,235,0.1)'; e.currentTarget.style.borderColor = 'rgba(37,99,235,0.25)'; e.currentTarget.style.color = '#93c5fd'; }}
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom text */}
      <p style={{
        position: 'absolute', bottom: 24,
        fontSize: 12, color: '#334155',
        zIndex: 1,
      }}>
        © 2024 Smart Analytics Inc.
      </p>
    </div>
  );
}