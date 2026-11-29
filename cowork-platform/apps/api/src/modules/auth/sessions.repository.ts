import { Inject, Injectable } from '@nestjs/common'
import { DB } from '../../database/database.constants.js'
import { eq, and, sessions, isNull, type Database, } from '@cowork/db'

@Injectable()
export class SessionsRepository {
    constructor(@Inject(DB) private readonly db: Database) {}

    async create (data: typeof sessions.$inferInsert) {
        const [session] = await this.db.insert(sessions).values(data).returning();
        return session;
    }

    async findById(id: string) {
        const [session] = await this.db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
        return session ?? null;
    }

    // Só revoga se ainda estiver ativa, então chamar duas vezes não altera revoked_at
    async revoke(id: string) {
        await this.db
        .update(sessions)
        .set({ revokedAt: new Date() })
        .where(and(eq(sessions.id, id), isNull(sessions.revokedAt)));
    }
}