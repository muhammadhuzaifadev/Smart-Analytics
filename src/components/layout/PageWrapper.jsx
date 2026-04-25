import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import './PageWrapper.css';

export default function PageWrapper({ children, showSearch = true, breadcrumb }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="page-wrapper">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="page-main">
        <Header showSearch={showSearch} breadcrumb={breadcrumb} showDarkToggle={showSearch} onMenuToggle={() => setSidebarOpen(v => !v)} />
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}