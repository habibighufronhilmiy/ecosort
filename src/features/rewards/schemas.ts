import { z } from 'zod';

const RedemptionStatusSchema = z.enum(['pending', 'fulfilled', 'cancelled']);

export const RewardItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().nullable().optional().default(null),
  cost_points: z.number().int().positive(),
  stock: z.number().int().nonnegative(),
  kind: z.string().min(1),
  partner: z.string().nullable().optional().default(null),
});

export const RewardsCatalogResponseSchema = z.object({
  items: z.array(RewardItemSchema),
});

export const RedeemResponseSchema = z.object({
  redemption_id: z.string().min(1),
  code: z.string().min(1),
  cost_points: z.number().int().positive(),
  status: RedemptionStatusSchema,
});

export const RewardProfileBalanceSchema = z.object({
  nickname: z.string().nullable().optional().default(null),
  points: z.number().int().nonnegative().default(0),
});
