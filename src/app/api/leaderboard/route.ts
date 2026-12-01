import { NextRequest, NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { rateLimit } from '@/lib/rate-limit';
import { createServiceClient, getUserFromRequest } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!rateLimit(`leaderboard:${ip}`, 60, 60_000)) {
    return NextResponse.json(
      { error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan.' } },
      { status: 429 }
    );
  }

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: { code: 'UPSTREAM_FAILED', message: 'Database belum dikonfigurasi.' } },
      { status: 503 }
    );
  }

  try {
    const supabase = createServiceClient();
    const [{ data, error }, user] = await Promise.all([
      supabase
        .from('leaderboard')
        .select('id, nickname, points')
        .order('points', { ascending: false })
        .limit(10),
      getUserFromRequest(request),
    ]);

    if (error) {
      return NextResponse.json(
        { error: { code: 'INTERNAL', message: 'Gagal memuat papan peringkat.' } },
        { status: 500 }
      );
    }

    return NextResponse.json({
      items: data ?? [],
      current_user_id: user?.id ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal memuat papan peringkat.' } },
      { status: 500 }
    );
  }
}
