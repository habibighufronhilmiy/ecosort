import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { isAdminRequest } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Akses admin diperlukan.' } },
      { status: 401 }
    );
  }

  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from('redemptions')
      .select(
        'id, user_id, reward_id, cost_points, status, code, created_at, rewards(name), profiles(nickname)'
      )
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    return NextResponse.json({ items: data ?? [] });
  } catch (error) {
    console.error('[admin] redemptions list failed:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal memuat redemption.' } },
      { status: 500 }
    );
  }
}