import { z } from 'zod';
import { WASTE_CLASS_VALUES } from '@/lib/waste-classes';
import { ApiErrorEnvelopeSchema } from '@/lib/api-client';

export const ClassifyResponseSchema = z.object({
  predicted_class: z.enum(WASTE_CLASS_VALUES),
  confidence: z.number().min(0).max(1),
  advice: z.string(),
  disposal: z.string(),
  source: z.string().default('fallback'),
});

export const SaveScanResponseSchema = z.object({
  id: z.string().min(1),
  points_awarded: z.number().int().nonnegative(),
});

export const CorrectScanResponseSchema = z.object({
  id: z.string().min(1),
  corrected: z.boolean(),
});

export const ApiErrorSchema = ApiErrorEnvelopeSchema;
