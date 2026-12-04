import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { AdminRewardInputSchema } from '@/features/admin/schemas';

const REWARD_COLUMNS = 'id, name, description, cost_points, stock, kind, partner, active';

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
      .from('rewards')
      .select(REWARD_COLUMNS)
      .order('cost_points', { ascending: true });
    if (error) throw error;
    return NextResponse.json({ items: data ?? [] });
  } catch (error) {
    console.error('[admin] rewards list failed:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal memuat katalog reward.' } },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Akses admin diperlukan.' } },
      { status: 401 }
    );
  }

  try {
    const parsed = AdminRewardInputSchema.safeParse(await request.json());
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

    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from('rewards')
      .insert({
        name: parsed.data.name,
        description: parsed.data.description || null,
        cost_points: parsed.data.cost_points,
        stock: parsed.data.stock,
        kind: parsed.data.kind,
        partner: parsed.data.partner || null,
        active: parsed.data.active ?? true,
      })
      .select(REWARD_COLUMNS)
      .single();
    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: { code: 'INVALID_INPUT', message: 'Nama reward sudah dipakai.' } },
          { status: 409 }
        );
      }
      throw error;
    }
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('[admin] reward create failed:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL', message: 'Gagal menyimpan reward.' } },
      { status: 500 }
    );
  }
}
