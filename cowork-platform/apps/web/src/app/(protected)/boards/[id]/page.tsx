// app/(protected)/boards/[id]/page.tsx
'use client';

import { useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { BoardHeader } from '@/components/own/boards/board-header';
import { PageContainer } from '@/components/own/page-container';
import { ErrorState, NotFoundState } from '@/components/own/query-state';
import { ApiError } from '@/lib/client';
import { useBoard } from '@/lib/queries/boards';

export default function BoardPage() {
  const { id } = useParams<{ id: string }>();
  const board = useBoard(id);

  if (board.isPending) {
    return (
      <PageContainer>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-6 h-64" />
      </PageContainer>
    );
  }

  if (board.isError) {
    return (
      <PageContainer>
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
    <PageContainer>
      <BoardHeader board={board.data} />
      {/* O quadro com colunas, tarefas e drag-and-drop entra na etapa 3B */}
      <div className="mt-8 rounded-2xl border border-dashed border-neutral-300 p-12 text-center text-sm text-neutral-500 dark:border-neutral-700">
        As colunas e as tarefas deste board aparecem aqui na próxima etapa.
      </div>
    </PageContainer>
  );
}