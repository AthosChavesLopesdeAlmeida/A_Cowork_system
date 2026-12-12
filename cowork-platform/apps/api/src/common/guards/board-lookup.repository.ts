import { Inject, Injectable } from '@nestjs/common';
import { DB } from '../../database/database.constants.js';
import { tasks, columns, comments, eq, type Database } from '@cowork/db';

// Usa o banco direto (e não os módulos de tarefas e colunas) para não criar dependência circular
@Injectable()
export class BoardLookupRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  async findBoardIdByTask(taskId: string) {
    const [row] = await this.db
      .select({ boardId: tasks.boardId })
      .from(tasks)
      .where(eq(tasks.id, taskId))
      .limit(1);
    return row?.boardId ?? null;
  }

  async findBoardIdByColumn(columnId: string) {
    const [row] = await this.db
      .select({ boardId: columns.boardId })
      .from(columns)
      .where(eq(columns.id, columnId))
      .limit(1);
    return row?.boardId ?? null;
  }

  async findBoardIdByComment(commentId: string) {
    const [row] = await this.db
      .select({ boardId: tasks.boardId })
      .from(comments)
      .innerJoin(tasks, eq(tasks.id, comments.taskId))
      .where(eq(comments.id, commentId))
      .limit(1);
    return row?.boardId ?? null;
  }
}