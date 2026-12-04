import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  classifyImage: vi.fn(),
  getUserFromRequest: vi.fn(),
  createServiceClient: vi.fn(),
  rateLimit: vi.fn(),
}));

vi.mock('@/lib/ai/router', () => ({ classifyImage: state.classifyImage }));
vi.mock('@/lib/supabase/server', () => ({
  createServiceClient: state.createServiceClient,
  getUserFromRequest: state.getUserFromRequest,
}));
vi.mock('@/lib/rate-limit', () => ({ rateLimit: state.rateLimit }));

import { NextRequest } from 'next/server';
import { POST } from '@/app/api/classify/route';

const USER = { id: 'user-1' };

interface MockOptions {
  count?: number;
  insertData?: { id: string; points_awarded: number } | null;
  insertError?: { message: string } | null;
}

function supabaseMock({ count = 0, insertData = { id: 'scan-1', points_awarded: 10 }, insertError = null }: MockOptions = {}) {
  const inserts: Array<Record<string, unknown>> = [];
  const uploads: string[] = [];
  const client = {
    storage: {
      from() {
        return {
          upload: async (path: string) => {
            uploads.push(path);
            return { error: null };
          },
        };
      },
    },
    from() {
      return {
        upsert: async () => ({ error: null }),
        select: () => ({
          eq: () => ({
            gte: async () => ({ count, error: null }),
          }),
        }),
        insert: (row: Record<string, unknown>) => {
          inserts.push(row);
          return {
            select: () => ({
              single: async () => ({ data: insertError ? null : insertData, error: insertError }),
            }),
          };
        },
      };
    },
  };
  return { client, inserts, uploads };
}

function request(body: unknown, headers: Record<string, string> = { authorization: 'Bearer anon-token' }) {
  return new NextRequest('http://localhost/api/classify', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

let imageSeed = 0;
function imageBody() {
  imageSeed += 1;
  return { imageBase64: Buffer.from(`waste-photo-${imageSeed}`).toString('base64') };
}

beforeEach(() => {
  vi.clearAllMocks();
  state.rateLimit.mockReturnValue(true);
  state.getUserFromRequest.mockResolvedValue(USER);
});

describe('POST /api/classify', () => {
  it('does not save or award points for the rule-based fallback', async () => {
    const { client, inserts } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);
    state.classifyImage.mockResolvedValue({
      predicted_class: 'unknown',
      confidence: 0,
      advice: 'Foto tidak dapat diklasifikasi otomatis.',
      disposal: 'Pisahkan sampah dan buang sesuai jenisnya.',
      source: 'fallback',
    });

    const response = await POST(request(imageBody()));
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json).toMatchObject({ source: 'fallback', saved: false, points_awarded: 0, scan_id: null });
    expect(inserts).toHaveLength(0);
  });

  it('does not save an unknown class even with high confidence', async () => {
    const { client, inserts } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);
    state.classifyImage.mockResolvedValue({
      predicted_class: 'unknown',
      confidence: 0.92,
      advice: 'Objek bukan sampah.',
      disposal: '-',
      source: 'gemini',
    });

    const response = await POST(request(imageBody()));
    const json = await response.json();

    expect(json).toMatchObject({ saved: false, points_awarded: 0 });
    expect(inserts).toHaveLength(0);
  });

  it('does not save a low-confidence prediction', async () => {
    const { client, inserts } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);
    state.classifyImage.mockResolvedValue({
      predicted_class: 'plastic',
      confidence: 0.2,
      advice: 'Coba foto ulang.',
      disposal: '-',
      source: 'gemini',
    });

    const response = await POST(request(imageBody()));
    const json = await response.json();

    expect(json).toMatchObject({ saved: false, points_awarded: 0 });
    expect(inserts).toHaveLength(0);
  });

  it('saves a confident prediction and returns the awarded points', async () => {
    const { client, inserts } = supabaseMock({ insertData: { id: 'scan-42', points_awarded: 10 } });
    state.createServiceClient.mockReturnValue(client);
    state.classifyImage.mockResolvedValue({
      predicted_class: 'plastic',
      confidence: 0.87,
      advice: 'Buang ke bank sampah.',
      disposal: '-',
      source: 'gemini',
    });

    const response = await POST(request(imageBody()));
    const json = await response.json();

    expect(json).toMatchObject({ saved: true, scan_id: 'scan-42', points_awarded: 10, points_limited: false, remaining_scans: 49 });
    expect(inserts).toHaveLength(1);
    expect(inserts[0]).toMatchObject({ user_id: 'user-1', predicted_class: 'plastic', final_class: 'plastic' });
  });

  it('stops awarding points once the daily limit is reached', async () => {
    const { client, inserts } = supabaseMock({ count: 50 });
    state.createServiceClient.mockReturnValue(client);
    state.classifyImage.mockResolvedValue({
      predicted_class: 'paper',
      confidence: 0.8,
      advice: 'Buang ke bank sampah.',
      disposal: '-',
      source: 'gemini',
    });

    const response = await POST(request(imageBody()));
    const json = await response.json();

    expect(json).toMatchObject({ saved: false, points_awarded: 0, points_limited: true, remaining_scans: 0 });
    expect(inserts).toHaveLength(0);
  });

  it('does not upload the image when saveImage is false', async () => {
    const { client, uploads } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);
    state.classifyImage.mockResolvedValue({
      predicted_class: 'plastic',
      confidence: 0.9,
      advice: 'Buang ke bank sampah.',
      disposal: '-',
      source: 'gemini',
    });

    await POST(request(imageBody()));
    expect(uploads).toHaveLength(0);
  });

  it('uploads the image only when saveImage is true', async () => {
    const { client, uploads, inserts } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);
    state.classifyImage.mockResolvedValue({
      predicted_class: 'plastic',
      confidence: 0.9,
      advice: 'Buang ke bank sampah.',
      disposal: '-',
      source: 'gemini',
    });

    await POST(request({ ...imageBody(), saveImage: true }));
    expect(uploads).toHaveLength(1);
    expect(inserts[0].image_url).toMatch(/^user-1\//);
  });

  it('does not persist anything for anonymous requests', async () => {
    state.getUserFromRequest.mockResolvedValue(null);
    state.classifyImage.mockResolvedValue({
      predicted_class: 'glass',
      confidence: 0.9,
      advice: 'Buang ke bank sampah.',
      disposal: '-',
      source: 'gemini',
    });

    const response = await POST(request(imageBody(), {}));
    const json = await response.json();

    expect(json).toMatchObject({ saved: false, points_awarded: 0 });
    expect(state.createServiceClient).not.toHaveBeenCalled();
  });

  it('rejects malformed input before calling the model', async () => {
    const response = await POST(request({ imageBase64: 'short' }));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error.code).toBe('INVALID_INPUT');
    expect(state.classifyImage).not.toHaveBeenCalled();
  });

  it('returns 429 when the rate limit is hit', async () => {
    state.rateLimit.mockReturnValue(false);

    const response = await POST(request(imageBody()));

    expect(response.status).toBe(429);
    expect(state.classifyImage).not.toHaveBeenCalled();
  });
});
