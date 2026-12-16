// app/(protected)/boards/[id]/config/page.tsx
'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeftIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { BoardSettingsForm } from '@/components/own/boards/board-settings-form';
import { DangerZone } from '@/components/own/boards/danger-zone';
import { MembersPanel } from '@/components/own/boards/members-panel';
import { PageContainer } from '@/components/own/page-container';
import { ErrorState, NotFoundState } from '@/components/own/query-state';
import { RoleBadge } from '@/components/own/role-badge';
import { SettingsCard } from '@/components/own/settings-card';
import { ApiError } from '@/lib/client';
import { permissions } from '@/lib/permissions';
import { useMe } from '@/lib/queries/auth';
import { useBoard } from '@/lib/queries/boards';

export function BoardConfigPageClient() {
  const { id } = useParams<{ id: string }>();
  const { data: me } = useMe();
  const board = useBoard(id);

  if (board.isPending) {
    return (
      <PageContainer size="narrow">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-6 h-64" />
        <Skeleton className="mt-6 h-64" />
      </PageContainer>
    );
  }

  if (board.isError) {
    return (
      <PageContainer size="narrow">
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

  const data = board.data;

  if (!permissions(data.role).canOpenConfig) {
    return (
      <PageContainer size="narrow">
        <NotFoundState
          title="Sem acesso às configurações"
          text="Apenas o owner e os managers acessam esta página."
          href={`/boards/${data.id}`}
          label="Voltar ao board"
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer size="narrow" className="space-y-6">
      <div>
        <Link
          href={`/boards/${data.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-neutral-500 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          {data.name}
        </Link>
        <div className="mt-2 flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Configurações</h1>
          <RoleBadge role={data.role} />
        </div>
      </div>

      <SettingsCard title="Dados do board" description="Nome e descrição exibidos para todos os participantes.">
        <BoardSettingsForm board={data} />
      </SettingsCard>

      <SettingsCard
        title="Membros"
        description="Quem participa do board e o que cada um pode fazer. Só é possível adicionar quem já tem conta."
      >
        <MembersPanel board={data} currentUserId={me?.id ?? ''} />
      </SettingsCard>

      <DangerZone board={data} />
    </PageContainer>
  );
}