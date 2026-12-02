import 'server-only';
import { generateText, type LanguageModel } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { env } from '../env';
import { ClassificationSchema, type Classification } from './schemas';
import { fallbackClassification } from './fallback';

const PROMPT =
  'Klasifikasikan sampah pada gambar. Jawab HANYA JSON valid dengan field: predicted_class (organic|plastic|paper|metal|glass|hazardous), confidence (0-1), advice (Indonesia, max 3 kalimat), disposal (Indonesia).';

const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-2.5-flash'];

async function tryModel(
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
    const parsed = ClassificationSchema.parse(JSON.parse(jsonMatch ? jsonMatch[0] : text));
    return { ...parsed, source: 'gemini' };
  } catch {
    // switch on 429/5xx/timeout/invalid output; never on safety block
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function classifyImage(base64: string): Promise<Classification & { source: string }> {
  if (!env.GEMINI_API_KEY) return fallbackClassification();

  const provider = createGoogleGenerativeAI({ apiKey: env.GEMINI_API_KEY });
  for (const modelId of GEMINI_MODELS) {
    const res = await tryModel(provider(modelId), base64);
    if (res) return res;
  }
  return fallbackClassification();
}