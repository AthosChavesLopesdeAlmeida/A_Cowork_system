// board-column.tsx
'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Column, Task } from '@cowork/shared';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { GripIcon, PencilIcon, TrashIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/toast';
import { getErrorMessage } from '@/lib/client';
import { useDeleteColumn, useRenameColumn } from '@/lib/queries/columns';
import { cn } from '@/lib/utils';
import { AddTaskComposer } from './add-task-composer';
import { SortableTaskCard } from './task-card';

type Props = {
  boardId: string;
  column: Column;
  taskIds: string[];
  tasksById: Map<string, Task>;
  canManage: boolean;
  onOpenTask: (taskId: string) => void;
  onToggleTask: (task: Task) => void;
};

const iconButton =
  'grid h-7 w-7 shrink-0 place-items-center rounded-md text-neutral-400 transition hover:bg-neutral-200/70 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 dark:hover:bg-neutral-800 dark:hover:text-neutral-200';

export function BoardColumn({ boardId, column, taskIds, tasksById, canManage, onOpenTask, onToggleTask }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: column.id, data: { type: 'column' }, disabled: !canManage });

  const rename = useRenameColumn(boardId);
  const remove = useDeleteColumn(boardId);
  const toast = useToast();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(column.name);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const cancelled = useRef(false);

  function startEditing() {
    setName(column.name);
    cancelled.current = false;
    setEditing(true);
  }

  // Enter e Esc só tiram o foco; quem decide é o onBlur, num único caminho
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') event.currentTarget.blur();
    if (event.key === 'Escape') {
      cancelled.current = true;
      event.currentTarget.blur();
    }
  }

  function commitName() {
    const value = name.trim();
    if (cancelled.current || !value || value === column.name) {
      setName(column.name);
      setEditing(false);
      return;
    }
    rename.mutate(
      { columnId: column.id, name: value },
      {
        onSuccess: () => setEditing(false),
        onError: (error) => {
          toast.error(getErrorMessage(error));
          setName(column.name);
          setEditing(false);
        },
      },
    );
  }

  function handleDelete() {
    setDeleteError(null);
    remove.mutate(column.id, {
      onSuccess: () => {
        setDeleting(false);
        toast.success('Coluna excluída.');
      },
      onError: (error) => setDeleteError(getErrorMessage(error)),
    });
  }

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      aria-label={column.name}
      className={cn(
        'flex w-72 shrink-0 flex-col rounded-2xl border border-neutral-200 bg-neutral-100/70 p-3 dark:border-neutral-800 dark:bg-neutral-900/50',
        isDragging && 'opacity-40',
      )}
    >
      <header className="mb-3 flex items-center gap-1">
        {canManage && (
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Mover a coluna ${column.name}`}
            className={cn(iconButton, 'cursor-grab touch-none')}
          >
            <GripIcon className="h-4 w-4" />
          </button>
        )}

        {editing ? (
          <input
            autoFocus
            aria-label="Nome da coluna"
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={commitName}
            className="h-8 min-w-0 flex-1 rounded-md border border-indigo-500 bg-white px-2 text-sm font-semibold ring-4 ring-indigo-500/15 outline-none dark:bg-neutral-900"
          />
        ) : (
          <h2 className="min-w-0 flex-1 truncate px-1 text-sm font-semibold text-neutral-800 dark:text-neutral-100">
            {column.name}
          </h2>
        )}

        <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
          {taskIds.length}
        </span>

        {canManage && !editing && (
          <>
            <button type="button" onClick={startEditing} aria-label={`Renomear a coluna ${column.name}`} className={iconButton}>
              <PencilIcon className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setDeleteError(null);
                setDeleting(true);
              }}
              aria-label={`Excluir a coluna ${column.name}`}
              className={cn(iconButton, 'hover:text-red-600 dark:hover:text-red-400')}
            >
              <TrashIcon className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </header>

      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <ul className="flex min-h-14 flex-col gap-2.5">
          {taskIds.length === 0 && (
            <li className="grid place-items-center rounded-xl border border-dashed border-neutral-300 py-4 text-xs text-neutral-400 dark:border-neutral-700">
              Sem tarefas
            </li>
          )}
          {taskIds.map((id) => {
            const task = tasksById.get(id);
            if (!task) return null;
            return (
              <li key={id}>
                <SortableTaskCard task={task} canDrag={canManage} onOpen={onOpenTask} onToggle={onToggleTask} />
              </li>
            );
          })}
        </ul>
      </SortableContext>

      {canManage && (
        <div className="mt-3">
          <AddTaskComposer boardId={boardId} columnId={column.id} />
        </div>
      )}

      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={handleDelete}
        title="Excluir coluna"
        description={
          <>
            A coluna <strong>{column.name}</strong> e {taskIds.length === 1 ? 'a tarefa' : `as ${taskIds.length} tarefas`}
            {taskIds.length === 0 && ' (nenhuma)'} dela serão apagadas, junto com os comentários. Não dá para desfazer.
          </>
        }
        confirmLabel="Excluir coluna"
        loading={remove.isPending}
        error={deleteError}
      />
    </section>
  );
}

// Versão leve da coluna, usada só no DragOverlay enquanto a coluna é arrastada
export function ColumnPreview({ column, count }: { column: Column; count: number }) {
  return (
    <div className="w-72 rotate-1 rounded-2xl border border-indigo-300 bg-neutral-100 p-3 shadow-2xl ring-2 ring-indigo-500/30 dark:border-indigo-700 dark:bg-neutral-900">
      <div className="flex items-center gap-2">
        <h2 className="min-w-0 flex-1 truncate px-1 text-sm font-semibold">{column.name}</h2>
        <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
          {count}
        </span>
      </div>
      <div className="mt-3 space-y-2" aria-hidden="true">
        {Array.from({ length: Math.min(count, 3) }).map((_, index) => (
          <div key={index} className="h-14 rounded-xl bg-white dark:bg-neutral-800" />
        ))}
      </div>
    </div>
  );
}