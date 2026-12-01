import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

/** Form input control with 44px minimum touch height and visible focus ring. */
export function Input({ className, type = 'text', ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        'flex min-h-11 w-full rounded-xl border border-outline-variant bg-surface-lowest px-3.5 py-2 text-sm text-on-surface',
        'placeholder:text-outline',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:bg-surface-low disabled:opacity-60',
        className
      )}
      {...props}
    />
  );
}
