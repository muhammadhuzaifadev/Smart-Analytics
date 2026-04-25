import { useState, useRef, useEffect } from 'react';
import { Download, Upload, MoreHorizontal, Filter, TrendingUp, TrendingDown } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import PageWrapper from '../../components/layout/PageWrapper';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import '../../styles/reports.css';

// ─── ELECTRONICS SUB-CATEGORIES ─────────────────────────────────────
const SUBCATEGORIES = [
  { key: 'all',      label: 'All Categories', color: '#2563eb' },
  { key: 'mobile',   label: 'Mobile Phones',       color: '#2563eb' },
  { key: 'laptops',  label: 'Laptops & Computers', color: '#7c3aed' },
  { key: 'tv',       label: 'TVs & Displays',      color: '#0891b2' },
  { key: 'audio',    label: 'Audio & Headphones',  color: '#10b981' },
  { key: 'cameras',  label: 'Cameras',             color: '#f59e0b' },
  { key: 'gaming',   label: 'Gaming',              color: '#ef4444' },
  { key: 'accessories', label: 'Accessories',      color: '#8b5cf6' },
];

// ─── PIE DATA PER CATEGORY ──────────────────────────────────────────
const PIE_BY_CAT = {
  all:         [{ name: 'Mobile Phones', value: 32, color: '#2563eb' }, { name: 'Laptops', value: 24, color: '#7c3aed' }, { name: 'TVs', value: 18, color: '#0891b2' }, { name: 'Audio', value: 14, color: '#10b981' }, { name: 'Other', value: 12, color: '#e5e7eb' }],
  mobile:      [{ name: 'Smartphones', value: 55, color: '#2563eb' }, { name: 'Feature Phones', value: 25, color: '#93c5fd' }, { name: 'Accessories', value: 20, color: '#e5e7eb' }],
  laptops:     [{ name: 'Gaming Laptops', value: 40, color: '#7c3aed' }, { name: 'Ultrabooks', value: 35, color: '#a78bfa' }, { name: 'Desktops', value: 25, color: '#e5e7eb' }],
  tv:          [{ name: 'Smart TVs', value: 60, color: '#0891b2' }, { name: '4K Displays', value: 25, color: '#67e8f9' }, { name: 'Monitors', value: 15, color: '#e5e7eb' }],
  audio:       [{ name: 'Headphones', value: 45, color: '#10b981' }, { name: 'Speakers', value: 35, color: '#6ee7b7' }, { name: 'Earbuds', value: 20, color: '#e5e7eb' }],
  cameras:     [{ name: 'DSLR', value: 38, color: '#f59e0b' }, { name: 'Mirrorless', value: 42, color: '#fcd34d' }, { name: 'Action Cams', value: 20, color: '#e5e7eb' }],
  gaming:      [{ name: 'Consoles', value: 50, color: '#ef4444' }, { name: 'PC Gaming', value: 30, color: '#fca5a5' }, { name: 'Accessories', value: 20, color: '#e5e7eb' }],
  accessories: [{ name: 'Cables', value: 30, color: '#8b5cf6' }, { name: 'Cases', value: 40, color: '#c4b5fd' }, { name: 'Chargers', value: 30, color: '#e5e7eb' }],
};

