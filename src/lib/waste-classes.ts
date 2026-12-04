import type { BadgeVariant } from '@/components/ui/badge';

export const WASTE_CLASS_VALUES = [
  'organic',
  'plastic',
  'paper',
  'metal',
  'glass',
  'hazardous',
] as const;

export const ALL_WASTE_CLASS_VALUES = [...WASTE_CLASS_VALUES, 'unknown'] as const;

export type WasteClass = (typeof ALL_WASTE_CLASS_VALUES)[number];

export const MIN_SCAN_CONFIDENCE = 0.35;

export interface WasteClassMeta {
  value: WasteClass;
  label: string;
  shortHint: string;
  disposalGuide: string;
  adviceGuide: string;
  badgeVariant: BadgeVariant;
}

export const WASTE_CLASS_META: Record<WasteClass, WasteClassMeta> = {
  organic: {
    value: 'organic',
    label: 'Organik',
    shortHint: 'Cocok untuk kompos atau biopori',
    disposalGuide: 'Pisahkan dari plastik dan kemas ke wadah kompos, biopori, atau tempat sampah organik.',
    adviceGuide: 'Sampah organik cepat terurai dan bisa diolah menjadi kompos agar tidak menimbulkan bau dan metana di TPA.',
    badgeVariant: 'default',
  },
  plastic: {
    value: 'plastic',
    label: 'Plastik',
    shortHint: 'Bilas dan pipihkan sebelum disetor',
    disposalGuide: 'Kosongkan isi, bilas ringan, keringkan, lalu pipihkan sebelum disetor ke bank sampah.',
    adviceGuide: 'Plastik bersih dan terpilah memiliki nilai daur ulang tinggi dan mencegah pencemaran mikroplastik.',
    badgeVariant: 'info',
  },
  paper: {
    value: 'paper',
    label: 'Kertas',
    shortHint: 'Pastikan kering dan tidak berminyak',
    disposalGuide: 'Lipat atau tumpuk kertas dalam kondisi kering dan bersih, lalu ikat sebelum disetor.',
    adviceGuide: 'Kertas yang bebas minyak dan air lebih mudah didaur ulang menjadi bubur kertas baru.',
    badgeVariant: 'neutral',
  },
  metal: {
    value: 'metal',
    label: 'Logam',
    shortHint: 'Kosongkan isi dan bilas singkat',
    disposalGuide: 'Kosongkan sisa isi, bilas singkat, dan kumpulkan di wadah terpisah untuk daur ulang logam.',
    adviceGuide: 'Logam seperti kaleng aluminium dan besi bisa didaur ulang berulang kali dengan penghematan energi besar.',
    badgeVariant: 'neutral',
  },
  glass: {
    value: 'glass',
    label: 'Kaca',
    shortHint: 'Pisahkan dan kemas aman',
    disposalGuide: 'Bilas botol atau wadah kaca, bungkus rapat jika pecah, lalu serahkan terpisah ke titik setor.',
    adviceGuide: 'Penanganan kaca secara terpisah melindungi petugas kebersihan sekaligus menjaga kualitas daur ulang kaca.',
    badgeVariant: 'warning',
  },
  hazardous: {
    value: 'hazardous',
    label: 'B3 (Berbahaya)',
    shortHint: 'Jangan campur ke sampah rumah tangga biasa',
    disposalGuide: 'Simpan dalam wadah tertutup dan kering, jangan dibakar atau dicampur ke tempat sampah biasa.',
    adviceGuide: 'Limbah B3 seperti baterai, lampu, atau obat kedaluwarsa harus disalurkan ke fasilitas khusus agar tidak mencemari tanah dan air.',
    badgeVariant: 'danger',
  },
  unknown: {
    value: 'unknown',
    label: 'Tidak dikenali',
    shortHint: 'Coba foto ulang dengan objek lebih dekat',
    disposalGuide: 'Foto ulang dengan objek lebih dekat, fokus jelas, dan pencahayaan cukup.',
    adviceGuide: 'Objek belum dapat dikenali dengan yakin sehingga scan ini tidak disimpan dan belum mendapat poin.',
    badgeVariant: 'neutral',
  },
};

/** Resolve localized waste metadata safely with fallback for unexpected values. */
export function getWasteClassMeta(wasteClass: string): WasteClassMeta {
  if (wasteClass in WASTE_CLASS_META) {
    return WASTE_CLASS_META[wasteClass as WasteClass];
  }
  return {
    value: 'organic',
    label: wasteClass,
    shortHint: 'Pisahkan sesuai panduan pembuangan.',
    disposalGuide: 'Pisahkan sesuai jenis bahannya sebelum dibuang atau disetor.',
    adviceGuide: 'Pastikan sampah bersih dan terpilah agar lebih mudah ditangani.',
    badgeVariant: 'neutral',
  };
}
