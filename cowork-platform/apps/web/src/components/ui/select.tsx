// components/ui/select.tsx
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDownIcon } from './icons';

export type SelectProps = ComponentProps<'select'> & { invalid?: boolean; compact?: boolean };

export function Select({ invalid, compact, className, children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        aria-invalid={invalid || undefined}
        className={cn(
          'w-full appearance-none rounded-lg border border-neutral-300 bg-white pr-9 pl-3.5 text-sm text-neutral-900 shadow-xs transition focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100',
          compact ? 'h-9' : 'h-11',
          invalid && 'border-red-500 dark:border-red-500',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
    </div>
  );
}