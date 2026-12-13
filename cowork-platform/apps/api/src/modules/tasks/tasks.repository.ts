import { Inject, Injectable } from "@nestjs/common";
import {eq, and, desc, type Database, tasks, sql } from "@cowork/db";
import { DB } from "../../database/database.constants.js";

@Injectable()
export class TasksRepository {
    constructor (@Inject(DB) private readonly db: Database) {}

    async list(boardId: string) {        
        return this.db
            .select()
            .from(tasks)
            .where(eq(tasks.boardId, boardId))
            .orderBy(sql`${tasks.position} COLLATE "C"`, tasks.id);
    }

    async create (
        boardId: string, 
        creatorId: string, 
        data: { columnId: string, title: string, description?: string, priority?: 'low' | 'medium' | 'high', dueDate?: Date }, 
        position: string
    ) {
        const [task] = await this.db
            .insert(tasks)
            .values({...data, boardId, creatorId, position})
            .returning()

        return task
    }

    async update (
        taskId: string,
        boardId: string, 
        data: { 
            title?: string, 
            description?: string | null, 
            priority?: 'low' | 'medium' | 'high', 
            dueDate?: Date | null }
    ) {
        const [task] = await this.db
            .update(tasks)
            .set({...data})
            .where(and(eq(tasks.id, taskId), eq(tasks.boardId, boardId)))
            .returning()

        return task ?? null
    }

    async move (
        boardId: string, 
        taskId: string, 
        columnId: string, 
        position: string
    ) {
        const [task] = await this.db
            .update(tasks)
            .set({ columnId, position })
            .where(and(eq(tasks.id, taskId), eq(tasks.boardId, boardId)))
            .returning();
        return task ?? null;
    }

    async setCompleted (
        boardId: string, 
        taskId: string, 
        completed: boolean
    ) {        
        const [task] = await this.db
            .update(tasks)
            .set({
            completedAt: completed ? sql`COALESCE(${tasks.completedAt}, now())` : null,
            })
            .where(and(eq(tasks.id, taskId), eq(tasks.boardId, boardId)))
            .returning();

        return task ?? null;
    }

    async delete (
        taskId: string,
        boardId: string
    ) {
        const deleted = await this.db   
            .delete(tasks)
            .where(and(eq(tasks.id, taskId), eq(tasks.boardId, boardId)))
            .returning({id: tasks.id})

        return deleted.length > 0
    }

    async findInColumn(
        boardId: string, 
        columnId: string, 
        taskId: string
    ) {
        const [task] = await this.db
            .select()
            .from(tasks)
            .where(and(eq(tasks.id, taskId), eq(tasks.boardId, boardId), eq(tasks.columnId, columnId)))
            .limit(1);

        return task ?? null;
    }

    async findLastPosition(columnId: string) {
        const [row] = await this.db
            .select({ position: tasks.position })
            .from(tasks)
            .where(eq(tasks.columnId, columnId))
            .orderBy(sql`${tasks.position} COLLATE "C" DESC`)
            .limit(1);
        return row?.position ?? null;
    }

    async findById (
        taskId: string,
        boardId: string 
    ) {
        return this.db
            .select()
            .from(tasks)
            .where(and(eq(tasks.id, taskId), eq(tasks.boardId, boardId)))
    }
}