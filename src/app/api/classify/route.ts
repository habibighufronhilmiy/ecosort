import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { classifyImage } from '@/lib/ai/router';
import { stripDataUrl, isValidBase64 } from '@/lib/image';
import { rateLimit } from '@/lib/rate-limit';
import { getUserFromRequest } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/server';

export const maxDuration = 60;

const RequestSchema = z.object({
  imageBase64: z.string().min(10),
});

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

    const result = await classifyImage(base64);

    // optional cache by hash could be added here

    const user = await getUserFromRequest(request);
    if (user) {
      const supabase = createServiceClient();
      await supabase.from('profiles').upsert({ id: user.id }, { onConflict: 'id', ignoreDuplicates: true });
    }

    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}