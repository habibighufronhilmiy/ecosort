import { z } from 'zod';

export const LeaderboardEntrySchema = z.object({
  id: z.string().min(1),
  nickname: z.string().nullable().optional().transform((v) => v ?? null),
  points: z.coerce.number().int().nonnegative(),
});

export const LeaderboardResponseSchema = z.object({
  items: z.array(LeaderboardEntrySchema),
  current_user_id: z.string().nullable().optional().transform((v) => v ?? null),
});
