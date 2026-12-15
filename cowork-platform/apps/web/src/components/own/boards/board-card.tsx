// components/own/boards/board-card.tsx
import Link from 'next/link';
import type { Board } from '@cowork/shared';
import { LayoutIcon } from '@/components/ui/icons';
import { formatDate } from '@/lib/format';
import { RoleBadge } from '../role-badge';

export function BoardCard({ board }: { board: Board }) {
  return (
    <Link
      href={`/boards/${board.id}`}
      className="group flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-indigo-700"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-white">
          <LayoutIcon className="h-5 w-5" />
        </span>
        <RoleBadge role={board.role} />
      </div>
      <h2 className="mt-4 line-clamp-1 text-lg font-semibold">{board.name}</h2>
      <p className="mt-1 line-clamp-2 min-h-10 text-sm text-neutral-600 dark:text-neutral-400">
        {board.description ?? 'Sem descrição'}
      </p>
      <p className="mt-4 text-xs text-neutral-500 dark:text-neutral-500">Criado em {formatDate(board.createdAt)}</p>
    </Link>
  );
}