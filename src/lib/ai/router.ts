import 'server-only';
import { generateText, type LanguageModel } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import { env } from '../env';
import { ClassificationSchema, type Classification } from './schemas';
import { fallbackClassification } from './fallback';

const PROMPT =
  'Klasifikasikan sampah pada gambar. Jawab HANYA JSON valid dengan field: predicted_class (organic|plastic|paper|metal|glass|hazardous), confidence (0-1), advice (Indonesia, max 3 kalimat), disposal (Indonesia).';

async function tryProvider(
  name: string,
  model: LanguageModel,
  base64: string
): Promise<(Classification & { source: string }) | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const { text } = await generateText({
      model,
      abortSignal: controller.signal,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', image: base64 },
            { type: 'text', text: PROMPT },
          ],
        },
      ],
    });
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = ClassificationSchema.parse(JSON.parse(jsonMatch ? jsonMatch[0] : text));
    return { ...parsed, source: name };
  } catch (err) {
    // switch on 429/5xx/timeout/invalid output; never on safety block
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function classifyImage(base64: string): Promise<Classification & { source: string }> {
  const geminiModel = env.GEMINI_API_KEY
    ? createGoogleGenerativeAI({ apiKey: env.GEMINI_API_KEY })('gemini-3.8-flash')
    : null;
  const groqModel = env.GROQ_API_KEY
    ? createGroq({ apiKey: env.GROQ_API_KEY })('meta-llama/llama-4-scout-17b-16e-instruct')
    : null;

  if (geminiModel) {
    const res = await tryProvider('gemini', geminiModel, base64);
    if (res) return res;
  }
  if (groqModel) {
    const res = await tryProvider('groq', groqModel, base64);
    if (res) return res;
  }
  return fallbackClassification();
}
