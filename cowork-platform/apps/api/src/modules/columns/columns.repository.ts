import { Inject, Injectable } from "@nestjs/common";
import {eq, and, desc, type Database, columns, sql } from "@cowork/db";
import { DB } from "../../database/database.constants.js";

@Injectable()
export class ColumnsRepository {
    constructor (@Inject(DB) private readonly db: Database) {}

    // Ordenação byte a byte, senão as chaves do fractional indexing podem ordenar errado
    async list(boardId: string) {
        return this.db
            .select()
            .from(columns)
            .where(eq(columns.boardId, boardId))
            .orderBy(sql`${columns.position} COLLATE "C"`, columns.id);
    }

    async findLastPosition(boardId: string) {
        const [row] = await this.db
            .select({ position: columns.position })
            .from(columns)
            .where(eq(columns.boardId, boardId))
            .orderBy(sql`${columns.position} COLLATE "C" DESC`)
            .limit(1);
            
        return row?.position ?? null;
    }

    // Usada para ler a posição de um vizinho, já garantindo que ele é do mesmo board
    async findInBoard(
        boardId: string, 
        columnId: string
    ) {
        const [column] = await this.db
            .select()
            .from(columns)
            .where(and(eq(columns.id, columnId), eq(columns.boardId, boardId)))
            .limit(1);

        return column ?? null;
    }

    async create(
        boardId: string, 
        name: string, 
        position: string
    ) {
        const [column] = await this.db
            .insert(columns)
            .values({ boardId, name, position })
            .returning();

        return column;
    }    

    async update(
        columnId: string, 
        data: { name?: string; position?: string }
    ) {
        const [column] = await this.db
            .update(columns)
            .set(data)
            .where(eq(columns.id, columnId))
            .returning();

        return column ?? null;
    }

    async delete (columnId: string) {
        const deleted = await this.db   
            .delete(columns)
            .where(eq(columns.id, columnId))
            .returning({id: columns.id})

        return deleted.length > 0
    }


}