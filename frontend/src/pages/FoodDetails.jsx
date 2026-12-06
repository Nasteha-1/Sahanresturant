import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiShoppingBag,
  FiCheckCircle,
  FiClock,
  FiTruck,
  FiMinus,
  FiPlus,
  FiAlertCircle,
} from 'react-icons/fi';
import { foodApi } from '../services';
import { useCart } from '../context/CartContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatCurrency, resolveImageUrl, cn, asArray } from '../utils/format';
import FoodCard from '../components/FoodCard';
import { PageLoader } from '../components/Spinner';

const FoodDetails = () => {
  const { id } = useParams();
  const { addItem } = useCart();
  const [food, setFood] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageTitle(food?.name || 'Food Details');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setQuantity(1);
    foodApi
      .get(id)
      .then(async (res) => {
        const data = res.data?.data;
        if (!active) return;
        if (!data) {
          setError('This dish could not be found. It may have been removed from the menu.');
          return;
        }
        setFood(data);
        try {
          const relatedRes = await foodApi.list({ category: data.category?.slug, limit: 4 });
          if (active) {
            setRelated(asArray(relatedRes.data?.data).filter((item) => item.id !== data.id).slice(0, 3));
          }
        } catch {
          /* related is optional */
        }
      })
      .catch(() => {
        if (active) setError('This dish could not be found. It may have been removed from the menu.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PageLoader label="Preparing dish details..." />;

  if (error || !food) {
    return (
      <div className="container-app flex min-h-[60vh] flex-col items-center justify-center text-center">
        <FiAlertCircle className="h-14 w-14 text-red-400" />
        <h1 className="mt-4 font-display text-3xl font-semibold text-forest-900">
          Dish not found
        </h1>
        <p className="mt-2 max-w-md text-sm text-charcoal-500">{error}</p>
        <Link to="/menu" className="btn-primary mt-6">
          <FiArrowLeft className="h-4 w-4" /> Back to Menu
        </Link>
      </div>
    );
  }

  const maxQty = Math.max(1, food.availableQuantity || 0);
  const unavailable = !food.available || food.availableQuantity <= 0;

  return (
    <div className="bg-cream-50">
      <div className="container-app py-8">
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-500 transition hover:text-forest-900"
        >
          <FiArrowLeft className="h-4 w-4" /> Back to Menu
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="relative overflow-hidden rounded-[2rem] shadow-card">
              <img
                src={resolveImageUrl(food.imageUrl)}
                alt={food.name}
                className="h-[24rem] w-full object-cover sm:h-[30rem]"
              />
              <span className="absolute left-5 top-5 rounded-full bg-white/95 px-4 py-1.5 text-sm font-semibold text-forest-800 shadow-sm backdrop-blur">
                {food.category?.name}
              </span>
              {unavailable && (
                <div className="absolute inset-0 grid place-items-center bg-charcoal-950/60">
                  <span className="rounded-full bg-white px-6 py-3 text-sm font-bold uppercase tracking-widest text-charcoal-800">
                    Currently unavailable
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center">
            {food.featured && (
              <span className="eyebrow">
                <span className="h-px w-8 bg-current" /> Chef's Recommendation
              </span>
            )}
            <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-forest-900 sm:text-5xl">
              {food.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <span className="font-display text-3xl font-bold text-gold-600">
                {formatCurrency(food.price)}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
                  unavailable
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-700'
                )}
              >
                <FiCheckCircle className="h-3.5 w-3.5" />
                {unavailable ? 'Out of stock' : 'Available now'}
              </span>
            </div>

            <p className="mt-6 text-base leading-relaxed text-charcoal-600">{food.description}</p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon: FiClock, label: 'Prep time', value: '20–30 min' },
                { icon: FiTruck, label: 'Delivery', value: 'Available' },
                { icon: FiShoppingBag, label: 'Pickup', value: 'Available' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl bg-white p-3 text-center shadow-soft">
                    <Icon className="mx-auto h-5 w-5 text-gold-600" />
                    <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-charcoal-400">
                      {item.label}
                    </p>
                    <p className="text-sm font-semibold text-forest-900">{item.value}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between rounded-2xl border border-forest-900/10 bg-white px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-forest-900">Quantity</p>
                <p className="text-xs text-charcoal-500">
                  {unavailable
                    ? 'Currently unavailable'
                    : `${food.availableQuantity} portion(s) available`}
                </p>
              </div>
              <div className="inline-flex items-center rounded-full border border-forest-900/15">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1 || unavailable}
                  className="grid h-10 w-10 place-items-center rounded-full text-forest-800 transition hover:bg-forest-800/10 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <FiMinus className="h-4 w-4" />
                </button>
                <span className="min-w-[2.5rem] text-center font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(maxQty, value + 1))}
                  disabled={quantity >= maxQty || unavailable}
                  className="grid h-10 w-10 place-items-center rounded-full text-forest-800 transition hover:bg-forest-800/10 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <FiPlus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => addItem(food, quantity)}
                disabled={unavailable}
                className="btn-primary flex-1 py-4"
              >
                <FiShoppingBag className="h-5 w-5" />
                Add to Cart · {formatCurrency(food.price * quantity)}
              </button>
              <Link to="/cart" className="btn-outline py-4 text-center">
                View Cart
              </Link>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="font-display text-2xl font-semibold text-forest-900">
              You might also like
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <FoodCard key={item.id} food={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodDetails;
