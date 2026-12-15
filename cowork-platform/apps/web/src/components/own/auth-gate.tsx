// components/own/auth-gate.tsx
'use client';

import type { ReactNode } from 'react';
import { ApiError, getErrorMessage } from '@/lib/client';
import { useMe } from '@/lib/queries/auth';
import { AppHeader } from './app-header';

function FullScreenMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-sm text-neutral-600 dark:text-neutral-400">
      {children}
    </div>
  );
}

export function AuthGate({ children }: { children: ReactNode }) {
  const { data: user, error, isPending, refetch } = useMe();

  // 401: o api-client já está redirecionando para /login
  if (isPending || (error instanceof ApiError && error.status === 401)) {
    return <FullScreenMessage>Carregando...</FullScreenMessage>;
  }

  if (error || !user) {
    return (
      <FullScreenMessage>
        <p>{getErrorMessage(error)}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        >
          Tentar de novo
        </button>
      </FullScreenMessage>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={user} />
      <main className="flex-1">{children}</main>
    </div>
  );
}