import { Inject, Injectable } from "@nestjs/common";
import {eq, and, desc, type Database, comments } from "@cowork/db";
import { DB } from "../../database/database.constants.js";

@Injectable()
export class CommentsRepository {
    constructor (@Inject(DB) private readonly db: Database ) {}

    async list (taskId: string) {
        return this.db
            .select()
            .from(comments)
            .where(eq(comments.taskId, taskId))
            .orderBy(desc(comments.createdAt))
    }

    async create (
        taskId: string,
        authorId: string,
        data: { content: string }
    ) {
        const [comment] = await this.db
            .insert(comments)
            .values({ authorId, taskId, ...data })
            .returning()

        return comment
    }

    async delete (
        commentId: string
    ) {
        const deleted = await this.db
            .delete(comments)
            .where(eq(comments.id, commentId))
            .returning({id: comments.id})

        return deleted.length > 0
    }

    async findById (
        commentId: string
    ) {
        const [comment] = await this.db
            .select()
            .from(comments)
            .where(eq(comments.id, commentId))
            .limit(1)

        return comment ?? null
    }
}