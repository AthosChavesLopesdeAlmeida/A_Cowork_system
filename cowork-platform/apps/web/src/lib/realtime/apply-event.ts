// lib/realtime/apply-event.ts
import type { QueryClient } from '@tanstack/react-query';
import type { Board, Column, Task, TaskComment } from '@cowork/shared';
import { boardKeys } from '@/lib/queries/boards';
import { commentsKey } from '@/lib/queries/comments';
import type { BoardEventMap, CacheEventName } from './events';

export type BoardEvent = { [K in CacheEventName]: { name: K; data: BoardEventMap[K] } }[CacheEventName];

export type EventContext = {
  queryClient: QueryClient;
  boardId: string;
  getMeId: () => string | undefined;
  onRemovedFromBoard: () => void; // o usuário logado foi removido do board
  onBoardDeleted: () => void; // o board foi excluído
};

type Group<P extends string> = Extract<BoardEvent, { name: `${P}.${string}` }>;

function isGroup<P extends string>(event: BoardEvent, group: P): event is Group<P> {
  return event.name.startsWith(`${group}.`);
}

// Insere ou substitui pelo id. Sem cache carregado, não faz nada: a consulta busca o dado fresco ao montar.
function upsert<T extends { id: string }>(list: T[] | undefined, item: T): T[] | undefined {
  if (!list) return list;
  return list.some((current) => current.id === item.id)
    ? list.map((current) => (current.id === item.id ? item : current))
    : [...list, item];
}

// Igual ao upsert, mas nunca troca uma versão mais nova por uma mais antiga
function upsertTask(list: Task[] | undefined, incoming: Task): Task[] | undefined {
  const current = list?.find((task) => task.id === incoming.id);
  if (current && current.updatedAt > incoming.updatedAt) return list;
  return upsert(list, incoming);
}

export function applyBoardEvent(ctx: EventContext, event: BoardEvent) {
  if (isGroup(event, 'board')) return handleBoard(ctx, event);
  if (isGroup(event, 'column')) return handleColumn(ctx, event);
  if (isGroup(event, 'task')) return handleTask(ctx, event);
  if (isGroup(event, 'comment')) return handleComment(ctx, event);
  if (isGroup(event, 'member')) return handleMember(ctx, event);
}

/* ---------------------------------------------------------------- boards */

function handleBoard({ queryClient, boardId, onBoardDeleted }: EventContext, event: Group<'board'>) {
  switch (event.name) {
    case 'board.updated':
      // O evento não traz o papel de quem lê, então o papel que já está no cache é mantido
      queryClient.setQueryData<Board>(boardKeys.detail(boardId), (old) =>
        old ? { ...old, ...event.data, role: old.role } : old,
      );
      void queryClient.invalidateQueries({ queryKey: boardKeys.list() });
      break;
    case 'board.deleted':
      void queryClient.invalidateQueries({ queryKey: boardKeys.list() });
      onBoardDeleted();
      break;
  }
}

/* --------------------------------------------------------------- colunas */

function handleColumn({ queryClient, boardId }: EventContext, event: Group<'column'>) {
  const columnsKey = boardKeys.columns(boardId);
  const tasksKey = boardKeys.tasks(boardId);

  switch (event.name) {
    case 'column.created':
    case 'column.updated':
      queryClient.setQueryData<Column[]>(columnsKey, (old) => upsert(old, event.data));
      break;
    case 'column.deleted': {
      const columnId = event.data.id;
      // As tarefas da coluna saem junto, pelo cascade da API, e não vêm eventos task.deleted
      const removed = (queryClient.getQueryData<Task[]>(tasksKey) ?? []).filter((task) => task.columnId === columnId);
      for (const task of removed) queryClient.removeQueries({ queryKey: commentsKey(task.id) });
      queryClient.setQueryData<Task[]>(tasksKey, (old) => old?.filter((task) => task.columnId !== columnId));
      queryClient.setQueryData<Column[]>(columnsKey, (old) => old?.filter((column) => column.id !== columnId));
      break;
    }
  }
}

/* --------------------------------------------------------------- tarefas */

function handleTask({ queryClient, boardId }: EventContext, event: Group<'task'>) {
  const tasksKey = boardKeys.tasks(boardId);

  switch (event.name) {
    case 'task.created':
    case 'task.updated':
    case 'task.moved':
      queryClient.setQueryData<Task[]>(tasksKey, (old) => upsertTask(old, event.data));
      break;
    case 'task.deleted':
      queryClient.setQueryData<Task[]>(tasksKey, (old) => old?.filter((task) => task.id !== event.data.id));
      queryClient.removeQueries({ queryKey: commentsKey(event.data.id) });
      break;
  }
}

/* ----------------------------------------------------------- comentários */

function handleComment({ queryClient }: EventContext, event: Group<'comment'>) {
  switch (event.name) {
    case 'comment.created':
      // O evento não traz o nome do autor, então a lista é recarregada. Só refaz a consulta
      // se algum dialog de tarefa estiver com esses comentários abertos.
      void queryClient.invalidateQueries({ queryKey: commentsKey(event.data.taskId) });
      break;
    case 'comment.deleted':
      queryClient.setQueryData<TaskComment[]>(commentsKey(event.data.taskId), (old) =>
        old?.filter((comment) => comment.id !== event.data.id),
      );
      break;
  }
}

/* --------------------------------------------------------------- membros */

function handleMember(ctx: EventContext, event: Group<'member'>) {
  const { queryClient, boardId } = ctx;
  const membersKey = boardKeys.members(boardId);
  const isMe = event.data.userId === ctx.getMeId();

  switch (event.name) {
    case 'member.added':
      void queryClient.invalidateQueries({ queryKey: membersKey });
      break;
    case 'member.updated':
      void queryClient.invalidateQueries({ queryKey: membersKey });
      if (isMe) {
        // O meu papel mudou: as permissões da interface dependem dele
        void queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId), exact: true });
        void queryClient.invalidateQueries({ queryKey: boardKeys.list() });
      }
      break;
    case 'member.removed':
      if (isMe) ctx.onRemovedFromBoard();
      else void queryClient.invalidateQueries({ queryKey: membersKey });
      break;
  }
}