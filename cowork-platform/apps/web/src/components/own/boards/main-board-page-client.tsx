// app/(protected)/boards/page.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LayoutIcon, PlusIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { BoardCard } from '@/components/own/boards/board-card';
import { CreateBoardDialog } from '@/components/own/boards/create-board-dialog';
import { PageContainer } from '@/components/own/page-container';
import { ErrorState } from '@/components/own/query-state';
import { useMe } from '@/lib/queries/auth';
import { useBoards } from '@/lib/queries/boards';

function BoardsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Carregando boards">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-44 rounded-2xl" />
      ))}
    </div>
  );
}

export function MainBoardsPagClient() {
  const { data: user } = useMe();
  const boards = useBoards();
  const [creating, setCreating] = useState(false);

  return (
    <PageContainer>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Seus boards</h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Olá, {user?.name.split(' ')[0]}. Escolha um board ou crie um novo.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <PlusIcon className="h-4 w-4" />
          Novo board
        </Button>
      </div>

      <div className="mt-8">
        {boards.isPending ? (
          <BoardsSkeleton />
        ) : boards.isError ? (
          <ErrorState error={boards.error} onRetry={() => boards.refetch()} />
        ) : boards.data.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 px-6 py-16 text-center dark:border-neutral-700">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
              <LayoutIcon className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-lg font-semibold">Nenhum board por aqui ainda</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-600 dark:text-neutral-400">
              Crie o primeiro board para organizar tarefas com o seu time.
            </p>
            <Button className="mt-6" onClick={() => setCreating(true)}>
              <PlusIcon className="h-4 w-4" />
              Criar meu primeiro board
            </Button>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {boards.data.map((board) => (
              <li key={board.id}>
                <BoardCard board={board} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <CreateBoardDialog open={creating} onClose={() => setCreating(false)} />
    </PageContainer>
  );
}