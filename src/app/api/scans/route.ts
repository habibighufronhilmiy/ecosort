import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest, createServiceClient } from '@/lib/supabase/server';

/** Scans are created server-side by POST /api/classify. */
export async function GET(request: NextRequest) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Login anonim diperlukan.' } }, { status: 401 });
  }
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from('scans')
      .select('id, predicted_class, final_class, confidence, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return NextResponse.json({ items: data ?? [] });
  } catch (error) {
    console.error('[scans] list failed:', error);
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Gagal memuat riwayat.' } }, { status: 500 });
  }
}