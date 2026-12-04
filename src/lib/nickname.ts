const BLOCKED_WORDS = [
  'anjing',
  'asu',
  'bajingan',
  'bangsat',
  'bodoh',
  'goblok',
  'idiot',
  'jancok',
  'kontol',
  'memek',
  'bitch',
  'fuck',
  'shit',
];

export interface NicknameResult {
  ok: boolean;
  nickname: string;
  error?: string;
}

/** Normalize and validate a public leaderboard nickname. */
export function validateNickname(input: unknown): NicknameResult {
  if (typeof input !== 'string') {
    return { ok: false, nickname: '', error: 'Nickname harus berupa teks.' };
  }

  const nickname = input.trim().replace(/\s+/g, ' ');
  if (nickname.length < 3 || nickname.length > 24) {
    return { ok: false, nickname, error: 'Nickname harus 3–24 karakter.' };
  }
  if (!/^[a-zA-Z0-9 .'-]+$/.test(nickname)) {
    return {
      ok: false,
      nickname,
      error: 'Nickname hanya boleh huruf, angka, spasi, titik, apostrof, dan strip.',
    };
  }

  const lower = nickname.toLowerCase();
  if (BLOCKED_WORDS.some((word) => lower.includes(word))) {
    return { ok: false, nickname, error: 'Nickname mengandung kata yang tidak diperbolehkan.' };
  }

  return { ok: true, nickname };
}