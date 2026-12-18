import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { CreateColumnSchema, UpdateColumnSchema, type CreateColumnInput, type UpdateColumnInput } from '@cowork/shared';
import { BoardRoles } from '../../common/decorators/board-roles.decorator.js';
import { CurrentBoardId } from '../../common/decorators/board-roles.decorator.js';
import { BoardRoleGuard } from '../../common/guards/board-role.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { ColumnsService } from './columns.service.js';
import { MutationId } from '../../common/decorators/mutation-id.decorator.js';

@Controller()
export class ColumnsController {
    constructor (private readonly columns: ColumnsService) {}

    @Get('boards/:boardId/columns')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager', 'member')
    list(
        @CurrentBoardId() boardId: string,
    ) {
        return this.columns.list(boardId)
    }

    @Post('boards/:boardId/columns') 
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    create (
        @Body(new ZodValidationPipe(CreateColumnSchema)) body: CreateColumnInput,
        @CurrentBoardId() boardId: string,
        @MutationId() mutationId: string | undefined
    ) {
        return this.columns.create(boardId, body, mutationId)
    }

    @Patch('columns/:columnId')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    update (
        @Param('columnId', ParseUUIDPipe) columnId: string,
        @CurrentBoardId() boardId: string,
        @Body(new ZodValidationPipe(UpdateColumnSchema)) body: UpdateColumnInput,
        @MutationId() mutationId: string | undefined
    ) {
        return this.columns.update(boardId, columnId, body, mutationId)
    }

    @Delete('columns/:columnId')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    delete (
        @Param('columnId', ParseUUIDPipe) columnId: string,
        @CurrentBoardId() boardId: string,
        @MutationId() mutationId: string | undefined
    ) {
        return this.columns.delete(boardId, columnId, mutationId)
    }
}