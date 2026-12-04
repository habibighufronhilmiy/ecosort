import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createServiceClient } from '@/lib/supabase/server';
import { isAdminRequest } from '@/lib/admin-auth';

const PatchSchema = z.object({
  status: z.enum(['fulfilled', 'cancelled']),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Akses admin diperlukan.' } },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'INVALID_INPUT', message: 'Status tidak valid.' } },
        { status: 400 }
      );
    }

    const { id } = await params;
    const supabase = createServiceClient();
    const { error } = await supabase
      .from('redemptions')
      .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
    return NextResponse.json({ id, status: parsed.data.status });
  } catch (error) {
    console.error('[admin] redemption update failed:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal memperbarui redemption.' } },
      { status: 500 }
    );
  }
}