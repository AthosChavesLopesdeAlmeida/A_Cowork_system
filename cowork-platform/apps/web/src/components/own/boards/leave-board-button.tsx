// components/own/boards/leave-board-button.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { getErrorMessage } from '@/lib/client';
import { useLeaveBoard } from '@/lib/queries/boards';
import { useMe } from '@/lib/queries/auth';

export function LeaveBoardButton({ boardId, boardName }: { boardId: string; boardName: string }) {
  const router = useRouter();
  const { data: me } = useMe();
  const leave = useLeaveBoard(boardId);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleConfirm() {
    if (!me) return;
    setError(null);
    leave.mutate(me.id, {
      onSuccess: () => router.replace('/boards'),
      onError: (err) => setError(getErrorMessage(err)),
    });
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      >
        Sair do board
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirm}
        title="Sair do board"
        description={
          <>
            Você deixa de ver <strong>{boardName}</strong>. Para voltar, alguém precisa adicionar você de novo.
          </>
        }
        confirmLabel="Sair"
        loading={leave.isPending}
        error={error}
      />
    </>
  );
}