import { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, Download, MoreHorizontal, Calendar, RefreshCw, Filter } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import PageWrapper from '../../components/layout/PageWrapper';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import '../../styles/dashboard.css';

// ─── ELECTRONICS SUB-CATEGORIES ─────────────────────────────────────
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

// ─── DATA PER PERIOD ────────────────────────────────────────────────
const DATA_BY_PERIOD = {
  'Last 7 Days': {
    sales: [
      { label: 'Mon', sales: 8200 }, { label: 'Tue', sales: 11400 },
      { label: 'Wed', sales: 9800 }, { label: 'Thu', sales: 14200 },
      { label: 'Fri', sales: 17600 }, { label: 'Sat', sales: 6400 },
      { label: 'Sun', sales: 12100 },
    ],
    kpis: { totalSales: 79700, profit: 31200, growth: 54, topCategory: 'Mobile Phones', salesChange: '+8%', profitChange: '+3%', growthChange: '+0.8%', topItems: 38, salesSub: '+6.2k this week', profitSub: '+1.1k this week' },
    revenue: [{ name: 'Mobile Phones', value: 38 }, { name: 'Laptops', value: 28 }, { name: 'Other', value: 34 }],
    revenueTotal: '$31.2k',
    categories: {
      all:         [{ name: 'Mobile Phones', amount: 12400, pct: 100, color: '#2563eb' }, { name: 'Laptops', amount: 7800, pct: 63, color: '#7c3aed' }, { name: 'TVs & Displays', amount: 5200, pct: 42, color: '#0891b2' }, { name: 'Audio', amount: 3800, pct: 31, color: '#10b981' }],
      mobile:      [{ name: 'Smartphones', amount: 7200, pct: 100, color: '#2563eb' }, { name: 'Feature Phones', amount: 3400, pct: 47, color: '#93c5fd' }, { name: 'Accessories', amount: 1800, pct: 25, color: '#dbeafe' }],
      laptops:     [{ name: 'Gaming Laptops', amount: 4200, pct: 100, color: '#7c3aed' }, { name: 'Ultrabooks', amount: 2800, pct: 67, color: '#a78bfa' }, { name: 'Desktops', amount: 800, pct: 19, color: '#ede9fe' }],
      tv:          [{ name: 'Smart TVs', amount: 3200, pct: 100, color: '#0891b2' }, { name: '4K Displays', amount: 1400, pct: 44, color: '#67e8f9' }, { name: 'Monitors', amount: 600, pct: 19, color: '#cffafe' }],
      audio:       [{ name: 'Headphones', amount: 1800, pct: 100, color: '#10b981' }, { name: 'Speakers', amount: 1200, pct: 67, color: '#6ee7b7' }, { name: 'Earbuds', amount: 800, pct: 44, color: '#d1fae5' }],
      cameras:     [{ name: 'DSLR', amount: 2400, pct: 100, color: '#f59e0b' }, { name: 'Mirrorless', amount: 1800, pct: 75, color: '#fcd34d' }, { name: 'Action Cams', amount: 600, pct: 25, color: '#fef3c7' }],
      gaming:      [{ name: 'Consoles', amount: 3600, pct: 100, color: '#ef4444' }, { name: 'PC Gaming', amount: 2200, pct: 61, color: '#fca5a5' }, { name: 'Accessories', amount: 800, pct: 22, color: '#fee2e2' }],
      accessories: [{ name: 'Cables', amount: 900, pct: 100, color: '#8b5cf6' }, { name: 'Cases', amount: 1200, pct: 100, color: '#c4b5fd' }, { name: 'Chargers', amount: 700, pct: 78, color: '#ede9fe' }],
    },
    orders: [
      { id: '#ORD-0018', customer: 'Zara Ahmed',   product: 'iPhone 15 Pro',      amount: '$899.00',  status: 'Completed', date: 'Today' },
      { id: '#ORD-0017', customer: 'James Wilson',  product: 'Samsung 65" QLED',   amount: '$1,210.50',status: 'Pending',   date: 'Today' },
      { id: '#ORD-0016', customer: 'Sara Khan',     product: 'Sony WH-1000XM5',    amount: '$299.00',  status: 'Completed', date: 'Yesterday' },
      { id: '#ORD-0015', customer: 'David Lee',     product: 'MacBook Pro M3',     amount: '$1,999.00',status: 'Cancelled', date: 'Yesterday' },
      { id: '#ORD-0014', customer: 'Fatima Ali',    product: 'Canon EOS R50',      amount: '$649.00',  status: 'Completed', date: '3 days ago' },
    ],
  },
  'Last 30 Days': {
    sales: [
      { label: 'Jan', sales: 32000 }, { label: 'Feb', sales: 38000 },
      { label: 'Mar', sales: 46000 }, { label: 'Apr', sales: 42000 },
      { label: 'May', sales: 55000 }, { label: 'Jun', sales: 78000 },
      { label: 'Jul', sales: 86000 },
    ],
    kpis: { totalSales: 124500, profit: 86400, growth: 82, topCategory: 'Mobile Phones', salesChange: '+12%', profitChange: '+5%', growthChange: '+1.4%', topItems: 245, salesSub: '+15.4k this month', profitSub: '+4.2k this month' },
    revenue: [{ name: 'Mobile Phones', value: 40 }, { name: 'Laptops', value: 30 }, { name: 'Other', value: 30 }],
    revenueTotal: '$86.4k',
    categories: {
      all:         [{ name: 'Mobile Phones', amount: 45200, pct: 100, color: '#2563eb' }, { name: 'Laptops & Computers', amount: 28100, pct: 62, color: '#7c3aed' }, { name: 'TVs & Displays', amount: 19500, pct: 43, color: '#0891b2' }, { name: 'Gaming', amount: 14200, pct: 31, color: '#ef4444' }],
      mobile:      [{ name: 'Smartphones', amount: 28000, pct: 100, color: '#2563eb' }, { name: 'Feature Phones', amount: 11200, pct: 40, color: '#93c5fd' }, { name: 'Accessories', amount: 6000, pct: 21, color: '#dbeafe' }],
      laptops:     [{ name: 'Gaming Laptops', amount: 14000, pct: 100, color: '#7c3aed' }, { name: 'Ultrabooks', amount: 9800, pct: 70, color: '#a78bfa' }, { name: 'Desktops', amount: 4300, pct: 31, color: '#ede9fe' }],
      tv:          [{ name: 'Smart TVs', amount: 11400, pct: 100, color: '#0891b2' }, { name: '4K Displays', amount: 5600, pct: 49, color: '#67e8f9' }, { name: 'Monitors', amount: 2500, pct: 22, color: '#cffafe' }],
      audio:       [{ name: 'Headphones', amount: 6800, pct: 100, color: '#10b981' }, { name: 'Speakers', amount: 4200, pct: 62, color: '#6ee7b7' }, { name: 'Earbuds', amount: 2800, pct: 41, color: '#d1fae5' }],
      cameras:     [{ name: 'DSLR', amount: 8400, pct: 100, color: '#f59e0b' }, { name: 'Mirrorless', amount: 6200, pct: 74, color: '#fcd34d' }, { name: 'Action Cams', amount: 2100, pct: 25, color: '#fef3c7' }],
      gaming:      [{ name: 'Consoles', amount: 8200, pct: 100, color: '#ef4444' }, { name: 'PC Gaming', amount: 4400, pct: 54, color: '#fca5a5' }, { name: 'Accessories', amount: 1600, pct: 20, color: '#fee2e2' }],
      accessories: [{ name: 'Cables', amount: 2800, pct: 100, color: '#8b5cf6' }, { name: 'Cases', amount: 3600, pct: 100, color: '#c4b5fd' }, { name: 'Chargers', amount: 2200, pct: 61, color: '#ede9fe' }],
    },
    orders: [
      { id: '#ORD-0012', customer: 'Alice Freeman', product: 'Samsung Galaxy S24',  amount: '$799.00',  status: 'Completed', date: 'Oct 24' },
      { id: '#ORD-0011', customer: 'Robert Smith',  product: 'Dell XPS 15',         amount: '$1,340.50',status: 'Pending',   date: 'Oct 23' },
      { id: '#ORD-0010', customer: 'Maria Garcia',  product: 'JBL Flip 6',          amount: '$129.00',  status: 'Completed', date: 'Oct 22' },
      { id: '#ORD-0009', customer: 'John Doe',      product: 'PS5 Console',         amount: '$499.00',  status: 'Completed', date: 'Oct 21' },
      { id: '#ORD-0008', customer: 'Emma Watson',   product: 'GoPro Hero 12',       amount: '$349.00',  status: 'Cancelled', date: 'Oct 20' },
    ],
  },
  'Last 90 Days': {
    sales: [
      { label: 'Aug', sales: 62000 }, { label: 'Sep', sales: 74000 },
      { label: 'Oct', sales: 81000 }, { label: 'Nov', sales: 95000 },
      { label: 'Dec', sales: 110000 }, { label: 'Jan', sales: 98000 },
      { label: 'Feb', sales: 124500 },
    ],
    kpis: { totalSales: 645000, profit: 312000, growth: 116, topCategory: 'Mobile Phones', salesChange: '+18%', profitChange: '+9%', growthChange: '+2.1%', topItems: 892, salesSub: '+98k this quarter', profitSub: '+28k this quarter' },
    revenue: [{ name: 'Mobile Phones', value: 42 }, { name: 'Laptops', value: 32 }, { name: 'Other', value: 26 }],
    revenueTotal: '$312k',
    categories: {
      all:         [{ name: 'Mobile Phones', amount: 198000, pct: 100, color: '#2563eb' }, { name: 'Laptops & Computers', amount: 142000, pct: 72, color: '#7c3aed' }, { name: 'TVs & Displays', amount: 98000, pct: 49, color: '#0891b2' }, { name: 'Gaming', amount: 76000, pct: 38, color: '#ef4444' }],
      mobile:      [{ name: 'Smartphones', amount: 124000, pct: 100, color: '#2563eb' }, { name: 'Feature Phones', amount: 48000, pct: 39, color: '#93c5fd' }, { name: 'Accessories', amount: 26000, pct: 21, color: '#dbeafe' }],
      laptops:     [{ name: 'Gaming Laptops', amount: 68000, pct: 100, color: '#7c3aed' }, { name: 'Ultrabooks', amount: 48000, pct: 71, color: '#a78bfa' }, { name: 'Desktops', amount: 26000, pct: 38, color: '#ede9fe' }],
      tv:          [{ name: 'Smart TVs', amount: 56000, pct: 100, color: '#0891b2' }, { name: '4K Displays', amount: 28000, pct: 50, color: '#67e8f9' }, { name: 'Monitors', amount: 14000, pct: 25, color: '#cffafe' }],
      audio:       [{ name: 'Headphones', amount: 32000, pct: 100, color: '#10b981' }, { name: 'Speakers', amount: 22000, pct: 69, color: '#6ee7b7' }, { name: 'Earbuds', amount: 14000, pct: 44, color: '#d1fae5' }],
      cameras:     [{ name: 'DSLR', amount: 38000, pct: 100, color: '#f59e0b' }, { name: 'Mirrorless', amount: 28000, pct: 74, color: '#fcd34d' }, { name: 'Action Cams', amount: 12000, pct: 32, color: '#fef3c7' }],
      gaming:      [{ name: 'Consoles', amount: 42000, pct: 100, color: '#ef4444' }, { name: 'PC Gaming', amount: 24000, pct: 57, color: '#fca5a5' }, { name: 'Accessories', amount: 10000, pct: 24, color: '#fee2e2' }],
      accessories: [{ name: 'Cables', amount: 14000, pct: 100, color: '#8b5cf6' }, { name: 'Cases', amount: 18000, pct: 100, color: '#c4b5fd' }, { name: 'Chargers', amount: 10000, pct: 56, color: '#ede9fe' }],
    },
    orders: [
      { id: '#ORD-0022', customer: 'Bilal Hassan',  product: 'iPhone 15 Plus',     amount: '$899.00',  status: 'Completed', date: 'Nov 10' },
      { id: '#ORD-0021', customer: 'Sophie Turner', product: 'LG OLED 55"',        amount: '$1,200.00',status: 'Pending',   date: 'Nov 9'  },
      { id: '#ORD-0020', customer: 'Ahmed Raza',    product: 'AirPods Pro 2',      amount: '$249.00',  status: 'Completed', date: 'Nov 8'  },
      { id: '#ORD-0019', customer: 'Lisa Chen',     product: 'RTX 4090 GPU',       amount: '$1,599.00',status: 'Completed', date: 'Nov 7'  },
      { id: '#ORD-0013', customer: 'Tom Brown',     product: 'Fujifilm X-T5',      amount: '$1,699.00',status: 'Cancelled', date: 'Nov 5'  },
    ],
  },
  'This Year': {
    sales: [
      { label: 'Jan', sales: 82000 }, { label: 'Feb', sales: 94000 },
      { label: 'Mar', sales: 110000 }, { label: 'Apr', sales: 98000 },
      { label: 'May', sales: 125000 }, { label: 'Jun', sales: 148000 },
      { label: 'Jul', sales: 162000 },
    ],
    kpis: { totalSales: 819000, profit: 412000, growth: 148, topCategory: 'Mobile Phones', salesChange: '+24%', profitChange: '+14%', growthChange: '+3.2%', topItems: 1840, salesSub: '+158k vs last year', profitSub: '+51k vs last year' },
    revenue: [{ name: 'Mobile Phones', value: 44 }, { name: 'Laptops', value: 34 }, { name: 'Other', value: 22 }],
    revenueTotal: '$412k',
    categories: {
      all:         [{ name: 'Mobile Phones', amount: 312000, pct: 100, color: '#2563eb' }, { name: 'Laptops & Computers', amount: 228000, pct: 73, color: '#7c3aed' }, { name: 'TVs & Displays', amount: 164000, pct: 53, color: '#0891b2' }, { name: 'Gaming', amount: 115000, pct: 37, color: '#ef4444' }],
      mobile:      [{ name: 'Smartphones', amount: 196000, pct: 100, color: '#2563eb' }, { name: 'Feature Phones', amount: 76000, pct: 39, color: '#93c5fd' }, { name: 'Accessories', amount: 40000, pct: 20, color: '#dbeafe' }],
      laptops:     [{ name: 'Gaming Laptops', amount: 112000, pct: 100, color: '#7c3aed' }, { name: 'Ultrabooks', amount: 78000, pct: 70, color: '#a78bfa' }, { name: 'Desktops', amount: 38000, pct: 34, color: '#ede9fe' }],
      tv:          [{ name: 'Smart TVs', amount: 92000, pct: 100, color: '#0891b2' }, { name: '4K Displays', amount: 48000, pct: 52, color: '#67e8f9' }, { name: 'Monitors', amount: 24000, pct: 26, color: '#cffafe' }],
      audio:       [{ name: 'Headphones', amount: 52000, pct: 100, color: '#10b981' }, { name: 'Speakers', amount: 36000, pct: 69, color: '#6ee7b7' }, { name: 'Earbuds', amount: 22000, pct: 42, color: '#d1fae5' }],
      cameras:     [{ name: 'DSLR', amount: 62000, pct: 100, color: '#f59e0b' }, { name: 'Mirrorless', amount: 46000, pct: 74, color: '#fcd34d' }, { name: 'Action Cams', amount: 18000, pct: 29, color: '#fef3c7' }],
      gaming:      [{ name: 'Consoles', amount: 64000, pct: 100, color: '#ef4444' }, { name: 'PC Gaming', amount: 36000, pct: 56, color: '#fca5a5' }, { name: 'Accessories', amount: 15000, pct: 23, color: '#fee2e2' }],
      accessories: [{ name: 'Cables', amount: 22000, pct: 100, color: '#8b5cf6' }, { name: 'Cases', amount: 28000, pct: 100, color: '#c4b5fd' }, { name: 'Chargers', amount: 16000, pct: 57, color: '#ede9fe' }],
    },
    orders: [
      { id: '#ORD-0030', customer: 'Usman Malik',   product: 'Samsung Galaxy Z Fold 5', amount: '$1,799.00', status: 'Completed', date: 'Dec 1'  },
      { id: '#ORD-0029', customer: 'Priya Sharma',  product: 'ASUS ROG Laptop',         amount: '$2,100.00', status: 'Completed', date: 'Nov 28' },
      { id: '#ORD-0028', customer: 'Carlos Rivera', product: 'Bose QC45',               amount: '$279.00',   status: 'Pending',   date: 'Nov 25' },
      { id: '#ORD-0027', customer: 'Aisha Malik',   product: 'Sony A7 IV Camera',       amount: '$2,498.00', status: 'Completed', date: 'Nov 20' },
      { id: '#ORD-0026', customer: 'Kevin Park',    product: 'Nintendo Switch OLED',    amount: '$349.00',   status: 'Cancelled', date: 'Nov 18' },
    ],
  },
};

