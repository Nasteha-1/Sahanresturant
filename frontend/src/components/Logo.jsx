import { Link } from 'react-router-dom';
import { FaUtensils } from 'react-icons/fa';

const Logo = ({ to = '/', light = false, compact = false }) => {
  return (
    <Link to={to} className="group flex items-center gap-3" aria-label="Sahan Restaurant home">
      <span
        className={`grid h-11 w-11 place-items-center rounded-full border transition-transform duration-300 group-hover:rotate-6 ${
          light
            ? 'border-gold-300/60 bg-forest-900/60 text-gold-300'
            : 'border-gold-400/60 bg-forest-800 text-gold-300'
        }`}
      >
        <FaUtensils className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-xl font-bold tracking-[0.18em] ${
            light ? 'text-cream-50' : 'text-forest-900'
          }`}
        >
          SAHAN
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.35em] ${
              light ? 'text-cream-200/80' : 'text-gold-600'
            }`}
          >
            Restaurant
          </span>
        )}
      </span>
    </Link>
  );
};

export default Logo;
