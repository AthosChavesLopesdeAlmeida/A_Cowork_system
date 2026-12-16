// add-column-composer.tsx
'use client';

import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/toast';
import { getErrorMessage } from '@/lib/client';
import { useCreateColumn } from '@/lib/queries/columns';

export function AddColumnComposer({ boardId }: { boardId: string }) {
  const create = useCreateColumn(boardId);
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');

  function close() {
    setOpen(false);
    setName('');
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = name.trim();
    if (!value) return;
    create.mutate(value, {
      onSuccess: close,
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') close();
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 w-72 shrink-0 items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-300 text-sm font-medium text-neutral-500 transition hover:border-indigo-400 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
      >
        <PlusIcon className="h-4 w-4" />
        Nova coluna
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="w-72 shrink-0 space-y-2 rounded-2xl border border-neutral-200 bg-neutral-100/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/50"
    >
      <Input
        autoFocus
        aria-label="Nome da nova coluna"
        placeholder="Nome da coluna"
        maxLength={120}
        value={name}
        onChange={(event) => setName(event.target.value)}
        onKeyDown={handleKeyDown}
        className="h-10"
      />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" loading={create.isPending}>
          Criar coluna
        </Button>
        <Button size="sm" variant="ghost" onClick={close}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}