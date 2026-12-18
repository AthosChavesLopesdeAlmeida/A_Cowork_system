import { Injectable } from '@nestjs/common';
import type { users } from '@cowork/db';
import { UsersRepository } from './users.repository.js';
import { ForbiddenException, NotFoundException, ConflictException } from '@nestjs/common';
import { isForeignKeyViolation } from '../../database/pg-errors.js';
import * as argon2 from 'argon2';
import { RealtimeService } from '../realtime/realtime.service.js';

type User = typeof users.$inferSelect;

@Injectable()
export class UsersService {
    constructor(
        private readonly usersRepository: UsersRepository,
        private readonly realtime: RealtimeService
    ) {}

    create (data: typeof users.$inferInsert) {
        return this.usersRepository.create(data)
    }

    findByEmail(email: string) {
        return this.usersRepository.findByEmail(email)
    }

    findById(id: string) {
        return this.usersRepository.findById(id)
    }

    // Não devolve o passwordHash
    toPublic(user: User) {
        const { passwordHash, ...rest } = user;
        return rest;
    }

    async deleteAccount(userId: string, password: string) {
        const user = await this.usersRepository.findById(userId);
        if (!user) throw new NotFoundException();
        
        const boardIds = await this.usersRepository.findBoardIdsByUser(userId);

        // Senha primeiro, para não revelar os boards de quem não a conhece
        if (!(await argon2.verify(user.passwordHash, password))) {
            throw new ForbiddenException('Invalid password');
        }

        // RF10: owner de algum board não pode excluir a conta
        const owned = await this.usersRepository.findOwnedBoards(userId);
        if (owned.length > 0) {
            throw new ConflictException({
                message: 'Transfer ownership or delete these boards before deleting your account',
                boards: owned,
            });
        }

        try {
            await this.usersRepository.remove(userId);
        } catch (error) {
            // Virou owner de um board entre a checagem e a exclusão: a FK sem cascade barra
            if (isForeignKeyViolation(error)) {
            throw new ConflictException('You own boards. Transfer ownership or delete them first');
            }
            throw error;
        }

        for (const boardId of boardIds) {
            this.realtime.emitToBoard(boardId, 'member.removed', { userId });
        }

        this.realtime.disconnectUser(userId);
    }
}