import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { AddMemberSchema, TransferOwnershipSchema, ChangeMemberStatusSchema, type AddMemberInput, type TransferOwnershipInput, type ChangeMemberStatusInput } from '@cowork/shared';
import { BoardRoles } from '../../common/decorators/board-roles.decorator.js';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator.js';
import { BoardRoleGuard } from '../../common/guards/board-role.guard.js';
import { CurrentBoardRole, type BoardRoleName } from '../../common/decorators/board-roles.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { MembersService } from './members.service.js';
import { MutationId } from '../../common/decorators/mutation-id.decorator.js';

@Controller('boards/:boardId')
@UseGuards(BoardRoleGuard)
export class MembersController {
    constructor (private readonly membersService: MembersService) {}

    @Get('members')
    list(@Param('boardId') boardId: string) {
        return this.membersService.list(boardId);
    }

    @Post('members')
    @BoardRoles('owner', 'manager')
    add(
        @Param('boardId') boardId: string,
        @CurrentBoardRole() actorRole: BoardRoleName,
        @Body(new ZodValidationPipe(AddMemberSchema)) body: AddMemberInput,
        @MutationId() mutationId: string | undefined
    ) {
        return this.membersService.add(boardId, actorRole, body, mutationId);
    }

    @Patch('members/:userId')
    @BoardRoles('owner')
    updateRole(
        @Param('boardId') boardId: string,
        @Param('userId', ParseUUIDPipe) userId: string,
        @Body(new ZodValidationPipe(ChangeMemberStatusSchema)) body: ChangeMemberStatusInput,
        @MutationId() mutationId: string | undefined
    ) {
        return this.membersService.updateRole(boardId, userId, body, mutationId);
    }

    // Sem @BoardRoles: qualquer participante pode usar para sair do board.
    // As regras de quem pode expulsar quem estão no service.
    @Delete('members/:userId')
    @HttpCode(HttpStatus.NO_CONTENT)
    kick(
        @Param('boardId') boardId: string,
        @Param('userId', ParseUUIDPipe) userId: string,
        @CurrentUser() user: AuthUser,
        @CurrentBoardRole() actorRole: BoardRoleName,
        @MutationId() mutationId: string | undefined
    ) {
        return this.membersService.kick(boardId, user.id, actorRole, userId, mutationId);
    }

    @Post('transfer-ownership')
    @BoardRoles('owner')
    @HttpCode(HttpStatus.NO_CONTENT)
    transferOwnership(
        @Param('boardId') boardId: string,
        @CurrentUser() user: AuthUser,
        @Body(new ZodValidationPipe(TransferOwnershipSchema)) body: TransferOwnershipInput,
        @MutationId() mutationId: string | undefined
    ) {
        return this.membersService.transferOwnership(boardId, user.id, body.userId, mutationId);
    }
}