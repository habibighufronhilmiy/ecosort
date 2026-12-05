import { describe, expect, it } from 'vitest';
import {
  buildCorrectedScanResult,
  buildInitialScanDisplay,
  canCorrectScan,
  DAILY_SCAN_LIMIT,
  formatRemainingScansText,
  isUnrecognizedScan,
  normalizeRemainingScans,
} from '../../../src/features/scan/scan-utils';
import { WASTE_CLASS_META } from '../../../src/lib/waste-classes';

describe('scan-utils audit safeguards', () => {
  it('marks unknown, fallback, and low-confidence results as unrecognized', () => {
    expect(
      isUnrecognizedScan({ predicted_class: 'unknown', confidence: 0, source: 'fallback' })
    ).toBe(true);
    expect(
      isUnrecognizedScan({ predicted_class: 'plastic', confidence: 0.34, source: 'gemini' })
    ).toBe(true);
    expect(
      isUnrecognizedScan({ predicted_class: 'plastic', confidence: 0.9, source: 'fallback' })
    ).toBe(true);
    expect(
      isUnrecognizedScan({ predicted_class: 'plastic', confidence: 0.35, source: 'gemini' })
    ).toBe(false);
  });

  it('allows corrections only for saved, recognized, non-fallback scans', () => {
    expect(
      canCorrectScan({
        predicted_class: 'plastic',
        confidence: 0.88,
        source: 'gemini',
        saved: true,
        scan_id: 'scan-123',
      })
    ).toBe(true);

    expect(
      canCorrectScan({
        predicted_class: 'unknown',
        confidence: 0,
        source: 'fallback',
        saved: false,
        scan_id: null,
      })
    ).toBe(false);

    expect(
      canCorrectScan({
        predicted_class: 'plastic',
        confidence: 0.2,
        source: 'gemini',
        saved: false,
        scan_id: null,
      })
    ).toBe(false);

    expect(
      canCorrectScan({
        predicted_class: 'plastic',
        confidence: 0.85,
        source: 'gemini',
        saved: false,
        scan_id: null,
      })
    ).toBe(false);
  });

  it('normalizes low-confidence scans to unknown retake guidance', () => {
    const display = buildInitialScanDisplay({
      predicted_class: 'glass',
      confidence: 0.22,
      advice: 'Kaca harus dibungkus.',
      disposal: 'Pisahkan botol kaca.',
      source: 'gemini',
      saved: false,
      scan_id: null,
    });

    expect(display.final_class).toBe('unknown');
    expect(display.disposal).toContain('Foto ulang');
    expect(display.disposal).not.toContain('kaca');
  });

  it('replaces both disposal and advice guidance with the corrected waste class', () => {
    const initial = buildInitialScanDisplay({
      predicted_class: 'plastic',
      confidence: 0.82,
      advice: 'Botol plastik harus dibilas sebelum disetor.',
      disposal: 'Masukkan plastik ke tempat sampah terpilah.',
      source: 'gemini',
      saved: true,
      scan_id: 'scan-1',
    });

    const corrected = buildCorrectedScanResult(initial, 'hazardous');
    expect(corrected.final_class).toBe('hazardous');
    expect(corrected.disposal).toBe(WASTE_CLASS_META.hazardous.disposalGuide);
    expect(corrected.advice).toContain(WASTE_CLASS_META.hazardous.label);
    expect(corrected.disposal).not.toContain('plastik');
    expect(corrected.advice).not.toContain('Botol plastik');
  });

  it('normalizes and formats remaining daily rewarded scans within 0..50', () => {
    expect(DAILY_SCAN_LIMIT).toBe(50);
    expect(normalizeRemainingScans(49)).toBe(49);
    expect(normalizeRemainingScans(0)).toBe(0);
    expect(normalizeRemainingScans(-3)).toBe(0);
    expect(normalizeRemainingScans(99)).toBe(50);
    expect(normalizeRemainingScans(null)).toBeNull();
    expect(normalizeRemainingScans(undefined)).toBeNull();

    expect(formatRemainingScansText(49)).toBe('Sisa scan berpoin hari ini: 49/50');
    expect(formatRemainingScansText(0)).toBe('Sisa scan berpoin hari ini: 0/50');
  });
});
