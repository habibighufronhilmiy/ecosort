import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { AdminRewardUpdateSchema } from '@/features/admin/schemas';

const REWARD_COLUMNS = 'id, name, description, cost_points, stock, kind, partner, active';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Akses admin diperlukan.' } },
      { status: 401 }
    );
  }

  try {
    const parsed = AdminRewardUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_INPUT',
            message: parsed.error.issues[0]?.message ?? 'Data reward tidak valid.',
          },
        },
        { status: 400 }
      );
    }

    const update: Record<string, unknown> = { ...parsed.data };
    if ('description' in update) update.description = parsed.data.description || null;
    if ('partner' in update) update.partner = parsed.data.partner || null;
    if (Object.keys(update).length === 0) {
      return NextResponse.json(
        { error: { code: 'INVALID_INPUT', message: 'Tidak ada perubahan dikirim.' } },
        { status: 400 }
      );
    }

    const { id } = await params;
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from('rewards')
      .update(update)
      .eq('id', id)
      .select(REWARD_COLUMNS)
      .maybeSingle();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: { code: 'INVALID_INPUT', message: 'Nama reward sudah dipakai.' } },
          { status: 409 }
        );
      }
      throw error;
    }
    if (!data) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Reward tidak ditemukan.' } },
        { status: 404 }
      );
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error('[admin] reward update failed:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal memperbarui reward.' } },
      { status: 500 }
    );
  }
}
