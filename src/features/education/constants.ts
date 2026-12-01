import type { ArticleCategory } from './types';

/** Shared so the index and detail pages cannot drift apart. */
export const CATEGORY_LABEL: Record<ArticleCategory, string> = {
  pemilahan: 'Pemilahan',
  'daur-ulang': 'Daur Ulang',
  b3: 'Sampah B3',
};

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';