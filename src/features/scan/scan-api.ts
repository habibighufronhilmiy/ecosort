'use client';

import {
  ClientApiError,
  getOptionalAccessToken,
  parseClientApiError,
} from '@/lib/api-client';
import type { WasteClass } from '@/lib/waste-classes';
import {
  ClassifyResponseSchema,
  CorrectScanResponseSchema,
  SaveScanResponseSchema,
} from '@/features/scan/schemas';
import type { ClassifyResult, CorrectScanResult, SaveScanResult } from '@/features/scan/types';

export { ClientApiError as ScanApiError };

/** Call POST /api/classify with a resized JPEG data URL. */
export async function classifyWasteImage(imageBase64: string): Promise<ClassifyResult> {
  const token = await getOptionalAccessToken();
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch('/api/classify', {
    method: 'POST',
    headers,
    body: JSON.stringify({ imageBase64 }),
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal mengklasifikasi. Coba foto ulang.');
  }

  const data: unknown = await response.json();
  return ClassifyResponseSchema.parse(data);
}

/** Persist a completed classification to POST /api/scans when anonymous auth is active. */
export async function saveScanResult(payload: {
  predicted_class: WasteClass;
  confidence: number;
  final_class: WasteClass;
  source: string;
}): Promise<SaveScanResult | null> {
  const token = await getOptionalAccessToken();
  if (!token) return null;

  const response = await fetch('/api/scans', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    if (response.status === 401) return null;
    throw await parseClientApiError(response, 'Gagal menyimpan hasil scan.');
  }

  const data: unknown = await response.json();
  return SaveScanResponseSchema.parse(data);
}

/** Update a saved scan's final class via PATCH /api/scans/:id. */
export async function correctScanClass(
  scanId: string,
  finalClass: WasteClass
): Promise<CorrectScanResult> {
  const token = await getOptionalAccessToken();
  if (!token) {
    throw new ClientApiError('UNAUTHORIZED', 'Sesi anonim belum aktif.', 401);
  }

  const response = await fetch(`/api/scans/${encodeURIComponent(scanId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ final_class: finalClass }),
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal menyimpan koreksi kelas.');
  }

  const data: unknown = await response.json();
  return CorrectScanResponseSchema.parse(data);
}
