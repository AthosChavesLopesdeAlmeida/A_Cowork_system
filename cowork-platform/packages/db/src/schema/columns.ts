import { pgTable, uuid, varchar, text, timestamp, index } from 'drizzle-orm/pg-core';
import { boards } from './boards';

export const columns = pgTable('columns', {
    id: uuid('id').primaryKey().defaultRandom(),
    boardId: uuid('board_id').notNull().references(() => boards.id, {onDelete: 'cascade'}),
    name: varchar('name', {length: 70}).notNull(),
    position: text('position').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, 
    (t) => [index('columns_board_id_idx').on(t.boardId)],
)