const PIE_COLORS = ['#2563eb', '#7c3aed', '#9ca3af'];

// ─── ANIMATED COUNTER ────────────────────────────────────────────────
function useCounter(target, duration = 700) {
  const [count, setCount] = useState(0);
  const prevRef = useRef(0);
  useEffect(() => {
    const start = prevRef.current;
    const diff = target - start;
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(start + diff * eased));
      if (progress < 1) requestAnimationFrame(step);
      else prevRef.current = target;
    };
    requestAnimationFrame(step);
  }, [target]);
  return count;
}

function KpiCard({ label, rawValue, displayValue, change, sub, up, tag, extra }) {
  const animated = useCounter(rawValue || 0);
  return (
    <Card className="kpi-card-animated">
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        {tag ? (
          <span className="kpi-tag">{extra}</span>
        ) : (
          <span className={`kpi-change ${up ? 'up' : 'down'}`}>
            {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {change}
          </span>
        )}
      </div>
      <div className="kpi-value">
        {tag ? displayValue
          : label === 'Growth %' ? `${(animated / 10).toFixed(1)}%`
          : `$${animated.toLocaleString()}`}
      </div>
      <div className="kpi-sub">{sub}</div>
    </Card>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="tooltip-label">{label}</p>
        <p className="tooltip-value">${payload[0].value.toLocaleString()}</p>
      </div>
    );
  }
  return null;
}

