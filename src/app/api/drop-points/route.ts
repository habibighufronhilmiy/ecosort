import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createServiceClient } from '@/lib/supabase/server';
import { rateLimit } from '@/lib/rate-limit';

const CreateSchema = z.object({
  name: z.string().min(1),
  lat: z.number(),
  lng: z.number(),
  kind: z.enum(['collection_point', 'reference']).default('collection_point'),
  accepted_types: z.array(z.string()).default([]),
  address: z.string().optional(),
});

function isAdmin(request: NextRequest): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return true; // dev mode
  return request.headers.get('x-admin-token') === token;
}

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('drop_points')
    .select('id, name, lat, lng, kind, accepted_types, address, verified')
    .order('created_at', { ascending: false });
  if (error) {
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Gagal memuat drop point.' } }, { status: 500 });
  }
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Akses admin diperlukan.' } }, { status: 401 });
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!rateLimit(`drop:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan.' } }, { status: 429 });
  }
  try {
    const body = await request.json();
    const parsed = CreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: 'INVALID_INPUT', message: 'Data drop point tidak valid.' } }, { status: 400 });
    }
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from('drop_points')
      .insert({
        name: parsed.data.name,
        lat: parsed.data.lat,
        lng: parsed.data.lng,
        kind: parsed.data.kind,
        // The DB constraint rejects reference rows that carry accepted_types.
        accepted_types: parsed.data.kind === 'reference' ? [] : parsed.data.accepted_types,
        address: parsed.data.address ?? null,
        verified: true,
      })
      .select('id')
      .single();
    if (error) throw error;
    return NextResponse.json({ id: data.id }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Gagal menyimpan drop point.' } }, { status: 500 });
  }
}