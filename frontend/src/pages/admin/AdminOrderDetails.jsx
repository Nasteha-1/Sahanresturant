import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiMapPin,
  FiPhone,
  FiMail,
  FiUser,
  FiPackage,
  FiAlertCircle,
  FiXCircle,
  FiCheckCircle,
} from 'react-icons/fi';
import { orderApi } from '../../services';
import { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { formatCurrency, formatDateTime, resolveImageUrl } from '../../utils/format';
import { ORDER_STATUSES, STATUS_META, PAYMENT_META } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import Spinner, { PageLoader } from '../../components/Spinner';

const AdminOrderDetails = () => {
  const { id } = useParams();
  usePageTitle('Order Details');
  const { success, error: toastError } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await orderApi.get(id);
      setOrder(data.data);
      setStatus(data.data.status);
    } catch (err) {
      toastError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const updateStatus = async () => {
    if (status === order.status) return;
    setSaving(true);
    try {
      const { data } = await orderApi.updateStatus(order.id, status);
      setOrder(data.data);
      success('Order status updated');
    } catch (err) {
      toastError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const cancelOrder = async () => {
    if (!window.confirm('Cancel this order? This action cannot be undone.')) return;
    setSaving(true);
    try {
      const { data } = await orderApi.cancel(order.id);
      setOrder(data.data);
      setStatus('CANCELLED');
      success('Order cancelled');
    } catch (err) {
      toastError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Loading order..." />;
  if (!order) return <p className="text-sm text-charcoal-500">Order not found.</p>;

  return (
    <div className="space-y-5">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-500 hover:text-forest-900"
      >
        <FiArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-900 sm:text-3xl">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} className="text-sm" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-2xl border border-forest-900/5 bg-white p-6 shadow-soft">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-forest-900">
              <FiPackage className="h-5 w-5 text-gold-600" /> Ordered items
            </h2>
            <ul className="mt-4 divide-y divide-forest-900/5">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3">
                  <img
                    src={resolveImageUrl(item.food?.imageUrl)}
                    alt={item.name}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-forest-900">{item.name}</p>
                    <p className="text-xs text-charcoal-400">
                      {formatCurrency(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-forest-900">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1.5 border-t border-forest-900/10 pt-4 text-sm">
              <div className="flex justify-between text-charcoal-600">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-charcoal-600">
                <span>Delivery fee</span>
                <span>{formatCurrency(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between pt-1 text-base font-bold text-forest-900">
                <span>Total</span>
                <span className="text-gold-600">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          {order.notes && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
              <p className="font-semibold">Customer notes</p>
              <p className="mt-1">{order.notes}</p>
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-forest-900/5 bg-white p-6 shadow-soft">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-forest-900">
              <FiUser className="h-5 w-5 text-gold-600" /> Customer
            </h2>
            <div className="mt-4 space-y-2 text-sm text-charcoal-600">
              <p className="font-semibold text-forest-900">{order.customerName}</p>
              <p className="flex items-center gap-2">
                <FiPhone className="h-4 w-4 text-gold-600" /> {order.customerPhone}
              </p>
              {order.customerEmail && (
                <p className="flex items-center gap-2">
                  <FiMail className="h-4 w-4 text-gold-600" /> {order.customerEmail}
                </p>
              )}
              <p className="text-xs text-charcoal-400">
                {order.orderType === 'DELIVERY' ? 'Delivery' : 'Pickup'} ·{' '}
                {PAYMENT_META[order.paymentMethod]}
              </p>
              {order.deliveryAddress && (
                <p className="flex items-start gap-2 rounded-xl bg-cream-100 px-3 py-2 text-xs">
                  <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                  {order.deliveryAddress}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-forest-900/5 bg-white p-6 shadow-soft">
            <h2 className="font-display text-lg font-semibold text-forest-900">Update status</h2>
            <select
              className="input mt-3 cursor-pointer"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {ORDER_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {STATUS_META[value].label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={updateStatus}
              disabled={saving || status === order.status}
              className="btn-primary mt-3 w-full"
            >
              {saving ? <Spinner className="h-4 w-4" /> : <FiCheckCircle className="h-4 w-4" />}
              Save Status
            </button>
            {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
              <button
                type="button"
                onClick={cancelOrder}
                disabled={saving}
                className="btn mt-2 w-full border border-red-200 text-red-600 hover:bg-red-50"
              >
                <FiXCircle className="h-4 w-4" /> Cancel Order
              </button>
            )}
            {order.status === 'DELIVERED' && (
              <p className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                <FiCheckCircle className="h-4 w-4" /> This order has been delivered.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetails;