function exportCSV(orders, period, activeCat) {
  const catLabel = SUBCATEGORIES.find(c => c.key === activeCat)?.label || 'All';
  const headers = ['Order ID', 'Customer', 'Product', 'Amount', 'Status', 'Date'];
  const rows = orders.map(o => [o.id, o.customer, o.product, o.amount, o.status, o.date]);
  const csv = [['Period', period], ['Category', catLabel], [], headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dashboard-${period.replace(/ /g, '-')}-${activeCat}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Dashboard() {
  const { user } = useAuth();
  const [period, setPeriod] = useState('Last 30 Days');
  const [activeCat, setActiveCat] = useState('all');
  const [statusFilter, setStatusFilter] = useState('All');
  const [refreshing, setRefreshing] = useState(false);
  const [exportDone, setExportDone] = useState(false);
  const [showCatFilter, setShowCatFilter] = useState(false);
  const catRef = useRef();

  const data = DATA_BY_PERIOD[period];
  const { kpis, sales, revenue, revenueTotal, orders } = data;
  const categories = data.categories[activeCat];
  const activeCatObj = SUBCATEGORIES.find(c => c.key === activeCat);

  const filteredOrders = statusFilter === 'All' ? orders : orders.filter(o => o.status === statusFilter);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => { if (catRef.current && !catRef.current.contains(e.target)) setShowCatFilter(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1000); };
  const handleExport = () => { exportCSV(orders, period, activeCat); setExportDone(true); setTimeout(() => setExportDone(false), 2000); };

  return (
    <PageWrapper showSearch={true}>
      {/* Header */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Dashboard Overview</h1>
          <p className="dash-subtitle">
            Welcome back, <strong>{user?.name?.split(' ')[0] || 'Admin'}</strong> — Electronics business analytics.
          </p>
        </div>
        <div className="dash-actions">
          <button className={`dash-refresh-btn ${refreshing ? 'spinning' : ''}`} onClick={handleRefresh} title="Refresh">
            <RefreshCw size={15} />
          </button>
          <div className="dash-period-wrap">
            <Calendar size={14} className="dash-period-icon" />
            <select className="dash-period" value={period} onChange={e => { setPeriod(e.target.value); setStatusFilter('All'); }}>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
              <option>This Year</option>
            </select>
          </div>
          <Button icon={<Download size={15} />} onClick={handleExport}>
            {exportDone ? '✓ Exported!' : 'Export CSV'}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="dash-kpis">
        <KpiCard label="Total Sales" rawValue={kpis.totalSales} change={kpis.salesChange} sub={kpis.salesSub} up={true} />
        <KpiCard label="Profit" rawValue={kpis.profit} change={kpis.profitChange} sub={kpis.profitSub} up={true} />
        <KpiCard label="Growth %" rawValue={kpis.growth} change={kpis.growthChange} sub="Consistent uptrend" up={true} />
        <KpiCard label="Top Category" displayValue={kpis.topCategory} sub="Highest selling category" tag={true} extra={`${kpis.topItems} Items`} />
      </div>

      {/* Charts Row */}
      <div className="dash-charts-row">
        <Card padding={false} className="dash-chart-main">
          <div className="chart-header">
            <span className="chart-title">Sales Performance</span>
            <div className="chart-header-right">
              <span className="chart-period-badge">{period}</span>
              <button className="chart-more"><MoreHorizontal size={16} /></button>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={sales} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="sales" stroke="#2563eb" strokeWidth={2.5}
                fill="url(#colorSales)"
                dot={{ fill: '#fff', stroke: '#2563eb', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 7, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }}
                animationDuration={600} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card padding={false} className="dash-chart-side">
          <div className="chart-header">
            <span className="chart-title">Revenue Source</span>
            <button className="chart-more"><MoreHorizontal size={16} /></button>
          </div>
          <div className="revenue-chart-wrap">
            <PieChart width={180} height={180}>
              <Pie data={revenue} cx={90} cy={90} innerRadius={55} outerRadius={80}
                dataKey="value" paddingAngle={2} animationDuration={600}>
                {revenue.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
            </PieChart>
            <div className="revenue-center-label">
              <span className="revenue-center-sub">Total</span>
              <span className="revenue-center-val">{revenueTotal}</span>
            </div>
          </div>
          <div className="revenue-legend">
            {revenue.map((s, i) => (
              <div key={i} className="revenue-legend-item">
                <span className="legend-dot" style={{ background: PIE_COLORS[i] }} />
                <span className="legend-name">{s.name}</span>
                <span className="legend-pct">{s.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="dash-bottom-row">
        {/* Sales by Category with Filter */}
        <Card className="dash-category">
          <div className="dash-category-header">
            <h3 className="dash-section-title">Sales by Category</h3>
            <div className="dropdown-wrap" ref={catRef}>
              <button className={`dash-filter-btn ${showCatFilter ? 'active' : ''}`} onClick={() => setShowCatFilter(v => !v)}>
                <Filter size={14} />
                {activeCat !== 'all' ? activeCatObj?.label : 'All Categories'}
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
          <div className="category-list">
            {categories.map((cat, i) => (
              <div key={i} className="category-item">
                <div className="category-top">
                  <span className="category-name">{cat.name}</span>
                  <span className="category-amount">${cat.amount.toLocaleString()}</span>
                </div>
                <div className="category-bar-bg">
                  <div className="category-bar" style={{ width: `${cat.pct}%`, background: cat.color }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Orders */}
        <Card className="dash-orders">
          <div className="orders-header">
            <h3 className="dash-section-title">Recent Orders</h3>
            <div className="orders-filters">
              {['All', 'Completed', 'Pending', 'Cancelled'].map(s => (
                <button key={s} className={`orders-filter-btn ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <table className="orders-table">
            <thead>
              <tr><th>Order ID</th><th>Customer</th><th>Product</th><th>Amount</th><th>Status</th></tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr><td colSpan={5} className="orders-empty">No orders found</td></tr>
              ) : (
                filteredOrders.map((order, i) => (
                  <tr key={i} className="order-row">
                    <td className="order-id">{order.id}</td>
                    <td>{order.customer}</td>
                    <td className="order-product">{order.product}</td>
                    <td>{order.amount}</td>
                    <td><span className={`status-badge ${order.status.toLowerCase()}`}>{order.status}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      </div>
    </PageWrapper>
  );
}