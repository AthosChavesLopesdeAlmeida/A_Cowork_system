// components/own/realtime/online-users.tsx
'use client';

import { useMe } from '@/lib/queries/auth';
import { cn } from '@/lib/utils';
import { Avatar } from '../avatar';
import { useBoardRealtime, type ConnectionStatus } from './board-realtime-provider';

const MAX_VISIBLE = 5;

const STATUS: Record<ConnectionStatus, { label: string; dot: string }> = {
  online: { label: 'Em tempo real', dot: 'bg-emerald-500' },
  connecting: { label: 'Conectando...', dot: 'bg-amber-500 animate-pulse' },
  offline: { label: 'Sem conexão em tempo real. Tentando reconectar...', dot: 'bg-neutral-400' },
};

export function OnlineUsers() {
  const { status, online } = useBoardRealtime();
  const { data: me } = useMe();

  const visible = online.slice(0, MAX_VISIBLE);
  const extra = online.length - visible.length;
  const names = online.map((user) => (user.id === me?.id ? `${user.name} (você)` : user.name)).join(', ');

  return (
    <div className="flex items-center gap-2.5">
      {visible.length > 0 && (
        <ul className="flex -space-x-2" aria-label={`Online agora: ${names}`}>
          {visible.map((user) => (
            <li key={user.id} title={user.id === me?.id ? `${user.name} (você)` : user.name}>
              <Avatar name={user.name} className="h-8 w-8 border-2 border-white text-xs dark:border-neutral-950" />
            </li>
          ))}
          {extra > 0 && (
            <li
              title={names}
              className="grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-neutral-200 text-xs font-medium text-neutral-700 dark:border-neutral-950 dark:bg-neutral-800 dark:text-neutral-200"
            >
              +{extra}
            </li>
          )}
        </ul>
      )}

      <span
        title={STATUS[status].label}
        role="status"
        className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400"
      >
        <span className={cn('h-2 w-2 rounded-full', STATUS[status].dot)} aria-hidden="true" />
        <span className="hidden sm:inline">
          {status === 'online' ? `${online.length} online` : STATUS[status].label.replace('...', '')}
        </span>
      </span>
    </div>
  );
}