import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FiSearch,
  FiPackage,
  FiCheck,
  FiClock,
  FiMapPin,
  FiAlertCircle,
  FiCopy,
  FiTruck,
  FiShoppingBag,
  FiCreditCard,
  FiUser,
  FiPhone,
  FiHash,
  FiCoffee,
  FiCheckCircle,
} from 'react-icons/fi';
import { orderApi } from '../services';
import { extractError } from '../services/api';
import { usePageTitle } from '../hooks/usePageTitle';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime, resolveImageUrl, cn } from '../utils/format';
import { STATUS_FLOW, STATUS_META, PAYMENT_META } from '../utils/constants';
import Spinner from '../components/Spinner';

const STATUS_ICONS = {
  PENDING: FiClock,
  CONFIRMED: FiCheck,
  PREPARING: FiCoffee,
  READY: FiPackage,
  OUT_FOR_DELIVERY: FiTruck,
  DELIVERED: FiCheckCircle,
};

const STATUS_NOTES = {
  PENDING: 'We have received your order and will confirm it shortly.',
  CONFIRMED: 'Your order is confirmed and queued for the kitchen.',
  PREPARING: 'Our chefs are preparing your food with care.',
  READY: 'Your order is ready and will be on its way soon.',
  OUT_FOR_DELIVERY: 'Your order is on its way. Please keep your phone close.',
  DELIVERED: 'Delivered — enjoy your meal!',
  CANCELLED: 'This order was cancelled. Contact us if you need any help.',
};

