import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import type { UpdateTaskInput, MoveTaskInput, SetTaskCompletionInput, CreateTaskInput } from '@cowork/shared';
import { positionAtEnd, positionBetween } from '../../common/utils/position.js';
import { TasksRepository } from './tasks.repository.js';
import { ColumnsService } from '../columns/columns.service.js';
import { RealtimeService } from '../realtime/realtime.service.js';

@Injectable()
export class TasksService {
    constructor (
        private readonly tasks: TasksRepository,
        private readonly columns: ColumnsService,
        private readonly realtime: RealtimeService
    ) {}

    async list (boardId: string) {
        const tasks = await this.tasks.list(boardId)
        if (!tasks) throw new NotFoundException('Tasks not found')
        return tasks
    }

    async create (
        boardId: string, 
        creatorId: string,
        input: CreateTaskInput, 
        mutationId?: string
    ) {
        await this.columns.findInBoard(boardId, input.columnId)

        const last = await this.tasks.findLastPosition(input.columnId)
        const position = positionAtEnd(last)

        const task = await this.tasks.create(
            boardId,
            creatorId,
            {
                columnId: input.columnId,
                title: input.title,
                description: input.description,
                priority: input.priority,
                dueDate: input.dueDate ? new Date(input.dueDate) : undefined
            },
            position
        )
        this.realtime.emitToBoard(boardId, 'task.created', task, mutationId)
        return task
    }

    async update (
        taskId: string,
        boardId: string, 
        input : UpdateTaskInput,
        mutationId?: string
    ) {
        const data: {
            title?: string;
            description?: string | null;
            priority?: 'low' | 'medium' | 'high';
            dueDate?: Date | null;
        } = {};

        if (input.title !== undefined) data.title = input.title;
        if (input.description !== undefined) data.description = input.description;
        if (input.priority !== undefined) data.priority = input.priority;
        if (input.dueDate !== undefined) {
            data.dueDate = input.dueDate === null ? null : new Date(input.dueDate);
        }

        const task = await this.tasks.update(taskId, boardId, data)
        if (!task) throw new NotFoundException('Task not found')
        this.realtime.emitToBoard(boardId, 'task.updated', task, mutationId)
        return task 
    }

    async move (
        boardId: string, 
        taskId: string, 
        input: MoveTaskInput,
        mutationId?: string
    ) {
        if (input.prevTaskId === taskId || input.nextTaskId === taskId) {
            throw new BadRequestException('A task cannot be its own neighbor');
        }

        // 404 se a coluna de destino não existe ou é de outro board
        await this.columns.findInBoard(boardId, input.columnId);

        // Os vizinhos precisam estar na coluna de destino (o findInColumn filtra por board e coluna)
        const prev = input.prevTaskId
            ? await this.tasks.findInColumn(boardId, input.columnId, input.prevTaskId)
            : null;
        const next = input.nextTaskId
            ? await this.tasks.findInColumn(boardId, input.columnId, input.nextTaskId)
            : null;

        // Um id informado que não existe nessa coluna é erro do cliente
        if ((input.prevTaskId && !prev) || (input.nextTaskId && !next)) {
            throw new NotFoundException('Neighbor task not found');
        }

        // Sem vizinhos, o cliente soltou o card numa coluna vazia (ou não informou o lugar):
        // vai para o fim. Com vizinhos, a chave nova cai entre os dois.
        const position =
            !prev && !next
            ? positionAtEnd(await this.tasks.findLastPosition(input.columnId))
            : positionBetween(prev?.position ?? null, next?.position ?? null);

        const task = await this.tasks.move(boardId, taskId, input.columnId, position);
        if (!task) throw new NotFoundException('Task not found');
        this.realtime.emitToBoard(boardId, 'task.moved', task, mutationId)
        return task;
    }

    async setCompleted (
        boardId: string, 
        taskId: string, 
        input: { completed: boolean },
        mutationId?: string
    ) {
        const updated = await this.tasks.setCompleted(boardId, taskId, input.completed)
        if (!updated) throw new NotFoundException('Task not found')
        this.realtime.emitToBoard(boardId, 'task.updated', updated, mutationId)
        return updated
    }

    async delete (
        taskId: string,
        boardId: string,
        mutationId?: string
    ) {
        const deleted = await this.tasks.delete(taskId, boardId)
        this.realtime.emitToBoard(boardId, 'task.deleted', { id: taskId }, mutationId)
        if (!deleted) throw new NotFoundException('Task not found')
    }

    async findInColumn (
        boardId: string, 
        columnId: string, 
        taskId: string
    ) {
        const task = await this.tasks.findInColumn(boardId, columnId, taskId)
        if (!task) throw new NotFoundException('Task not found')
        return task    
    }

    async findById (
        taskId: string,
        boardId: string
    ) {
        const task = await this.tasks.findById(taskId, boardId)
        if (!task) throw new NotFoundException('Task not found')
        return task
    }
}