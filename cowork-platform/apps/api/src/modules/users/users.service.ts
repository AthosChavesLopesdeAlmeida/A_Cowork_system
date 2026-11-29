import { Injectable } from '@nestjs/common';
import type { users } from '@cowork/db';
import { UsersRepository } from './users.repository.js';

type User = typeof users.$inferSelect;

@Injectable()
export class UsersService {
    constructor(private readonly UsersRepository: UsersRepository) {}

    create (data: typeof users.$inferInsert) {
        return this.UsersRepository.create(data)
    }

    findByEmail(email: string) {
        return this.UsersRepository.findByEmail(email)
    }

    findById(id: string) {
        return this.UsersRepository.findByEmail(id)
    }

    // Não devolve o passwordHash
    toPublic(user: User) {
        const { passwordHash, ...rest } = user;
        return rest;
    }
}