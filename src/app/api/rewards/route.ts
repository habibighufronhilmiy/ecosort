import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from('rewards')
      .select('id, name, description, cost_points, stock, kind, partner')
      .eq('active', true)
      .order('cost_points', { ascending: true });
    if (error) throw error;
    return NextResponse.json({ items: data ?? [] });
  } catch (error) {
    console.error('[rewards] list failed:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal memuat katalog reward.' } },
      { status: 500 }
    );
  }
}