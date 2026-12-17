// components/own/boards/board-header.tsx
import Link from 'next/link';
import type { Board } from '@cowork/shared';
import { buttonStyles } from '@/components/ui/button';
import { ArrowLeftIcon, SettingsIcon } from '@/components/ui/icons';
import { permissions } from '@/lib/permissions';
import { OnlineUsers } from '@/components/own/realtime/online-users';
import { RoleBadge } from '../role-badge';
import { LeaveBoardButton } from './leave-board-button';

export function BoardHeader({ board }: { board: Board }) {
  const can = permissions(board.role);

  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <Link
          href="/boards"
          className="inline-flex items-center gap-1.5 text-sm text-neutral-500 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Boards
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{board.name}</h1>
          <RoleBadge role={board.role} />
        </div>
        {board.description && (
          <p className="mt-1 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">{board.description}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <OnlineUsers />
        {can.canOpenConfig && (
          <Link href={`/boards/${board.id}/config`} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
            <SettingsIcon className="h-4 w-4" />
            Configurações
          </Link>
        )}
        {can.canLeave && <LeaveBoardButton boardId={board.id} boardName={board.name} />}
      </div>
    </div>
  );
}