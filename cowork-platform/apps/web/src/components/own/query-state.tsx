// components/own/query-state.tsx
import Link from 'next/link';
import { Button, buttonStyles } from '@/components/ui/button';
import { getErrorMessage } from '@/lib/client';

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900/60 dark:bg-red-950/30">
      <p className="font-medium text-red-800 dark:text-red-200">Não foi possível carregar.</p>
      <p className="mt-1 text-sm text-red-700/80 dark:text-red-300/80">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}

export function NotFoundState({
  title,
  text,
  href,
  label,
}: {
  title: string;
  text: string;
  href: string;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center dark:border-neutral-700">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600 dark:text-neutral-400">{text}</p>
      <Link href={href} className={buttonStyles({ variant: 'secondary', className: 'mt-6' })}>
        {label}
      </Link>
    </div>
  );
}