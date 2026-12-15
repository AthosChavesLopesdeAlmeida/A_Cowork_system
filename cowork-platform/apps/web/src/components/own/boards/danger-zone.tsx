// components/own/boards/danger-zone.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Board } from '@cowork/shared';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { getErrorMessage } from '@/lib/client';
import { permissions } from '@/lib/permissions';
import { useDeleteBoard } from '@/lib/queries/boards';
import { SettingsCard } from '../settings-card';
import { LeaveBoardButton } from './leave-board-button';

export function DangerZone({ board }: { board: Board }) {
  const can = permissions(board.role);
  const router = useRouter();
  const remove = useDeleteBoard(board.id);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleDelete() {
    setError(null);
    remove.mutate(undefined, {
      onSuccess: () => router.replace('/boards'),
      onError: (err) => setError(getErrorMessage(err)),
    });
  }

  return (
    <SettingsCard tone="danger" title="Zona de perigo">
      {can.isOwner ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-md">
            <p className="font-medium">Excluir este board</p>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              Apaga colunas, tarefas, comentários e participantes. Não dá para desfazer. Para sair sem apagar,
              transfira a propriedade para outro membro.
            </p>
          </div>
          <Button
            variant="danger"
            onClick={() => {
              setError(null);
              setOpen(true);
            }}
          >
            Excluir board
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-md">
            <p className="font-medium">Sair deste board</p>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              Você perde o acesso. Os seus comentários continuam nas tarefas.
            </p>
          </div>
          <LeaveBoardButton boardId={board.id} boardName={board.name} />
        </div>
      )}

      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleDelete}
        title="Excluir board"
        description={
          <>
            Todo o conteúdo de <strong>{board.name}</strong> será apagado para todos os participantes.
          </>
        }
        confirmLabel="Excluir definitivamente"
        confirmText={board.name}
        loading={remove.isPending}
        error={error}
      />
    </SettingsCard>
  );
}