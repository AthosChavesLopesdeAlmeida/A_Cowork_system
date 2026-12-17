// lib/realtime/events.ts
import type { Board, BoardRole, Column, Task } from '@cowork/shared';

export type PresenceUser = { id: string; name: string };
export type MemberEventData = { userId: string; name: string; email: string; role: BoardRole };
export type CommentEventData = {
  id: string;
  taskId: string;
  authorId: string | null;
  content: string;
  createdAt: string;
};

// Evento -> tipo do `data`. Espelha o BoardEventMap do servidor (datas chegam como string ISO).
export interface BoardEventMap {
  'board.updated': Omit<Board, 'role'>; // o servidor não manda o papel de quem lê
  'board.deleted': { id: string };
  'column.created': Column;
  'column.updated': Column;
  'column.deleted': { id: string };
  'task.created': Task;
  'task.updated': Task;
  'task.moved': Task;
  'task.deleted': { id: string };
  'comment.created': CommentEventData;
  'comment.deleted': { id: string; taskId: string };
  'member.added': MemberEventData;
  'member.updated': MemberEventData;
  'member.removed': { userId: string };
  'presence.update': { users: PresenceUser[] };
}

export type BoardEventName = keyof BoardEventMap;
// Todos menos a presença, que não mexe no cache
export type CacheEventName = Exclude<BoardEventName, 'presence.update'>;

export const BOARD_EVENT_NAMES: BoardEventName[] = [
  'board.updated',
  'board.deleted',
  'column.created',
  'column.updated',
  'column.deleted',
  'task.created',
  'task.updated',
  'task.moved',
  'task.deleted',
  'comment.created',
  'comment.deleted',
  'member.added',
  'member.updated',
  'member.removed',
  'presence.update',
];

// Formato de tudo que o servidor emite para a room
export type Envelope<T> = { boardId: string; mutationId: string | null; data: T };

// Resposta (ack) do board:join
export type JoinAck =
  | { ok: true; role: BoardRole; online: PresenceUser[] }
  | { ok: false; error: 'invalid_board' | 'not_found' };