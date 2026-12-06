import { pgTable, uuid, varchar, text, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { boards } from './boards';
import { columns } from './columns';
import { users } from './users';

export const priorityEnum = pgEnum('priority', ['low', 'medium', 'high']) 

export const tasks = pgTable('tasks', {
    id: uuid('id').primaryKey().defaultRandom(),
    boardId: uuid('board_id').notNull().references(() => boards.id, { onDelete: 'cascade' }),
    columnId: uuid('column_id').notNull().references(() => columns.id, { onDelete: 'cascade' }),
    creatorId: uuid('creator_id').references(() => users.id, { onDelete: 'set null' }),
    
    title: varchar('title', { length: 200 }).notNull(),
    description: text('description'),
    priority: priorityEnum('priority').notNull().default('medium'),
    dueDate: timestamp('due_date', { withTimezone: true }),
    position: text('position').notNull(),

    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date)
},
    (t) => [
        index('tasks_board_id_idx').on(t.boardId),
        index('tasks_column_id_position_idx').on(t.columnId, t.position),
    ],
)
