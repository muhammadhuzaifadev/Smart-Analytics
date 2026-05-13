import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import VerifyEmail from '../pages/auth/VerifyEmail';
import Dashboard from '../pages/dashboard/Dashboard';
import ReportInsight from '../pages/reports/ReportInsight';
import ReportPrediction from '../pages/reports/ReportPrediction';
import PaymentMethods from '../pages/payment/PaymentMethods';
import SupportCenter from '../pages/support/SupportCenter';
import { useAuth } from '../context/AuthContext';
import Settings from '../pages/settings/Settings';

// Full screen loader
function LoadingScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #e5e7eb', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto 12px' }} />
        <p style={{ color: '#6b7280', fontSize: 14 }}>Loading...</p>
      </div>
    </div>
  );
}

// Private — sirf logged in + verified users
function PrivateRoute({ children }) {
  const { isAuthenticated, loading, user } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.provider === 'email' && user?.emailVerified === false) return <Navigate to="/verify-email" replace />;
  return children;
}

// Initial redirect — sirf "/" ke liye
function HomeRedirect() {
  const { isAuthenticated, loading, user } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.provider === 'email' && user?.emailVerified === false) return <Navigate to="/verify-email" replace />;
  return <Navigate to="/dashboard" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Auth pages — navigate khud handle karte hain */}
      <Route path="/login"           element={<Login />} />
      <Route path="/register"        element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password"  element={<ResetPassword />} />
      <Route path="/verify-email"    element={<VerifyEmail />} />

      {/* Protected pages */}
      <Route path="/dashboard"          element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/reports/insights"   element={<PrivateRoute><ReportInsight /></PrivateRoute>} />
      <Route path="/reports/prediction" element={<PrivateRoute><ReportPrediction /></PrivateRoute>} />
      <Route path="/payment"            element={<PrivateRoute><PaymentMethods /></PrivateRoute>} />
      <Route path="/support"            element={<PrivateRoute><SupportCenter /></PrivateRoute>} />
     <Route
  path="/settings"
  element={
    <PrivateRoute>
      <Settings />
    </PrivateRoute>
  }
/>

      {/* Default */}
      <Route path="/"  element={<HomeRedirect />} />
      <Route path="*"  element={<Navigate to="/login" replace />} />
    </Routes>
  );
}