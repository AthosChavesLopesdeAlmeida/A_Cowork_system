import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { 
    CreateTaskSchema, UpdateTaskSchema, SetTaskCompletionSchema, MoveTaskSchema, 
    type SetTaskCompletionInput, type CreateTaskInput, type UpdateTaskInput, type MoveTaskInput 
} from '@cowork/shared';
import { BoardRoles } from '../../common/decorators/board-roles.decorator.js';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator.js';
import { CurrentBoardId } from '../../common/decorators/board-roles.decorator.js';
import { BoardRoleGuard } from '../../common/guards/board-role.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { TasksService } from './tasks.service.js';
import { MutationId } from '../../common/decorators/mutation-id.decorator.js';

@Controller()
export class TasksController {
    constructor (private readonly tasks: TasksService) {}

    @Get('boards/:boardId/tasks')
    @UseGuards(BoardRoleGuard)
    list(@Param('boardId') boardId: string) {
        return this.tasks.list(boardId);
    }

    @Post('boards/:boardId/tasks')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    create (
        @Body(new ZodValidationPipe(CreateTaskSchema)) body: CreateTaskInput,
        @CurrentBoardId() boardId: string,
        @CurrentUser() user: AuthUser,
        @MutationId() mutationId: string | undefined
    ) {
        return this.tasks.create(boardId, user.id, body, mutationId)
    }

    @Patch('tasks/:taskId')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    update (
        @Param('taskId', ParseUUIDPipe) taskId: string,
        @CurrentBoardId() boardId: string,
        @Body(new ZodValidationPipe(UpdateTaskSchema)) body: UpdateTaskInput,
        @MutationId() mutationId: string | undefined
    ) {
        return this.tasks.update(taskId, boardId, body, mutationId)
    }

    @Patch('tasks/:taskId/position')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    move (
        @CurrentBoardId() boardId: string,
        @Param('taskId', ParseUUIDPipe) taskId: string,
        @Body(new ZodValidationPipe(MoveTaskSchema)) body: MoveTaskInput,
        @MutationId() mutationId: string | undefined
    ) {
        return this.tasks.move(boardId, taskId, body, mutationId)
    }

    @Patch('tasks/:taskId/completion')
    @UseGuards(BoardRoleGuard)
    setCompleted(
    @Param('taskId') taskId: string,
    @CurrentBoardId() boardId: string,      // e não @Param('boardId')
    @Body(new ZodValidationPipe(SetTaskCompletionSchema)) body: SetTaskCompletionInput,
    @MutationId() mutationId: string | undefined
    ) {
        return this.tasks.setCompleted(boardId, taskId, body, mutationId);
    }

    @Delete('tasks/:taskId')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    delete (
        @Param('taskId', ParseUUIDPipe) taskId: string,
        @CurrentBoardId() boardId: string,
        @MutationId() mutationId: string | undefined
    ) {
        return this.tasks.delete(taskId, boardId, mutationId)
    }
}