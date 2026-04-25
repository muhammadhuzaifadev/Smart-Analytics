import { useState, useRef, useEffect } from 'react';
import { Download, Upload, MoreHorizontal, Filter, TrendingUp, TrendingDown, Info } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import PageWrapper from '../../components/layout/PageWrapper';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import '../../styles/reports.css';

// ─── ELECTRONICS SUB-CATEGORIES (same as ReportInsight) ─────────────
const SUBCATEGORIES = [
  { key: 'all',         label: 'All Categories',      color: '#2563eb' },
  { key: 'mobile',      label: 'Mobile Phones',        color: '#2563eb' },
  { key: 'laptops',     label: 'Laptops & Computers',  color: '#7c3aed' },
  { key: 'tv',          label: 'TVs & Displays',       color: '#0891b2' },
  { key: 'audio',       label: 'Audio & Headphones',   color: '#10b981' },
  { key: 'cameras',     label: 'Cameras',              color: '#f59e0b' },
  { key: 'gaming',      label: 'Gaming',               color: '#ef4444' },
  { key: 'accessories', label: 'Accessories',          color: '#8b5cf6' },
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
  Weekly: {
    nextUpdate: 2,
    kpis: [
      { label: 'Predicted Revenue', value: '$28,400',  change: '↑ 8.2%',  up: true,  icon: '💲', sub: 'vs last week' },
      { label: 'Units Sold',        value: '620',       change: '↑ 4.5%',  up: true,  icon: '🗂️', sub: 'vs last week' },
      { label: 'Avg. Order Value',  value: '$45.80',    change: '↓ 1.1%',  up: false, icon: '🛒', sub: 'vs last week' },
      { label: 'Growth Rate',       value: '+5.2%',     change: '🔥 Rising', up: true, icon: '📊', sub: 'Projected',  tag: true },
    ],
    forecast: [
      { label: 'Mon', actual: 8200,  predicted: null },
      { label: 'Tue', actual: 11400, predicted: null },
      { label: 'Wed', actual: 9800,  predicted: null },
      { label: 'Thu', actual: 14200, predicted: null },
      { label: 'Fri', actual: 14200, predicted: 16800 },
      { label: 'Sat', actual: null,  predicted: 12400 },
      { label: 'Sun', actual: null,  predicted: 18600 },
    ],
    revQty: [
      { m: 'Mon', rev: 8, qty: 5 }, { m: 'Tue', rev: 11, qty: 8 },
      { m: 'Wed', rev: 10, qty: 7 }, { m: 'Thu', rev: 14, qty: 10 },
      { m: 'Fri', rev: 17, qty: 12 }, { m: 'Sat', rev: 12, qty: 9 },
    ],
    yAxisFormatter: (v) => `$${(v / 1000).toFixed(0)}k`,
    catTotal: '620',
  },
  Monthly: {
    nextUpdate: 5,
    kpis: [
      { label: 'Predicted Revenue', value: '$124,500', change: '↑ 12.5%', up: true,  icon: '💲', sub: 'vs last month' },
      { label: 'Units Sold',        value: '3,200',     change: '↑ 5.2%',  up: true,  icon: '🗂️', sub: 'vs last month' },
      { label: 'Avg. Order Value',  value: '$45.00',    change: '↓ 1.2%',  up: false, icon: '🛒', sub: 'vs last month' },
      { label: 'Growth Rate',       value: '+8.4%',     change: '🔥 Stable', up: true, icon: '📊', sub: 'Projected', tag: true },
    ],
    forecast: [
      { label: 'W1',  actual: 280000, predicted: null   },
      { label: 'W2',  actual: 420000, predicted: null   },
      { label: 'W3',  actual: 580000, predicted: null   },
      { label: 'W4',  actual: 620000, predicted: null   },
      { label: 'W5',  actual: 620000, predicted: 720000 },
      { label: 'W6',  actual: null,   predicted: 820000 },
      { label: 'Est', actual: null,   predicted: 950000 },
    ],
    revQty: [
      { m: 'W1', rev: 8, qty: 5 }, { m: 'W2', rev: 14, qty: 9 },
      { m: 'W3', rev: 10, qty: 7 }, { m: 'W4', rev: 18, qty: 12 },
      { m: 'W5', rev: 22, qty: 15 }, { m: 'W6', rev: 9, qty: 6 },
    ],
    yAxisFormatter: (v) => `$${(v / 1000).toFixed(0)}k`,
    catTotal: '3.2k',
  },
  Yearly: {
    nextUpdate: 3,
    kpis: [
      { label: 'Predicted Revenue', value: '$1.2M',    change: '↑ 18.4%', up: true,  icon: '💲', sub: 'vs last year' },
      { label: 'Units Sold',        value: '14,800',    change: '↑ 9.2%',  up: true,  icon: '🗂️', sub: 'vs last year' },
      { label: 'Avg. Order Value',  value: '$81.00',    change: '↑ 2.4%',  up: true,  icon: '🛒', sub: 'vs last year' },
      { label: 'Growth Rate',       value: '+14.8%',    change: '🚀 Strong', up: true, icon: '📊', sub: 'Projected', tag: true },
    ],
    forecast: [
      { label: '2020', actual: 320000,  predicted: null    },
      { label: '2021', actual: 480000,  predicted: null    },
      { label: '2022', actual: 620000,  predicted: null    },
      { label: '2023', actual: 750000,  predicted: null    },
      { label: '2024', actual: 750000,  predicted: 950000  },
      { label: '2025', actual: null,    predicted: 1100000 },
      { label: '2026E',actual: null,    predicted: 1350000 },
    ],
    revQty: [
      { m: '2020', rev: 32, qty: 20 }, { m: '2021', rev: 48, qty: 32 },
      { m: '2022', rev: 62, qty: 44 }, { m: '2023', rev: 75, qty: 55 },
      { m: '2024', rev: 95, qty: 68 }, { m: '2025E', rev: 110, qty: 80 },
    ],
    yAxisFormatter: (v) => `$${(v / 1000000).toFixed(1)}M`,
    catTotal: '14.8k',
  },
};

