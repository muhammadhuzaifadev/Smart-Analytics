import { useState, useEffect, useRef, useCallback } from 'react';
import {
  TrendingUp, TrendingDown, Download, MoreHorizontal,
  Info, X, RefreshCw, Check, Filter,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import PageWrapper from '../../components/layout/PageWrapper';
import Card        from '../../components/common/Card';
import Button      from '../../components/common/Button';
import '../../styles/dashboard.css';

// ─── PERIOD DATA ──────────────────────────────────────────────────────
const CHART_DATA = {
  'Last 7 Days': [
    { month: 'Mon', sales: 8200  }, { month: 'Tue', sales: 9400  },
    { month: 'Wed', sales: 7800  }, { month: 'Thu', sales: 11200 },
    { month: 'Fri', sales: 13500 }, { month: 'Sat', sales: 15800 },
    { month: 'Sun', sales: 12100 },
  ],
  'Last 30 Days': [
    { month: 'Jan', sales: 32000 }, { month: 'Feb', sales: 38000 },
    { month: 'Mar', sales: 46000 }, { month: 'Apr', sales: 42000 },
    { month: 'May', sales: 55000 }, { month: 'Jun', sales: 78000 },
    { month: 'Jul', sales: 86000 },
  ],
  'Last 90 Days': [
    { month: 'Aug', sales: 52000 }, { month: 'Sep', sales: 61000 },
    { month: 'Oct', sales: 58000 }, { month: 'Nov', sales: 74000 },
    { month: 'Dec', sales: 91000 }, { month: 'Jan', sales: 88000 },
    { month: 'Feb', sales: 105000 },
  ],
  'This Year': [
    { month: 'Jan', sales: 32000  }, { month: 'Feb', sales: 38000  },
    { month: 'Mar', sales: 46000  }, { month: 'Apr', sales: 55000  },
    { month: 'May', sales: 62000  }, { month: 'Jun', sales: 78000  },
    { month: 'Jul', sales: 86000  }, { month: 'Aug', sales: 94000  },
    { month: 'Sep', sales: 102000 }, { month: 'Oct', sales: 115000 },
    { month: 'Nov', sales: 128000 }, { month: 'Dec', sales: 145000 },
  ],
};

const KPI_DATA = {
  'Last 7 Days': [
    { label: 'Total Sales',   raw: 78200,   display: '$78,200',  change: '+8%',  sub: '+5.8k this week',      up: true  },
    { label: 'Profit',        raw: 52100,   display: '$52,100',  change: '-2%',  sub: '-1.1k vs last week',   up: false },
    { label: 'Growth %',      raw: 74,      display: '7.4%',     change: '+1.2%',sub: 'Consistent uptrend',   up: true, isGrowth: true },
    { label: 'Top Category',  raw: 0,       display: 'Smartphones', change: '', sub: '43% of electronics sales', tag: true, tagItems: '312 units' },
  ],
  'Last 30 Days': [
    { label: 'Total Sales',   raw: 124500,  display: '$124,500', change: '+12%', sub: '+15.4k this month',    up: true  },
    { label: 'Profit',        raw: 86400,   display: '$86,400',  change: '+5%',  sub: '+4.2k this month',     up: true  },
    { label: 'Growth %',      raw: 82,      display: '8.2%',     change: '+1.4%',sub: 'Consistent uptrend',   up: true, isGrowth: true },
    { label: 'Top Category',  raw: 0,       display: 'Smartphones', change: '', sub: '43% of electronics sales', tag: true, tagItems: '1,248 units' },
  ],
  'Last 90 Days': [
    { label: 'Total Sales',   raw: 342800,  display: '$342,800', change: '+21%', sub: '+59k vs prev quarter', up: true  },
    { label: 'Profit',        raw: 241600,  display: '$241,600', change: '+17%', sub: '+35k this quarter',    up: true  },
    { label: 'Growth %',      raw: 96,      display: '9.6%',     change: '+2.1%',sub: 'Strong uptrend',       up: true, isGrowth: true },
    { label: 'Top Category',  raw: 0,       display: 'Laptops',  change: '', sub: '39% of electronics sales', tag: true, tagItems: '3,820 units' },
  ],
  'This Year': [
    { label: 'Total Sales',   raw: 1020000, display: '$1.02M',   change: '+34%', sub: 'All-time high!',       up: true  },
    { label: 'Profit',        raw: 724000,  display: '$724,000', change: '+28%', sub: '+160k vs last year',   up: true  },
    { label: 'Growth %',      raw: 112,     display: '11.2%',    change: '+3.8%',sub: 'Record year!',         up: true, isGrowth: true },
    { label: 'Top Category',  raw: 0,       display: 'Smartphones', change: '', sub: '41% of electronics sales', tag: true, tagItems: '15.8k units' },
  ],
};

// Revenue Source — how customers find & buy (universal, not domain-specific)
const REVENUE_BY_PERIOD = {
  'Last 7 Days':  [{ name: 'Direct Sales', value: 55 }, { name: 'Referral', value: 28 }, { name: 'Social', value: 17 }],
  'Last 30 Days': [{ name: 'Direct Sales', value: 60 }, { name: 'Referral', value: 25 }, { name: 'Social', value: 15 }],
  'Last 90 Days': [{ name: 'Direct Sales', value: 58 }, { name: 'Referral', value: 22 }, { name: 'Social', value: 20 }],
  'This Year':    [{ name: 'Direct Sales', value: 62 }, { name: 'Referral', value: 20 }, { name: 'Social', value: 18 }],
};
const PIE_COLORS = ['#2563eb', '#10b981', '#9ca3af'];

// ─── ELECTRONICS DOMAIN — 4 Sub-Categories ───────────────────────────
const SUBCATEGORIES = [
  { key: 'all',             label: 'All Categories',  color: '#2563eb' },
  { key: 'smartphones',     label: 'Smartphones',     color: '#2563eb' },
  { key: 'laptops',         label: 'Laptops',         color: '#7c3aed' },
  { key: 'home_appliances', label: 'Home Appliances', color: '#0891b2' },
  { key: 'accessories',     label: 'Accessories',     color: '#10b981' },
];

// Sales by Category — Electronics domain only
// "All" shows all 4 sub-categories side by side
// Each sub-category shows its own product breakdown
const CATEGORY_BY_SUBCAT = {
  all: [
    { name: 'Smartphones',     amount: 45200, pct: 100, color: '#2563eb' },
    { name: 'Laptops',         amount: 38600, pct: 85,  color: '#7c3aed' },
    { name: 'Home Appliances', amount: 28400, pct: 63,  color: '#0891b2' },
    { name: 'Accessories',     amount: 19500, pct: 43,  color: '#10b981' },
  ],
  smartphones: [
    { name: 'Android Phones',  amount: 26800, pct: 100, color: '#2563eb' },
    { name: 'iPhones',         amount: 22400, pct: 84,  color: '#3b82f6' },
    { name: 'Refurbished',     amount: 8200,  pct: 31,  color: '#93c5fd' },
  ],
  laptops: [
    { name: 'Gaming Laptops',  amount: 22100, pct: 100, color: '#7c3aed' }, // Electronics sub-category
    { name: 'Ultrabooks',      amount: 18600, pct: 84,  color: '#8b5cf6' },
    { name: 'Chromebooks',     amount: 9400,  pct: 43,  color: '#c4b5fd' },
  ],
  home_appliances: [
    { name: 'Air Conditioners',amount: 16200, pct: 100, color: '#0891b2' },
    { name: 'Refrigerators',   amount: 13800, pct: 85,  color: '#06b6d4' },
    { name: 'Washing Machines',amount: 9600,  pct: 59,  color: '#a5f3fc' },
  ],
  accessories: [
    { name: 'Chargers & Cables',amount: 8400, pct: 100, color: '#10b981' },
    { name: 'Phone Cases',      amount: 6200, pct: 74,  color: '#34d399' },
    { name: 'Earbuds',          amount: 5100, pct: 61,  color: '#6ee7b7' },
  ],
};

// Orders — Electronics products only
const ALL_ORDERS = [
  { id: '#ORD-0012', customer: 'Alice Freeman', amount: '$1,299.00', status: 'Completed' },
  { id: '#ORD-0011', customer: 'Robert Smith',  amount: '$849.50',   status: 'Pending'   },
  { id: '#ORD-0010', customer: 'Maria Garcia',  amount: '$249.00',   status: 'Completed' },
  { id: '#ORD-0009', customer: 'James Wilson',  amount: '$120.00',   status: 'Cancelled' },
  { id: '#ORD-0008', customer: 'Priya Kapoor',  amount: '$499.00',   status: 'Pending'   },
];
const STATUS_FILTERS = ['All', 'Completed', 'Pending', 'Cancelled'];

// ─── COUNT UP HOOK ────────────────────────────────────────────────────
function useCountUp(target, duration = 900) {
  const [count, setCount] = useState(0);
  const frameRef = useRef(null);
  useEffect(() => {
    cancelAnimationFrame(frameRef.current);
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(target * ease));
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
      else setCount(target);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);
  return count;
}

// ─── KPI CARD ─────────────────────────────────────────────────────────
function KpiCard({ kpi }) {
  const animated = useCountUp(kpi.raw);
  const fmt = (val) => {
    if (kpi.isGrowth) return `${(val / 10).toFixed(1)}%`;
    if (kpi.display.includes('$')) {
      if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
      return `$${val.toLocaleString()}`;
    }
    return val.toLocaleString();
  };
  return (
    <Card>
      <div className="kpi-card-animated">
        <div className="kpi-top">
          <span className="kpi-label">{kpi.label}</span>
          {kpi.tag
            ? <span className="kpi-tag">{kpi.tagItems}</span>
            : <span className={`kpi-change ${kpi.up ? 'up' : 'down'}`}>
                {kpi.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {' '}{kpi.change}
              </span>
          }
        </div>
        <div className="kpi-value">{kpi.tag ? kpi.display : fmt(animated)}</div>
        <div className="kpi-sub">{kpi.sub}</div>
      </div>
    </Card>
  );
}

// ─── CUSTOM CHART TOOLTIP ─────────────────────────────────────────────
function SalesTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="tooltip-label">{label}</div>
      <div className="tooltip-value">${payload[0].value.toLocaleString()}</div>
    </div>
  );
}

