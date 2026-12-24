import type { LanguagePreference } from '../i18n/translations.ts';

export type ColumnId =
  | 'index'
  | 'businessName'
  | 'profileUrl'
  | 'sourcePageUrl'
  | 'detectionMethod'
  | 'confidenceLevel'
  | 'extractionStatus';

export interface ColumnDefinition {
  id: ColumnId;
  label: string;
}

export const ALL_COLUMNS: ColumnDefinition[] = [
  { id: 'index', label: '#' },
  { id: 'businessName', label: 'Business Name' },
  { id: 'profileUrl', label: 'Business Profile URL' },
  { id: 'sourcePageUrl', label: 'Source Listing Page' },
  { id: 'detectionMethod', label: 'Detection Method' },
  { id: 'confidenceLevel', label: 'Confidence Level' },
  { id: 'extractionStatus', label: 'Extraction Status' },
];

export const DEFAULT_COLUMN_ORDER: ColumnId[] = ALL_COLUMNS.map((c) => c.id);

export type ControlId =
  // Layout & Sections
  | 'heroBanner'
  | 'sessionStatsCard'
  | 'resultsPreviewCard'
  | 'viewAllBtn'
  | 'footerBar'
  // Extraction Options
  | 'exampleUrlsBtn'
  | 'clearUrlsInput'
  | 'extractionScope'
  | 'includeSubcategories'
  | 'includeExternalCardSites'
  // Main Actions
  | 'extractBtn'
  | 'pauseResumeBtn'
  | 'stopBtn'
  | 'progressBar'
  | 'clearDataBtn'
  // Filter & Sort
  | 'filterAll'
  | 'filterHigh'
  | 'filterMedium'
  | 'filterLow'
  | 'filterUnique'
  | 'filterCurrentPage'
  | 'filterAllPages'
  | 'searchInput'
  | 'sortSelect'
  // Copy & Export
  | 'copyAllExcelBtn'
  | 'copyUniqueBtn'
  | 'exportTxtBtn'
  | 'exportCsvBtn'
  | 'exportXlsxBtn'
  | 'exportJsonBtn'
  | 'saveWorkspaceBtn'
  // Drawer Menu
  | 'menuExtension'
  | 'menuStartCollection'
  | 'menuSessionStats'
  | 'menuExportResults'
  | 'menuClearAll'
  | 'menuWorkspace'
  | 'menuAndroid'
  | 'menuManual'
  | 'menuAbout';

export type ControlGroup =
  | 'Layout & Sections'
  | 'Extraction Options'
  | 'Main Actions'
  | 'Filter & Sort'
  | 'Copy & Export'
  | 'Drawer Menu';

export interface ControlState {
  visible: boolean;
  enabled: boolean;
}

export interface ControlMeta {
  id: ControlId;
  label: string;
  group: ControlGroup;
}

export const CONTROL_DEFINITIONS: ControlMeta[] = [
  // Layout & Sections
  { id: 'heroBanner', label: 'Hero Banner Card', group: 'Layout & Sections' },
  { id: 'sessionStatsCard', label: 'Session Statistics Card', group: 'Layout & Sections' },
  { id: 'resultsPreviewCard', label: 'Results Preview Card', group: 'Layout & Sections' },
  { id: 'viewAllBtn', label: 'View All / Preview Toggle', group: 'Layout & Sections' },
  { id: 'footerBar', label: 'Bottom Cosmic Footer', group: 'Layout & Sections' },

  // Extraction Options
  { id: 'exampleUrlsBtn', label: 'Example URLs Button', group: 'Extraction Options' },
  { id: 'clearUrlsInput', label: 'Clear (URL Box)', group: 'Extraction Options' },
  { id: 'extractionScope', label: 'Extraction Scope', group: 'Extraction Options' },
  { id: 'includeSubcategories', label: 'Include Subcategories', group: 'Extraction Options' },
  {
    id: 'includeExternalCardSites',
    label: 'Include External Card Websites',
    group: 'Extraction Options',
  },

  // Main Actions
  { id: 'extractBtn', label: 'Start Collecting', group: 'Main Actions' },
  { id: 'pauseResumeBtn', label: 'Pause / Resume Button', group: 'Main Actions' },
  { id: 'stopBtn', label: 'Stop Button', group: 'Main Actions' },
  { id: 'progressBar', label: 'Extraction Progress Bar', group: 'Main Actions' },
  { id: 'clearDataBtn', label: 'Clear Data / Clear All', group: 'Main Actions' },

  // Filter & Sort
  { id: 'filterAll', label: 'All Business Links', group: 'Filter & Sort' },
  { id: 'filterHigh', label: 'High Confidence', group: 'Filter & Sort' },
  { id: 'filterMedium', label: 'Medium Confidence', group: 'Filter & Sort' },
  { id: 'filterLow', label: 'Low Confidence', group: 'Filter & Sort' },
  { id: 'filterUnique', label: 'Unique URLs', group: 'Filter & Sort' },
  { id: 'filterCurrentPage', label: 'Current Page Results', group: 'Filter & Sort' },
  { id: 'filterAllPages', label: 'All Pages Results', group: 'Filter & Sort' },
  { id: 'searchInput', label: 'Live Search Box', group: 'Filter & Sort' },
  { id: 'sortSelect', label: 'Sort Dropdown', group: 'Filter & Sort' },

  // Copy & Export
  { id: 'copyAllExcelBtn', label: 'Copy All Business Links (Excel)', group: 'Copy & Export' },
  { id: 'copyUniqueBtn', label: 'Copy Unique Links', group: 'Copy & Export' },
  { id: 'exportTxtBtn', label: 'Export TXT', group: 'Copy & Export' },
  { id: 'exportCsvBtn', label: 'Export CSV', group: 'Copy & Export' },
  { id: 'exportXlsxBtn', label: 'Export XLSX', group: 'Copy & Export' },
  { id: 'exportJsonBtn', label: 'Export JSON', group: 'Copy & Export' },
  { id: 'saveWorkspaceBtn', label: 'Save to Workspace', group: 'Copy & Export' },

  // Drawer Menu
  { id: 'menuExtension', label: 'Extension Menu (Demo Only)', group: 'Drawer Menu' },
  { id: 'menuStartCollection', label: 'Start Collection', group: 'Drawer Menu' },
  { id: 'menuSessionStats', label: 'Session Statistics', group: 'Drawer Menu' },
  { id: 'menuExportResults', label: 'Export Results', group: 'Drawer Menu' },
  { id: 'menuClearAll', label: 'Clear All', group: 'Drawer Menu' },
  { id: 'menuWorkspace', label: 'Workspace', group: 'Drawer Menu' },
  { id: 'menuAndroid', label: 'Android Bridge', group: 'Drawer Menu' },
  { id: 'menuManual', label: 'User Manual', group: 'Drawer Menu' },
  { id: 'menuAbout', label: 'About', group: 'Drawer Menu' },
];

