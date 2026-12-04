import { z } from 'zod';

export const ProfileResponseSchema = z.object({
  nickname: z.string().nullable(),
  points: z.number().int().nonnegative().default(0),
});

export const UpdateNicknameResponseSchema = z.object({
  nickname: z.string().min(3).max(24),
});

export type ProfileData = z.infer<typeof ProfileResponseSchema>;
export type UpdateNicknameData = z.infer<typeof UpdateNicknameResponseSchema>;
