import { cn } from '../utils/format';

const Spinner = ({ className = 'h-5 w-5', label = 'Loading' }) => (
  <span className="inline-flex items-center gap-2" role="status" aria-label={label}>
    <span
      className={cn(
        'inline-block animate-spin rounded-full border-2 border-current border-t-transparent',
        className
      )}
    />
  </span>
);

export const PageLoader = ({ label = 'Loading...' }) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-forest-800">
    <Spinner className="h-9 w-9" label={label} />
    <p className="text-sm font-medium text-charcoal-500">{label}</p>
  </div>
);

export default Spinner;
