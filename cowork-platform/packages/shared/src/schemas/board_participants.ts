import { z } from 'zod'

export const AddMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  role: z.enum(['manager', 'member']).default('member'),
});
export const ChangeMemberStatusSchema = z.object({ role: z.enum(['manager', 'member']) });
export const TransferOwnershipSchema = z.object({ userId: z.string().uuid() });

export type AddMemberInput = z.infer<typeof AddMemberSchema>;
export type ChangeMemberStatusInput = z.infer<typeof ChangeMemberStatusSchema>;
export type TransferOwnershipInput = z.infer<typeof TransferOwnershipSchema>;