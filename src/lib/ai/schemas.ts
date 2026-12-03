import { z } from 'zod';

export const ClassificationSchema = z.object({
  predicted_class: z.enum(['organic', 'plastic', 'paper', 'metal', 'glass', 'hazardous', 'unknown']),
  confidence: z.number().min(0).max(1),
  advice: z.string().max(400),
  disposal: z.string().max(200),
});

export type Classification = z.infer<typeof ClassificationSchema>;