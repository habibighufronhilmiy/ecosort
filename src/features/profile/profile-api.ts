'use client';

import {
  ClientApiError,
  getOptionalAccessToken,
  parseClientApiError,
} from '@/lib/api-client';
import {
  ProfileResponseSchema,
  UpdateNicknameResponseSchema,
  type ProfileData,
  type UpdateNicknameData,
} from '@/features/profile/schemas';

export interface ProfileFetchResult {
  profile: ProfileData;
  hasActiveSession: boolean;
}

/** Load the current anonymous user's nickname and points from GET /api/profile. */
export async function fetchProfile(): Promise<ProfileFetchResult> {
  const token = await getOptionalAccessToken();
  if (!token) {
    return {
      profile: { nickname: null, points: 0 },
      hasActiveSession: false,
    };
  }

  const response = await fetch('/api/profile', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });

  if (!response.ok) {
    if (response.status === 401) {
      return {
        profile: { nickname: null, points: 0 },
        hasActiveSession: false,
      };
    }
    throw await parseClientApiError(response, 'Gagal memuat profil.');
  }

  const json: unknown = await response.json();
  return {
    profile: ProfileResponseSchema.parse(json),
    hasActiveSession: true,
  };
}

/** Update the current anonymous user's public leaderboard nickname via PATCH /api/profile. */
export async function updateProfileNickname(nickname: string): Promise<UpdateNicknameData> {
  const token = await getOptionalAccessToken();
  if (!token) {
    throw new ClientApiError(
      'UNAUTHORIZED',
      'Sesi perangkat belum siap. Coba muat ulang halaman lalu simpan lagi.',
      401
    );
  }

  const response = await fetch('/api/profile', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ nickname }),
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal menyimpan nickname.');
  }

  const json: unknown = await response.json();
  return UpdateNicknameResponseSchema.parse(json);
}
