// components/own/realtime/board-realtime-provider.tsx
'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import type { PublicUser } from '@cowork/shared';
import { useToast } from '@/components/ui/toast';
// import { api, isOwnMutation } from '@/lib/api-client';
import { api, isOwnMutation } from '@/lib/client';
import { meQueryKey } from '@/lib/queries/auth';
import { boardKeys } from '@/lib/queries/boards';
import { applyBoardEvent, type BoardEvent, type EventContext } from '@/lib/realtime/apply-event';
import {
  BOARD_EVENT_NAMES,
  type Envelope,
  type JoinAck,
  type PresenceUser,
} from '@/lib/realtime/events';
import { getSocket } from '@/lib/realtime/socket';

export type ConnectionStatus = 'connecting' | 'online' | 'offline';
type RealtimeState = { status: ConnectionStatus; online: PresenceUser[] };

const RealtimeContext = createContext<RealtimeState>({ status: 'connecting', online: [] });

// Para a interface: quem está online no board e o estado da conexão
export function useBoardRealtime() {
  return useContext(RealtimeContext);
}

// A key reinicia o estado quando o usuário troca de um board para outro
export function BoardRealtimeProvider({ children }: { children: ReactNode }) {
  const { id } = useParams<{ id: string }>();
  return (
    <RealtimeConnection key={id} boardId={id}>
      {children}
    </RealtimeConnection>
  );
}

function RealtimeConnection({ boardId, children }: { boardId: string; children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const toast = useToast();
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [online, setOnline] = useState<PresenceUser[]>([]);

  useEffect(() => {
    const socket = getSocket();
    let disposed = false;
    let joinedBefore = false;
    let retryTimer: number | undefined;

    function leaveBoard(message: string) {
      toast.error(message);
      void queryClient.invalidateQueries({ queryKey: boardKeys.list() });
      router.replace('/boards');
    }

    const context: EventContext = {
      queryClient,
      boardId,
      getMeId: () => queryClient.getQueryData<PublicUser>(meQueryKey)?.id,
      onRemovedFromBoard: () => leaveBoard('Você não participa mais deste board.'),
      onBoardDeleted: () => leaveBoard('Este board foi excluído.'),
    };

    // Depois de uma reconexão, eventos podem ter sido perdidos: recarrega o que está em cache
    function resync() {
      void queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId) }); // board, membros, colunas e tarefas
      void queryClient.invalidateQueries({ queryKey: ['tasks'] }); // comentários abertos
    }

    function join() {
      socket.emit('board:join', { boardId }, (ack: JoinAck) => {
        if (disposed) return;
        if (!ack.ok) {
          setStatus('offline');
          // Perdi o acesso enquanto estava desconectado
          if (ack.error === 'not_found' && joinedBefore) leaveBoard('Você não participa mais deste board.');
          return;
        }
        setOnline(ack.online);
        setStatus('online');
        if (joinedBefore) resync();
        joinedBefore = true;
      });
    }

    // O servidor recusou ou derrubou a conexão (logout, conta excluída, sessão revogada).
    // Sem sessão, o /me responde 401 e o api-client leva ao login. Com sessão, tenta de novo.
    function checkSessionThenReconnect() {
      api
        .get('/me')
        .then(() => {
          if (!disposed) retryTimer = window.setTimeout(() => socket.connect(), 3000);
        })
        .catch(() => {});
    }

    const onConnect = () => join();
    const onDisconnect = (reason: string) => {
      setStatus('offline');
      setOnline([]);
      if (reason === 'io server disconnect') checkSessionThenReconnect();
    };
    const onConnectError = () => {
      setStatus('offline');
      // socket.active é falso quando o servidor recusou (o cliente não tenta sozinho)
      if (!socket.active) checkSessionThenReconnect();
    };

    // Um listener por evento do catálogo
    const listeners = BOARD_EVENT_NAMES.map((name) => {
      const listener = (envelope: Envelope<unknown>) => {
        if (disposed || envelope.boardId !== boardId) return;

        if (name === 'presence.update') {
          setOnline((envelope.data as { users: PresenceUser[] }).users);
          return;
        }
        // Eco de uma mutação desta aba: a resposta HTTP já atualizou o cache
        if (isOwnMutation(envelope.mutationId)) return;

        applyBoardEvent(context, { name, data: envelope.data } as BoardEvent);
      };
      socket.on(name, listener);
      return [name, listener] as const;
    });

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);

    if (socket.connected) join();
    else socket.connect();

    return () => {
      disposed = true;
      window.clearTimeout(retryTimer);
      for (const [name, listener] of listeners) socket.off(name, listener);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.disconnect(); // o servidor limpa a presença no disconnect
    };
  }, [boardId, queryClient, router, toast]);

  const value = useMemo(() => ({ status, online }), [status, online]);
  return <RealtimeContext.Provider value={value}> {children} </RealtimeContext.Provider>;
}