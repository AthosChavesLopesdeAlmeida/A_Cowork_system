import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateBoardInput, UpdateBoardInput } from '@cowork/shared';
import { BoardsRepository } from './boards.repository.js';

@Injectable()
export class BoardsService {
  constructor(private readonly boards: BoardsRepository) {}

  create(userId: string, input: CreateBoardInput) {
    return this.boards.create(userId, input);
  }

  getAll(userId: string) {
    return this.boards.getAll(userId);
  }

  async getById(boardId: string, userId: string) {
    const board = await this.boards.getById(boardId, userId);
    if (!board) throw new NotFoundException();
    return board;
  }

  async update(boardId: string, userId: string, input: UpdateBoardInput) {
    // O guard já garantiu que é o owner. Aqui só tratamos o board que sumiu no meio do caminho.
    const updated = await this.boards.update(boardId, input);
    if (!updated) throw new NotFoundException();
    return this.getById(boardId, userId);
  }

  async delete(boardId: string) {
    const deleted = await this.boards.delete(boardId);
    if (!deleted) throw new NotFoundException();
  }
}