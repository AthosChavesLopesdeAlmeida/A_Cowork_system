// components/own/account/delete-account-dialog.tsx
'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';
import { ApiError, getErrorMessage } from '@/lib/client';
import { useDeleteAccount } from '@/lib/queries/account';

type PendingBoard = { id: string; name: string };

export function DeleteAccountDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Excluir conta"
      description="Sua conta e suas sessões serão apagadas. Esta ação não pode ser desfeita."
    >
      <DeleteAccountForm onClose={onClose} />
    </Dialog>
  );
}

function DeleteAccountForm({ onClose }: { onClose: () => void }) {
  const remove = useDeleteAccount();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pendingBoards, setPendingBoards] = useState<PendingBoard[]>([]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!password) {
      setError('Informe sua senha para confirmar.');
      return;
    }
    setError(null);
    setPendingBoards([]);

    remove.mutate(password, {
      onError: (err) => {
        if (err instanceof ApiError && err.status === 409) {
          // A API devolve os boards em que você ainda é owner
          const body = err.body as { boards?: PendingBoard[] } | null;
          setPendingBoards(body?.boards ?? []);
          setError('Você ainda é owner de boards. Transfira a propriedade ou exclua cada um deles primeiro.');
          return;
        }
        if (err instanceof ApiError && err.status === 403) {
          setError('Senha incorreta.');
          return;
        }
        setError(getErrorMessage(err));
      },
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && <Alert tone="error">{error}</Alert>}

      {pendingBoards.length > 0 && (
        <ul className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 text-sm dark:divide-neutral-800 dark:border-neutral-800">
          {pendingBoards.map((board) => (
            <li key={board.id} className="flex items-center justify-between gap-3 p-3">
              <span className="truncate font-medium">{board.name}</span>
              <Link
                href={`/boards/${board.id}/config`}
                className="shrink-0 text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Abrir configurações
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Field label="Confirme com a sua senha">
        {(field) => (
          <PasswordInput
            {...field}
            data-autofocus
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError(null);
            }}
          />
        )}
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose} disabled={remove.isPending}>
          Cancelar
        </Button>
        <Button type="submit" variant="danger" loading={remove.isPending}>
          Excluir minha conta
        </Button>
      </div>
    </form>
  );
}