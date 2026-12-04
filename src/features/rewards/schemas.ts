import { z } from 'zod';

const RedemptionStatusSchema = z.enum(['pending', 'fulfilled', 'cancelled']);

const RewardSummarySchema = z
  .object({
    name: z.string(),
    kind: z.string(),
    partner: z.string().nullable().optional().default(null),
  })
  .nullable();

const NormalizedRewardSummarySchema = z
  .union([
    RewardSummarySchema,
    z.array(RewardSummarySchema).transform((items) => items[0] ?? null),
  ])
  .optional()
  .default(null);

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

export const UserRedemptionItemSchema = z.object({
  id: z.string().min(1),
  reward_id: z.string().min(1),
  cost_points: z.number().int().positive(),
  status: RedemptionStatusSchema,
  code: z.string().min(1),
  created_at: z.string(),
  rewards: NormalizedRewardSummarySchema,
});

export const UserRedemptionsResponseSchema = z.object({
  items: z.array(UserRedemptionItemSchema),
});

export const RewardProfileBalanceSchema = z.object({
  nickname: z.string().nullable().optional().default(null),
  points: z.number().int().nonnegative().default(0),
});
