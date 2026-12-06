import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiShoppingBag,
  FiDollarSign,
  FiUsers,
  FiCoffee,
  FiClock,
  FiCheckCircle,
  FiArrowRight,
  FiTrendingUp,
  FiAlertCircle,
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { dashboardApi } from '../../services';
import { usePageTitle } from '../../hooks/usePageTitle';
import { formatCurrency, formatDate } from '../../utils/format';
import { STATUS_META } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import { PageLoader } from '../../components/Spinner';

const STATUS_COLORS = {
  PENDING: '#f59e0b',
  CONFIRMED: '#0284c7',
  PREPARING: '#6366f1',
  READY: '#14b8a6',
  OUT_FOR_DELIVERY: '#a855f7',
  DELIVERED: '#10b981',
  CANCELLED: '#ef4444',
};

const StatCard = ({ icon: Icon, label, value, hint, tone }) => (
  <div className="rounded-2xl border border-forest-900/5 bg-white p-5 shadow-soft">
    <div className="flex items-start justify-between">
      <span className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" />
      </span>
      <FiTrendingUp className="h-4 w-4 text-charcoal-200" />
    </div>
    <p className="mt-4 font-display text-2xl font-bold text-forest-900">{value}</p>
    <p className="text-sm font-medium text-charcoal-500">{label}</p>
    {hint && <p className="mt-1 text-xs text-charcoal-400">{hint}</p>}
  </div>
);

const Dashboard = () => {
  usePageTitle('Admin Dashboard');
  const [stats, setStats] = useState(null);
  const [sales, setSales] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [statsRes, salesRes] = await Promise.all([
          dashboardApi.stats(),
          dashboardApi.sales(),
        ]);
        if (!active) return;
        setStats(statsRes.data.data);
        setSales(salesRes.data.data);
      } catch {
        if (active) setError('Unable to load dashboard data. Please refresh the page.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading dashboard..." />;

  if (error) {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-700">
        <FiAlertCircle className="mt-0.5 h-5 w-5" />
        {error}
      </div>
    );
  }

  const salesData = (sales?.sales || []).map((point) => ({
    ...point,
    label: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-900 sm:text-3xl">Overview</h1>
        <p className="mt-1 text-sm text-charcoal-500">
          A snapshot of your restaurant performance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={FiShoppingBag}
          label="Total Orders"
          value={stats.totalOrders}
          hint={`${stats.activeOrders} active right now`}
          tone="bg-forest-800/10 text-forest-800"
        />
        <StatCard
          icon={FiDollarSign}
          label="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          hint="Excludes cancelled orders"
          tone="bg-gold-100 text-gold-700"
        />
        <StatCard
          icon={FiUsers}
          label="Total Customers"
          value={stats.totalCustomers}
          hint="Registered accounts"
          tone="bg-sky-100 text-sky-700"
        />
        <StatCard
          icon={FiCoffee}
          label="Food Items"
          value={stats.totalFoods}
          hint="On the menu"
          tone="bg-emerald-100 text-emerald-700"
        />
        <StatCard
          icon={FiClock}
          label="Pending Orders"
          value={stats.pendingOrders}
          hint="Awaiting confirmation"
          tone="bg-amber-100 text-amber-700"
        />
        <StatCard
          icon={FiCheckCircle}
          label="Completed Orders"
          value={stats.completedOrders}
          hint={`${stats.cancelledOrders} cancelled`}
          tone="bg-indigo-100 text-indigo-700"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-forest-900/5 bg-white p-6 shadow-soft xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-forest-900">Sales Overview</h2>
              <p className="text-xs text-charcoal-400">Revenue over the last 14 days</p>
            </div>
            <span className="rounded-full bg-forest-800/5 px-3 py-1 text-xs font-semibold text-forest-800">
              14 days
            </span>
          </div>
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c8a24b" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#c8a24b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3e5e4" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#75807b' }} tickLine={false} axisLine={false} interval={1} />
                <YAxis tick={{ fontSize: 11, fill: '#75807b' }} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(value, name) => [name === 'revenue' ? formatCurrency(value) : value, name === 'revenue' ? 'Revenue' : 'Orders']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e3e5e4', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#c8a24b" strokeWidth={2.5} fill="url(#revenueGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-forest-900/5 bg-white p-6 shadow-soft">
          <h2 className="font-display text-lg font-semibold text-forest-900">Orders by Status</h2>
          <p className="text-xs text-charcoal-400">Distribution across all orders</p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sales?.statusBreakdown || []}
                layout="vertical"
                margin={{ left: 10, right: 10 }}
              >
                <XAxis type="number" hide />
                <YAxis
                  dataKey="status"
                  type="category"
                  width={100}
                  tick={{ fontSize: 10, fill: '#47504c' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => STATUS_META[value]?.label || value}
                />
                <Tooltip
                  formatter={(value) => [value, 'Orders']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e3e5e4', fontSize: 12 }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {(sales?.statusBreakdown || []).map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#75807b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {(sales?.statusBreakdown || []).map((entry) => (
              <span key={entry.status} className="inline-flex items-center gap-1.5 text-xs text-charcoal-500">
                <span className="h-2 w-2 rounded-full" style={{ background: STATUS_COLORS[entry.status] }} />
                {STATUS_META[entry.status]?.label}: {entry.count}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-forest-900/5 bg-white p-6 shadow-soft xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-forest-900">Recent Orders</h2>
            <Link to="/admin/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-gold-600 hover:underline">
              View all <FiArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-charcoal-400">
                  <th className="pb-3 font-semibold">Order</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/5">
                {(stats.recentOrders || []).map((order) => (
                  <tr key={order.id} className="text-charcoal-600">
                    <td className="py-3">
                      <Link to={`/admin/orders/${order.id}`} className="font-semibold text-forest-900 hover:text-gold-600">
                        {order.orderNumber}
                      </Link>
                      <p className="text-xs text-charcoal-400">{formatDate(order.createdAt)}</p>
                    </td>
                    <td className="py-3">{order.customerName}</td>
                    <td className="py-3"><StatusBadge status={order.status} /></td>
                    <td className="py-3 text-right font-semibold text-forest-900">
                      {formatCurrency(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-forest-900/5 bg-white p-6 shadow-soft">
          <h2 className="font-display text-lg font-semibold text-forest-900">Top Selling Items</h2>
          <div className="mt-4 space-y-3">
            {(sales?.topItems || []).length === 0 && (
              <p className="text-sm text-charcoal-400">No sales data yet.</p>
            )}
            {(sales?.topItems || []).map((item, index) => (
              <div key={item.foodId} className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-800/10 text-sm font-bold text-forest-800">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-forest-900">{item.name}</p>
                  <p className="text-xs text-charcoal-400">{item.quantity} sold</p>
                </div>
                <span className="text-sm font-semibold text-gold-600">{formatCurrency(item.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
