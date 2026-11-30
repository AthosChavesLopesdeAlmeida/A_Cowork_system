import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
import { users } from './users';

export const boards = pgTable('boards', {
    id: uuid('id').primaryKey().defaultRandom(),
    ownerId: uuid('owner_id').notNull().references(() => users.id),
    name: varchar('name', {length: 120}).notNull(),
    description: varchar('description', {length: 500}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})