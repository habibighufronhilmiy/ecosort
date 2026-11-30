import 'server-only';
import type { Classification } from './schemas';

export function fallbackClassification(): Classification & { source: string } {
  return {
    predicted_class: 'organic',
    confidence: 0,
    advice: 'Foto tidak dapat diklasifikasi otomatis. Coba ulang dengan pencahayaan lebih baik dan objek lebih dekat.',
    disposal: 'Pisahkan sampah dan buang sesuai jenisnya.',
    source: 'fallback',
  };
}