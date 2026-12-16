// app/(protected)/boards/[id]/page.tsx
'use client';

import { useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { BoardHeader } from '@/components/own/boards/board-header';
import { BoardView } from './board-view';
import { PageContainer } from '@/components/own/page-container';
import { ErrorState, NotFoundState } from '@/components/own/query-state';
import { ApiError } from '@/lib/client';
import { useBoard } from '@/lib/queries/boards';

export function BoardPageClient() {
  const { id } = useParams<{ id: string }>();
  const board = useBoard(id);

  if (board.isPending) {
    return (
      <PageContainer size="wide">
        <Skeleton className="h-8 w-64" />
        <div className="mt-8 flex gap-4 overflow-hidden">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-72 w-72 shrink-0 rounded-2xl" />
          ))}
        </div>
      </PageContainer>
    );
  }

  if (board.isError) {
    return (
      <PageContainer size="wide">
        {board.error instanceof ApiError && board.error.status === 404 ? (
          <NotFoundState
            title="Board não encontrado"
            text="Ele não existe, foi excluído ou você não participa dele."
            href="/boards"
            label="Voltar aos boards"
          />
        ) : (
          <ErrorState error={board.error} onRetry={() => board.refetch()} />
        )}
      </PageContainer>
    );
  }

  return (
    <PageContainer size="wide">
      <BoardHeader board={board.data} />
      <BoardView board={board.data} />
    </PageContainer>
  );
}