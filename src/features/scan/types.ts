import type { WasteClass } from '@/lib/waste-classes';

export type AiSource = 'gemini' | 'groq' | 'fallback' | string;

export interface ClassifyResult {
  predicted_class: WasteClass;
  confidence: number;
  advice: string;
  disposal: string;
  source: AiSource;
  scan_id?: string | null;
  points_awarded?: number;
  points_limited?: boolean;
  remaining_scans?: number | null;
  saved?: boolean;
}

export interface CorrectScanResult {
  id: string;
  corrected: boolean;
}
