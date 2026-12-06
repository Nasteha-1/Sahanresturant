import { Link } from 'react-router-dom';
import { FiClock, FiPlus } from 'react-icons/fi';
import { formatCurrency, resolveImageUrl } from '../utils/format';
import { useCart } from '../context/CartContext';

const FoodCard = ({ food }) => {
  const { addItem } = useCart();
  const unavailable = !food.available || food.availableQuantity <= 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-forest-900/5 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card">
      <Link to={`/menu/${food.id}`} className="relative block aspect-[4/3] overflow-hidden">
        <img
          src={resolveImageUrl(food.imageUrl)}
          alt={food.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/55 via-transparent to-transparent opacity-70" />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest-800 shadow-sm backdrop-blur">
          {food.category?.name || 'Sahan'}
        </span>
        {food.featured && (
          <span className="absolute right-4 top-4 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-forest-950 shadow-gold">
            Chef's Pick
          </span>
        )}
        {unavailable && (
          <span className="absolute inset-x-0 bottom-0 bg-charcoal-950/80 py-2 text-center text-xs font-semibold uppercase tracking-widest text-cream-50">
            Currently unavailable
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/menu/${food.id}`} className="flex-1">
            <h3 className="font-display text-lg font-semibold leading-snug text-forest-900 transition-colors group-hover:text-gold-600">
              {food.name}
            </h3>
          </Link>
          <span className="whitespace-nowrap font-display text-lg font-bold text-gold-600">
            {formatCurrency(food.price)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-charcoal-500">
          {food.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-400">
            <FiClock className="h-3.5 w-3.5" />
            20–30 min
          </span>
          <button
            type="button"
            onClick={() => addItem(food)}
            disabled={unavailable}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-cream-50 transition-all hover:bg-forest-900 disabled:cursor-not-allowed disabled:bg-charcoal-300"
          >
            <FiPlus className="h-4 w-4" />
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
};

export default FoodCard;
