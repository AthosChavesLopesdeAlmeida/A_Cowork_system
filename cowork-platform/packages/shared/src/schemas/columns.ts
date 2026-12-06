import { z } from 'zod'

export const CreateColumnSchema = z.object({
    name: z.string().trim().min(1).max(120)
})

export const UpdateColumnSchema = z.object({
    name: z.string().trim().min(1).max(120).optional(),
    prevId: z.string().uuid().nullable().optional(),
    nextId: z.string().uuid().nullable().optional(),
})
    .refine(
        (v) => v.name !== undefined || v.nextId !== undefined || v.prevId !== undefined,
        'at least one field is required'  
    )
    .refine(
        (v) => v.prevId == null || v.prevId !== v.nextId, 
        'prevId and nextId must be different'  
    )

export type CreateColumnInput = z.infer<typeof CreateColumnSchema>
export type UpdateColumnInput = z.infer<typeof UpdateColumnSchema>