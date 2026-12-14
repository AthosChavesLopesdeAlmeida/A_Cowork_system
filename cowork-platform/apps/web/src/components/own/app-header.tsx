// apps/web/src/components/own/app-header.tsx
'use client';

import Link from 'next/link';
import type { PublicUser } from '@cowork/shared';
import { useLogout } from '@/lib/queries/auth';

export function AppHeader({ user }: { user: PublicUser }) {
  const logout = useLogout();

  return (
    <header className="border-b border-neutral-200 dark:border-neutral-800">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4">
        <Link href="/boards" className="font-semibold">
          Cowork
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {/* Vira um link para /account quando essa página existir */}
          <span className="text-neutral-600 dark:text-neutral-400">{user.name}</span>
          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            {logout.isPending ? 'Leaving...' : 'Leave'}
          </button>
        </div>
      </div>
    </header>
  );
}