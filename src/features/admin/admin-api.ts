'use client';

import { parseClientApiError } from '@/lib/api-client';
import { fetchPublicDropPoints } from '@/lib/drop-points-client';
import type { DropPointFormPayload } from '@/features/admin/schemas';

export { fetchPublicDropPoints as fetchAdminDropPoints };

function buildAdminHeaders(adminToken: string, includeJson = false): HeadersInit {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  const trimmed = adminToken.trim();
  if (trimmed) {
    headers['x-admin-token'] = trimmed;
  }
  return headers;
}

/** Create a new drop point via POST /api/drop-points. */
export async function createAdminDropPoint(
  payload: DropPointFormPayload,
  adminToken: string
): Promise<{ id: string }> {
  const response = await fetch('/api/drop-points', {
    method: 'POST',
    headers: buildAdminHeaders(adminToken, true),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal menambahkan drop point.');
  }

  return (await response.json()) as { id: string };
}

/** Update an existing drop point via PATCH /api/drop-points/:id. */
export async function updateAdminDropPoint(
  id: string,
  payload: Partial<DropPointFormPayload> & { verified?: boolean },
  adminToken: string
): Promise<{ id: string }> {
  const response = await fetch(`/api/drop-points/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: buildAdminHeaders(adminToken, true),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal memperbarui drop point.');
  }

  return (await response.json()) as { id: string };
}

/** Delete a drop point via DELETE /api/drop-points/:id. */
export async function deleteAdminDropPoint(id: string, adminToken: string): Promise<void> {
  const response = await fetch(`/api/drop-points/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildAdminHeaders(adminToken, false),
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal menghapus drop point.');
  }
}
