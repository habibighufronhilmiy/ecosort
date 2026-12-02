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

/**
 * Fallback drop points for an unconfigured local preview (no Supabase env).
 * Mirrors supabase/seed/0001_drop_points.sql; tests/lib/drop-points.test.ts
 * fails when the two drift apart. Never add placeholder rows here: the seed
 * deletes them, so the preview must not claim facilities that do not exist.
 */
export const PREVIEW_SEED_DROP_POINTS: DropPoint[] = [
  {
    id: 'seed-tpa-pecuk',
    name: 'TPA Pecuk',
    lat: -6.339987,
    lng: 108.300092,
    accepted_types: ['organic', 'plastic', 'paper', 'metal', 'glass'],
    address: 'Desa Pecuk, Kecamatan Sindang, Kabupaten Indramayu',
    verified: true,
  },
  {
    id: 'seed-bank-sampah-induk-berlian',
    name: 'Bank Sampah Induk Berlian',
    lat: -6.321127,
    lng: 108.318755,
    accepted_types: ['plastic', 'paper', 'metal', 'glass'],
    address: 'Jl. Mayor Dasuki No. 1, Penganjang, Kecamatan Sindang, Kabupaten Indramayu',
    verified: true,
  },
  {
    id: 'seed-bank-sampah-jambangan-jaya',
    name: 'Bank Sampah Jambangan Jaya',
    lat: -6.330961,
    lng: 108.323541,
    accepted_types: ['plastic', 'paper', 'metal', 'glass'],
    address: 'Kelurahan Lemahabang, Kecamatan Indramayu, Kabupaten Indramayu',
    verified: true,
  },
  {
    id: 'seed-bank-sampah-bumi-indramayu-lestari',
    name: 'Bank Sampah Bumi Indramayu Lestari',
    lat: -6.373557,
    lng: 108.365472,
    accepted_types: ['plastic', 'paper', 'metal', 'glass'],
    address: 'Penimbangan bergilir, Desa Rawadalem, Kecamatan Balongan, Kabupaten Indramayu',
    verified: true,
  },
  {
    id: 'seed-tps-3r-desa-ilir',
    name: 'TPS 3R Desa Ilir',
    lat: -6.353795,
    lng: 108.102463,
    accepted_types: ['organic', 'plastic', 'paper'],
    address: 'Desa Ilir, Kecamatan Kandanghaur, Kabupaten Indramayu',
    verified: true,
  },
];
