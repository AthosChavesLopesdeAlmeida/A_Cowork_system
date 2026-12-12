import { pgTable, uuid, text, timestamp } from 'drizzle-orm/pg-core';
import { tasks } from './tasks';
import { users } from './users';

export const comments = pgTable('comments', {
    id: uuid('id').primaryKey().defaultRandom(),
    authorId: uuid('author_id').references(() => users.id, { onDelete: 'set null' }),
    taskId: uuid('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
    content: text('content').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})