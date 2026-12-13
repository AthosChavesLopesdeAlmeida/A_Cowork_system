import { z } from 'zod'

export const CreateTaskSchema = z.object({
    columnId: z.string().uuid(),
    title: z.string().trim().min(1).max(200),
    description: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
    dueDate: z.iso.date().optional()
})

export const UpdateTaskSchema = z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().optional().nullable(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    dueDate: z.iso.date().optional().nullable()
})
    .refine(
        (v) => v.title !== undefined || v.description !== undefined || v.priority !== undefined || v.dueDate !== undefined,
        'at least one field is required'  
    )

export const MoveTaskSchema = z
  .object({
    columnId: z.string().uuid(),
    prevTaskId: z.string().uuid().nullable().optional(),
    nextTaskId: z.string().uuid().nullable().optional(),
  })
  .refine(
    (v) => v.prevTaskId == null || v.prevTaskId !== v.nextTaskId,
    'prevTaskId and nextTaskId must be different',
  );

export const SetTaskCompletionSchema = z.object({
    completed: z.boolean()
})

export type CreateTaskInput = z.infer<typeof CreateTaskSchema> 
export type UpdateTaskInput = z.infer<typeof UpdateTaskSchema>
export type MoveTaskInput = z.infer<typeof MoveTaskSchema>
export type SetTaskCompletionInput = z.infer<typeof SetTaskCompletionSchema>