// ─── DATA PER PERIOD ────────────────────────────────────────────────
const DATA_BY_PERIOD = {
  Daily: {
    kpis: { totalRevenue: 18400, unitsSold: 186, avgOrder: 98.9, growthRate: 54, revenueChange: '+12.5%', unitsChange: '+5.2%', avgChange: '-2.1%', growthChange: '+1.2%', revenueUp: true, unitsUp: true, avgUp: false, growthUp: true },
    trend: [
      { label: '8AM', revenue: 1200, target: 1500 }, { label: '10AM', revenue: 2800, target: 2000 },
      { label: '12PM', revenue: 3400, target: 3000 }, { label: '2PM', revenue: 4800, target: 4000 },
      { label: '4PM', revenue: 3600, target: 4500 }, { label: '6PM', revenue: 5200, target: 5000 },
      { label: '8PM', revenue: 6200, target: 5500 },
    ],
    revQty: [
      { m: '8AM', rev: 12, qty: 8 }, { m: '10AM', rev: 18, qty: 14 },
      { m: '12PM', rev: 24, qty: 18 }, { m: '2PM', rev: 20, qty: 15 },
      { m: '4PM', rev: 28, qty: 22 }, { m: '6PM', rev: 16, qty: 11 },
    ],
    catTotal: '186',
  },
  Weekly: {
    kpis: { totalRevenue: 79400, unitsSold: 820, avgOrder: 96.8, growthRate: 62, revenueChange: '+9.4%', unitsChange: '+4.1%', avgChange: '+1.3%', growthChange: '+0.8%', revenueUp: true, unitsUp: true, avgUp: true, growthUp: true },
    trend: [
      { label: 'Mon', revenue: 9200, target: 10000 }, { label: 'Tue', revenue: 14800, target: 12000 },
      { label: 'Wed', revenue: 11400, target: 13000 }, { label: 'Thu', revenue: 18200, target: 15000 },
      { label: 'Fri', revenue: 22600, target: 18000 }, { label: 'Sat', revenue: 8400, target: 16000 },
      { label: 'Sun', revenue: 16200, target: 14000 },
    ],
    revQty: [
      { m: 'Mon', rev: 9, qty: 6 }, { m: 'Tue', rev: 15, qty: 10 },
      { m: 'Wed', rev: 11, qty: 8 }, { m: 'Thu', rev: 18, qty: 13 },
      { m: 'Fri', rev: 23, qty: 17 }, { m: 'Sat', rev: 8, qty: 5 },
    ],
    catTotal: '820',
  },
  Monthly: {
    kpis: { totalRevenue: 124500, unitsSold: 1240, avgOrder: 98.5, growthRate: 84, revenueChange: '+12.5%', unitsChange: '+5.2%', avgChange: '-2.1%', growthChange: '+1.2%', revenueUp: true, unitsUp: true, avgUp: false, growthUp: true },
    trend: [
      { label: 'W1', revenue: 22000, target: 25000 }, { label: 'W2', revenue: 28000, target: 26000 },
      { label: 'W3', revenue: 32000, target: 30000 }, { label: 'W4', revenue: 42000, target: 38000 },
      { label: 'W5', revenue: 38000, target: 40000 }, { label: 'W6', revenue: 48000, target: 44000 },
      { label: 'W7', revenue: 55000, target: 50000 },
    ],
    revQty: [
      { m: 'W1', rev: 8, qty: 5 }, { m: 'W2', rev: 14, qty: 9 },
      { m: 'W3', rev: 10, qty: 7 }, { m: 'W4', rev: 18, qty: 12 },
      { m: 'W5', rev: 22, qty: 15 }, { m: 'W6', rev: 9, qty: 6 },
    ],
    catTotal: '4.2k',
  },
};

const KPI_META = [
  { key: 'totalRevenue', label: 'Total Revenue',    icon: '💰', prefix: '$', isFloat: false },
  { key: 'unitsSold',    label: 'Units Sold',       icon: '🛍️', prefix: '',  isFloat: false },
  { key: 'avgOrder',     label: 'Avg. Order Value', icon: '🧾', prefix: '$', isFloat: true  },
  { key: 'growthRate',   label: 'Growth Rate',      icon: '📈', prefix: '',  isGrowth: true },
];

// ─── TOOLTIPS ───────────────────────────────────────────────────────
function AreaTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="tooltip-value" style={{ color: p.dataKey === 'revenue' ? '#2563eb' : '#93c5fd' }}>
          {p.dataKey === 'revenue' ? 'Revenue' : 'Target'}: ${p.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

function BarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p className="tooltip-label">{label}</p>
      <p className="tooltip-value" style={{ color: '#2563eb' }}>Revenue: {payload[0]?.value}k</p>
      <p className="tooltip-value" style={{ color: '#93c5fd' }}>Qty: {payload[1]?.value}k</p>
    </div>
  );
}

