import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingBag, FiTrash2, FiArrowRight, FiMinus, FiPlus, FiTruck } from 'react-icons/fi';
import EmptyState from '../components/EmptyState';
import { useCart } from '../context/CartContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatCurrency, resolveImageUrl } from '../utils/format';
import { DELIVERY_FEE } from '../utils/constants';

const Cart = () => {
  usePageTitle('Shopping Cart');
  const { items, subtotal, itemCount, increment, decrement, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={FiShoppingBag}
          title="Your cart is empty"
          description="Looks like you have not added anything yet. Explore our menu and find something delicious."
          actionLabel="Browse the Menu"
          actionTo="/menu"
        />
      </div>
    );
  }

  const total = Number((subtotal + DELIVERY_FEE).toFixed(2));

  return (
    <div className="container-app py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-forest-900 sm:text-4xl">
            Your Cart
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">
            {itemCount} item{itemCount === 1 ? '' : 's'} ready to order
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-500 transition hover:text-red-600"
        >
          <FiTrash2 className="h-4 w-4" /> Clear cart
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.foodId}
              className="flex flex-col gap-4 rounded-3xl border border-forest-900/5 bg-white p-4 shadow-soft sm:flex-row sm:items-center"
            >
              <Link to={`/menu/${item.foodId}`} className="shrink-0">
                <img
                  src={resolveImageUrl(item.imageUrl)}
                  alt={item.name}
                  className="h-24 w-full rounded-2xl object-cover sm:w-28"
                />
              </Link>
              <div className="flex-1">
                <Link
                  to={`/menu/${item.foodId}`}
                  className="font-display text-lg font-semibold text-forest-900 transition hover:text-gold-600"
                >
                  {item.name}
                </Link>
                <p className="mt-0.5 text-sm text-charcoal-500">
                  {formatCurrency(item.price)} each
                </p>
                {item.availableQuantity !== undefined && item.quantity >= item.availableQuantity && (
                  <p className="mt-1 text-xs font-medium text-amber-600">
                    Maximum available quantity reached
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="inline-flex items-center rounded-full border border-forest-900/15">
                  <button
                    type="button"
                    onClick={() => decrement(item.foodId)}
                    className="grid h-9 w-9 place-items-center rounded-full text-forest-800 transition hover:bg-forest-800/10"
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    <FiMinus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[2rem] text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => increment(item.foodId)}
                    disabled={item.quantity >= (item.availableQuantity || 99)}
                    className="grid h-9 w-9 place-items-center rounded-full text-forest-800 transition hover:bg-forest-800/10 disabled:opacity-40"
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    <FiPlus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-display text-lg font-bold text-forest-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem(item.foodId)}
                    className="grid h-9 w-9 place-items-center rounded-full text-charcoal-400 transition hover:bg-red-50 hover:text-red-600"
                    aria-label={`Remove ${item.name} from cart`}
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          <Link
            to="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-forest-800 transition hover:text-gold-600"
          >
            <FiArrowRight className="h-4 w-4 rotate-180" /> Continue shopping
          </Link>
        </div>

        <aside className="h-fit rounded-3xl border border-forest-900/5 bg-white p-6 shadow-card lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-semibold text-forest-900">Order Summary</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-charcoal-600">
              <span>Subtotal ({itemCount} items)</span>
              <span className="font-semibold text-forest-900">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-charcoal-600">
              <span className="inline-flex items-center gap-1.5">
                <FiTruck className="h-4 w-4 text-gold-600" /> Delivery (estimated)
              </span>
              <span className="font-semibold text-forest-900">{formatCurrency(DELIVERY_FEE)}</span>
            </div>
            <p className="rounded-xl bg-cream-100 px-3 py-2 text-xs text-charcoal-500">
              Delivery is free when you choose pickup at checkout.
            </p>
            <div className="border-t border-forest-900/10 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-forest-900">Total</span>
                <span className="font-display text-2xl font-bold text-gold-600">
                  {formatCurrency(total)}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="btn-primary mt-6 w-full py-4"
          >
            Proceed to Checkout <FiArrowRight className="h-4 w-4" />
          </button>
          <p className="mt-4 text-center text-xs text-charcoal-400">
            Cash on delivery or pay at pickup. No online payment required.
          </p>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
