import { z } from 'zod'

export const CreateBoardSchema = z.object({
    name: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(500).optional()
})

export const UpdateBoardSchema = z.object({
    name: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().min(1).max(500).nullable().optional()
}).refine((v) => Object.keys(v).length > 0, 'at least one field is required')

export type CreateBoardInput = z.infer<typeof CreateBoardSchema>
export type UpdateBoardInput = z.infer<typeof UpdateBoardSchema>
