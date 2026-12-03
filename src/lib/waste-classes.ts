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

export interface WasteClassMeta {
  value: WasteClass;
  label: string;
  shortHint: string;
  badgeVariant: BadgeVariant;
}

export const WASTE_CLASS_META: Record<WasteClass, WasteClassMeta> = {
  organic: {
    value: 'organic',
    label: 'Organik',
    shortHint: 'Cocok untuk kompos atau biopori',
    badgeVariant: 'default',
  },
  plastic: {
    value: 'plastic',
    label: 'Plastik',
    shortHint: 'Bilas dan pipihkan sebelum disetor',
    badgeVariant: 'info',
  },
  paper: {
    value: 'paper',
    label: 'Kertas',
    shortHint: 'Pastikan kering dan tidak berminyak',
    badgeVariant: 'neutral',
  },
  metal: {
    value: 'metal',
    label: 'Logam',
    shortHint: 'Kosongkan isi dan bilas singkat',
    badgeVariant: 'neutral',
  },
  glass: {
    value: 'glass',
    label: 'Kaca',
    shortHint: 'Pisahkan dan kemas aman',
    badgeVariant: 'warning',
  },
  hazardous: {
    value: 'hazardous',
    label: 'B3 (Berbahaya)',
    shortHint: 'Jangan campur ke sampah rumah tangga biasa',
    badgeVariant: 'danger',
  },
  unknown: {
    value: 'unknown',
    label: 'Tidak dikenali',
    shortHint: 'Coba foto ulang dengan objek lebih dekat',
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
    badgeVariant: 'neutral',
  };
}