const TrackOrder = () => {
  usePageTitle('Track Order');
  const [searchParams] = useSearchParams();
  const { success } = useToast();
  const [form, setForm] = useState({
    orderNumber: searchParams.get('orderNumber') || '',
    phone: searchParams.get('phone') || '',
  });
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const autoRan = useRef(false);

  const lookup = async (values) => {
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const { data } = await orderApi.track({
        orderNumber: values.orderNumber.trim(),
        phone: values.phone.trim(),
      });
      const found = data?.data;
      setOrder(
        found
          ? { ...found, items: Array.isArray(found.items) ? found.items : [] }
          : null
      );
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoRan.current) return;
    const orderNumber = searchParams.get('orderNumber');
    const phone = searchParams.get('phone');
    if (orderNumber && phone) {
      autoRan.current = true;
      lookup({ orderNumber, phone });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.orderNumber.trim() || !form.phone.trim()) {
      setError('Please enter both your order number and phone number.');
      return;
    }
    lookup(form);
  };

  const currentIndex = order ? STATUS_FLOW.indexOf(order.status) : -1;
  const cancelled = order?.status === 'CANCELLED';
  const isDelivery = order?.orderType === 'DELIVERY';
  const StatusHeroIcon = order ? STATUS_ICONS[order.status] || FiPackage : FiPackage;

  const copyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      success('Order number copied');
    } catch {
      /* clipboard may be unavailable */
    }
  };

  return (
    <div>
      <section className="relative overflow-hidden bg-forest-950 py-20">
        <img
          src="https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=2000&q=80"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/85 to-forest-950/40" />
        <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-forest-400/10 blur-3xl" />
        <div className="container-app relative text-center">
          <span className="eyebrow justify-center text-gold-300">Order Tracking</span>
          <h1 className="mt-3 font-display text-4xl font-bold text-cream-50 sm:text-5xl">
            Where is my order?
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-balance text-cream-100/80">
            Enter your order number and the phone number used at checkout to see live status.
          </p>
        </div>
      </section>

      <div className="container-app -mt-9 pb-20">
        <form
          onSubmit={handleSubmit}
          className="mx-auto grid max-w-3xl gap-4 rounded-[1.75rem] border border-forest-900/5 bg-white p-6 shadow-card sm:grid-cols-[1fr_1fr_auto] sm:p-7"
        >
          <div>
            <label htmlFor="orderNumber" className="label">
              Order number
            </label>
            <div className="relative">
              <FiHash className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <input
                id="orderNumber"
                type="text"
                className="input pl-11"
                placeholder="SHN-20260101-00001"
                value={form.orderNumber}
                onChange={(event) => setForm({ ...form, orderNumber: event.target.value })}
              />
            </div>
          </div>
          <div>
            <label htmlFor="phone" className="label">
              Phone number
            </label>
            <div className="relative">
              <FiPhone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <input
                id="phone"
                type="tel"
                className="input pl-11"
                placeholder="Phone used at checkout"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
            </div>
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={loading} className="btn-primary h-[50px] w-full">
              {loading ? <Spinner className="h-4 w-4" /> : <FiSearch className="h-4 w-4" />}
              Track order
            </button>
          </div>
        </form>

        {error && (
          <div className="mx-auto mt-6 flex max-w-3xl items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            <FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {order && (
          <div className="mx-auto mt-8 max-w-3xl space-y-6">
            {/* Status hero */}
            <div className="relative overflow-hidden rounded-[2rem] bg-forest-900 p-6 text-cream-50 shadow-card sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-500/20 blur-3xl" />
              <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span
                    className={cn(
                      'grid h-16 w-16 shrink-0 place-items-center rounded-2xl',
                      cancelled
                        ? 'bg-red-500/20 text-red-200'
                        : 'bg-gold-500 text-forest-950 shadow-gold'
                    )}
                  >
                    {cancelled ? (
                      <FiAlertCircle className="h-8 w-8" />
                    ) : (
                      <StatusHeroIcon className="h-8 w-8" />
                    )}
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-300">
                      Current status
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                      {cancelled
                        ? 'Order cancelled'
                        : STATUS_META[order.status]?.label || order.status}
                    </h2>
                    <p className="mt-1 max-w-md text-sm text-cream-100/75">
                      {STATUS_NOTES[order.status]}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 rounded-2xl bg-white/10 px-5 py-4 text-center backdrop-blur">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-300">
                    Order
                  </p>
                  <button
                    type="button"
                    onClick={copyOrderNumber}
                    className="mt-1 flex items-center justify-center gap-2 font-display text-lg font-bold tracking-wide transition hover:text-gold-300"
                    title="Copy order number"
                  >
                    {order.orderNumber}
                    <FiCopy className="h-4 w-4" />
                  </button>
                  <p className="mt-1 text-[11px] text-cream-100/60">
                    {formatDateTime(order.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Timeline */}
            {!cancelled && (
              <div className="card p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-forest-900">
                    Order progress
                  </h2>
                  <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-forest-800">
                    Step {Math.max(currentIndex + 1, 1)} of {STATUS_FLOW.length}
                  </span>
                </div>
                <div className="mt-8">
                  <div className="flex items-start">
                    {STATUS_FLOW.map((status, index) => {
                      const done = index <= currentIndex;
                      const active = index === currentIndex;
                      const Icon = STATUS_ICONS[status] || FiClock;
                      return (
                        <div key={status} className="flex flex-1 flex-col items-center text-center">
                          <div className="flex w-full items-center">
                            <span
                              className={cn(
                                'h-1 flex-1 rounded-full transition',
                                index === 0
                                  ? 'bg-transparent'
                                  : done
                                    ? 'bg-forest-700'
                                    : 'bg-forest-900/10'
                              )}
                            />
                            <span
                              className={cn(
                                'relative grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 transition',
                                done
                                  ? 'border-forest-800 bg-forest-800 text-cream-50'
                                  : 'border-forest-900/15 bg-white text-charcoal-300',
                                active && 'ring-4 ring-gold-300/50'
                              )}
                            >
                              {active && (
                                <span className="absolute inset-0 animate-ping rounded-full bg-gold-400/30" />
                              )}
                              <Icon
                                className={cn('relative h-4 w-4', active && 'text-gold-300')}
                              />
                            </span>
                            <span
                              className={cn(
                                'h-1 flex-1 rounded-full transition',
                                index === STATUS_FLOW.length - 1
                                  ? 'bg-transparent'
                                  : done
                                    ? 'bg-forest-700'
                                    : 'bg-forest-900/10'
                              )}
                            />
                          </div>
                          <span
                            className={cn(
                              'mt-2.5 hidden max-w-[68px] text-[11px] font-medium leading-tight sm:block',
                              done ? 'text-forest-900' : 'text-charcoal-400'
                            )}
                          >
                            {STATUS_META[status].label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-4 text-center text-sm font-medium text-forest-900 sm:hidden">
                    Status: {STATUS_META[order.status]?.label}
                  </p>
                </div>
              </div>
            )}

            {/* Details */}
            <div className="card p-6 sm:p-8">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-forest-900">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-cream-100 text-gold-600">
                      <FiUser className="h-4 w-4" />
                    </span>
                    Customer
                  </h3>
                  <div className="mt-3 space-y-1.5 text-sm text-charcoal-600">
                    <p className="font-medium text-forest-900">{order.customerName}</p>
                    <p className="flex items-center gap-2">
                      <FiPhone className="h-4 w-4 shrink-0 text-gold-600" />
                      {order.customerPhone}
                    </p>
                    {isDelivery && order.deliveryAddress ? (
                      <p className="flex items-start gap-2">
                        <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                        <span>{order.deliveryAddress}</span>
                      </p>
                    ) : (
                      <p className="flex items-start gap-2">
                        <FiShoppingBag className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                        <span>Pickup at the restaurant</span>
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-forest-900">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-cream-100 text-gold-600">
                      {isDelivery ? <FiTruck className="h-4 w-4" /> : <FiShoppingBag className="h-4 w-4" />}
                    </span>
                    {isDelivery ? 'Delivery order' : 'Pickup order'}
                  </h3>
                  <div className="mt-3 space-y-1.5 text-sm text-charcoal-600">
                    <p className="flex items-center gap-2">
                      <FiCreditCard className="h-4 w-4 shrink-0 text-gold-600" />
                      {PAYMENT_META[order.paymentMethod] || order.paymentMethod}
                    </p>
                    <p className="text-xs text-charcoal-400">
                      {isDelivery ? 'Pay in cash upon delivery.' : 'Pay in cash when you pick up.'}
                    </p>
                    {order.notes && (
                      <p className="rounded-xl bg-cream-100 px-3 py-2 text-xs">
                        <span className="font-semibold text-forest-900">Note:</span> {order.notes}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-forest-900/10 px-6 py-4">
                <div className="flex items-center gap-2">
                  <FiPackage className="h-5 w-5 text-gold-600" />
                  <h2 className="font-display text-lg font-semibold text-forest-900">
                    Order items
                  </h2>
                </div>
                <span className="text-xs font-medium text-charcoal-400">
                  {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <ul className="divide-y divide-forest-900/5">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4 px-6 py-4">
                    <img
                      src={resolveImageUrl(item.food?.imageUrl)}
                      alt={item.name}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-forest-900">{item.name}</p>
                      <p className="text-xs text-charcoal-400">
                        {formatCurrency(item.price)} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-forest-900">
                      {formatCurrency(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between border-t border-forest-900/10 bg-cream-50 px-6 py-4">
                <span className="text-sm font-semibold text-forest-900">Total</span>
                <span className="font-display text-xl font-bold text-gold-600">
                  {formatCurrency(order.total)}
                </span>
              </div>
            </div>
          </div>
        )}

        {!order && !error && (
          <div className="mx-auto mt-8 max-w-3xl rounded-[1.75rem] border border-dashed border-forest-900/15 bg-white/60 px-6 py-16 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cream-100 text-forest-800/50">
              <FiPackage className="h-8 w-8" />
            </span>
            <p className="mt-4 font-display text-lg font-semibold text-forest-900">
              Your order status will appear here
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-charcoal-500">
              Submit the form above with your order number and phone number to follow your order
              from the kitchen to your door.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
