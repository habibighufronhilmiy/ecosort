import type { HistoryScanItem, HistorySummary } from '@/features/history/types';

/** Format ISO timestamp into readable Indonesian date and time. */
export function formatHistoryDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/** Filter history scans by final_class, returning all items for 'all'. */
export function filterHistoryItems(
  items: HistoryScanItem[],
  filterClass: string
): HistoryScanItem[] {
  if (!filterClass || filterClass === 'all') {
    return items;
  }
  return items.filter((item) => item.final_class === filterClass);
}

/** Compute aggregate counts and most frequent final waste class. */
export function summarizeHistory(items: HistoryScanItem[]): HistorySummary {
  if (items.length === 0) {
    return { totalScans: 0, correctedCount: 0, topClass: null };
  }

  let correctedCount = 0;
  const counts = new Map<string, number>();

  for (const item of items) {
    if (item.predicted_class !== item.final_class) {
      correctedCount += 1;
    }
    counts.set(item.final_class, (counts.get(item.final_class) ?? 0) + 1);
  }

  let topClass: string | null = null;
  let maxCount = 0;
  for (const [wasteClass, count] of counts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      topClass = wasteClass;
    }
  }

  return {
    totalScans: items.length,
    correctedCount,
    topClass,
  };
}
