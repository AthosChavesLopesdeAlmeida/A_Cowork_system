import { pgTable, uuid, timestamp, pgEnum, primaryKey, index } from 'drizzle-orm/pg-core';
import { users } from './users';
import { boards } from './boards';

export const roleEnum = pgEnum('role', ['owner', 'manager', 'member']);


export const board_participants = pgTable('board_participants', {
    boardId: uuid('board_id').notNull().references(() => boards.id, {onDelete: 'cascade'}),
    userId: uuid('user_id').notNull().references(() => users.id, {onDelete: 'cascade'}),
    role: roleEnum('role').default('member').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
},
    (t) => [
        primaryKey({columns: [t.boardId, t.userId]}),
        index('board_participants_user_id_idx').on(t.userId),
    ]
)