export interface AppSettings {
  language: LanguagePreference;
  controls: Record<ControlId, ControlState>;
  columnOrder: ColumnId[];
  columnVisibility: Record<ColumnId, boolean>;
  showWallpaper: boolean;
  wallpaperOpacity: number;
  buttonGlow: boolean;
  compactTable: boolean;
  rowsPerPage: 25 | 50 | 100;
  maxPagesLimit: number; // 0 = unlimited
}

export function createDefaultSettings(): AppSettings {
  const controls = {} as Record<ControlId, ControlState>;
  for (const def of CONTROL_DEFINITIONS) {
    controls[def.id] = { visible: true, enabled: true };
  }
  const columnVisibility = {} as Record<ColumnId, boolean>;
  for (const col of ALL_COLUMNS) {
    columnVisibility[col.id] = true;
  }
  return {
    language: 'en',
    controls,
    columnOrder: [...DEFAULT_COLUMN_ORDER],
    columnVisibility,
    showWallpaper: true,
    wallpaperOpacity: 0.78,
    buttonGlow: true,
    compactTable: false,
    rowsPerPage: 50,
    maxPagesLimit: 0,
  };
}

const SETTINGS_STORAGE_KEY = 'dpuc_settings_v4';

export function loadAppSettings(): AppSettings {
  const defaults = createDefaultSettings();
  try {
    const raw =
      localStorage.getItem(SETTINGS_STORAGE_KEY) ||
      localStorage.getItem('dpuc_settings_v3');
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;

    const language: LanguagePreference =
      parsed.language === 'bn' || parsed.language === 'system' || parsed.language === 'en'
        ? parsed.language
        : 'en';

    const mergedControls = { ...defaults.controls };
    if (parsed.controls && typeof parsed.controls === 'object') {
      for (const def of CONTROL_DEFINITIONS) {
        const entry = parsed.controls[def.id];
        if (entry && typeof entry === 'object') {
          mergedControls[def.id] = {
            visible: typeof entry.visible === 'boolean' ? entry.visible : true,
            enabled: typeof entry.enabled === 'boolean' ? entry.enabled : true,
          };
        }
      }
    }

    const mergedVisibility = { ...defaults.columnVisibility };
    if (parsed.columnVisibility && typeof parsed.columnVisibility === 'object') {
      let visibleCount = 0;
      for (const col of ALL_COLUMNS) {
        const val = parsed.columnVisibility[col.id];
        mergedVisibility[col.id] = typeof val === 'boolean' ? val : true;
        if (mergedVisibility[col.id]) visibleCount++;
      }
      if (visibleCount === 0) {
        mergedVisibility.profileUrl = true;
      }
    }

    let columnOrder = [...DEFAULT_COLUMN_ORDER];
    if (Array.isArray(parsed.columnOrder)) {
      const validIds = new Set<ColumnId>(DEFAULT_COLUMN_ORDER);
      const seen = new Set<ColumnId>();
      const cleaned: ColumnId[] = [];
      for (const id of parsed.columnOrder) {
        if (validIds.has(id) && !seen.has(id)) {
          seen.add(id);
          cleaned.push(id);
        }
      }
      for (const id of DEFAULT_COLUMN_ORDER) {
        if (!seen.has(id)) cleaned.push(id);
      }
      columnOrder = cleaned;
    }

    const rowsPerPage =
      parsed.rowsPerPage === 25 || parsed.rowsPerPage === 50 || parsed.rowsPerPage === 100
        ? parsed.rowsPerPage
        : 50;

    const wallpaperOpacity =
      typeof parsed.wallpaperOpacity === 'number' &&
      parsed.wallpaperOpacity >= 0.2 &&
      parsed.wallpaperOpacity <= 1
        ? parsed.wallpaperOpacity
        : 0.78;

    const maxPagesLimit =
      typeof parsed.maxPagesLimit === 'number' && parsed.maxPagesLimit >= 0
        ? Math.round(parsed.maxPagesLimit)
        : 0;

    return {
      language,
      controls: mergedControls,
      columnOrder,
      columnVisibility: mergedVisibility,
      showWallpaper: typeof parsed.showWallpaper === 'boolean' ? parsed.showWallpaper : true,
      wallpaperOpacity,
      buttonGlow: typeof parsed.buttonGlow === 'boolean' ? parsed.buttonGlow : true,
      compactTable: typeof parsed.compactTable === 'boolean' ? parsed.compactTable : false,
      rowsPerPage,
      maxPagesLimit,
    };
  } catch {
    return defaults;
  }
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}
