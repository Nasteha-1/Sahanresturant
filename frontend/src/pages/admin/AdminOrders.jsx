import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiEye, FiRefreshCw, FiShoppingBag } from 'react-icons/fi';
import { orderApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useDebounce } from '../../hooks/useDebounce';
import { formatCurrency, formatDateTime, cn, asArray } from '../../utils/format';
import { ORDER_STATUSES, STATUS_META } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import { PageLoader } from '../../components/Spinner';

const AdminOrders = () => {
  usePageTitle('Order Management');
  const { error: toastError } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [meta, setMeta] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = { limit: 50 };
    if (status) params.status = status;
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    orderApi
      .list(params)
      .then((res) => {
        if (!active) return;
        setOrders(asArray(res.data?.data));
        setMeta(res.data.meta);
      })
      .catch(() => {
        if (active) toastError('Unable to load orders');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, debouncedSearch, refreshKey]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-900 sm:text-3xl">
            Order Management
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">
            {meta?.total ?? orders.length} orders · view details and update status
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshKey((key) => key + 1)}
          className="btn-outline btn-sm"
        >
          <FiRefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-forest-900/5 bg-white p-4 shadow-soft sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
          <input
            className="input pl-11"
            placeholder="Search order number, name or phone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <select
          className="input w-full cursor-pointer sm:w-56"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((value) => (
            <option key={value} value={value}>
              {STATUS_META[value].label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <PageLoader label="Loading orders..." />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-forest-900/15 bg-white/60 px-6 py-16 text-center">
          <FiShoppingBag className="mx-auto h-10 w-10 text-forest-800/40" />
          <p className="mt-3 text-sm text-charcoal-500">No orders match your filters.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-forest-900/5 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-cream-100/60 text-xs uppercase tracking-wide text-charcoal-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Order</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Items</th>
                  <th className="px-5 py-3 font-semibold">Total</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/5">
                {orders.map((order) => (
                  <tr key={order.id} className="text-charcoal-600">
                    <td className="px-5 py-3">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="font-semibold text-forest-900 hover:text-gold-600"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="text-xs text-charcoal-400">{formatDateTime(order.createdAt)}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-forest-900">{order.customerName}</p>
                      <p className="text-xs text-charcoal-400">{order.customerPhone}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-1 text-xs font-medium',
                          order.orderType === 'DELIVERY'
                            ? 'bg-sky-50 text-sky-700'
                            : 'bg-purple-50 text-purple-700'
                        )}
                      >
                        {order.orderType === 'DELIVERY' ? 'Delivery' : 'Pickup'}
                      </span>
                    </td>
                    <td className="px-5 py-3">{order.items.length}</td>
                    <td className="px-5 py-3 font-semibold text-forest-900">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-5 py-3"><StatusBadge status={order.status} /></td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="inline-grid h-9 w-9 place-items-center rounded-lg text-forest-800 transition hover:bg-forest-800/10"
                        aria-label={`View order ${order.orderNumber}`}
                      >
                        <FiEye className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
