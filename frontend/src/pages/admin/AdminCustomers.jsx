import { useEffect, useState } from 'react';
import { FiSearch, FiEye, FiUser, FiMail, FiPhone } from 'react-icons/fi';
import { customerApi } from '../../services';
import { useToast } from '../../context/ToastContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useDebounce } from '../../hooks/useDebounce';
import { formatCurrency, formatDate, asArray } from '../../utils/format';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { PageLoader } from '../../components/Spinner';

const AdminCustomers = () => {
  usePageTitle('Customer Management');
  const { error: toastError } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = { limit: 100 };
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    customerApi
      .list(params)
      .then((res) => {
        if (active) setCustomers(asArray(res.data?.data));
      })
      .catch(() => {
        if (active) toastError('Unable to load customers');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const openDetail = async (customer) => {
    setSelected({ ...customer, orders: [] });
    setDetailLoading(true);
    try {
      const { data } = await customerApi.get(customer.id);
      setSelected(data.data);
    } catch (err) {
      toastError('Unable to load customer details');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-900 sm:text-3xl">
          Customer Management
        </h1>
        <p className="mt-1 text-sm text-charcoal-500">{customers.length} registered customers</p>
      </div>

      <div className="relative max-w-md">
        <FiSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
        <input
          className="input pl-11"
          placeholder="Search name, email or phone..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {loading ? (
        <PageLoader label="Loading customers..." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-forest-900/5 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-cream-100/60 text-xs uppercase tracking-wide text-charcoal-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Phone</th>
                  <th className="px-5 py-3 font-semibold">Orders</th>
                  <th className="px-5 py-3 font-semibold">Total Spent</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 text-right font-semibold">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/5">
                {customers.map((customer) => (
                  <tr key={customer.id} className="text-charcoal-600">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-forest-800/10 text-sm font-bold text-forest-800">
                          {customer.name.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-medium text-forest-900">{customer.name}</p>
                          <p className="text-xs text-charcoal-400">{customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">{customer.phone || '—'}</td>
                    <td className="px-5 py-3">{customer.orderCount}</td>
                    <td className="px-5 py-3 font-semibold text-forest-900">
                      {formatCurrency(customer.totalSpent)}
                    </td>
                    <td className="px-5 py-3">{formatDate(customer.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(customer)}
                        className="inline-grid h-9 w-9 place-items-center rounded-lg text-forest-800 transition hover:bg-forest-800/10"
                        aria-label={`View ${customer.name}`}
                      >
                        <FiEye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-charcoal-400">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Customer Details"
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-forest-800 text-xl font-bold text-cream-50">
                {selected.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <p className="font-display text-xl font-semibold text-forest-900">{selected.name}</p>
                <div className="mt-1 flex flex-wrap gap-3 text-xs text-charcoal-500">
                  <span className="inline-flex items-center gap-1"><FiMail className="h-3.5 w-3.5" /> {selected.email}</span>
                  <span className="inline-flex items-center gap-1"><FiPhone className="h-3.5 w-3.5" /> {selected.phone || '—'}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-cream-100 p-3 text-center">
                <p className="font-display text-xl font-bold text-forest-900">{selected.orderCount}</p>
                <p className="text-xs text-charcoal-500">Orders</p>
              </div>
              <div className="rounded-xl bg-cream-100 p-3 text-center">
                <p className="font-display text-xl font-bold text-forest-900">{formatCurrency(selected.totalSpent)}</p>
                <p className="text-xs text-charcoal-500">Spent</p>
              </div>
              <div className="rounded-xl bg-cream-100 p-3 text-center">
                <p className="font-display text-xl font-bold text-forest-900">{formatDate(selected.createdAt)}</p>
                <p className="text-xs text-charcoal-500">Joined</p>
              </div>
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold text-forest-900">Order history</h3>
              {detailLoading ? (
                <p className="mt-3 text-sm text-charcoal-400">Loading orders...</p>
              ) : selected.orders?.length ? (
                <ul className="mt-3 space-y-2">
                  {selected.orders.map((order) => (
                    <li key={order.id} className="flex items-center justify-between gap-3 rounded-xl border border-forest-900/5 px-4 py-3 text-sm">
                      <div>
                        <p className="font-medium text-forest-900">{order.orderNumber}</p>
                        <p className="text-xs text-charcoal-400">{formatDate(order.createdAt)}</p>
                      </div>
                      <StatusBadge status={order.status} />
                      <span className="font-semibold text-forest-900">{formatCurrency(order.total)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-charcoal-400">No orders yet.</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminCustomers;
