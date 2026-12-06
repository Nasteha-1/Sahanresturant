import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';

const Modal = ({ open, onClose, title, description, children, size = 'md', footer }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-charcoal-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <div
        className={`max-h-[92vh] w-full ${widths[size]} animate-scale-in overflow-y-auto rounded-t-3xl bg-cream-50 shadow-card sm:rounded-3xl`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-forest-900/10 bg-cream-50/95 px-6 py-5 backdrop-blur">
          <div>
            <h2 className="font-display text-xl font-semibold text-forest-900">{title}</h2>
            {description && <p className="mt-1 text-sm text-charcoal-500">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-charcoal-500 transition hover:bg-forest-800/10 hover:text-forest-900"
            aria-label="Close dialog"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && (
          <div className="sticky bottom-0 border-t border-forest-900/10 bg-cream-50/95 px-6 py-4 backdrop-blur">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
