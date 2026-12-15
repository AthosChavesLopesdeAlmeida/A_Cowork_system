// components/own/settings-card.tsx
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function SettingsCard({
  title,
  description,
  tone = 'default',
  children,
}: {
  title: string;
  description?: string;
  tone?: 'default' | 'danger';
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        'rounded-2xl border bg-white p-6 shadow-xs dark:bg-neutral-900',
        tone === 'danger' ? 'border-red-200 dark:border-red-900/60' : 'border-neutral-200 dark:border-neutral-800',
      )}
    >
      <h2 className={cn('text-lg font-semibold', tone === 'danger' && 'text-red-700 dark:text-red-400')}>{title}</h2>
      {description && <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}