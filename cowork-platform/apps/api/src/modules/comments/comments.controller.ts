import { Body, Controller, Delete, Get, Param, Post, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateCommentSchema, type CreateCommentInput } from '@cowork/shared';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator.js';
import { CurrentBoardRole } from '../../common/decorators/board-roles.decorator.js';
import { BoardRoleGuard } from '../../common/guards/board-role.guard.js';
import { type BoardRoleName } from '../../common/decorators/board-roles.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { CommentsService } from './comments.service.js';
import { CurrentBoardId } from '../../common/decorators/board-roles.decorator.js';
import { MutationId } from '../../common/decorators/mutation-id.decorator.js';

@Controller()
export class CommentsController {
    constructor (private readonly comments: CommentsService) {}

    @Get('tasks/:taskId/comments')
    @UseGuards(BoardRoleGuard)
    list (
        @Param('taskId', ParseUUIDPipe) taskId: string,
    ) {
        return this.comments.list(taskId)
    }

    @Post('tasks/:taskId/comments')
    @UseGuards(BoardRoleGuard)
    create (
        @Param('taskId', ParseUUIDPipe) taskId: string,
        @Body(new ZodValidationPipe(CreateCommentSchema)) body: CreateCommentInput,
        @CurrentUser() user: AuthUser,
        @CurrentBoardId() boardId: string,
        @MutationId() mutationId: string | undefined
    ) {
        return this.comments.create(boardId, taskId, user.id, body, mutationId)
    }

    @Delete('comments/:commentId')
    @UseGuards(BoardRoleGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    delete(
        @Param('commentId') commentId: string,
        @CurrentUser() user: AuthUser,
        @CurrentBoardRole() role: BoardRoleName,
        @CurrentBoardId() boardId: string,
        @MutationId() mutationId: string | undefined
    ) {
        return this.comments.delete(boardId, commentId, user.id, role, mutationId);
    }
}