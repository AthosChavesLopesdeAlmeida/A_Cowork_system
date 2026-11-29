import { Inject, Injectable } from '@nestjs/common';
import { eq, and, type Database, users } from '@cowork/db';
import { DB } from '../../database/database.constants.js';

@Injectable()
export class UsersRepository {
    constructor(@Inject(DB) private readonly db: Database) {}
    
    async create(data: typeof users.$inferInsert) {
        const [user] = await this.db.insert(users).values(data).returning();
        return user;
    }

    async findByEmail (email: string) {
        const [user] = await this.db.select().from(users).where(eq(users.email, email)).limit(1)
        return user ?? null
    }

    async findById (id: string) {
        const [user] = await this.db.select().from(users).where(eq(users.id, id)).limit(1)
        return user ?? null
    }
}