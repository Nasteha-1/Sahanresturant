import { STATUS_META } from '../utils/constants';
import { cn } from '../utils/format';

const StatusBadge = ({ status, className }) => {
  const meta = STATUS_META[status] || { label: status, tone: 'bg-charcoal-100 text-charcoal-700 border-charcoal-200' };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
        meta.tone,
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
};

export default StatusBadge;
