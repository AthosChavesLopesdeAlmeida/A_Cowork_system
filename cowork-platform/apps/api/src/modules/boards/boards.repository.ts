import { Inject, Injectable } from "@nestjs/common";
import {eq, and, desc, type Database, boards, board_participants } from "@cowork/db";
import { DB } from "../../database/database.constants.js";

@Injectable()
export class BoardsRepository {
    constructor (@Inject(DB) private readonly db: Database) {}

    async create (ownerId: string, data: { name: string; description?: string }) {
        return this.db.transaction(async (tx) => {
            const [board] = await tx
                .insert(boards)
                .values({name: data.name, description: data.description, ownerId})
                .returning()

            await tx
                .insert(board_participants)
                .values({boardId: board.id, userId: ownerId, role: "owner"})

            return board
        })
    }

    async getAll (userId: string) {
        return this.db
            .select({
            id: boards.id,
            name: boards.name,
            description: boards.description,
            ownerId: boards.ownerId,
            createdAt: boards.createdAt,
            role: board_participants.role,
            })
            .from(board_participants)
            .innerJoin(boards, eq(boards.id, board_participants.boardId))
            .where(eq(board_participants.userId, userId))
            .orderBy(desc(boards.createdAt));
    }

    async getById (boardId: string, userId: string) {
        const [board] = await this.db
            .select({
                id: boards.id,
                name: boards.name,
                description: boards.description,
                ownerId: boards.ownerId,
                createdAt: boards.createdAt,
                role: board_participants.role,
            })
            .from(board_participants)
            .innerJoin(boards, eq(boards.id, board_participants.boardId))
            .where(and(eq(board_participants.userId, userId), eq(board_participants.boardId, boardId)))
            .limit(1)

        return board ?? null
    }

    async update (boardId: string, data: { name?: string; description?: string | null }) {
        const [updatedBoard] = await this.db
            .update(boards)
            .set(data)
            .where(eq(boards.id, boardId))
            .returning()

        return updatedBoard ?? null
    }

    async delete (boardId: string) {
        const deleted = await this.db   
            .delete(boards)
            .where(eq(boards.id, boardId))
            .returning({id: boards.id})

        return deleted.length > 0
    }
}