import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getUserFromRequest, createServiceClient } from '@/lib/supabase/server';
import { rateLimit } from '@/lib/rate-limit';

const CreateSchema = z.object({
  predicted_class: z.string(),
  confidence: z.number().min(0).max(1),
  final_class: z.string(),
  image_url: z.string().optional(),
  source: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Login anonim diperlukan.' } }, { status: 401 });
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!rateLimit(`scans:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan.' } }, { status: 429 });
  }
  try {
    const body = await request.json();
    const parsed = CreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: 'INVALID_INPUT', message: 'Data scan tidak valid.' } }, { status: 400 });
    }
    const supabase = createServiceClient();
    await supabase.from('profiles').upsert({ id: user.id }, { onConflict: 'id', ignoreDuplicates: true });
    const { data, error } = await supabase
      .from('scans')
      .insert({
        user_id: user.id,
        predicted_class: parsed.data.predicted_class,
        confidence: parsed.data.confidence,
        final_class: parsed.data.final_class,
        image_url: parsed.data.image_url ?? null,
        source: parsed.data.source ?? 'gemini',
        corrected: parsed.data.predicted_class !== parsed.data.final_class,
      })
      .select('id, points_awarded')
      .single();
    if (error) throw error;
    return NextResponse.json({ id: data.id, points_awarded: data.points_awarded }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Gagal menyimpan scan.' } }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Login anonim diperlukan.' } }, { status: 401 });
  }
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('scans')
    .select('id, predicted_class, final_class, confidence, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) {
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Gagal memuat riwayat.' } }, { status: 500 });
  }
  return NextResponse.json({ items: data ?? [] });
}