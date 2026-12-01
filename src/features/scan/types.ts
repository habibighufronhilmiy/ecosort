import type { WasteClass } from '@/lib/waste-classes';

export type AiSource = 'gemini' | 'groq' | 'fallback' | string;

export interface ClassifyResult {
  predicted_class: WasteClass;
  confidence: number;
  advice: string;
  disposal: string;
  source: AiSource;
}

export interface SaveScanResult {
  id: string;
  points_awarded: number;
}

export interface CorrectScanResult {
  id: string;
  corrected: boolean;
}
