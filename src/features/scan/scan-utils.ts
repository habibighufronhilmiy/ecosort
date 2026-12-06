import {
  getWasteClassMeta,
  MIN_SCAN_CONFIDENCE,
  type WasteClass,
} from '@/lib/waste-classes';
import type { ClassifyResult } from '@/features/scan/types';

export const DAILY_SCAN_LIMIT = 50;

export interface ScanDisplayState {
  predicted_class: WasteClass;
  final_class: WasteClass;
  confidence: number;
  advice: string;
  disposal: string;
  source: string;
}

export const UNRECOGNIZED_DISPLAY = {
  headline: 'Tidak dapat dikenali',
  disposal: 'Foto ulang dengan objek lebih dekat, fokus jelas, dan pencahayaan cukup.',
  advice:
    'Gambar belum dapat dikenali dengan yakin. Scan ini tidak disimpan ke riwayat dan belum mendapatkan poin.',
} as const;

/** Determine whether a classification result should be shown as unrecognized / retake-photo state. */
export function isUnrecognizedScan(
  classification: Pick<ClassifyResult, 'predicted_class' | 'confidence' | 'source'>
): boolean {
  return (
    classification.predicted_class === 'unknown' ||
    classification.source === 'fallback' ||
    classification.confidence < MIN_SCAN_CONFIDENCE
  );
}

/** Correction controls are allowed only when a recognized scan was saved on the server. */
export function canCorrectScan(
  classification: Pick<ClassifyResult, 'predicted_class' | 'confidence' | 'source' | 'saved' | 'scan_id'>
): boolean {
  return (
    Boolean(classification.scan_id) &&
    Boolean(classification.saved) &&
    !isUnrecognizedScan(classification)
  );
}

/** Build display data for a newly classified scan, normalizing low-confidence or fallback responses. */
export function buildInitialScanDisplay(classification: ClassifyResult): ScanDisplayState {
  if (isUnrecognizedScan(classification)) {
    return {
      predicted_class: 'unknown',
      final_class: 'unknown',
      confidence: classification.confidence,
      advice: UNRECOGNIZED_DISPLAY.advice,
      disposal: UNRECOGNIZED_DISPLAY.disposal,
      source: classification.source,
    };
  }

  return {
    predicted_class: classification.predicted_class,
    final_class: classification.predicted_class,
    confidence: classification.confidence,
    advice: classification.advice,
    disposal: classification.disposal,
    source: classification.source,
  };
}

/** Replace waste class and its disposal/advice guidance cleanly after a user correction. */
export function buildCorrectedScanResult(
  previous: ScanDisplayState,
  nextClass: WasteClass
): ScanDisplayState {
  const meta = getWasteClassMeta(nextClass);
  return {
    ...previous,
    final_class: nextClass,
    disposal: meta.disposalGuide,
    advice: `Jenis sampah dikoreksi menjadi ${meta.label}. ${meta.adviceGuide}`,
  };
}

/** Normalize remaining_scans returned by /api/classify into the 0..50 daily cap or null when unavailable. */
export function normalizeRemainingScans(remainingScans: number | null | undefined): number | null {
  if (typeof remainingScans !== 'number' || !Number.isFinite(remainingScans)) {
    return null;
  }
  return Math.min(DAILY_SCAN_LIMIT, Math.max(0, Math.floor(remainingScans)));
}

/** Format daily rewarded-scan quota copy in Indonesian for /scan. */
export function formatRemainingScansText(remainingScans: number): string {
  const normalized = normalizeRemainingScans(remainingScans) ?? 0;
  return `Sisa scan berpoin hari ini: ${normalized}/${DAILY_SCAN_LIMIT}`;
}
