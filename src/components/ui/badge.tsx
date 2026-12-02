import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BadgeVariant = 'default' | 'neutral' | 'warning' | 'danger' | 'info';

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: 'border-primary/30 bg-primary/10 text-primary',
  neutral: 'border-outline-variant bg-surface-low text-on-surface-variant',
  warning: 'border-clay/40 bg-clay/10 text-clay',
  danger: 'border-error/40 bg-error-container text-on-error-container',
  info: 'border-sky-400/30 bg-sky-500/10 text-sky-200',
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