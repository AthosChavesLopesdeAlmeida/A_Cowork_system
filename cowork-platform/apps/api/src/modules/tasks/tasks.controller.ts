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
        @CurrentUser() user: AuthUser
    ) {
        return this.tasks.create(boardId, user.id, body)
    }

    @Patch('tasks/:taskId')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    update (
        @Param('taskId', ParseUUIDPipe) taskId: string,
        @CurrentBoardId() boardId: string,
        @Body(new ZodValidationPipe(UpdateTaskSchema)) body: UpdateTaskInput
    ) {
        return this.tasks.update(taskId, boardId, body)
    }

    @Patch('tasks/:taskId/position')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    move (
        @CurrentBoardId() boardId: string,
        @Param('taskId', ParseUUIDPipe) taskId: string,
        @Body(new ZodValidationPipe(MoveTaskSchema)) body: MoveTaskInput
    ) {
        return this.tasks.move(boardId, taskId, body)
    }

    @Patch('tasks/:taskId/completion')
    @UseGuards(BoardRoleGuard)
    setCompleted(
    @Param('taskId') taskId: string,
    @CurrentBoardId() boardId: string,      // e não @Param('boardId')
    @Body(new ZodValidationPipe(SetTaskCompletionSchema)) body: SetTaskCompletionInput,
    ) {
        return this.tasks.setCompleted(boardId, taskId, body);
    }

    @Delete('tasks/:taskId')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    delete (
        @Param('taskId', ParseUUIDPipe) taskId: string,
        @CurrentBoardId() boardId: string,
    ) {
        return this.tasks.delete(taskId, boardId)
    }
}