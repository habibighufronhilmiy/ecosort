import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest, createServiceClient } from '@/lib/supabase/server';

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
      .from('redemptions')
      .select('id, reward_id, cost_points, status, code, created_at, rewards(name, kind, partner)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json({ items: data ?? [] });
  } catch (error) {
    console.error('[redemptions] list failed:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal memuat riwayat penukaran.' } },
      { status: 500 }
    );
  }
}