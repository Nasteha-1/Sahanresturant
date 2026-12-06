import { cn } from '../utils/format';

const SectionHeading = ({ eyebrow, title, description, align = 'left', className, light = false }) => (
  <div
    className={cn(
      'max-w-2xl',
      align === 'center' && 'mx-auto text-center',
      align === 'right' && 'ml-auto text-right',
      className
    )}
  >
    {eyebrow && (
      <span className={cn('eyebrow', light && 'text-gold-300')}>
        <span className="h-px w-8 bg-current" />
        {eyebrow}
      </span>
    )}
    <h2 className={cn('section-title mt-3', light && 'text-cream-50')}>{title}</h2>
    {description && (
      <p className={cn('mt-4 text-base leading-relaxed text-charcoal-500', light && 'text-cream-200/80')}>
        {description}
      </p>
    )}
  </div>
);

export default SectionHeading;
