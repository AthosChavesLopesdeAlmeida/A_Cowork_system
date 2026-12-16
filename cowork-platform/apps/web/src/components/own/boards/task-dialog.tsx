// task-dialog.tsx
'use client';

import { useState, type FormEvent } from 'react';
import type { Task, TaskPriority } from '@cowork/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { CheckIcon } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import { getErrorMessage, getFieldErrors } from '@/lib/client';
import { toDateInputValue } from '@/lib/format';
import { useDeleteTask, useToggleCompletion, useUpdateTask, type TaskPatch } from '@/lib/queries/tasks';
import { cn } from '@/lib/utils';
import { CommentsSection } from './comment-section';
import { DueDateChip, PRIORITY_LABEL, PriorityBadge } from './task-meta';

type Props = {
  boardId: string;
  task: Task;
  columnName: string;
  canManage: boolean;
  currentUserId: string;
  onClose: () => void;
};

export function TaskDialog({ columnName, onClose, ...rest }: Props) {
  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title="Detalhes da tarefa"
      description={
        <>
          Na coluna <strong>{columnName}</strong>
        </>
      }
    >
      <TaskDetails onClose={onClose} {...rest} />
    </Dialog>
  );
}

function TaskDetails({ boardId, task, canManage, currentUserId, onClose }: Omit<Props, 'columnName'>) {
  const update = useUpdateTask(boardId);
  const remove = useDeleteTask(boardId);
  const toggle = useToggleCompletion(boardId);
  const toast = useToast();

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [dueDate, setDueDate] = useState(toDateInputValue(task.dueDate));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const done = Boolean(task.completedAt);
  const dirty =
    title.trim() !== task.title ||
    description.trim() !== (task.description ?? '') ||
    priority !== task.priority ||
    dueDate !== toDateInputValue(task.dueDate);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextTitle = title.trim();
    if (!nextTitle) {
      setErrors({ title: 'Informe o título da tarefa.' });
      return;
    }
    setErrors({});

    // Só envia o que mudou. Descrição e data vazias viram null (limpam o campo).
    const patch: TaskPatch = {};
    if (nextTitle !== task.title) patch.title = nextTitle;
    const nextDescription = description.trim();
    if (nextDescription !== (task.description ?? '')) {
      patch.description = nextDescription === '' ? null : nextDescription;
    }
    if (priority !== task.priority) patch.priority = priority;
    if (dueDate !== toDateInputValue(task.dueDate)) patch.dueDate = dueDate === '' ? null : dueDate;

    update.mutate(
      { taskId: task.id, patch },
      {
        onSuccess: () => toast.success('Tarefa atualizada.'),
        onError: (error) => {
          const fieldErrors = getFieldErrors(error);
          if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
          else setFormError(getErrorMessage(error));
        },
      },
    );
  }

  function handleDelete() {
    setDeleteError(null);
    remove.mutate(task.id, {
      onSuccess: () => {
        toast.success('Tarefa excluída.');
        onClose();
      },
      onError: (error) => setDeleteError(getErrorMessage(error)),
    });
  }

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => toggle.mutate({ taskId: task.id, completed: !done })}
        aria-pressed={done}
        className={cn(
          'inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30',
          done
            ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
            : 'border-neutral-300 text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800',
        )}
      >
        <span
          className={cn(
            'grid h-5 w-5 place-items-center rounded-full border',
            done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-neutral-300 text-transparent dark:border-neutral-600',
          )}
        >
          <CheckIcon className="h-3 w-3" />
        </span>
        {done ? 'Concluída. Clique para reabrir' : 'Marcar como concluída'}
      </button>

      {canManage ? (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {formError && <Alert tone="error">{formError}</Alert>}

          <Field label="Título" error={errors.title}>
            {(field) => (
              <Input
                {...field}
                data-autofocus
                maxLength={200}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            )}
          </Field>

          <Field label="Descrição" error={errors.description}>
            {(field) => (
              <Textarea
                {...field}
                placeholder="Detalhes, links, critérios de aceite..."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            )}
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Prioridade" error={errors.priority}>
              {(field) => (
                <Select {...field} value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)}>
                  <option value="low">{PRIORITY_LABEL.low}</option>
                  <option value="medium">{PRIORITY_LABEL.medium}</option>
                  <option value="high">{PRIORITY_LABEL.high}</option>
                </Select>
              )}
            </Field>

            <Field label="Data de entrega" error={errors.dueDate}>
              {(field) => (
                <Input
                  {...field}
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  className="scheme-light dark:scheme-dark"
                />
              )}
            </Field>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Button
              variant="ghost"
              onClick={() => {
                setDeleteError(null);
                setConfirmingDelete(true);
              }}
              className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              Excluir tarefa
            </Button>
            <Button type="submit" loading={update.isPending} disabled={!dirty}>
              Salvar alterações
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold break-words">{task.title}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={task.priority} />
            {task.dueDate && <DueDateChip dueDate={task.dueDate} done={done} />}
          </div>
          <p className="text-sm break-words whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">
            {task.description ?? <span className="text-neutral-500">Sem descrição.</span>}
          </p>
        </div>
      )}

      <hr className="border-neutral-200 dark:border-neutral-800" />

      <CommentsSection taskId={task.id} canModerate={canManage} currentUserId={currentUserId} />

      <ConfirmDialog
        open={confirmingDelete}
        onClose={() => setConfirmingDelete(false)}
        onConfirm={handleDelete}
        title="Excluir tarefa"
        description={
          <>
            A tarefa <strong>{task.title}</strong> e os comentários dela serão apagados. Não dá para desfazer.
          </>
        }
        confirmLabel="Excluir tarefa"
        loading={remove.isPending}
        error={deleteError}
      />
    </div>
  );
}