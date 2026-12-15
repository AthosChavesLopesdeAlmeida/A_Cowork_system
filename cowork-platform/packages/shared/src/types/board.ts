// packages/shared/src/types/board.ts
export type BoardRole = 'owner' | 'manager' | 'member';

// GET /boards e GET /boards/:boardId (já com o papel do usuário logado)
export interface Board {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  createdAt: string;
  role: BoardRole;
}