// ─── EXPORT ─────────────────────────────────────────────────────────
function exportCSV(period, kpis, activeCat) {
  const catLabel = SUBCATEGORIES.find(c => c.key === activeCat)?.label || 'All';
  const rows = [
    ['Period', period], ['Category', catLabel],
    ['Total Revenue', `$${kpis.totalRevenue.toLocaleString()}`],
    ['Units Sold', kpis.unitsSold],
    ['Avg Order Value', `$${kpis.avgOrder}`],
    ['Growth Rate', `${(kpis.growthRate / 10).toFixed(1)}%`],
    ['Revenue Change', kpis.revenueChange],
  ];
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `report-${period.toLowerCase()}-${activeCat}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── MAIN ────────────────────────────────────────────────────────────
export default function ReportInsight() {
  const [period, setPeriod] = useState('Monthly');
  const [activeCat, setActiveCat] = useState('all');
  const [exportDone, setExportDone] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadMsg, setUploadMsg] = useState('');
  const [showDotMenu, setShowDotMenu] = useState(false);
  const [showCatFilter, setShowCatFilter] = useState(false);
  const [dotDownloading, setDotDownloading] = useState('');
  const fileRef = useRef();
  const dotRef = useRef();
  const catRef = useRef();

  const data = DATA_BY_PERIOD[period];
  const { kpis, trend, revQty, catTotal } = data;
  const pieData = PIE_BY_CAT[activeCat];
  const activeCatObj = SUBCATEGORIES.find(c => c.key === activeCat);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dotRef.current && !dotRef.current.contains(e.target)) setShowDotMenu(false);
      if (catRef.current && !catRef.current.contains(e.target)) setShowCatFilter(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleExport = () => {
    exportCSV(period, kpis, activeCat);
    setExportDone(true);
    setTimeout(() => setExportDone(false), 2500);
  };

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.name.match(/\.(xlsx|xls|csv)$/i)) {
      setUploadMsg('❌ Only Excel (.xlsx, .xls) or CSV files allowed.');
      setTimeout(() => setUploadMsg(''), 3000);
      return;
    }
    setUploadedFile(file.name);
    setUploadMsg(`✅ "${file.name}" uploaded! Backend will process this file.`);
    setTimeout(() => setUploadMsg(''), 4000);
    // TODO: Backend — reportService.uploadExcel(file)
  };

  const handleDotAction = (action) => {
    setShowDotMenu(false);
    if (action === 'csv') {
      exportCSV(period, kpis, activeCat);
      setDotDownloading('csv');
      setTimeout(() => setDotDownloading(''), 2000);
    } else if (action === 'fullscreen') {
      document.querySelector('.report-chart-full')?.requestFullscreen?.();
    }
  };

  return (
    <PageWrapper breadcrumb={['Home', 'Dashboard', 'Report Insights']}>
      <h1 className="page-title">Report Insights</h1>
      <p className="page-subtitle">AI-driven data analysis and performance reporting — <strong>Electronics</strong></p>

      {/* Toolbar */}
      <div className="report-toolbar">
        <div className="period-tabs">
          {['Daily', 'Weekly', 'Monthly'].map(p => (
            <button key={p} className={`period-tab ${period === p ? 'active' : ''}`}
              onClick={() => setPeriod(p)}>{p}
            </button>
          ))}
        </div>
        <div className="report-actions">
          <input type="file" ref={fileRef} style={{ display: 'none' }} accept=".xlsx,.xls,.csv" onChange={handleUpload} />
          <button className="report-upload-btn" onClick={() => fileRef.current.click()}>
            <Upload size={14} />
            {uploadedFile ? `📄 ${uploadedFile.substring(0, 12)}...` : 'Upload Excel File'}
          </button>
          <Button icon={<Download size={14} />} onClick={handleExport}>
            {exportDone ? '✓ Exported!' : 'Export Report'}
          </Button>
        </div>
      </div>

      {/* Upload toast */}
      {uploadMsg && (
        <div className={`report-toast ${uploadMsg.startsWith('❌') ? 'error' : 'success'}`}>
          {uploadMsg}
        </div>
      )}

      {/* KPI Cards */}
      <div className="report-kpis">
        {KPI_META.map((meta) => {
          const val = kpis[meta.key];
          const isUp = kpis[meta.key + 'Up'];
          return (
            <Card key={meta.key}>
              <div className="report-kpi-top">
                <div>
                  <p className="kpi-label">{meta.label}</p>
                  <p className="report-kpi-value">
                    {meta.isGrowth ? `${(val / 10).toFixed(1)}%`
                      : meta.isFloat ? `${meta.prefix}${val.toFixed(2)}`
                      : `${meta.prefix}${val.toLocaleString()}`}
                  </p>
                </div>
                <div className="report-kpi-icon">{meta.icon}</div>
              </div>
              <span className={`kpi-change ${isUp ? 'up' : 'down'}`} style={{ fontSize: 12 }}>
                {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                {' '}{kpis[meta.key + 'Change']} vs last period
              </span>
            </Card>
          );
        })}
      </div>

      {/* Sales Trend Chart */}
      <Card padding={false} className="report-chart-full">
        <div className="chart-header">
          <div>
            <p className="chart-title">Sales Trends Over Time</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {period} view — Revenue vs Target
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="chart-legend">
              <span><span className="legend-dot" style={{ background: '#2563eb' }} /> Revenue</span>
              <span><span className="legend-dot" style={{ background: '#bfdbfe' }} /> Target</span>
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={trend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gRev2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip content={<AreaTooltip />} />
            <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.5} fill="url(#gRev2)" animationDuration={600} dot={{ fill: '#fff', stroke: '#2563eb', strokeWidth: 2, r: 3 }} activeDot={{ r: 6, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }} />
            <Area type="monotone" dataKey="target" stroke="#bfdbfe" strokeWidth={1.5} fill="none" strokeDasharray="5 4" animationDuration={600} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Bottom Row */}
      <div className="report-bottom-row">

        {/* Revenue vs Quantity — 3 dots menu */}
        <Card padding={false} className="report-chart-half">
          <div className="chart-header">
            <span className="chart-title">Revenue vs Quantity</span>
            <div className="dropdown-wrap" ref={dotRef}>
              <button className="chart-more" onClick={() => setShowDotMenu(v => !v)}>
                <MoreHorizontal size={16} />
              </button>
              {showDotMenu && (
                <div className="dropdown-menu">
                  <p className="dropdown-title">Chart Options</p>
                  <button className="dropdown-item" onClick={() => handleDotAction('csv')}>
                    <Download size={13} /> {dotDownloading === 'csv' ? '✓ Downloaded!' : 'Download as CSV'}
                  </button>
                  <button className="dropdown-item" onClick={() => handleDotAction('fullscreen')}>
                    ⛶ View Fullscreen
                  </button>
                  <button className="dropdown-item" onClick={() => { setShowDotMenu(false); setPeriod(p => p); }}>
                    🔄 Refresh Data
                  </button>
                </div>
              )}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revQty} margin={{ top: 5, right: 10, left: 0, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="m" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<BarTooltip />} />
              <Bar dataKey="rev" fill="#2563eb" radius={[4, 4, 0, 0]} animationDuration={600} />
              <Bar dataKey="qty" fill="#bfdbfe" radius={[4, 4, 0, 0]} animationDuration={600} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Sales by Category — filter dropdown */}
        <Card padding={false} className="report-chart-half">
          <div className="chart-header">
            <div>
              <span className="chart-title">Sales by Category</span>
              {activeCat !== 'all' && (
                <span className="active-cat-badge" style={{ background: activeCatObj?.color + '20', color: activeCatObj?.color }}>
                  {activeCatObj?.label}
                </span>
              )}
            </div>
            <div className="dropdown-wrap" ref={catRef}>
              <button className={`chart-more ${showCatFilter ? 'active' : ''}`} onClick={() => setShowCatFilter(v => !v)}>
                <Filter size={15} />
              </button>
              {showCatFilter && (
                <div className="dropdown-menu dropdown-menu-right">
                  <p className="dropdown-title">Filter by Sub-Category</p>
                  {SUBCATEGORIES.map(cat => (
                    <button key={cat.key}
                      className={`dropdown-item ${activeCat === cat.key ? 'dropdown-item-active' : ''}`}
                      onClick={() => { setActiveCat(cat.key); setShowCatFilter(false); }}>
                      <span className="dropdown-dot" style={{ background: cat.color }} />
                      {cat.label}
                      {activeCat === cat.key && <span className="dropdown-check">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="cat-pie-wrap">
            <div style={{ position: 'relative' }}>
              <PieChart width={160} height={160}>
                <Pie data={pieData} cx={80} cy={80} innerRadius={50} outerRadius={72}
                  dataKey="value" paddingAngle={2} animationDuration={600}>
                  {pieData.map((c, i) => <Cell key={i} fill={c.color} />)}
                </Pie>
              </PieChart>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center', pointerEvents: 'none' }}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total</p>
                <p style={{ fontFamily: 'var(--font-main)', fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>{catTotal}</p>
              </div>
            </div>
            <div className="cat-pie-legend">
              {pieData.map((c, i) => (
                <div key={i} className="revenue-legend-item">
                  <span className="legend-dot" style={{ background: c.color }} />
                  <span className="legend-name">{c.name}</span>
                  <span className="legend-pct">{c.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </PageWrapper>
  );
}