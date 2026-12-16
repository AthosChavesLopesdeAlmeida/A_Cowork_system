// add-task-composer.tsx
'use client';

import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/toast';
import { getErrorMessage } from '@/lib/client';
import { useCreateTask } from '@/lib/queries/tasks';

// Cria uma tarefa só com o título. O resto se edita depois, no dialog.
export function AddTaskComposer({ boardId, columnId }: { boardId: string; columnId: string }) {
  const create = useCreateTask(boardId);
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = title.trim();
    if (!value) return;
    create.mutate(
      { columnId, title: value },
      {
        onSuccess: () => setTitle(''), // continua aberto para adicionar a próxima
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setOpen(false);
      setTitle('');
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-neutral-500 transition hover:bg-neutral-200/60 hover:text-neutral-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
      >
        <PlusIcon className="h-4 w-4" />
        Adicionar tarefa
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <Input
        autoFocus
        aria-label="Título da nova tarefa"
        placeholder="Título da tarefa"
        maxLength={200}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={handleKeyDown}
        className="h-10"
      />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" loading={create.isPending}>
          Adicionar
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setOpen(false);
            setTitle('');
          }}
        >
          Fechar
        </Button>
      </div>
    </form>
  );
}