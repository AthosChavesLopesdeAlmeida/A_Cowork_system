// modules/realtime/realtime.events.ts
import type { boards, columns, comments, tasks } from '@cowork/db';

type BoardRow = typeof boards.$inferSelect;
type ColumnRow = typeof columns.$inferSelect;
type TaskRow = typeof tasks.$inferSelect;
type CommentRow = typeof comments.$inferSelect;

export type BoardRoleName = 'owner' | 'manager' | 'member';
export type MemberPayload = { userId: string; name: string; email: string; role: BoardRoleName };
export type PresenceUser = { id: string; name: string };

// Evento -> tipo do `data`. É o contrato do que o servidor emite para a room do board.
export interface BoardEventMap {
  'board.updated': BoardRow;
  'board.deleted': { id: string };
  'column.created': ColumnRow;
  'column.updated': ColumnRow;
  'column.deleted': { id: string };
  'task.created': TaskRow;
  'task.updated': TaskRow;
  'task.moved': TaskRow;
  'task.deleted': { id: string };
  'comment.created': CommentRow;
  'comment.deleted': { id: string; taskId: string };
  'member.added': MemberPayload;
  'member.updated': MemberPayload;
  'member.removed': { userId: string };
  'presence.update': { users: PresenceUser[] };
}
export type BoardEventName = keyof BoardEventMap;

export const boardRoom = (boardId: string) => `board:${boardId}`;
export const userRoom = (userId: string) => `user:${userId}`; // todas as abas de um usuário
export const sessionRoom = (sessionId: string) => `session:${sessionId}`;

// Resposta (ack) do board:join
export type JoinAck =
  | { ok: true; role: BoardRoleName; online: PresenceUser[] }
  | { ok: false; error: 'invalid_board' | 'not_found' };