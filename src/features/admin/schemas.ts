import { z } from 'zod';
import { WASTE_CLASS_VALUES } from '@/lib/waste-classes';

export const DropPointFormSchema = z.object({
  name: z.string().trim().min(1, 'Nama lokasi wajib diisi.'),
  lat: z.coerce
    .number({ error: 'Latitude harus berupa angka.' })
    .min(-90, 'Latitude minimal -90.')
    .max(90, 'Latitude maksimal 90.'),
  lng: z.coerce
    .number({ error: 'Longitude harus berupa angka.' })
    .min(-180, 'Longitude minimal -180.')
    .max(180, 'Longitude maksimal 180.'),
  address: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  accepted_types: z
    .array(z.enum(WASTE_CLASS_VALUES))
    .min(1, 'Pilih minimal 1 kategori sampah diterima.'),
});

export type DropPointFormPayload = z.infer<typeof DropPointFormSchema>;

export const AdminRedemptionStatusSchema = z.enum(['pending', 'fulfilled', 'cancelled']);
export type AdminRedemptionStatus = z.infer<typeof AdminRedemptionStatusSchema>;

function normalizeJoinObject<T extends z.ZodTypeAny>(schema: T) {
  return z
    .union([
      schema.nullable(),
      z.array(schema).transform((items) => items[0] ?? null),
    ])
    .optional()
    .default(null);
}

export const AdminRedemptionItemSchema = z.object({
  id: z.string().min(1),
  user_id: z.string().min(1),
  reward_id: z.string().min(1),
  cost_points: z.number().int().positive(),
  status: AdminRedemptionStatusSchema,
  code: z.string().min(1),
  created_at: z.string(),
  rewards: normalizeJoinObject(z.object({ name: z.string() })),
  profiles: normalizeJoinObject(z.object({ nickname: z.string().nullable() })),
});

export const AdminRedemptionsResponseSchema = z.object({
  items: z.array(AdminRedemptionItemSchema),
});

export const AdminRedemptionUpdateResponseSchema = z.object({
  id: z.string().min(1),
  status: AdminRedemptionStatusSchema,
});

export type AdminRedemptionItem = z.infer<typeof AdminRedemptionItemSchema>;

export const RewardKindSchema = z.enum(['voucher', 'merchandise', 'donation']);
export type RewardKind = z.infer<typeof RewardKindSchema>;

export const AdminRewardItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().nullable(),
  cost_points: z.number().int().positive(),
  stock: z.number().int().min(0),
  kind: RewardKindSchema,
  partner: z.string().nullable(),
  active: z.boolean(),
});

export const AdminRewardsResponseSchema = z.object({
  items: z.array(AdminRewardItemSchema),
});

export const AdminRewardInputSchema = z.object({
  name: z.string().trim().min(1, 'Nama reward wajib diisi.').max(80, 'Nama maksimal 80 karakter.'),
  description: z.string().trim().max(240, 'Deskripsi maksimal 240 karakter.').nullable().optional(),
  cost_points: z.number().int().positive('Harga poin harus lebih dari 0.'),
  stock: z.number().int().min(0, 'Stok tidak boleh negatif.'),
  kind: RewardKindSchema,
  partner: z.string().trim().max(80, 'Mitra maksimal 80 karakter.').nullable().optional(),
  active: z.boolean().optional(),
});

export const AdminRewardUpdateSchema = AdminRewardInputSchema.partial();

export type AdminRewardItem = z.infer<typeof AdminRewardItemSchema>;
