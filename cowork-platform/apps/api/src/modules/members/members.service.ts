import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AddMemberInput, ChangeMemberStatusInput } from '@cowork/shared';
import type { BoardRoleName } from '../../common/decorators/board-roles.decorator.js';
import { isUniqueViolation } from '../../database/pg-errors.js';
import { MembersRepository } from './members.repository.js';
import { UsersService } from '../users/users.service.js';
import { RealtimeService } from '../realtime/realtime.service.js';

@Injectable()
export class MembersService {
    constructor (
        private readonly members: MembersRepository,
        private readonly users: UsersService,
        private readonly realtime: RealtimeService
    ) {}

    async list (boardId: string) {
        return this.members.list(boardId);
    }

    async find(boardId: string, userId: string) {
        const member = await this.members.find(boardId, userId);
        if (!member) throw new NotFoundException('Member not found');
        return member;
    }

    // Guard: owner e manager. Aqui entram as regras que dependem do papel pedido
    async add(boardId: string, actorRole: BoardRoleName, input: AddMemberInput, mutationId?: string) {
        // Só o owner promove alguém a manager
        if (input.role === 'manager' && actorRole !== 'owner') {
        throw new ForbiddenException('Only the owner can add managers');
        }

        const user = await this.users.findByEmail(input.email);
        if (!user) throw new NotFoundException('User not found');

        if (await this.members.findRole(boardId, user.id)) {
            throw new ConflictException('User is already a member of this board');
        }

        try {
            await this.members.add(boardId, user.id, input.role);
        } catch (error) {
            // Duas requisições simultâneas: a chave primária composta decide
            if (isUniqueViolation(error)) {
                throw new ConflictException('User is already a member of this board');
            }
            throw error;
        }
        const member = await this.find(boardId, user.id);
        this.realtime.emitToBoard(boardId, 'member.added', member, mutationId)
        return member
    }

    // Guard: só owner
    async updateRole(boardId: string, targetUserId: string, input: ChangeMemberStatusInput, mutationId?: string) {
        const targetRole = await this.members.findRole(boardId, targetUserId);
        if (!targetRole) throw new NotFoundException('Member not found');

        // O papel do owner só muda pela transferência de propriedade
        if (targetRole === 'owner') {
            throw new BadRequestException('Use ownership transfer to change the owner');
        }

        await this.members.updateRole(boardId, targetUserId, input.role);
        const member = await this.find(boardId, targetUserId);
        this.realtime.emitToBoard(boardId, 'member.updated', member, mutationId)
        return member
    }

    // Guard: só owner
    async transferOwnership(boardId: string, actorId: string, targetUserId: string, mutationId?: string) {
        if (targetUserId === actorId) {
            throw new BadRequestException('You already own this board');
        }

        if (!(await this.members.findRole(boardId, targetUserId))) {
            throw new NotFoundException('Member not found');
        }

        await this.members.transferOwnership(boardId, actorId, targetUserId);

        const [newOwner, formerOwner] = await Promise.all([
            this.find(boardId, targetUserId),
            this.find(boardId, actorId),
        ]);
        this.realtime.emitToBoard(boardId, 'member.updated', newOwner, mutationId);
        this.realtime.emitToBoard(boardId, 'member.updated', formerOwner, mutationId);
    }

    // Sem papel restrito no guard, porque qualquer participante pode sair do board
    async kick(boardId: string, actorId: string, actorRole: BoardRoleName, targetUserId: string, mutationId?: string) {
        // Saída voluntária
        if (targetUserId === actorId) {
            if (actorRole === 'owner') {
                throw new ConflictException('Transfer ownership before leaving the board');
            }

            await this.members.kick(boardId, actorId);
            return;
        }

        // Expulsão
        if (actorRole === 'member') throw new ForbiddenException();

        const targetRole = await this.members.findRole(boardId, targetUserId);
        if (!targetRole) throw new NotFoundException('Member not found');

        if (targetRole === 'owner') throw new ForbiddenException('The owner cannot be removed');
        
        if (actorRole === 'manager' && targetRole !== 'member') {
            throw new ForbiddenException('Managers can only remove members');
        }

        if (!(await this.members.kick(boardId, targetUserId))) {
            throw new NotFoundException('Member not found');
        }

        this.realtime.emitToBoard(boardId, 'member.removed', { userId: targetUserId }, mutationId);
        this.realtime.removeUserFromBoard(boardId, targetUserId);
    }
}