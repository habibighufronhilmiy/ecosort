import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { rateLimit } from '@/lib/rate-limit';

function errorCode(message: string) {
  if (message.includes('INSUFFICIENT_POINTS')) {
    return { status: 400, code: 'INVALID_INPUT', text: 'Poin belum cukup untuk reward ini.' };
  }
  if (message.includes('OUT_OF_STOCK')) {
    return { status: 409, code: 'INVALID_INPUT', text: 'Stok reward habis.' };
  }
  if (message.includes('REWARD_NOT_FOUND')) {
    return { status: 404, code: 'NOT_FOUND', text: 'Reward tidak ditemukan.' };
  }
  if (message.includes('UNAUTHORIZED')) {
    return { status: 401, code: 'UNAUTHORIZED', text: 'Login anonim diperlukan.' };
  }
  return { status: 500, code: 'INTERNAL', text: 'Gagal menukar poin.' };
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Login anonim diperlukan.' } },
      { status: 401 }
    );
  }

  const supabase = createServiceClient();
  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  const user = authData?.user;
  if (authError || !user) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Login anonim diperlukan.' } },
      { status: 401 }
    );
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!rateLimit(`redeem:${user.id}:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: { code: 'RATE_LIMITED', message: 'Terlalu banyak percobaan. Coba lagi nanti.' } },
      { status: 429 }
    );
  }

  try {
    const { id } = await params;
    const { data, error } = await supabase.rpc('redeem_reward', { p_reward_id: id, p_user_id: user.id });
    if (error) {
      const mapped = errorCode(error.message);
      return NextResponse.json(
        { error: { code: mapped.code, message: mapped.text } },
        { status: mapped.status }
      );
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row) throw new Error('empty redemption result');
    return NextResponse.json(row, { status: 201 });
  } catch (error) {
    console.error('[rewards] redeem failed:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal menukar poin.' } },
      { status: 500 }
    );
  }
}