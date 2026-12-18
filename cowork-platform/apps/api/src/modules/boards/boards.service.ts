import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateBoardInput, UpdateBoardInput } from '@cowork/shared';
import { BoardsRepository } from './boards.repository.js';
import { RealtimeService } from '../realtime/realtime.service.js';

@Injectable()
export class BoardsService {
  constructor(
    private readonly boards: BoardsRepository,
    private readonly realtime: RealtimeService,
  ) {}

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

  async update(boardId: string, userId: string, input: UpdateBoardInput, mutationId?: string) {
    // O guard já garantiu que é o owner. Aqui só tratamos o board que sumiu no meio do caminho.
    const updated = await this.boards.update(boardId, input);
    if (!updated) throw new NotFoundException();
    this.realtime.emitToBoard(boardId, 'board.updated', updated, mutationId)
    this.realtime.closeBoard(boardId)
    return this.getById(boardId, userId);
  }

  async delete(boardId: string, mutationId?: string) {
    const deleted = await this.boards.delete(boardId);
    if (!deleted) throw new NotFoundException();
    this.realtime.emitToBoard(boardId, 'board.deleted', { id: boardId }, mutationId)
    this.realtime.closeBoard(boardId)
  }
}