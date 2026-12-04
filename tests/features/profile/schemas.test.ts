import { describe, expect, it } from 'vitest';
import {
  ProfileResponseSchema,
  UpdateNicknameResponseSchema,
} from '../../../src/features/profile/schemas';

describe('profile API response schemas', () => {
  it('validates nullable nickname and points in profile payload', () => {
    expect(ProfileResponseSchema.parse({ nickname: null, points: 40 })).toEqual({
      nickname: null,
      points: 40,
    });
    expect(ProfileResponseSchema.parse({ nickname: 'EcoIndramayu', points: 120 })).toEqual({
      nickname: 'EcoIndramayu',
      points: 120,
    });
  });

  it('validates nickname update payload bounds', () => {
    expect(UpdateNicknameResponseSchema.safeParse({ nickname: 'Eco26' }).success).toBe(true);
    expect(UpdateNicknameResponseSchema.safeParse({ nickname: 'ab' }).success).toBe(false);
  });
});
