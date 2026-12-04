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
} from '@/features/scan/schemas';
import type { ClassifyResult, CorrectScanResult } from '@/features/scan/types';

export { ClientApiError as ScanApiError };

/** Call POST /api/classify with a resized JPEG data URL. */
export async function classifyWasteImage(
  imageBase64: string,
  options?: { saveImage?: boolean }
): Promise<ClassifyResult> {
  const token = await getOptionalAccessToken();
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch('/api/classify', {
    method: 'POST',
    headers,
    body: JSON.stringify({ imageBase64, saveImage: options?.saveImage ?? false }),
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal mengklasifikasi. Coba foto ulang.');
  }

  const data: unknown = await response.json();
  return ClassifyResponseSchema.parse(data);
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
