// task-card.tsx
'use client';

import type { ReactNode } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '@cowork/shared';
import { CheckIcon, GripIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import { DueDateChip, PriorityBadge } from './task-meta';

type ViewProps = {
  task: Task;
  onOpen?: (taskId: string) => void;
  onToggle?: (task: Task) => void;
  handle?: ReactNode;
  overlay?: boolean;
};

// Aparência do card, sem lógica de arraste (também usada no DragOverlay)
export function TaskCardView({ task, onOpen, onToggle, handle, overlay }: ViewProps) {
  const done = Boolean(task.completedAt);

  return (
    <article
      className={cn(
        'group rounded-xl border border-neutral-200 bg-white p-3 shadow-xs transition hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900',
        overlay && 'rotate-2 cursor-grabbing shadow-2xl ring-2 ring-indigo-500/40',
      )}
    >
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={() => onToggle?.(task)}
          aria-pressed={done}
          aria-label={`${done ? 'Reabrir' : 'Concluir'} a tarefa: ${task.title}`}
          className={cn(
            'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30',
            done
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : 'border-neutral-300 text-transparent hover:border-emerald-500 dark:border-neutral-600',
          )}
        >
          <CheckIcon className="h-3 w-3" />
        </button>

        <button
          type="button"
          onClick={() => onOpen?.(task.id)}
          className={cn(
            'min-w-0 flex-1 rounded text-left text-sm font-medium break-words text-neutral-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 dark:text-neutral-100',
            done && 'text-neutral-400 line-through dark:text-neutral-500',
          )}
        >
          {task.title}
        </button>

        {handle}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-7">
        <PriorityBadge priority={task.priority} />
        {task.dueDate && <DueDateChip dueDate={task.dueDate} done={done} />}
      </div>
    </article>
  );
}

type SortableProps = {
  task: Task;
  canDrag: boolean;
  onOpen: (taskId: string) => void;
  onToggle: (task: Task) => void;
};

export function SortableTaskCard({ task, canDrag, onOpen, onToggle }: SortableProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id, data: { type: 'task' }, disabled: !canDrag });

  const handle = canDrag ? (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      aria-label={`Mover a tarefa: ${task.title}`}
      className="-mr-1 grid h-6 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-md text-neutral-400 opacity-0 transition group-hover:opacity-100 hover:bg-neutral-100 hover:text-neutral-600 focus-visible:opacity-100 focus-visible:ring-4 focus-visible:ring-indigo-500/30 focus-visible:outline-none [@media(hover:none)]:opacity-100 dark:hover:bg-neutral-800"
    >
      <GripIcon className="h-4 w-4" />
    </button>
  ) : null;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(isDragging && 'opacity-40')}
    >
      <TaskCardView task={task} onOpen={onOpen} onToggle={onToggle} handle={handle} />
    </div>
  );
}