// ─── CSV EXPORT UTIL ──────────────────────────────────────────────────
function doExportCSV(period, orderFilter, activeCat) {
  const kpis     = KPI_DATA[period];
  const charts   = CHART_DATA[period];
  const orders   = orderFilter === 'All' ? ALL_ORDERS : ALL_ORDERS.filter(o => o.status === orderFilter);
  const catLabel = SUBCATEGORIES.find(c => c.key === activeCat)?.label || 'All';

  let csv = `Smart Analytics Export\nPeriod,${period}\nCategory Filter,${catLabel}\n\n`;
  csv += `KPI Summary\nMetric,Value,Change\n`;
  kpis.forEach(k => { if (!k.tag) csv += `${k.label},${k.display},${k.change}\n`; });
  csv += `\nSales Chart\nPeriod,Sales\n`;
  charts.forEach(c => { csv += `${c.month},$${c.sales}\n`; });
  csv += `\nOrders (${orderFilter})\nOrder ID,Customer,Amount,Status\n`;
  orders.forEach(o => { csv += `${o.id},${o.customer},${o.amount},${o.status}\n`; });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = `smart-analytics-${period.replace(/\s+/g, '-').toLowerCase()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── MAIN DASHBOARD ───────────────────────────────────────────────────
export default function Dashboard() {
  const [period, setPeriod]           = useState('Last 30 Days');
  const [showBanner, setShowBanner]   = useState(true);
  const [orderFilter, setOrderFilter] = useState('All');
  const [refreshing, setRefreshing]   = useState(false);
  const [exported, setExported]       = useState(false);

  // 3-dots menus
  const [showSalesMenu,    setShowSalesMenu]    = useState(false);
  const [showRevenueMenu,  setShowRevenueMenu]  = useState(false);
  const [showCatFilter,    setShowCatFilter]    = useState(false);
  const [activeCat,        setActiveCat]        = useState('all');
  const [dotAction,        setDotAction]        = useState('');

  const salesMenuRef   = useRef();
  const revenueMenuRef = useRef();
  const catFilterRef   = useRef();

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (salesMenuRef.current   && !salesMenuRef.current.contains(e.target))   setShowSalesMenu(false);
      if (revenueMenuRef.current && !revenueMenuRef.current.contains(e.target)) setShowRevenueMenu(false);
      if (catFilterRef.current   && !catFilterRef.current.contains(e.target))   setShowCatFilter(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handlePeriodChange = (e) => { setPeriod(e.target.value); setOrderFilter('All'); };

  const handleRefresh = useCallback(() => {
    if (refreshing) return;
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, [refreshing]);

  const handleExport = () => {
    if (exported) return;
    doExportCSV(period, orderFilter, activeCat);
    setExported(true);
    setTimeout(() => setExported(false), 2500);
  };

  // 3-dots actions
  const handleSalesAction = (action) => {
    setShowSalesMenu(false);
    if (action === 'csv') {
      doExportCSV(period, orderFilter, activeCat);
      setDotAction('sales-csv');
      setTimeout(() => setDotAction(''), 2000);
    } else if (action === 'fullscreen') {
      document.querySelector('.dash-chart-main')?.requestFullscreen?.();
    } else if (action === 'refresh') {
      handleRefresh();
    }
  };

  const handleRevenueAction = (action) => {
    setShowRevenueMenu(false);
    if (action === 'csv') {
      const src = REVENUE_BY_PERIOD[period];
      let csv = `Revenue Source — ${period}\nSource,Percentage\n`;
      src.forEach(s => { csv += `${s.name},${s.value}%\n`; });
      const blob = new Blob([csv], { type: 'text/csv' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a'); a.href = url;
      a.download = `revenue-source-${period.replace(/\s+/g, '-').toLowerCase()}.csv`;
      a.click(); URL.revokeObjectURL(url);
      setDotAction('rev-csv');
      setTimeout(() => setDotAction(''), 2000);
    } else if (action === 'fullscreen') {
      document.querySelector('.dash-chart-side')?.requestFullscreen?.();
    }
  };

  const filteredOrders  = orderFilter === 'All' ? ALL_ORDERS : ALL_ORDERS.filter(o => o.status === orderFilter);
  const salesData       = CHART_DATA[period];
  const kpis            = KPI_DATA[period];
  const revenueSource   = REVENUE_BY_PERIOD[period];
  const categoryData    = CATEGORY_BY_SUBCAT[activeCat];
  const activeCatObj    = SUBCATEGORIES.find(c => c.key === activeCat);

  return (
    <PageWrapper showSearch={true}>

      {/* ── BANNER ── */}
      {showBanner && (
        <div className="dash-sample-banner">
          <div className="dash-sample-banner-left">
            <span className="dash-sample-dot" />
            <Info size={14} />
            <span>You're viewing sample data. Connect your data source to see real analytics.</span>
          </div>
          <button className="dash-sample-close" onClick={() => setShowBanner(false)}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Dashboard Overview</h1>
          <p className="dash-subtitle">Electronics domain — real-time performance across all categories.</p>
        </div>
        <div className="dash-actions">
          <button
            className={`dash-refresh-btn ${refreshing ? 'spinning' : ''}`}
            onClick={handleRefresh}
            title="Refresh data"
          >
            <RefreshCw size={15} />
          </button>
          <select className="dash-period" value={period} onChange={handlePeriodChange}>
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
            <option>Last 90 Days</option>
            <option>This Year</option>
          </select>
          <Button icon={exported ? <Check size={15}/> : <Download size={15}/>} onClick={handleExport}>
            {exported ? 'Exported!' : 'Export'}
          </Button>
        </div>
      </div>

      {/* ── KPI CARDS ── */}
      <div className="dash-kpis">
        {kpis.map((kpi, i) => <KpiCard key={`${period}-${i}`} kpi={kpi} />)}
      </div>

      {/* ── CHARTS ROW ── */}
      <div className="dash-charts-row">

        {/* Sales Performance */}
        <Card padding={false} className="dash-chart-main">
          <div className="chart-header">
            <div>
              <span className="chart-title">Sales Performance</span>
              <span className="chart-period-badge">{period}</span>
            </div>
            <div className="dropdown-wrap" ref={salesMenuRef}>
              <button
                className={`chart-more ${showSalesMenu ? 'active' : ''}`}
                onClick={() => setShowSalesMenu(v => !v)}
              >
                <MoreHorizontal size={16} />
              </button>
              {showSalesMenu && (
                <div className="dropdown-menu dropdown-menu-right">
                  <p className="dropdown-title">Chart Options</p>
                  <button className="dropdown-item" onClick={() => handleSalesAction('csv')}>
                    <Download size={13} />
                    {dotAction === 'sales-csv' ? '✓ Downloaded!' : 'Download as CSV'}
                  </button>
                  <button className="dropdown-item" onClick={() => handleSalesAction('fullscreen')}>
                    ⛶ View Fullscreen
                  </button>
                  <button className="dropdown-item" onClick={() => handleSalesAction('refresh')}>
                    🔄 Refresh Data
                  </button>
                </div>
              )}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={salesData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<SalesTooltip />} />
              <Area
                type="monotone" dataKey="sales" stroke="#2563eb" strokeWidth={2.5}
                fill="url(#colorSales)"
                dot={{ fill: '#fff', stroke: '#2563eb', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
                isAnimationActive={true} animationDuration={600}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Revenue Source */}
        <Card padding={false} className="dash-chart-side">
          <div className="chart-header">
            <span className="chart-title">Revenue Source</span>
            <div className="dropdown-wrap" ref={revenueMenuRef}>
              <button
                className={`chart-more ${showRevenueMenu ? 'active' : ''}`}
                onClick={() => setShowRevenueMenu(v => !v)}
              >
                <MoreHorizontal size={16} />
              </button>
              {showRevenueMenu && (
                <div className="dropdown-menu dropdown-menu-right">
                  <p className="dropdown-title">Chart Options</p>
                  <button className="dropdown-item" onClick={() => handleRevenueAction('csv')}>
                    <Download size={13} />
                    {dotAction === 'rev-csv' ? '✓ Downloaded!' : 'Download as CSV'}
                  </button>
                  <button className="dropdown-item" onClick={() => handleRevenueAction('fullscreen')}>
                    ⛶ View Fullscreen
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="revenue-chart-wrap">
            <PieChart width={180} height={180}>
              <Pie
                data={revenueSource} cx={90} cy={90}
                innerRadius={55} outerRadius={80}
                dataKey="value" paddingAngle={2}
                isAnimationActive={true} animationDuration={600}
              >
                {revenueSource.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
            </PieChart>
            <div className="revenue-center-label">
              <span className="revenue-center-sub">Total</span>
              <span className="revenue-center-val">$86.4k</span>
            </div>
          </div>
          <div className="revenue-legend">
            {revenueSource.map((s, i) => (
              <div key={i} className="revenue-legend-item">
                <span className="legend-dot" style={{ background: PIE_COLORS[i] }} />
                <span className="legend-name">{s.name}</span>
                <span className="legend-pct">{s.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── BOTTOM ROW ── */}
      <div className="dash-bottom-row">

        {/* Sales by Category — with subcategory filter */}
        <Card className="dash-category">
          <div className="section-header-row">
            <h3 className="dash-section-title">
              Sales by Category
              {activeCat !== 'all' && (
                <span className="active-cat-badge" style={{ background: activeCatObj?.color + '20', color: activeCatObj?.color }}>
                  {activeCatObj?.label}
                </span>
              )}
            </h3>
            <div className="dropdown-wrap" ref={catFilterRef}>
              <button
                className={`chart-more ${showCatFilter ? 'active' : ''}`}
                onClick={() => setShowCatFilter(v => !v)}
                title="Filter by sub-category"
              >
                <Filter size={15} />
              </button>
              {showCatFilter && (
                <div className="dropdown-menu dropdown-menu-right">
                  <p className="dropdown-title">Filter by Sub-Category</p>
                  {SUBCATEGORIES.map(cat => (
                    <button
                      key={cat.key}
                      className={`dropdown-item ${activeCat === cat.key ? 'dropdown-item-active' : ''}`}
                      onClick={() => { setActiveCat(cat.key); setShowCatFilter(false); }}
                    >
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
            {categoryData.map((cat, i) => (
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

        {/* Recent Orders — with filter */}
        <Card className="dash-orders">
          <div className="orders-header">
            <h3 className="dash-section-title">Recent Orders</h3>
            <button className="view-all-btn">View All</button>
          </div>
          <div className="orders-filters">
            {STATUS_FILTERS.map(f => (
              <button
                key={f}
                className={`orders-filter-btn ${orderFilter === f ? 'active' : ''}`}
                onClick={() => setOrderFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <table className="orders-table">
            <thead>
              <tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th></tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr><td colSpan={4} className="orders-empty">No {orderFilter.toLowerCase()} orders.</td></tr>
              ) : filteredOrders.map((order, i) => (
                <tr key={i}>
                  <td className="order-id">{order.id}</td>
                  <td>{order.customer}</td>
                  <td>{order.amount}</td>
                  <td><span className={`status-badge ${order.status.toLowerCase()}`}>{order.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

    </PageWrapper>
  );
}