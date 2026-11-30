import { Inject, Injectable } from '@nestjs/common';
import { DB } from '../../database/database.constants.js';
import { board_participants, eq, and, type Database } from '@cowork/db';

@Injectable()
export class MembersRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  // Papel do usuário no board, ou null se ele não participa
  async findRole(boardId: string, userId: string) {
    const [row] = await this.db
      .select({ role: board_participants.role })
      .from(board_participants)
      .where(and(eq(board_participants.boardId, boardId), eq(board_participants.userId, userId)))
      .limit(1);
      
    return row?.role ?? null;
  }
}