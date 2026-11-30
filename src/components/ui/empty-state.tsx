import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  ctaHref,
  onCtaClick,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'p-8 sm:p-10 text-center rounded-xl bg-white border border-dashed border-slate-200 flex flex-col items-center justify-center',
        className
      )}
    >
      <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-sm sm:text-base font-semibold text-slate-900">
        {title}
      </h3>
      <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-md">
        {description}
      </p>
      {ctaLabel && ctaHref && (
        <Link
          href={ctaHref}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors"
        >
          {ctaLabel}
        </Link>
      )}
      {ctaLabel && !ctaHref && onCtaClick && (
        <button
          type="button"
          onClick={onCtaClick}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors cursor-pointer"
        >
          {ctaLabel}
        </button>
      )}
    </div>
  );
}
