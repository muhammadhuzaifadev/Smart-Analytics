import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BarChart2, TrendingUp, CreditCard, Settings, HelpCircle, LogOut, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const navItems = [
  { label: 'Dashboard',         path: '/dashboard',          icon: <LayoutDashboard size={18} /> },
  { label: 'Report Insight',    path: '/reports/insights',   icon: <BarChart2 size={18} /> },
  { label: 'Report Prediction', path: '/reports/prediction', icon: <TrendingUp size={18} /> },
  { label: 'Payment Methods',   path: '/payment',            icon: <CreditCard size={18} /> },
];
const systemItems = [
  { label: 'Settings',    path: '/settings', icon: <Settings size={18} /> },
  { label: 'Help Center', path: '/support',  icon: <HelpCircle size={18} /> },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className={`sidebar ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <LayoutDashboard size={18} color="#fff" />
        </div>
        <span className="sidebar-logo-text">SmartAnalytics</span>
        <button className="sidebar-close-btn" onClick={onClose}><X size={18} /></button>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink key={item.path} to={item.path} onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <span className="sidebar-link-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        <div className="sidebar-section-label">SYSTEM</div>

        {systemItems.map(item => (
          <NavLink key={item.path} to={item.path} onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <span className="sidebar-link-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{user?.name}</span>
            <span className="sidebar-user-email">{user?.email}</span>
          </div>
        </div>
        <button className="sidebar-logout" onClick={handleLogout} title="Logout">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}