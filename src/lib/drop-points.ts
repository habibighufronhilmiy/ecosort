import { z } from 'zod';

export const DropPointSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  accepted_types: z.array(z.string()).default([]),
  address: z.string().nullable().optional().transform((v) => v ?? null),
  verified: z.boolean().default(false),
});

export const DropPointsListResponseSchema = z.object({
  items: z.array(DropPointSchema),
});

export type DropPoint = z.infer<typeof DropPointSchema>;

/** Fallback seed drop points matching supabase/migrations/0001_init.sql for unconfigured local preview. */
export const PREVIEW_SEED_DROP_POINTS: DropPoint[] = [
  {
    id: 'seed-tps-3r-indramayu',
    name: 'TPS 3R Indramayu',
    lat: -6.3264,
    lng: 108.3249,
    accepted_types: ['organic', 'plastic', 'paper'],
    address: 'Kabupaten Indramayu, Jawa Barat',
    verified: true,
  },
  {
    id: 'seed-bank-sampah-sejahtera',
    name: 'Bank Sampah Sejahtera',
    lat: -6.33,
    lng: 108.32,
    accepted_types: ['plastic', 'paper', 'metal'],
    address: 'Indramayu Kota, Jawa Barat',
    verified: true,
  },
];
