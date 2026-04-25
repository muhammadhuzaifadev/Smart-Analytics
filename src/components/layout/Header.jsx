import { useState, useRef, useEffect } from 'react';
import { Search, Bell, Moon, Sun, Menu, User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

export default function Header({ showSearch = true, showDarkToggle = false, breadcrumb, onMenuToggle }) {
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const initials = (user?.name || 'A').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="header-hamburger" onClick={onMenuToggle}>
          <Menu size={20} />
        </button>
        {showSearch && (
          <div className="header-search">
            <Search size={15} className="header-search-icon" />
            <input placeholder="Search insights..." className="header-search-input" />
          </div>
        )}
        {breadcrumb && (
          <nav className="breadcrumb">
            {breadcrumb.map((item, i) => (
              <span key={i} className="breadcrumb-item">
                {item}
                {i < breadcrumb.length - 1 && <span className="breadcrumb-sep"> / </span>}
              </span>
            ))}
          </nav>
        )}
      </div>

      <div className="header-right">
        <button className="header-icon-btn"><Bell size={18} /></button>

        {showDarkToggle && (
          <button className="header-icon-btn theme-toggle" onClick={toggleTheme} title={isDark ? 'Light Mode' : 'Dark Mode'}>
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}

        {/* Avatar + Dropdown */}
        <div className="header-profile" ref={dropdownRef}>
          <button
            className={`header-profile-btn ${dropdownOpen ? 'active' : ''}`}
            onClick={() => setDropdownOpen(o => !o)}
          >
            <div className="header-avatar">{initials}</div>
            <div className="header-profile-info">
              <span className="header-profile-name">{user?.name || 'Admin'}</span>
            </div>
            <ChevronDown size={14} className={`header-chevron ${dropdownOpen ? 'open' : ''}`} />
          </button>

          {dropdownOpen && (
            <div className="header-dropdown">
              {/* User info */}
              <div className="dropdown-user">
                <div className="dropdown-avatar">{initials}</div>
                <div className="dropdown-user-info">
                  <span className="dropdown-user-name">{user?.name || 'Admin User'}</span>
                  <span className="dropdown-user-email">{user?.email || 'admin@smartanalytics.com'}</span>
                </div>
              </div>

              <div className="dropdown-divider" />

              <Link to="/settings?tab=profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                <User size={15} />
                <span>My Profile</span>
              </Link>
              <Link to="/settings" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                <Settings size={15} />
                <span>Settings</span>
              </Link>

              {!showDarkToggle && (
                <button className="dropdown-item" onClick={() => { toggleTheme(); setDropdownOpen(false); }}>
                  {isDark ? <Sun size={15} /> : <Moon size={15} />}
                  <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                </button>
              )}

              <div className="dropdown-divider" />

              <button className="dropdown-item dropdown-logout" onClick={handleLogout}>
                <LogOut size={15} />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}