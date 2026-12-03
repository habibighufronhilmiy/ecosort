# 05 Desain AI

## Provider order (image)
Gemini `gemini-3.5-flash-lite` → `gemini-3.5-flash` → rule-based fallback.

Catatan: Groq tidak dipakai untuk klasifikasi gambar karena akun free tier tidak menyediakan model vision. Groq tetap bisa dipakai untuk fitur teks di masa depan.

## Perpindahan provider
- 429 (quota), 5xx, timeout, output tidak valid (Zod fail).
- BUKAN pada safety block (jangan switch karena safety).

## Prompt (Gemini)
Input: gambar sampah (base64, ≤512px).
Output JSON (Zod):
```
{
  "predicted_class": "organic|plastic|paper|metal|glass|hazardous",
  "confidence": 0.0-1.0,
  "advice": "string (Indonesian, ≤3 kalimat)",
  "disposal": "string (Indonesian)"
}
```

## Rule-based fallback
- Jika semua AI gagal: kembalikan kelas `unknown` dengan confidence 0 + advice "Tidak dapat dikenali. Coba foto ulang." Tidak disimpan dan tidak diberi poin.

## Cache
- Key: SHA-256 hash gambar (base64).
- TTL: 24 jam (in-memory/Supabase).

## Active learning
- Simpan scan + feedback ke `scan_feedback`.
- Digunakan untuk eval akurasi, bukan retrain otomatis.

## Eval
- Dataset 60 foto uji (10 per kelas × 6 kelas: organic, plastic, paper, metal, glass, hazardous).
- Metrik: accuracy, confusion matrix.
- Laporan di proposal.

## Kode: Zod schema (src/lib/ai/schemas.ts)
```ts
import { z } from 'zod';

export const ClassificationSchema = z.object({
  predicted_class: z.enum(['organic','plastic','paper','metal','glass','hazardous']),
  confidence: z.number().min(0).max(1),
  advice: z.string().max(300),
  disposal: z.string().max(200),
});

export type Classification = z.infer<typeof ClassificationSchema>;
```

## Kode: AI router skeleton (src/lib/ai/router.ts)
```ts
import { generateText } from 'ai';
import { google } from '@ai-sdk/google';
import { groq } from '@ai-sdk/groq';
import { ClassificationSchema } from './schemas';

export async function classifyImage(base64: string) {
  const prompt = 'Klasifikasikan sampah pada gambar. Jawab JSON: predicted_class, confidence, advice, disposal.';
  const providers = [
    { name: 'gemini', model: google('gemini-2.0-flash') },
    { name: 'groq', model: groq('llama-3.2-90b-vision-preview') },
  ];
  for (const p of providers) {
    try {
      const { text } = await generateText({ model: p.model, messages: [{ role: 'user', content: [{ type: 'image', image: base64 }, { type: 'text', text: prompt }] }] });
      const parsed = ClassificationSchema.parse(JSON.parse(text));
      return { ...parsed, source: p.name };
    } catch (e) {
      // switch on 429/5xx/timeout/invalid output; not on safety block
      continue;
    }
  }
  return { predicted_class: 'unknown' as const, confidence: 0, advice: 'Tidak dapat dikenali. Coba foto ulang.', disposal: 'Foto ulang sebelum membuang.', source: 'fallback' };
}
```

## Catatan
- Model id dari env (jangan hardcode di production).
- Timeout 15s per provider.