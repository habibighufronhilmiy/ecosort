import { z } from 'zod';
import { ALL_WASTE_CLASS_VALUES } from '@/lib/waste-classes';
import { ApiErrorEnvelopeSchema } from '@/lib/api-client';

export const ClassifyResponseSchema = z.object({
  predicted_class: z.enum(ALL_WASTE_CLASS_VALUES),
  confidence: z.number().min(0).max(1),
  advice: z.string(),
  disposal: z.string(),
  source: z.string().default('fallback'),
  scan_id: z.string().nullable().optional().default(null),
  points_awarded: z.number().int().nonnegative().optional().default(0),
  points_limited: z.boolean().optional().default(false),
  remaining_scans: z.number().int().nonnegative().nullable().optional().default(null),
  saved: z.boolean().optional().default(false),
});

export const CorrectScanResponseSchema = z.object({
  id: z.string().min(1),
  corrected: z.boolean(),
});

export const ApiErrorSchema = ApiErrorEnvelopeSchema;