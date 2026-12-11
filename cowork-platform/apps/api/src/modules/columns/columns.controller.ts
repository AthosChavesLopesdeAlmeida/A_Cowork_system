import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { CreateColumnSchema, UpdateColumnSchema, type CreateColumnInput, type UpdateColumnInput } from '@cowork/shared';
import { BoardRoles } from '../../common/decorators/board-roles.decorator.js';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator.js';
import { CurrentBoardId } from '../../common/decorators/board-roles.decorator.js';
import { BoardRoleGuard } from '../../common/guards/board-role.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { ColumnsService } from './columns.service.js';

@Controller()
export class ColumnsController {
    constructor (private readonly columns: ColumnsService) {}

    @Get('boards/:boardId/columns')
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
    ) {
        return this.columns.create(boardId, body)
    }

    @Patch('columns/:columnId')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    update (
        @Param('columnId', ParseUUIDPipe) columnId: string,
        @CurrentBoardId() boardId: string,
        @Body(new ZodValidationPipe(UpdateColumnSchema)) body: UpdateColumnInput
    ) {
        return this.columns.update(boardId, columnId, body)
    }

    @Delete('columns/:columnId')
    @UseGuards(BoardRoleGuard)
    @BoardRoles('owner', 'manager')
    delete (
        @Param('columnId', ParseUUIDPipe) columnId: string,
    ) {
        return this.columns.delete(columnId)
    }
}