// ─── TOOLTIPS ────────────────────────────────────────────────────────
function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((p, i) => p.value != null && (
        <p key={i} className="tooltip-value" style={{ color: p.dataKey === 'actual' ? '#9ca3af' : '#2563eb' }}>
          {p.dataKey === 'actual' ? '📊 Actual' : '🔮 Predicted'}: ${p.value.toLocaleString()}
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

// ─── EXPORT ──────────────────────────────────────────────────────────
function exportCSV(period, kpis, activeCat) {
  const catLabel = SUBCATEGORIES.find(c => c.key === activeCat)?.label || 'All';
  const rows = [
    ['Period', period], ['Category', catLabel],
    ...kpis.map(k => [k.label, k.value, k.change]),
  ];
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `prediction-${period.toLowerCase()}-${activeCat}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── MAIN ────────────────────────────────────────────────────────────
export default function ReportPrediction() {
  const [period, setPeriod] = useState('Yearly');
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
  const { kpis, forecast, revQty, nextUpdate, yAxisFormatter, catTotal } = data;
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
    <PageWrapper breadcrumb={['Home', 'Dashboard', 'Report Prediction']}>
      <h1 className="page-title">Report Prediction</h1>
      <p className="page-subtitle">Visualize future trends and forecast business growth — <strong>Electronics</strong></p>

      {/* Toolbar */}
      <div className="report-toolbar">
        <div className="period-tabs">
          {['Weekly', 'Monthly', 'Yearly'].map(p => (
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

      {/* Next update badge */}
      <div className="next-update-bar">
        <Info size={14} /> Next update in {nextUpdate} day{nextUpdate !== 1 ? 's' : ''}
      </div>

      {/* KPI Cards */}
      <div className="report-kpis">
        {kpis.map((k, i) => (
          <Card key={i} className="pred-kpi-card">
            <div className="pred-kpi-top">
              <p className="kpi-label">{k.label}</p>
              <div className="pred-kpi-icon">{k.icon}</div>
            </div>
            <p className="pred-kpi-value">{k.value}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className={`pred-badge ${k.tag ? 'tag' : k.up ? 'up' : 'down'}`}>
                {k.change}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{k.sub}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Forecast Chart */}
      <Card padding={false} className="report-chart-full">
        <div className="chart-header">
          <div>
            <p className="chart-title">Revenue Forecast</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              Comparison of actual vs predicted performance — {period} view
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="chart-legend">
              <span><span className="legend-dot" style={{ background: '#9ca3af' }} /> Actual</span>
              <span><span className="legend-dot" style={{ background: '#2563eb' }} /> Predicted</span>
            </div>
            {/* 3 dots menu */}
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
                  <button className="dropdown-item" onClick={() => { setShowDotMenu(false); }}>
                    🔄 Refresh Data
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={forecast} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="gActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#9ca3af" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#9ca3af" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gPredicted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={yAxisFormatter} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <Tooltip content={<ForecastTooltip />} />
            <Area type="monotone" dataKey="actual" stroke="#9ca3af" strokeWidth={2}
              fill="url(#gActual)" connectNulls={false} animationDuration={600}
              dot={{ fill: '#9ca3af', r: 4 }} activeDot={{ r: 6 }} />
            <Area type="monotone" dataKey="predicted" stroke="#2563eb" strokeWidth={2}
              strokeDasharray="6 4" fill="url(#gPredicted)" connectNulls={true}
              animationDuration={600}
              dot={{ fill: '#2563eb', r: 4, stroke: '#fff', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Bottom Row */}
      <div className="report-bottom-row">

        {/* Revenue vs Quantity */}
        <Card padding={false} className="report-chart-half">
          <div className="chart-header">
            <span className="chart-title">Revenue vs Quantity</span>
            <button className="chart-more"><MoreHorizontal size={16} /></button>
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

        {/* Sales by Category — filter */}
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