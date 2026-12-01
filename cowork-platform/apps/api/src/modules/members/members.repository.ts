import { Inject, Injectable } from '@nestjs/common';
import { DB } from '../../database/database.constants.js';
import { users, boards, board_participants, eq, and, type Database, desc, asc } from '@cowork/db';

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

  async list(boardId: string) {
    return this.db
      .select({
        userId: users.id,
        name: users.name,
        email: users.email,
        role: board_participants.role,
        joinedAt: board_participants.createdAt,
      })
      .from(board_participants)
      .innerJoin(users, eq(users.id, board_participants.userId))
      .where(eq(board_participants.boardId, boardId))
      .orderBy(asc(board_participants.createdAt));
  }


  async find(boardId: string, userId: string) {
    const [member] = await this.db
      .select({
        userId: users.id,
        name: users.name,
        email: users.email,
        role: board_participants.role,
      })
      .from(board_participants)
      .innerJoin(users, eq(users.id, board_participants.userId))
      .where(and(eq(board_participants.boardId, boardId), eq(board_participants.userId, userId)))
      .limit(1);
    return member ?? null;
  }

  async add (userId: string, boardId: string, role: 'member' | 'manager') {
    const [member] = await this.db
      .insert(board_participants)
      .values({boardId, userId, role})
      .returning()

      return member
  }

  async updateRole (userId: string, boardId: string, role: 'member' | 'manager') {
    const [updatedMember] = await this.db
      .update(board_participants)
      .set({role})
      .where(and(eq(board_participants.userId, userId), eq(board_participants.boardId, boardId)))
      .returning()

    return updatedMember ?? null
  }

  // Tudo ou nada: se o alvo não participa do board, o rollback desfaz o rebaixamento
  async transferOwnership(boardId: string, currentOwnerId: string, targetUserId: string) {
    await this.db.transaction(async (tx) => {
      await tx
        .update(board_participants)
        .set({ role: 'manager' })
        .where(
          and(
            eq(board_participants.boardId, boardId),
            eq(board_participants.userId, currentOwnerId),
            eq(board_participants.role, 'owner'),
          ),
        );

      const promoted = await tx
        .update(board_participants)
        .set({ role: 'owner' })
        .where(and(eq(board_participants.boardId, boardId), eq(board_participants.userId, targetUserId)))
        .returning({ userId: board_participants.userId });
      if (promoted.length === 0) tx.rollback();

      await tx.update(boards).set({ ownerId: targetUserId }).where(eq(boards.id, boardId));
    });
  }
  
  // Pode ser usado para saída própria também. Retorna false se ele não estiver no board
  async kick (userId: string, boardId: string) {
    const removed = await this.db
      .delete(board_participants)
      .where(and(eq(board_participants.boardId, boardId), eq(board_participants.userId, userId)))
      .returning({id: board_participants.userId})

    return removed.length > 0
  }
}