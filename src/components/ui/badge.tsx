import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BadgeVariant = 'default' | 'neutral' | 'warning' | 'danger' | 'info';

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: 'border-outline-variant bg-secondary-container/70 text-primary',
  neutral: 'border-outline-variant bg-surface-low text-on-surface-variant',
  warning: 'border-amber-300 bg-amber-50 text-amber-900',
  danger: 'border-red-200 bg-error-container text-on-error-container',
  info: 'border-sky-200 bg-sky-50 text-sky-900',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

/** Compact status pill with WCAG-safe contrast. */
export function Badge({ variant = 'default', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        BADGE_VARIANTS[variant],
        className
      )}
      {...props}
    />
  );
}
