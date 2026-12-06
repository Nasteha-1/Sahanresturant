import { Link } from 'react-router-dom';

const EmptyState = ({ icon: Icon, title, description, actionLabel, actionTo, onAction, children }) => (
  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-forest-900/15 bg-white/60 px-6 py-16 text-center">
    {Icon && (
      <span className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-forest-800/10 text-forest-800">
        <Icon className="h-9 w-9" />
      </span>
    )}
    <h3 className="font-display text-2xl font-semibold text-forest-900">{title}</h3>
    {description && <p className="mt-2 max-w-md text-sm text-charcoal-500">{description}</p>}
    {actionTo && actionLabel && (
      <Link to={actionTo} className="btn-primary mt-6">
        {actionLabel}
      </Link>
    )}
    {onAction && actionLabel && (
      <button type="button" onClick={onAction} className="btn-primary mt-6">
        {actionLabel}
      </button>
    )}
    {children}
  </div>
);

export default EmptyState;
