export interface HistoryScanItem {
  id: string;
  predicted_class: string;
  final_class: string;
  confidence: number;
  created_at: string;
}

export interface HistoryFetchResult {
  items: HistoryScanItem[];
  requiresAuthConfig: boolean;
}

export interface HistorySummary {
  totalScans: number;
  correctedCount: number;
  topClass: string | null;
}
