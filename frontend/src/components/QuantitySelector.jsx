import { FiMinus, FiPlus } from 'react-icons/fi';

const QuantitySelector = ({ value, onChange, min = 1, max = 99, size = 'md' }) => {
  const btn =
    size === 'sm'
      ? 'h-8 w-8'
      : 'h-10 w-10';
  const text = size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <div className="inline-flex items-center rounded-full border border-forest-900/15 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className={`grid ${btn} place-items-center rounded-full text-forest-800 transition hover:bg-forest-800/10 disabled:opacity-40`}
        aria-label="Decrease quantity"
      >
        <FiMinus className="h-4 w-4" />
      </button>
      <span className={`min-w-[2.5rem] text-center font-semibold ${text}`}>{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={`grid ${btn} place-items-center rounded-full text-forest-800 transition hover:bg-forest-800/10 disabled:opacity-40`}
        aria-label="Increase quantity"
      >
        <FiPlus className="h-4 w-4" />
      </button>
    </div>
  );
};

export default QuantitySelector;
