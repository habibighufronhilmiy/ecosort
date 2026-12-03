import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createServiceClient } from '@/lib/supabase/server';

const PatchSchema = z.object({
  name: z.string().min(1).optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  kind: z.enum(['collection_point', 'reference']).optional(),
  accepted_types: z.array(z.string()).optional(),
  address: z.string().optional(),
  verified: z.boolean().optional(),
});

function isAdmin(request: NextRequest): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return true;
  return request.headers.get('x-admin-token') === token;
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Akses admin diperlukan.' } }, { status: 401 });
  }
  const { id } = await params;
  try {
    const body = await request.json();
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: 'INVALID_INPUT', message: 'Data tidak valid.' } }, { status: 400 });
    }
    const supabase = createServiceClient();
    const { error } = await supabase.from('drop_points').update(parsed.data).eq('id', id);
    if (error) throw error;
    return NextResponse.json({ id });
  } catch (e) {
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Gagal memperbarui drop point.' } }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Akses admin diperlukan.' } }, { status: 401 });
  }
  const { id } = await params;
  const supabase = createServiceClient();
  const { error } = await supabase.from('drop_points').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Gagal menghapus drop point.' } }, { status: 500 });
  }
  return new NextResponse(null, { status: 204 });
}