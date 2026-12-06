import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiTruck,
  FiShoppingBag,
  FiUser,
  FiPhone,
  FiMail,
  FiMapPin,
  FiFileText,
  FiCheckCircle,
  FiAlertCircle,
  FiLock,
} from 'react-icons/fi';
import { orderApi } from '../services';
import { extractError } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatCurrency, resolveImageUrl, cn } from '../utils/format';
import { DELIVERY_FEE } from '../utils/constants';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';

const Checkout = () => {
  usePageTitle('Checkout');
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: user?.name || '',
    customerPhone: user?.phone || '',
    customerEmail: user?.email || '',
    orderType: 'DELIVERY',
    deliveryAddress: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const deliveryFee = form.orderType === 'DELIVERY' ? DELIVERY_FEE : 0;
  const total = useMemo(
    () => Number((subtotal + deliveryFee).toFixed(2)),
    [subtotal, deliveryFee]
  );

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const errors = {};
    if (form.customerName.trim().length < 2) errors.customerName = 'Please enter your full name';
    if (form.customerPhone.trim().length < 6) errors.customerPhone = 'Please enter a valid phone number';
    if (form.orderType === 'DELIVERY' && form.deliveryAddress.trim().length < 5) {
      errors.deliveryAddress = 'Please enter your delivery address';
    }
    if (form.customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail)) {
      errors.customerEmail = 'Please enter a valid email address';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((item) => ({ foodId: item.foodId, quantity: item.quantity })),
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        customerEmail: form.customerEmail.trim() || undefined,
        orderType: form.orderType,
        deliveryAddress: form.orderType === 'DELIVERY' ? form.deliveryAddress.trim() : '',
        notes: form.notes.trim() || undefined,
      };
      const { data } = await orderApi.create(payload);
      clearCart();
      success('Order placed successfully!');
      navigate('/order-confirmation', { state: { order: data.data }, replace: true });
    } catch (err) {
      const message = extractError(err);
      setError(message);
      toastError(message);
      const details = err?.response?.data?.details;
      if (Array.isArray(details)) {
        const mapped = {};
        details.forEach((detail) => {
          if (detail.field) mapped[detail.field] = detail.message;
        });
        setFieldErrors(mapped);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={FiShoppingBag}
          title="Nothing to check out"
          description="Your cart is empty. Add some dishes from our menu before checking out."
          actionLabel="Browse the Menu"
          actionTo="/menu"
        />
      </div>
    );
  }

  const inputClass = (field) => cn('input', fieldErrors[field] && 'input-error');

  return (
    <div className="container-app py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-forest-900 sm:text-4xl">Checkout</h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Complete your details and we will take care of the rest.
          </p>
        </div>
        <Link to="/cart" className="btn-ghost btn-sm hidden sm:inline-flex">
          Back to Cart
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          {error && (
            <div className="flex items-start gap-3 rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-700">
              <FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Order type */}
          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold text-forest-900">
              1. How would you like your order?
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                {
                  value: 'DELIVERY',
                  icon: FiTruck,
                  title: 'Delivery',
                  text: `Straight to your door Â· +${formatCurrency(DELIVERY_FEE)}`,
                },
                {
                  value: 'PICKUP',
                  icon: FiShoppingBag,
                  title: 'Pickup',
                  text: 'Collect from the restaurant Â· Free',
                },
              ].map((option) => {
                const Icon = option.icon;
                const active = form.orderType === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => update('orderType', option.value)}
                    className={cn(
                      'flex items-start gap-3 rounded-2xl border p-4 text-left transition',
                      active
                        ? 'border-forest-800 bg-forest-800/5 ring-2 ring-gold-300'
                        : 'border-forest-900/10 hover:border-forest-800/30'
                    )}
                  >
                    <span
                      className={cn(
                        'grid h-11 w-11 shrink-0 place-items-center rounded-xl',
                        active ? 'bg-forest-800 text-cream-50' : 'bg-forest-800/10 text-forest-800'
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="flex items-center gap-2 font-semibold text-forest-900">
                        {option.title}
                        {active && <FiCheckCircle className="h-4 w-4 text-gold-500" />}
                      </span>
                      <span className="mt-0.5 block text-xs text-charcoal-500">{option.text}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Contact info */}
          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold text-forest-900">2. Your details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="customerName" className="label">
                  Full name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                  <input
                    id="customerName"
                    type="text"
                    className={cn(inputClass('customerName'), 'pl-11')}
                    placeholder="e.g. Amina Yusuf"
                    value={form.customerName}
                    onChange={(event) => update('customerName', event.target.value)}
                    autoComplete="name"
                  />
                </div>
                {fieldErrors.customerName && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="customerPhone" className="label">
                  Phone number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FiPhone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                  <input
                    id="customerPhone"
                    type="tel"
                    className={cn(inputClass('customerPhone'), 'pl-11')}
                    placeholder="+1 555 010 2030"
                    value={form.customerPhone}
                    onChange={(event) => update('customerPhone', event.target.value)}
                    autoComplete="tel"
                  />
                </div>
                {fieldErrors.customerPhone && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.customerPhone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="customerEmail" className="label">
                  Email <span className="font-normal text-charcoal-400">(optional)</span>
                </label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                  <input
                    id="customerEmail"
                    type="email"
                    className={cn(inputClass('customerEmail'), 'pl-11')}
                    placeholder="you@example.com"
                    value={form.customerEmail}
                    onChange={(event) => update('customerEmail', event.target.value)}
                    autoComplete="email"
                  />
                </div>
                {fieldErrors.customerEmail && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.customerEmail}</p>
                )}
              </div>

              {form.orderType === 'DELIVERY' && (
                <div className="sm:col-span-2">
                  <label htmlFor="deliveryAddress" className="label">
                    Delivery address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FiMapPin className="absolute left-4 top-3.5 h-4 w-4 text-charcoal-400" />
                    <textarea
                      id="deliveryAddress"
                      rows={2}
                      className={cn(inputClass('deliveryAddress'), 'pl-11')}
                      placeholder="Street address, apartment, area"
                      value={form.deliveryAddress}
                      onChange={(event) => update('deliveryAddress', event.target.value)}
                      autoComplete="street-address"
                    />
                  </div>
                  {fieldErrors.deliveryAddress && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.deliveryAddress}</p>
                  )}
                </div>
              )}

              <div className="sm:col-span-2">
                <label htmlFor="notes" className="label">
                  Order notes <span className="font-normal text-charcoal-400">(optional)</span>
                </label>
                <div className="relative">
                  <FiFileText className="absolute left-4 top-3.5 h-4 w-4 text-charcoal-400" />
                  <textarea
                    id="notes"
                    rows={3}
                    className={cn(inputClass('notes'), 'pl-11')}
                    placeholder="Allergies, special requests, delivery instructions..."
                    value={form.notes}
                    onChange={(event) => update('notes', event.target.value)}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Payment */}
          <section className="card p-6">
            <h2 className="font-display text-xl font-semibold text-forest-900">3. Payment</h2>
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-forest-900/10 bg-cream-50 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-500 text-forest-950">
                <FiLock className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold text-forest-900">
                  {form.orderType === 'DELIVERY' ? 'Cash on Delivery' : 'Pay at Pickup'}
                </p>
                <p className="mt-0.5 text-sm text-charcoal-500">
                  Pay in cash when you receive your order. No online payment is required for this
                  order.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-3xl border border-forest-900/5 bg-white p-6 shadow-card lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-semibold text-forest-900">Order Summary</h2>
          <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.foodId} className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <img
                    src={resolveImageUrl(item.imageUrl)}
                    alt={item.name}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-forest-800 px-1 text-[10px] font-bold text-cream-50">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="line-clamp-1 text-sm font-medium text-forest-900">{item.name}</p>
                  <p className="text-xs text-charcoal-400">{formatCurrency(item.price)} each</p>
                </div>
                <span className="text-sm font-semibold text-forest-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2.5 border-t border-forest-900/10 pt-4 text-sm">
            <div className="flex justify-between text-charcoal-600">
              <span>Subtotal</span>
              <span className="font-semibold text-forest-900">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-charcoal-600">
              <span>{form.orderType === 'DELIVERY' ? 'Delivery fee' : 'Pickup'}</span>
              <span className="font-semibold text-forest-900">
                {deliveryFee ? formatCurrency(deliveryFee) : 'Free'}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-forest-900/10 pt-3">
              <span className="text-base font-semibold text-forest-900">Total</span>
              <span className="font-display text-2xl font-bold text-gold-600">
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary mt-5 w-full py-4">
            {submitting ? (
              <>
                <Spinner className="h-5 w-5" /> Placing order...
              </>
            ) : (
              <>
                Place Order <FiCheckCircle className="h-5 w-5" />
              </>
            )}
          </button>
          <p className="mt-3 text-center text-xs text-charcoal-400">
            By placing this order you agree to our terms of service.
          </p>
        </aside>
      </form>
    </div>
  );
};

export default Checkout;

