import 'server-only';
import { generateText, type LanguageModel } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { env } from '../env';
import { ClassificationSchema, type Classification } from './schemas';
import { fallbackClassification } from './fallback';

const PROMPT =
  'Klasifikasikan sampah pada gambar. Jika gambar bukan sampah, bukan objek yang jelas, atau kamu tidak yakin, gunakan predicted_class "unknown" dengan confidence 0. Jawab HANYA JSON valid dengan field: predicted_class (organic|plastic|paper|metal|glass|hazardous|unknown), confidence (0-1), advice (Indonesia, max 3 kalimat, max 400 karakter), disposal (Indonesia, max 200 karakter).';

function truncate(value: unknown, max: number): string {
  return String(value ?? '').slice(0, max);
}

async function tryModel(
  modelId: string,
  model: LanguageModel,
  base64: string
): Promise<(Classification & { source: string }) | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);
  try {
    const { text } = await generateText({
      model,
      abortSignal: controller.signal,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'file', data: base64, mediaType: 'image/jpeg' },
            { type: 'text', text: PROMPT },
          ],
        },
      ],
    });
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const raw = JSON.parse(jsonMatch ? jsonMatch[0] : text);
    raw.advice = truncate(raw.advice, 400);
    raw.disposal = truncate(raw.disposal, 200);
    const parsed = ClassificationSchema.parse(raw);
    return { ...parsed, source: 'gemini' };
  } catch (error) {
    // switch on 429/5xx/timeout/invalid output; never on safety block
    console.error(`[ai] ${modelId} failed:`, error instanceof Error ? error.message : error);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function classifyImage(base64: string): Promise<Classification & { source: string }> {
  if (!env.GEMINI_API_KEY) return fallbackClassification();

  const provider = createGoogleGenerativeAI({ apiKey: env.GEMINI_API_KEY });
  const models = [env.GEMINI_MODEL_PRIMARY, env.GEMINI_MODEL_FALLBACK].filter(Boolean);
  for (const modelId of models) {
    const res = await tryModel(modelId, provider(modelId), base64);
    if (res) return res;
  }
  return fallbackClassification();
}