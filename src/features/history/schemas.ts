import { z } from 'zod';

export const HistoryScanItemSchema = z.object({
  id: z.string().min(1),
  predicted_class: z.string().min(1),
  final_class: z.string().min(1),
  confidence: z.coerce.number().min(0).max(1),
  created_at: z.string().min(1),
});

export const HistoryListResponseSchema = z.object({
  items: z.array(HistoryScanItemSchema),
});
