// task-meta.tsx
import type { TaskPriority } from '@cowork/shared';
import { CalendarIcon } from '@/components/ui/icons';
import { formatDueDate, isOverdue } from '@/lib/format';
import { cn } from '@/lib/utils';

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa',
};

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  high: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-medium', PRIORITY_STYLE[priority])}>
      {PRIORITY_LABEL[priority]}
    </span>
  );
}

export function DueDateChip({ dueDate, done }: { dueDate: string; done: boolean }) {
  const overdue = !done && isOverdue(dueDate);
  return (
    <span
      title={overdue ? 'Atrasada' : 'Data de entrega'}
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium',
        overdue
          ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
          : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
      )}
    >
      <CalendarIcon className="h-3 w-3" />
      {formatDueDate(dueDate)}
    </span>
  );
}