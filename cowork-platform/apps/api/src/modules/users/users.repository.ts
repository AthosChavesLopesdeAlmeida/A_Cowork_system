import { Inject, Injectable } from '@nestjs/common';
import { eq, type Database, users, boards, board_participants } from '@cowork/db';
import { DB } from '../../database/database.constants.js';

@Injectable()
export class UsersRepository {
    constructor(@Inject(DB) private readonly db: Database) {}
    
    async create(data: typeof users.$inferInsert) {
        const [user] = await this.db.insert(users).values(data).returning();
        return user;
    }

    async findByEmail (email: string) {
        const [user] = await this.db.select().from(users).where(eq(users.email, email)).limit(1)
        return user ?? null
    }

    async findById (id: string) {
        const [user] = await this.db.select().from(users).where(eq(users.id, id)).limit(1)
        return user ?? null
    }

    async remove(userId: string) {
        const deleted = await this.db
            .delete(users)
            .where(eq(users.id, userId))
            .returning({ id: users.id });
        return deleted.length > 0;
    }

    async findOwnedBoards(userId: string) {
        return this.db
            .select({ id: boards.id, name: boards.name })
            .from(boards)
            .where(eq(boards.ownerId, userId));
    }

    async findBoardIdsByUser(userId: string) {
        const rows = await this.db
            .select({ boardId: board_participants.boardId })
            .from(board_participants)
            .where(eq(board_participants.userId, userId));
         return rows.map((row) => row.boardId);
    }
}