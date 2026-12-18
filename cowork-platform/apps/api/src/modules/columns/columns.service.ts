import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import type { CreateColumnInput, UpdateColumnInput } from '@cowork/shared';
import { ColumnsRepository } from './columns.repository.js';
import { positionsAtEnd, positionAtEnd, positionBetween } from '../../common/utils/position.js';
import { RealtimeService } from '../realtime/realtime.service.js';

@Injectable()
export class ColumnsService {
    constructor (
        private readonly columns: ColumnsRepository,
        private readonly realtime: RealtimeService
    ) {}

    async create(boardId: string, input: CreateColumnInput, mutationId?:string) {
        const last = await this.columns.findLastPosition(boardId);
        const column = await this.columns.create(boardId, input.name, positionAtEnd(last)); 
        this.realtime.emitToBoard(boardId, 'column.created', column, mutationId)
        return column
    }

    async update(boardId: string, columnId: string, input: UpdateColumnInput, mutationId?:string) {
        const data: { name?: string; position?: string } = {};
        if (input.name !== undefined) data.name = input.name;
      
        // Mover = o cliente informou ao menos um vizinho (null significa "ponta da lista")
        if (input.prevId !== undefined || input.nextId !== undefined) {
            if (input.prevId === columnId || input.nextId === columnId) {
                throw new BadRequestException('A column cannot be its own neighbor');
            }
      
            const prev = input.prevId ? await this.columns.findInBoard(boardId, input.prevId) : null;
            const next = input.nextId ? await this.columns.findInBoard(boardId, input.nextId) : null;
      
            // Um id informado que não existe neste board é erro do cliente
            if ((input.prevId && !prev) || (input.nextId && !next)) {
                throw new NotFoundException('Neighbor column not found');
            }
      
            data.position = positionBetween(prev?.position ?? null, next?.position ?? null);
        }
      
        const updated = await this.columns.update(columnId, data);
        if (!updated) throw new NotFoundException();
        this.realtime.emitToBoard(boardId, 'column.updated', updated, mutationId)
        return updated;
    }

    async delete (boardId:string, columnId: string, mutationId?:string) {
        const deleted = await this.columns.delete(columnId);
        if (!deleted) throw new NotFoundException();
        this.realtime.emitToBoard(boardId, 'column.deleted', { id: columnId}, mutationId)
    }

    async findInBoard (boardId: string, columnId: string) {
        const column = await this.columns.findInBoard(boardId, columnId);
        if (!column) throw new NotFoundException('Column not found');
        return column;
    }

    async list (boardId: string) {
        const columns = await this.columns.list(boardId)
        if (!columns) throw new NotFoundException('Columns not found')
        return columns
    }
}