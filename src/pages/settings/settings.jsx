import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { User, Lock, Bell, Camera, Check, Eye, EyeOff, Mail, Phone, Building, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import '../../styles/settings.css';

const TABS = [
  { key: 'profile',       label: 'Profile',       icon: User },
  { key: 'password',      label: 'Password',       icon: Lock },
  { key: 'notifications', label: 'Notifications',  icon: Bell },
];

export default function Settings() {
  const { user, updateUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';
  const setActiveTab = (tab) => setSearchParams({ tab });

  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [notifSaved, setNotifSaved] = useState(false);

  const [profile, setProfile] = useState({
    fullName: user?.name || 'Admin User',
    email:    user?.email || 'admin@smartanalytics.com',
    phone:    '+92 300 1234567',
    company:  'Smart Analytics Inc.',
    website:  'https://smartanalytics.com',
    bio:      'Business analyst with 5+ years of experience in electronics retail.',
  });
  const [profileErrors, setProfileErrors] = useState({});

  const handleProfile = (e) => {
    const { name, value } = e.target;
    setProfile(p => ({ ...p, [name]: value }));
    if (profileErrors[name]) setProfileErrors(p => ({ ...p, [name]: '' }));
  };

  const saveProfile = (e) => {
    e.preventDefault();
    const errs = {};
    if (!profile.fullName.trim()) errs.fullName = 'Name is required.';
    if (!profile.email.trim()) errs.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) errs.email = 'Enter a valid email.';
    if (Object.keys(errs).length) { setProfileErrors(errs); return; }
    updateUser({ name: profile.fullName, email: profile.email });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const [pwd, setPwd] = useState({ current: '', newPwd: '', confirm: '' });
  const [pwdErrors, setPwdErrors] = useState({});
  const [showPwd, setShowPwd] = useState({ current: false, newPwd: false, confirm: false });

  const handlePwd = (e) => {
    const { name, value } = e.target;
    setPwd(p => ({ ...p, [name]: value }));
    if (pwdErrors[name]) setPwdErrors(p => ({ ...p, [name]: '' }));
  };

  const getPwdStrength = () => {
    const p = pwd.newPwd; if (!p) return null;
    let s = 0;
    if (p.length >= 8) s++; if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
    if (s <= 1) return { label: 'Weak',   color: '#dc2626', w: '25%' };
    if (s === 2) return { label: 'Fair',   color: '#d97706', w: '50%' };
    if (s === 3) return { label: 'Good',   color: '#2563eb', w: '75%' };
    return             { label: 'Strong', color: '#16a34a', w: '100%' };
  };
  const strength = getPwdStrength();

  const savePwd = (e) => {
    e.preventDefault();
    const errs = {};
    if (!pwd.current) errs.current = 'Current password is required.';
    if (!pwd.newPwd) errs.newPwd = 'New password is required.';
    else if (pwd.newPwd.length < 8) errs.newPwd = 'Must be at least 8 characters.';
    if (!pwd.confirm) errs.confirm = 'Please confirm your password.';
    else if (pwd.newPwd !== pwd.confirm) errs.confirm = 'Passwords do not match.';
    if (Object.keys(errs).length) { setPwdErrors(errs); return; }
    setPasswordSaved(true);
    setPwd({ current: '', newPwd: '', confirm: '' });
    setTimeout(() => setPasswordSaved(false), 2500);
  };

  const [notifs, setNotifs] = useState({
    emailReports: true, emailAlerts: true, emailMarketing: false,
    pushReports: false, pushAlerts: true, pushUpdates: true,
    weeklyDigest: true, monthlyReport: false,
  });
  const toggleNotif = (key) => setNotifs(n => ({ ...n, [key]: !n[key] }));
  const saveNotifs = () => { setNotifSaved(true); setTimeout(() => setNotifSaved(false), 2500); };

  const initials = (profile.fullName || 'A').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();

  return (
    <PageWrapper>
      <div className="settings-page">
        <div className="settings-header">
          <h1 className="settings-title">Settings</h1>
          <p className="settings-subtitle">Manage your account preferences and profile</p>
        </div>

        <div className="settings-layout">
          {/* Sidebar */}
          <div className="settings-sidebar">
            <div className="settings-avatar-wrap">
              <div className="settings-avatar">{initials}</div>
              <button className="settings-avatar-btn" title="Change photo"><Camera size={14} /></button>
            </div>
            <div className="settings-user-name">{profile.fullName}</div>
            <div className="settings-user-email">{profile.email}</div>
            <nav className="settings-tabs">
              {TABS.map(tab => {
                const Icon = tab.icon;
                return (
                  <button key={tab.key} className={`settings-tab ${activeTab === tab.key ? 'active' : ''}`} onClick={() => setActiveTab(tab.key)}>
                    <Icon size={16} />{tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="settings-content">

            {activeTab === 'profile' && (
              <form className="settings-card" onSubmit={saveProfile} noValidate>
                <div className="settings-card-header">
                  <h2 className="settings-card-title">Profile Information</h2>
                  <p className="settings-card-desc">Update your personal and business details</p>
                </div>
                <div className="settings-fields">
                  <div className="settings-row-2">
                    <div className="sfield-group">
                      <label className="sfield-label">Full Name</label>
                      <div className="sfield-wrap">
                        <User size={15} className="sfield-icon" />
                        <input name="fullName" value={profile.fullName} onChange={handleProfile} className={`sfield-input ${profileErrors.fullName ? 'sfield-err' : ''}`} placeholder="John Doe" />
                      </div>
                      {profileErrors.fullName && <span className="sfield-error">{profileErrors.fullName}</span>}
                    </div>
                    <div className="sfield-group">
                      <label className="sfield-label">Email Address</label>
                      <div className="sfield-wrap">
                        <Mail size={15} className="sfield-icon" />
                        <input name="email" type="email" value={profile.email} onChange={handleProfile} className={`sfield-input ${profileErrors.email ? 'sfield-err' : ''}`} placeholder="name@company.com" />
                      </div>
                      {profileErrors.email && <span className="sfield-error">{profileErrors.email}</span>}
                    </div>
                  </div>
                  <div className="settings-row-2">
                    <div className="sfield-group">
                      <label className="sfield-label">Phone Number</label>
                      <div className="sfield-wrap">
                        <Phone size={15} className="sfield-icon" />
                        <input name="phone" value={profile.phone} onChange={handleProfile} className="sfield-input" placeholder="+92 300 0000000" />
                      </div>
                    </div>
                    <div className="sfield-group">
                      <label className="sfield-label">Company</label>
                      <div className="sfield-wrap">
                        <Building size={15} className="sfield-icon" />
                        <input name="company" value={profile.company} onChange={handleProfile} className="sfield-input" placeholder="Your Company" />
                      </div>
                    </div>
                  </div>
                  <div className="sfield-group">
                    <label className="sfield-label">Website</label>
                    <div className="sfield-wrap">
                      <Globe size={15} className="sfield-icon" />
                      <input name="website" value={profile.website} onChange={handleProfile} className="sfield-input" placeholder="https://yoursite.com" />
                    </div>
                  </div>
                  <div className="sfield-group">
                    <label className="sfield-label">Bio</label>
                    <textarea name="bio" value={profile.bio} onChange={handleProfile} className="sfield-textarea" rows={3} placeholder="Brief description about yourself..." />
                  </div>
                </div>
                <div className="settings-card-footer">
                  {profileSaved && <span className="settings-saved"><Check size={14} /> Changes saved!</span>}
                  <button type="submit" className="settings-btn-primary">Save Changes</button>
                </div>
              </form>
            )}

            {activeTab === 'password' && (
              <form className="settings-card" onSubmit={savePwd} noValidate>
                <div className="settings-card-header">
                  <h2 className="settings-card-title">Change Password</h2>
                  <p className="settings-card-desc">Keep your account secure with a strong password</p>
                </div>
                <div className="settings-fields">
                  {[
                    { name: 'current', label: 'Current Password',    placeholder: 'Enter current password' },
                    { name: 'newPwd',  label: 'New Password',         placeholder: 'Min. 8 characters' },
                    { name: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
                  ].map(({ name, label, placeholder }) => (
                    <div key={name} className="sfield-group">
                      <label className="sfield-label">{label}</label>
                      <div className="sfield-wrap">
                        <Lock size={15} className="sfield-icon" />
                        <input name={name} type={showPwd[name] ? 'text' : 'password'} value={pwd[name]} onChange={handlePwd}
                          className={`sfield-input sfield-input-pwd ${pwdErrors[name] ? 'sfield-err' : ''}`} placeholder={placeholder} />
                        <button type="button" className="sfield-eye" onClick={() => setShowPwd(p => ({ ...p, [name]: !p[name] }))}>
                          {showPwd[name] ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {pwdErrors[name] && <span className="sfield-error">{pwdErrors[name]}</span>}
                      {name === 'newPwd' && strength && !pwdErrors.newPwd && (
                        <div className="pwd-strength">
                          <div className="pwd-bar-bg"><div className="pwd-bar" style={{ width: strength.w, background: strength.color }} /></div>
                          <span style={{ color: strength.color, fontSize: 11, fontWeight: 600 }}>{strength.label}</span>
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="settings-pwd-tips">
                    <p className="settings-pwd-tips-title">Password requirements:</p>
                    {[
                      ['At least 8 characters',  pwd.newPwd.length >= 8],
                      ['One uppercase letter',   /[A-Z]/.test(pwd.newPwd)],
                      ['One number',             /[0-9]/.test(pwd.newPwd)],
                      ['One special character',  /[^A-Za-z0-9]/.test(pwd.newPwd)],
                    ].map(([text, met]) => (
                      <div key={text} className={`settings-pwd-tip ${met ? 'met' : ''}`}>
                        <span className="tip-dot" />{text}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="settings-card-footer">
                  {passwordSaved && <span className="settings-saved"><Check size={14} /> Password updated!</span>}
                  <button type="submit" className="settings-btn-primary">Update Password</button>
                </div>
              </form>
            )}

            {activeTab === 'notifications' && (
              <div className="settings-card">
                <div className="settings-card-header">
                  <h2 className="settings-card-title">Notification Preferences</h2>
                  <p className="settings-card-desc">Choose how and when you want to be notified</p>
                </div>
                <div className="settings-notif-sections">
                  {[
                    { icon: Mail, title: 'Email Notifications', items: [
                      { key: 'emailReports',   label: 'Report summaries',  desc: 'Weekly and monthly analytics reports' },
                      { key: 'emailAlerts',    label: 'Performance alerts', desc: 'When KPIs go above or below thresholds' },
                      { key: 'emailMarketing', label: 'Product updates',    desc: 'New features and announcements' },
                    ]},
                    { icon: Bell, title: 'Push Notifications', items: [
                      { key: 'pushReports', label: 'Report ready',   desc: 'When a new report is generated' },
                      { key: 'pushAlerts',  label: 'Instant alerts', desc: 'Real-time KPI threshold alerts' },
                      { key: 'pushUpdates', label: 'App updates',    desc: 'System updates and maintenance' },
                    ]},
                    { icon: Globe, title: 'Digest & Reports', items: [
                      { key: 'weeklyDigest',  label: 'Weekly digest',  desc: 'Summary every Monday morning' },
                      { key: 'monthlyReport', label: 'Monthly report', desc: 'Full analytics report each month' },
                    ]},
                  ].map(({ icon: Icon, title, items }) => (
                    <div key={title} className="notif-section">
                      <div className="notif-section-title"><Icon size={15} />{title}</div>
                      {items.map(({ key, label, desc }) => (
                        <div key={key} className="notif-row">
                          <div className="notif-info">
                            <span className="notif-label">{label}</span>
                            <span className="notif-desc">{desc}</span>
                          </div>
                          <button className={`notif-toggle ${notifs[key] ? 'on' : ''}`} onClick={() => toggleNotif(key)}>
                            <span className="notif-knob" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <div className="settings-card-footer">
                  {notifSaved && <span className="settings-saved"><Check size={14} /> Preferences saved!</span>}
                  <button className="settings-btn-primary" onClick={saveNotifs}>Save Preferences</button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </PageWrapper>
  );
}