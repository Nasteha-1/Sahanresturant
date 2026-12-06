import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FiCheckCircle,
  FiPackage,
  FiTruck,
  FiShoppingBag,
  FiMapPin,
  FiPrinter,
  FiArrowRight,
} from 'react-icons/fi';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatCurrency, formatDateTime, resolveImageUrl } from '../utils/format';
import { PAYMENT_META } from '../utils/constants';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

const OrderConfirmation = () => {
  usePageTitle('Order Confirmed');
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={FiPackage}
          title="No order to display"
          description="If you have just placed an order, please check your confirmation details via order tracking."
          actionLabel="Track an Order"
          actionTo="/track-order"
        />
      </div>
    );
  }

  const isDelivery = order.orderType === 'DELIVERY';

  return (
    <div className="container-app py-12">
      <div className="mx-auto max-w-3xl">
        <div className="relative overflow-hidden rounded-[2rem] bg-forest-900 p-8 text-center text-cream-50 shadow-card sm:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-500/20 blur-3xl" />
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gold-500 text-forest-950 shadow-gold">
            <FiCheckCircle className="h-10 w-10" />
          </span>
          <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">Thank you, {order.customerName.split(' ')[0]}!</h1>
          <p className="mt-3 text-cream-100/80">
            Your order has been received and is now being processed. We will contact you shortly
            to confirm.
          </p>
          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-white/10 px-6 py-4 backdrop-blur">
            <span className="text-xs font-semibold uppercase tracking-widest text-gold-300">
              Order number
            </span>
            <span className="font-display text-xl font-bold tracking-wider">{order.orderNumber}</span>
            <StatusBadge status={order.status} />
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-forest-900">
              {isDelivery ? <FiTruck className="h-5 w-5 text-gold-600" /> : <FiShoppingBag className="h-5 w-5 text-gold-600" />}
              {isDelivery ? 'Delivery details' : 'Pickup details'}
            </h2>
            <div className="mt-4 space-y-2 text-sm text-charcoal-600">
              <p className="font-semibold text-forest-900">{order.customerName}</p>
              <p>{order.customerPhone}</p>
              {order.customerEmail && <p>{order.customerEmail}</p>}
              {isDelivery && order.deliveryAddress && (
                <p className="flex items-start gap-2">
                  <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                  {order.deliveryAddress}
                </p>
              )}
              <p className="text-xs text-charcoal-400">Placed {formatDateTime(order.createdAt)}</p>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold text-forest-900">Payment</h2>
            <div className="mt-4 space-y-2 text-sm text-charcoal-600">
              <p>{PAYMENT_META[order.paymentMethod] || order.paymentMethod}</p>
              <p>{isDelivery ? 'Pay in cash upon delivery.' : 'Pay in cash when you pick up.'}</p>
              {order.notes && (
                <p className="rounded-xl bg-cream-100 px-3 py-2 text-xs">
                  <span className="font-semibold">Notes:</span> {order.notes}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="card mt-6 overflow-hidden">
          <div className="border-b border-forest-900/10 px-6 py-4">
            <h2 className="font-display text-lg font-semibold text-forest-900">Your items</h2>
          </div>
          <ul className="divide-y divide-forest-900/5">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 px-6 py-4">
                <img
                  src={resolveImageUrl(item.food?.imageUrl || item.imageUrl)}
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
          <div className="space-y-2 border-t border-forest-900/10 bg-cream-50 px-6 py-4 text-sm">
            <div className="flex justify-between text-charcoal-600">
              <span>Subtotal</span>
              <span className="font-semibold text-forest-900">{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-charcoal-600">
              <span>Delivery fee</span>
              <span className="font-semibold text-forest-900">
                {Number(order.deliveryFee) > 0 ? formatCurrency(order.deliveryFee) : 'Free'}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-forest-900/10 pt-2">
              <span className="text-base font-semibold text-forest-900">Total</span>
              <span className="font-display text-2xl font-bold text-gold-600">
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              navigate(
                `/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}&phone=${encodeURIComponent(order.customerPhone)}`
              )
            }
            className="btn-primary flex-1 py-3.5"
          >
            <FiPackage className="h-5 w-5" /> Track This Order
          </button>
          <Link to="/menu" className="btn-outline flex-1 py-3.5 text-center">
            Order Again <FiArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-ghost justify-center"
            aria-label="Print receipt"
          >
            <FiPrinter className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
