import { Inject, Injectable } from '@nestjs/common';
import { DB } from '../../database/database.constants.js';
import { board_participants, sessions, users, and, eq, gt, isNull, type Database } from '@cowork/db';

@Injectable()
export class RealtimeAccessRepository {
    constructor(@Inject(DB) private readonly db: Database) {}

    async findRole (boardId: string, userId: string) {
        const [row] = await this.db
            .select({role: board_participants.role})
            .from(board_participants)
            .where(and(
                eq(board_participants.boardId, boardId),
                eq(board_participants.userId, userId),
            ))
            .limit(1)

        return row?.role ?? null
    }

    async findActiveSessionUser (sessionId: string, userId: string) {
        const [row] = await this.db
            .select({name: users.name})
            .from(sessions)
            .innerJoin(users, eq(users.id, sessions.userId))
            .where(and(
                eq(sessions.userId, userId),
                eq(sessions.id, sessionId),
                isNull(sessions.revokedAt),
                gt(sessions.expiresAt, new Date())
            ))
            .limit(1)

        return row ?? null
    }
}