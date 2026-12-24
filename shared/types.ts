export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export type ExtractionScope = 'single' | 'multi';

export type SortMode =
  | 'discovery'
  | 'name_asc'
  | 'name_desc'
  | 'url_asc'
  | 'confidence_desc';

export type FilterMode =
  | 'all'
  | 'high'
  | 'medium'
  | 'low'
  | 'unique'
  | 'current_page'
  | 'all_pages';

export interface HunterItem {
  id: string;
  businessName: string;
  profileUrl: string;
  dedupeKey: string;
  sourcePageUrl: string;
  detectionMethod: string;
  confidenceLevel: ConfidenceLevel;
  extractionStatus: string;
  score: number;
  discoveredAt?: number;
}

export interface HunterPageRequest {
  url: string;
  includeSubcategories: boolean;
  includeExternalCardSites: boolean;
}

export interface HunterPageResponse {
  ok: boolean;
  failed?: boolean;
  pageUrl: string;
  reason?: string;
  stageUsed?: 'Stage 1 (Direct HTTP)' | 'Stage 2 (SPA Shell Check)' | 'Stage 3 (Multi-Signal DOM)' | 'Stage 4 (Search Index Fallback)';
  items: HunterItem[];
  totalDiscovered: number;
  excludedCount: number;
  nextPaginationUrls: string[];
  subcategoryUrls: string[];
}

export interface FailedPageRecord {
  url: string;
  reason: string;
  timestamp: number;
}

export interface HunterKpiStats {
  pagesAnalyzed: number;
  linksDiscovered: number;
  businessLinks: number;
  excludedLinks: number;
  dupesRemoved: number;
  highConf: number;
  mediumConf: number;
  lowConf: number;
  failedPages: number;
}

export interface WorkspaceRunSnapshot {
  id: string;
  label: string;
  createdAt: number;
  scope: ExtractionScope;
  seedUrls: string[];
  stats: HunterKpiStats;
  items: HunterItem[];
  failedPages: FailedPageRecord[];
  analyzedPages: string[];
}
