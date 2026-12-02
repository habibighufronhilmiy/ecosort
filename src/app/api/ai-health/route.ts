import { NextResponse } from 'next/server';
import { generateText, type LanguageModel } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import { env } from '@/lib/env';

async function check(name: string, model: LanguageModel | null) {
  if (!model) return { name, configured: false, ok: false, error: 'missing key' };
  try {
    const { text } = await generateText({
      model,
      prompt: 'Reply with exactly: OK',
    });
    return { name, configured: true, ok: true, text: text.trim().slice(0, 40) };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { name, configured: true, ok: false, error: message.slice(0, 300) };
  }
}

export async function GET() {
  const gemini = env.GEMINI_API_KEY
    ? createGoogleGenerativeAI({ apiKey: env.GEMINI_API_KEY })('gemini-3.8-flash')
    : null;
  const groq = env.GROQ_API_KEY
    ? createGroq({ apiKey: env.GROQ_API_KEY })('meta-llama/llama-4-scout-17b-16e-instruct')
    : null;

  const [g, q] = await Promise.all([
    check('gemini', gemini),
    check('groq', groq),
  ]);

  return NextResponse.json({
    geminiKeyLength: env.GEMINI_API_KEY.length,
    groqKeyLength: env.GROQ_API_KEY.length,
    gemini: g,
    groq: q,
  });
}
