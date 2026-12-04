'use client';

import { parseClientApiError } from '@/lib/api-client';
import { fetchPublicDropPoints } from '@/lib/drop-points-client';
import {
  AdminRewardItemSchema,
  AdminRewardsResponseSchema,
  AdminRedemptionsResponseSchema,
  AdminRedemptionUpdateResponseSchema,
  type AdminRedemptionItem,
  type AdminRedemptionStatus,
  type AdminRewardItem,
  type DropPointFormPayload,
} from '@/features/admin/schemas';

export type AdminRewardPayload = {
  name: string;
  description?: string | null;
  cost_points: number;
  stock: number;
  kind: 'voucher' | 'merchandise' | 'donation';
  partner?: string | null;
  active?: boolean;
};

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

/** Fetch redemption list using in-memory admin token via GET /api/admin/redemptions. */
export async function fetchAdminRedemptions(adminToken: string): Promise<AdminRedemptionItem[]> {
  const response = await fetch('/api/admin/redemptions', {
    method: 'GET',
    headers: buildAdminHeaders(adminToken, false),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal memuat daftar penukaran poin.');
  }

  const json: unknown = await response.json();
  return AdminRedemptionsResponseSchema.parse(json).items;
}

/** Update a redemption status to fulfilled or cancelled via PATCH /api/admin/redemptions/:id. */
export async function updateAdminRedemptionStatus(
  id: string,
  status: Exclude<AdminRedemptionStatus, 'pending'>,
  adminToken: string
): Promise<{ id: string; status: AdminRedemptionStatus }> {
  const response = await fetch(`/api/admin/redemptions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: buildAdminHeaders(adminToken, true),
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal memperbarui status penukaran.');
  }

  const json: unknown = await response.json();
  return AdminRedemptionUpdateResponseSchema.parse(json);
}

/** Fetch every reward (including inactive) via GET /api/admin/rewards. */
export async function fetchAdminRewards(adminToken: string): Promise<AdminRewardItem[]> {
  const response = await fetch('/api/admin/rewards', {
    method: 'GET',
    headers: buildAdminHeaders(adminToken, false),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal memuat katalog reward.');
  }

  const json: unknown = await response.json();
  return AdminRewardsResponseSchema.parse(json).items;
}

/** Create a reward via POST /api/admin/rewards. */
export async function createAdminReward(
  payload: AdminRewardPayload,
  adminToken: string
): Promise<AdminRewardItem> {
  const response = await fetch('/api/admin/rewards', {
    method: 'POST',
    headers: buildAdminHeaders(adminToken, true),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal menyimpan reward.');
  }

  const json: unknown = await response.json();
  return AdminRewardItemSchema.parse(json);
}

/** Update a reward (fields or active flag) via PATCH /api/admin/rewards/:id. */
export async function updateAdminReward(
  id: string,
  payload: Partial<AdminRewardPayload>,
  adminToken: string
): Promise<AdminRewardItem> {
  const response = await fetch(`/api/admin/rewards/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: buildAdminHeaders(adminToken, true),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal memperbarui reward.');
  }

  const json: unknown = await response.json();
  return AdminRewardItemSchema.parse(json);
}
