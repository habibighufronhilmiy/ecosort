import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getUserFromRequest, createServiceClient } from '@/lib/supabase/server';
import { WASTE_CLASS_VALUES } from '@/lib/waste-classes';

const PatchSchema = z.object({
  final_class: z.enum(WASTE_CLASS_VALUES),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Login anonim diperlukan.' } }, { status: 401 });
  }
  const { id } = await params;
  try {
    const body = await request.json();
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: 'INVALID_INPUT', message: 'Data tidak valid.' } }, { status: 400 });
    }
    const supabase = createServiceClient();
    const { data: scan, error: fetchErr } = await supabase
      .from('scans')
      .select('id, user_id, predicted_class')
      .eq('id', id)
      .single();
    if (fetchErr || !scan || scan.user_id !== user.id) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Scan tidak ditemukan.' } }, { status: 404 });
    }
    const { error } = await supabase
      .from('scans')
      .update({ final_class: parsed.data.final_class, corrected: scan.predicted_class !== parsed.data.final_class })
      .eq('id', id);
    if (error) throw error;
    await supabase.from('scan_feedback').insert({
      scan_id: id,
      corrected_class: parsed.data.final_class,
    });
    return NextResponse.json({ id, corrected: scan.predicted_class !== parsed.data.final_class });
  } catch (error) {
    console.error('[scans] correction failed:', error);
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Gagal mengoreksi scan.' } }, { status: 500 });
  }
}