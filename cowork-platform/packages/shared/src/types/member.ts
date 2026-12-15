// packages/shared/src/types/member.ts
import type { BoardRole } from './board';

export interface Member {
  userId: string;
  name: string;
  email: string;
  role: BoardRole;
  joinedAt?: string;
}