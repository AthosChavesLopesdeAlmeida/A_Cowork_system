// components/own/role-badge.tsx
import type { BoardRole } from '@cowork/shared';
import { ROLE_LABEL } from '@/lib/permissions';
import { cn } from '@/lib/utils';

const STYLES: Record<BoardRole, string> = {
  owner: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  manager: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  member: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
};

export function RoleBadge({ role, className }: { role: BoardRole; className?: string }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', STYLES[role], className)}>
      {ROLE_LABEL[role]}
    </span>
  );
}