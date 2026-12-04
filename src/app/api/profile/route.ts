import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { validateNickname } from '@/lib/nickname';
import { getUserFromRequest, createServiceClient } from '@/lib/supabase/server';

const PatchSchema = z.object({
  nickname: z.unknown(),
});

export async function GET(request: NextRequest) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Login anonim diperlukan.' } },
      { status: 401 }
    );
  }

  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('nickname, points')
      .eq('id', user.id)
      .maybeSingle();
    if (error) throw error;
    return NextResponse.json({
      nickname: data?.nickname ?? null,
      points: data?.points ?? 0,
    });
  } catch (error) {
    console.error('[profile] get failed:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal memuat profil.' } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Login anonim diperlukan.' } },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'INVALID_INPUT', message: 'Data profil tidak valid.' } },
        { status: 400 }
      );
    }

    const result = validateNickname(parsed.data.nickname);
    if (!result.ok) {
      return NextResponse.json(
        { error: { code: 'INVALID_INPUT', message: result.error } },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, nickname: result.nickname }, { onConflict: 'id' });
    if (error) throw error;

    return NextResponse.json({ nickname: result.nickname });
  } catch (error) {
    console.error('[profile] update failed:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal menyimpan profil.' } },
      { status: 500 }
    );
  }
}