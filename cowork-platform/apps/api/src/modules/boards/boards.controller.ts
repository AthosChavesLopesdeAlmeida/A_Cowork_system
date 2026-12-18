import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { CreateBoardSchema, UpdateBoardSchema, type CreateBoardInput, type UpdateBoardInput } from '@cowork/shared';
import { BoardRoles } from '../../common/decorators/board-roles.decorator.js';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator.js';
import { BoardRoleGuard } from '../../common/guards/board-role.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { BoardsService } from './boards.service.js';
import { MutationId } from '../../common/decorators/mutation-id.decorator.js';

@Controller('boards')
export class BoardsController {
    constructor (private readonly boardsService: BoardsService) {}

    @Post()
    create(
        @CurrentUser() user: AuthUser,
        @Body(new ZodValidationPipe(CreateBoardSchema)) body: CreateBoardInput,
    ) {
        return this.boardsService.create(user.id, body);
    }

    @Get()
    list(@CurrentUser() user: AuthUser) {
        return this.boardsService.getAll(user.id);
    }

    @Get(':boardId')
    @UseGuards(BoardRoleGuard)
    get(@Param('boardId') boardId: string, @CurrentUser() user: AuthUser) {
        return this.boardsService.getById(boardId, user.id);
    }

    @Patch(':boardId')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner')
    update(
        @Param('boardId') boardId: string,
        @CurrentUser() user: AuthUser,
        @Body(new ZodValidationPipe(UpdateBoardSchema)) body: UpdateBoardInput,
        @MutationId() mutationId: string | undefined
    ) {
        return this.boardsService.update(boardId, user.id, body, mutationId);
    }

    @Delete(':boardId')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(
        @Param('boardId') boardId: string,
        @MutationId() mutationId: string | undefined,
    ) {
        return this.boardsService.delete(boardId, mutationId);
    }

}