// apps/web/src/components/own/auth-gate.tsx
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

  // 401: o api-client já está redirecionando para /login, então só mostramos o carregando
  if (isPending || (error instanceof ApiError && error.status === 401)) {
    return <FullScreenMessage>Loading...</FullScreenMessage>;
  }

  // Outro erro (API fora do ar, 500): não é sessão inválida, então permite tentar de novo
  if (error || !user) {
    return (
      <FullScreenMessage>
        <p>{getErrorMessage(error)}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        >
          Try again
        </button>
      </FullScreenMessage>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={user} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}