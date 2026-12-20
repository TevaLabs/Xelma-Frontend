import type { Tip } from '../../types/education';
import { cn } from '../../lib/utils';

interface TipCardProps {
  tip: Tip;
  className?: string;
}

export const TipCard = ({ tip, className }: TipCardProps) => {
  return (
    <article
      className={cn(
        'glass-card accent-border-teal rounded-2xl p-6',
        className,
      )}
      aria-labelledby={`tip-title-${tip.id}`}
    >
      {tip.category && (
        <span className="inline-block mb-3 text-xs font-semibold uppercase tracking-widest text-cyan-400">
          {tip.category}
        </span>
      )}
      <h3
        id={`tip-title-${tip.id}`}
        className="text-base font-bold text-white mb-2 leading-snug"
      >
        {tip.title || 'Daily Alpha Tip'}
      </h3>
      <p className="text-sm text-gray-300 leading-relaxed">{tip.content}</p>
    </article>
  );
};
