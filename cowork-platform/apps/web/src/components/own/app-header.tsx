// components/own/app-header.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { PublicUser } from '@cowork/shared';
import { Button } from '@/components/ui/button';
import { useLogout } from '@/lib/queries/auth';
import { cn } from '@/lib/utils';
import { Avatar } from './avatar';
import { Logo } from './logo';

export function AppHeader({ user }: { user: PublicUser }) {
  const logout = useLogout();
  const pathname = usePathname();
  const inBoards = pathname.startsWith('/boards');
  const inAccount = pathname.startsWith('/account');

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/80 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/80">
      <div className="mx-auto flex h-14 w-full max-w-[96rem] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/boards" aria-label="Cowork, seus boards">
            <Logo />
          </Link>
          <nav aria-label="Principal">
            <Link
              href="/boards"
              aria-current={inBoards ? 'page' : undefined}
              className={cn(
                'rounded-md px-3 py-2 text-sm font-medium transition',
                inBoards
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white',
              )}
            >
              Boards
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/account"
            aria-current={inAccount ? 'page' : undefined}
            className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <Avatar name={user.name} className="h-8 w-8 text-xs" />
            <span className="hidden max-w-40 truncate text-sm font-medium sm:block">{user.name}</span>
          </Link>
          <Button variant="secondary" size="sm" onClick={() => logout.mutate()} loading={logout.isPending}>
            Sair
          </Button>
        </div>
      </div>
    </header>
  );
}