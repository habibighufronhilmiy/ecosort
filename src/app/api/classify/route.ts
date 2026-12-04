import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { classifyImage } from '@/lib/ai/router';
import type { Classification } from '@/lib/ai/schemas';
import { stripDataUrl, isValidBase64 } from '@/lib/image';
import { rateLimit } from '@/lib/rate-limit';
import { getUserFromRequest, createServiceClient } from '@/lib/supabase/server';

export const maxDuration = 60;

const RequestSchema = z.object({
  imageBase64: z.string().min(10),
  saveImage: z.boolean().optional().default(false),
});

const DAILY_SCAN_LIMIT = 50;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const cache = new Map<string, { value: Classification & { source: string }; expires: number }>();

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (!rateLimit(`classify:${ip}`, 20, 60_000)) {
      return NextResponse.json(
        { error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan. Coba lagi nanti.' } },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'INVALID_INPUT', message: 'Gambar tidak valid.' } },
        { status: 400 }
      );
    }

    const base64 = stripDataUrl(parsed.data.imageBase64);
    if (!isValidBase64(base64)) {
      return NextResponse.json(
        { error: { code: 'INVALID_INPUT', message: 'Ukuran gambar terlalu besar.' } },
        { status: 400 }
      );
    }

    const hash = createHash('sha256').update(base64).digest('hex');
    const cached = cache.get(hash);
    const result =
      cached && cached.expires > Date.now() ? cached.value : await classifyImage(base64);
    if (!cached || cached.expires <= Date.now()) {
      cache.set(hash, { value: result, expires: Date.now() + CACHE_TTL_MS });
    }

    const user = await getUserFromRequest(request);
    let scanId: string | null = null;
    let pointsAwarded = 0;
    let pointsLimited = false;
    let remainingScans: number | null = null;

    if (user) {
      const supabase = createServiceClient();
      await supabase
        .from('profiles')
        .upsert({ id: user.id }, { onConflict: 'id', ignoreDuplicates: true });

      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count } = await supabase
        .from('scans')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', since);

      const used = count ?? 0;
      remainingScans = Math.max(0, DAILY_SCAN_LIMIT - used);

      // Do not persist or award points for unrecognized/low-confidence images.
      if (result.predicted_class !== 'unknown' && result.confidence >= 0.35) {
        if (used >= DAILY_SCAN_LIMIT) {
          pointsLimited = true;
        } else {
          let imageUrl: string | null = null;
          if (parsed.data.saveImage) {
            try {
              const buffer = Buffer.from(base64, 'base64');
              const path = `${user.id}/${crypto.randomUUID()}.jpg`;
              const { error: uploadError } = await supabase.storage
                .from('scan-images')
                .upload(path, buffer, { contentType: 'image/jpeg', upsert: false });
              if (!uploadError) imageUrl = path;
            } catch (uploadError) {
              console.error('[classify] image upload failed:', uploadError);
            }
          }

          const { data, error } = await supabase
            .from('scans')
            .insert({
              user_id: user.id,
              predicted_class: result.predicted_class,
              confidence: result.confidence,
              final_class: result.predicted_class,
              source: result.source,
              corrected: false,
              image_url: imageUrl,
            })
            .select('id, points_awarded')
            .single();
          if (!error && data) {
            scanId = data.id;
            pointsAwarded = data.points_awarded;
            remainingScans = Math.max(0, DAILY_SCAN_LIMIT - (used + 1));
          }
        }
      }
    }

    return NextResponse.json({
      ...result,
      scan_id: scanId,
      points_awarded: pointsAwarded,
      points_limited: pointsLimited,
      remaining_scans: remainingScans,
      saved: scanId !== null,
    });
  } catch (error) {
    console.error('[classify] unexpected error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}