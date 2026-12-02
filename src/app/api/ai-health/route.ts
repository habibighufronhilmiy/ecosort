import { NextRequest, NextResponse } from 'next/server';
import { generateText } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { env } from '@/lib/env';

const TINY_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+X3oAAAAASUVORK5CYII=';

export async function GET(request: NextRequest) {
  if (!env.GEMINI_API_KEY) {
    return NextResponse.json({ ok: false, error: 'missing GEMINI_API_KEY' }, { status: 500 });
  }

  const modelId = request.nextUrl.searchParams.get('model') || 'gemini-2.5-flash';
  const mode = request.nextUrl.searchParams.get('mode') || 'text';

  const provider = createGoogleGenerativeAI({ apiKey: env.GEMINI_API_KEY });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const content =
      mode === 'image'
        ? [
            { type: 'image' as const, image: TINY_PNG },
            { type: 'text' as const, text: 'Reply with exactly: OK' },
          ]
        : mode === 'file'
          ? [
              { type: 'file' as const, data: TINY_PNG, mediaType: 'image/png' },
              { type: 'text' as const, text: 'Reply with exactly: OK' },
            ]
          : 'Reply with exactly: OK';

    const { text } = await generateText({
      model: provider(modelId),
      abortSignal: controller.signal,
      messages: [
        {
          role: 'user',
          content: typeof content === 'string'
            ? content
            : content,
        },
      ],
    });

    return NextResponse.json({ ok: true, modelId, mode, text: text.trim().slice(0, 80) });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ ok: false, modelId, mode, error: message.slice(0, 500) });
  } finally {
    clearTimeout(timeout);
  }
}