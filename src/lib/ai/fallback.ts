import 'server-only';
import type { Classification } from './schemas';

export function fallbackClassification(): Classification & { source: string } {
  return {
    predicted_class: 'unknown',
    confidence: 0,
    advice: 'Tidak dapat dikenali. Coba foto ulang dengan objek lebih dekat dan pencahayaan lebih baik.',
    disposal: 'Foto ulang sebelum membuang.',
    source: 'fallback',
  };
}