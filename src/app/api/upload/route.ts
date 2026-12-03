import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getUserFromRequest, createServiceClient } from '@/lib/supabase/server';
import { stripDataUrl } from '@/lib/image';
import { rateLimit } from '@/lib/rate-limit';

const UploadSchema = z.object({
  imageBase64: z.string().min(10),
  filename: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const user = await getUserFromRequest(request);
  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Login anonim diperlukan.' } }, { status: 401 });
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!rateLimit(`upload:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan.' } }, { status: 429 });
  }
  try {
    const body = await request.json();
    const parsed = UploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: { code: 'INVALID_INPUT', message: 'Gambar tidak valid.' } }, { status: 400 });
    }
    const base64 = stripDataUrl(parsed.data.imageBase64);
    const buffer = Buffer.from(base64, 'base64');
    const path = `${user.id}/${crypto.randomUUID()}.jpg`;
    const supabase = createServiceClient();
    const { error } = await supabase.storage.from('scan-images').upload(path, buffer, {
      contentType: 'image/jpeg',
      upsert: false,
    });
    if (error) throw error;
    return NextResponse.json({ path }, { status: 201 });
  } catch (error) {
    console.error('[upload] failed:', error);
    return NextResponse.json({ error: { code: 'INTERNAL', message: 'Gagal mengunggah gambar.' } }, { status: 500 });
  }
}