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
