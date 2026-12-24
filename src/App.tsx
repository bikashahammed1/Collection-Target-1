/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookmarkPlus,
  BookOpen,
  Braces,
  Check,
  ChevronRight,
  Chrome,
  Copy,
  Crosshair,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Filter,
  FolderArchive,
  Heart,
  Info,
  Lightbulb,
  Link2,
  Menu,
  Pause,
  Play,
  Rocket,
  Search,
  Settings,
  SlidersHorizontal,
  Smartphone,
  Square,
  Table2,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  BrandRocketIcon,
  DrawerPlanetArcGraphic,
  DrawerSkylineGraphic,
  HeroGlobeCardGraphic,
} from './components/CosmicArtwork.tsx';
import type {
  ExtractionScope,
  FailedPageRecord,
  FilterMode,
  HunterItem,
  HunterKpiStats,
  HunterPageResponse,
  SortMode,
  WorkspaceRunSnapshot,
} from '../shared/types.ts';
import { normalizeBusinessProfileUrl, parseBulkUrls } from '../shared/urlEngine.ts';
import { KpiGrid } from './components/KpiGrid.tsx';
import { ResultsTable } from './components/ResultsTable.tsx';
import { ChromeExtensionTab } from './components/ChromeExtensionTab.tsx';
import { WorkspaceTab } from './components/WorkspaceTab.tsx';
import { AndroidBridgeTab } from './components/AndroidBridgeTab.tsx';
import { SettingsTab } from './components/SettingsTab.tsx';
import { UserManualTab } from './components/UserManualTab.tsx';
import { AboutTab } from './components/AboutTab.tsx';
import {
  copyItemsForExcel,
  copyUrlsToClipboard,
  dedupeItems,
  exportAsCsv,
  exportAsJson,
  exportAsTxt,
  exportAsXlsx,
} from './utils/exporters.ts';
import { extractPageOnAndroid, isAndroidApp } from './utils/androidRuntimeAdapter.ts';
import { AUTHOR_LINKEDIN, AUTHOR_NAME } from './utils/chromeExtensionBuilder.ts';
import {
  ALL_COLUMNS,
  loadAppSettings,
  saveAppSettings,
  type AppSettings,
  type ControlId,
} from './types/settings.ts';
import { getTranslations, resolveLanguage } from './i18n/translations.ts';

type ActiveTab =
  | 'hunter'
  | 'workspace'
  | 'extension'
  | 'android'
  | 'settings'
  | 'manual'
  | 'about';

const WORKSPACE_STORAGE_KEY = 'dpuc_workspace_runs_v1';

const COLUMN_LABELS: Record<string, string> = ALL_COLUMNS.reduce(
  (acc, col) => {
    acc[col.id] = col.label;
    return acc;
  },
  {} as Record<string, string>,
);

const ZERO_STATS: HunterKpiStats = {
  pagesAnalyzed: 0,
  linksDiscovered: 0,
  businessLinks: 0,
  excludedLinks: 0,
  dupesRemoved: 0,
  highConf: 0,
  mediumConf: 0,
  lowConf: 0,
  failedPages: 0,
};

function computeStatsFromItems(
  list: HunterItem[],
  pagesAnalyzed: number,
  linksDiscovered: number,
  excludedLinks: number,
  dupesRemoved: number,
  failedPages: number,
): HunterKpiStats {
  let highConf = 0;
  let mediumConf = 0;
  let lowConf = 0;
  for (let i = 0; i < list.length; i++) {
    const level = list[i].confidenceLevel;
    if (level === 'High') highConf++;
    else if (level === 'Medium') mediumConf++;
    else lowConf++;
  }
  return {
    pagesAnalyzed,
    linksDiscovered,
    businessLinks: list.length,
    excludedLinks,
    dupesRemoved,
    highConf,
    mediumConf,
    lowConf,
    failedPages,
  };
}

function loadSavedRuns(): WorkspaceRunSnapshot[] {
  try {
    const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedRuns(runs: WorkspaceRunSnapshot[]): void {
  try {
    localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(runs.slice(0, 25)));
  } catch {
    // ignore quota errors
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('hunter');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [zipDownloaded, setZipDownloaded] = useState(false);

  // Settings (Language default English + dual Show/Hide & Work/Off switches + column order)
  const [settings, setSettings] = useState<AppSettings>(() => loadAppSettings());
  const settingsMountedRef = useRef(false);

  useEffect(() => {
    if (!settingsMountedRef.current) {
      settingsMountedRef.current = true;
      return;
    }
    saveAppSettings(settings);
  }, [settings]);

  const resolvedLang = useMemo(
    () => resolveLanguage(settings.language),
    [settings.language],
  );
  const t = useMemo(() => getTranslations(resolvedLang), [resolvedLang]);

  const ctrl = useCallback(
    (id: ControlId) => settings.controls[id] || { visible: true, enabled: true },
    [settings.controls],
  );

  // Close drawer on Escape key
  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  // Input & options (Auto-save removed; duplicate removal runs automatically hidden)
  const [urlInput, setUrlInput] = useState('');
  const [scope, setScope] = useState<ExtractionScope>('single');
  const [includeSubcategories, setIncludeSubcategories] = useState(false);
  const [includeExternalCardSites, setIncludeExternalCardSites] = useState(false);

  // Extraction execution state
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [statusText, setStatusText] = useState(t.statusReady);

  // Sync idle ready message when language toggles
  useEffect(() => {
    if (!isRunning && progressPct === 0) {
      setStatusText(t.statusReady);
    }
  }, [t.statusReady, isRunning, progressPct]);

  // Refs for sequential loop honoring Pause/Resume/Stop with 250ms polling
  const pauseRef = useRef(false);
  const stopRef = useRef(false);

  // Collected data + O(1) live KPI state
  const [items, setItems] = useState<HunterItem[]>([]);
  const [analyzedPages, setAnalyzedPages] = useState<string[]>([]);
  const [failedPages, setFailedPages] = useState<FailedPageRecord[]>([]);
  const [liveStats, setLiveStats] = useState<HunterKpiStats>(ZERO_STATS);

  // Filters & sorting
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedSourcePage, setSelectedSourcePage] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [sortMode, setSortMode] = useState<SortMode>('discovery');

  // Feedback toast & Workspace snapshots
  const [notice, setNotice] = useState<string | null>(null);
  const [snapshots, setSnapshots] = useState<WorkspaceRunSnapshot[]>(() => loadSavedRuns());
  const noticeTimerRef = useRef<number | null>(null);

  const flashNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice((prev) => (prev === message ? null : prev));
    }, 2800);
  }, []);

  const inputMetrics = useMemo(() => {
    const tokens = urlInput
      .split(/[\r\n,\t]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const seen = new Set<string>();
    let validUrls = 0;
    let inputDuplicates = 0;
    let invalidUrls = 0;
    for (const tok of tokens) {
      const norm = normalizeBusinessProfileUrl(tok);
      if (!norm) {
        invalidUrls++;
      } else if (seen.has(norm.dedupeKey)) {
        inputDuplicates++;
      } else {
        seen.add(norm.dedupeKey);
        validUrls++;
      }
    }
    return {
      totalUrls: tokens.length,
      validUrls,
      inputDuplicates,
      invalidUrls,
    };
  }, [urlInput]);

  const handleFillExampleUrls = useCallback(() => {
    const samples = [
      'https://www.yellowpages.com/search?search_terms=coffee&geo_location_terms=New+York%2C+NY',
      'https://www.yelp.com/search?find_desc=Bakeries&find_loc=San+Francisco%2C+CA',
      'https://clutch.co/web-developers',
    ].join('\n');
    setUrlInput(samples);
    flashNotice('Example directory URLs loaded.');
  }, [flashNotice]);

  const filteredItems = useMemo(() => {
    let list = items;

    if (filterMode === 'high') {
      list = list.filter((it) => it.confidenceLevel === 'High');
    } else if (filterMode === 'medium') {
      list = list.filter((it) => it.confidenceLevel === 'Medium');
    } else if (filterMode === 'low') {
      list = list.filter((it) => it.confidenceLevel === 'Low');
    } else if (filterMode === 'unique') {
      list = dedupeItems(list);
    } else if (filterMode === 'current_page' && selectedSourcePage) {
      list = list.filter((it) => it.sourcePageUrl === selectedSourcePage);
    }

    const q = deferredSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (it) =>
          it.businessName.toLowerCase().includes(q) ||
          it.profileUrl.toLowerCase().includes(q) ||
          it.sourcePageUrl.toLowerCase().includes(q),
      );
    }

    if (sortMode !== 'discovery') {
      list = list.slice();
      if (sortMode === 'name_asc') {
        list.sort((a, b) => a.businessName.localeCompare(b.businessName));
      } else if (sortMode === 'name_desc') {
        list.sort((a, b) => b.businessName.localeCompare(a.businessName));
      } else if (sortMode === 'url_asc') {
        list.sort((a, b) => a.profileUrl.localeCompare(b.profileUrl));
      } else if (sortMode === 'confidence_desc') {
        list.sort((a, b) => b.score - a.score);
      }
    }

    return list;
  }, [items, filterMode, selectedSourcePage, deferredSearch, sortMode]);

  const saveSnapshot = useCallback(
    (
      customLabel: string,
      snapItems: HunterItem[],
      snapStats: HunterKpiStats,
      snapFailed: FailedPageRecord[],
      snapPages: string[],
      seedUrls: string[],
    ) => {
      const snap: WorkspaceRunSnapshot = {
        id: `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        label: customLabel,
        createdAt: Date.now(),
        scope,
        seedUrls,
        stats: snapStats,
        items: snapItems,
        failedPages: snapFailed,
        analyzedPages: snapPages,
      };
      setSnapshots((prev) => {
        const next = [snap, ...prev].slice(0, 25);
        persistSavedRuns(next);
        return next;
      });
    },
    [scope],
  );

  async function handleStartExtraction() {
    if (!ctrl('extractBtn').enabled) return;
    const seeds = parseBulkUrls(urlInput);
    if (seeds.length === 0) {
      setStatusText(t.statusNeedUrl);
      flashNotice(t.statusNeedUrl);
      return;
    }

    setIsRunning(true);
    setIsPaused(false);
    pauseRef.current = false;
    stopRef.current = false;

    const queue: string[] = [...seeds];
    const visitedKeys = new Set<string>();
    for (const s of seeds) {
      const n = normalizeBusinessProfileUrl(s);
      if (n) visitedKeys.add(n.dedupeKey);
    }

    // Hidden automatic deduplication map (key -> array index) keeping highest score & richest name
    const dedupeIndexMap = new Map<string, number>();
    const runningItems: HunterItem[] = [...items];
    for (let i = 0; i < runningItems.length; i++) {
      dedupeIndexMap.set(runningItems[i].dedupeKey, i);
    }

    const runningFailed: FailedPageRecord[] = [...failedPages];
    const runningPages: string[] = [...analyzedPages];
    let currentSelectedPage = selectedSourcePage;
    let pagesAnalyzed = liveStats.pagesAnalyzed;
    let linksDiscovered = liveStats.linksDiscovered;
    let excludedLinks = liveStats.excludedLinks;
    let dupesRemoved = liveStats.dupesRemoved;
    let highConf = liveStats.highConf;
    let mediumConf = liveStats.mediumConf;
    let lowConf = liveStats.lowConf;
    let processedCount = 0;

    while (queue.length > 0 && !stopRef.current) {
      while (pauseRef.current && !stopRef.current) {
        setStatusText(t.statusPaused);
        await new Promise((r) => setTimeout(r, 250));
      }
      if (stopRef.current) break;

      const currentUrl = queue.shift()!;
      const totalPlanned = processedCount + queue.length + 1;
      const startPct = Math.min(96, Math.round((processedCount / totalPlanned) * 100));
      setProgressPct(startPct);
      setStatusText(`${processedCount + 1}/${totalPlanned}: ${currentUrl}`);

      let data: HunterPageResponse | null = null;
      try {
        if (isAndroidApp()) {
          data = await extractPageOnAndroid(
            currentUrl,
            includeSubcategories,
            includeExternalCardSites,
          );
        } else {
          const res = await fetch('/api/business-link-hunter-page', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              url: currentUrl,
              includeSubcategories,
              includeExternalCardSites,
            }),
          });
          data = (await res.json()) as HunterPageResponse;
        }
      } catch (err) {
        data = {
          ok: false,
          failed: true,
          pageUrl: currentUrl,
          reason: err instanceof Error ? err.message : 'Network error calling extractor',
          items: [],
          totalDiscovered: 0,
          excludedCount: 0,
          nextPaginationUrls: [],
          subcategoryUrls: [],
        };
      }

      if (stopRef.current) break;

      processedCount++;
      pagesAnalyzed += 1;
      const finalPageUrl = data.pageUrl || currentUrl;
      if (!runningPages.includes(finalPageUrl)) {
        runningPages.push(finalPageUrl);
        setAnalyzedPages([...runningPages]);
        if (!currentSelectedPage) {
          currentSelectedPage = finalPageUrl;
          setSelectedSourcePage(finalPageUrl);
        }
      }

      if (!data.ok || data.failed) {
        runningFailed.push({
          url: finalPageUrl,
          reason: data.reason || 'Restricted or unreachable page',
          timestamp: Date.now(),
        });
        setFailedPages([...runningFailed]);
      } else {
        linksDiscovered += data.totalDiscovered || 0;
        excludedLinks += data.excludedCount || 0;

        // Automatic hidden deduplication keeping highest score and richest name
        const incoming = data.items || [];
        for (let i = 0; i < incoming.length; i++) {
          const item = incoming[i];
          const existingIdx = dedupeIndexMap.get(item.dedupeKey);
          if (existingIdx !== undefined) {
            dupesRemoved += 1;
            const prev = runningItems[existingIdx];
            const shouldUpgradeScore = item.score > prev.score;
            const betterName =
              item.businessName !== 'Not Detected' &&
              (prev.businessName === 'Not Detected' ||
                item.businessName.length > prev.businessName.length)
                ? item.businessName
                : prev.businessName;

            if (shouldUpgradeScore || betterName !== prev.businessName) {
              if (shouldUpgradeScore && item.confidenceLevel !== prev.confidenceLevel) {
                if (prev.confidenceLevel === 'High') highConf--;
                else if (prev.confidenceLevel === 'Medium') mediumConf--;
                else lowConf--;
                if (item.confidenceLevel === 'High') highConf++;
                else if (item.confidenceLevel === 'Medium') mediumConf++;
                else lowConf++;
              }
              runningItems[existingIdx] = shouldUpgradeScore
                ? { ...item, businessName: betterName }
                : { ...prev, businessName: betterName };
            }
          } else {
            dedupeIndexMap.set(item.dedupeKey, runningItems.length);
            runningItems.push(item);
            if (item.confidenceLevel === 'High') highConf++;
            else if (item.confidenceLevel === 'Medium') mediumConf++;
            else lowConf++;
          }
        }

        if (scope === 'multi') {
          const candidatesToQueue = [
            ...(data.nextPaginationUrls || []),
            ...(includeSubcategories ? data.subcategoryUrls || [] : []),
          ];
          const maxCap = settings.maxPagesLimit > 0 ? settings.maxPagesLimit : Infinity;
          for (const nextUrl of candidatesToQueue) {
            if (visitedKeys.size >= maxCap) break;
            const norm = normalizeBusinessProfileUrl(nextUrl);
            if (!norm) continue;
            if (!visitedKeys.has(norm.dedupeKey)) {
              visitedKeys.add(norm.dedupeKey);
              queue.push(norm.normalizedUrl);
            }
          }
        }

        if (data.reason) {
          setStatusText(data.reason);
        }
      }

      const nextStats: HunterKpiStats = {
        pagesAnalyzed,
        linksDiscovered,
        businessLinks: runningItems.length,
        excludedLinks,
        dupesRemoved,
        highConf,
        mediumConf,
        lowConf,
        failedPages: runningFailed.length,
      };
      setLiveStats(nextStats);
      setItems([...runningItems]);

      const endPct = Math.min(
        99,
        Math.round((processedCount / (processedCount + queue.length || 1)) * 100),
      );
      setProgressPct(endPct);
    }

    setIsRunning(false);
    setIsPaused(false);
    pauseRef.current = false;

    if (stopRef.current) {
      setStatusText(`Stopped · ${processedCount} page(s) · ${runningItems.length} links.`);
    } else {
      setProgressPct(100);
      setStatusText(
        `Done · ${processedCount} page(s) · ${runningItems.length} links · ${runningFailed.length} failed.`,
      );
      if (runningItems.length > 0) {
        saveSnapshot(
          seeds[0].replace(/^https?:\/\//, '').slice(0, 36),
          [...runningItems],
          {
            pagesAnalyzed,
            linksDiscovered,
            businessLinks: runningItems.length,
            excludedLinks,
            dupesRemoved,
            highConf,
            mediumConf,
            lowConf,
            failedPages: runningFailed.length,
          },
          [...runningFailed],
          [...runningPages],
          seeds,
        );
      }
    }
  }

  function handlePauseToggle() {
    if (!isPaused) {
      pauseRef.current = true;
      setIsPaused(true);
      setStatusText(t.statusPausing);
    } else {
      pauseRef.current = false;
      setIsPaused(false);
      setStatusText(t.statusResuming);
    }
  }

  function handleStop() {
    stopRef.current = true;
    pauseRef.current = false;
    setIsPaused(false);
    setStatusText(t.statusStopping);
  }

  function handleClearData() {
    if (!ctrl('clearDataBtn').enabled) return;
    stopRef.current = true;
    pauseRef.current = false;
    setIsRunning(false);
    setIsPaused(false);
    setItems([]);
    setAnalyzedPages([]);
    setFailedPages([]);
    setSelectedSourcePage('');
    setLiveStats(ZERO_STATS);
    setProgressPct(0);
    setStatusText(t.statusCleared);
    flashNotice(t.statusCleared);
  }

  const visibleColumnOrder = useMemo(
    () => settings.columnOrder.filter((id) => settings.columnVisibility[id]),
    [settings.columnOrder, settings.columnVisibility],
  );

  async function handleCopyAllForExcel() {
    if (!ctrl('copyAllExcelBtn').enabled) return;
    if (filteredItems.length === 0) return;
    const colsToCopy =
      visibleColumnOrder.length > 0 ? visibleColumnOrder : settings.columnOrder;
    const ok = await copyItemsForExcel(filteredItems, colsToCopy, COLUMN_LABELS);
    flashNotice(
      ok
        ? `Copied all ${filteredItems.length} rows for Excel.`
        : 'Clipboard permission denied.',
    );
  }

  async function handleCopyUnique() {
    if (!ctrl('copyUniqueBtn').enabled) return;
    const source = dedupeItems(filteredItems);
    if (source.length === 0) return;
    const ok = await copyUrlsToClipboard(source.map((it) => it.profileUrl));
    flashNotice(
      ok
        ? `Copied ${source.length} unique URLs.`
        : 'Clipboard permission denied.',
    );
  }

  function handleSaveToWorkspace() {
    if (!ctrl('saveWorkspaceBtn').enabled) return;
    if (items.length === 0) return;
    const seeds = parseBulkUrls(urlInput);
    const labelBase =
      seeds[0]?.replace(/^https?:\/\//, '').slice(0, 38) ||
      analyzedPages[0]?.replace(/^https?:\/\//, '').slice(0, 38) ||
      'Saved Run';
    saveSnapshot(labelBase, items, liveStats, failedPages, analyzedPages, seeds);
    flashNotice(`Saved ${items.length} URLs to Workspace.`);
  }

  const handleLoadSnapshot = useCallback(
    (snapshot: WorkspaceRunSnapshot) => {
      // Silently deduplicate on load too
      const deduped = dedupeItems(snapshot.items);
      const removedHere = snapshot.items.length - deduped.length;
      setItems(deduped);
      setAnalyzedPages(snapshot.analyzedPages);
      setFailedPages(snapshot.failedPages);
      setSelectedSourcePage(snapshot.analyzedPages[0] || '');
      setLiveStats(
        computeStatsFromItems(
          deduped,
          snapshot.stats.pagesAnalyzed,
          snapshot.stats.linksDiscovered,
          snapshot.stats.excludedLinks,
          snapshot.stats.dupesRemoved + removedHere,
          snapshot.failedPages.length,
        ),
      );
      if (snapshot.seedUrls.length > 0) {
        setUrlInput(snapshot.seedUrls.join('\n'));
      }
      setActiveTab('hunter');
      flashNotice(`Loaded "${snapshot.label}" (${deduped.length} URLs).`);
    },
    [flashNotice],
  );

  const handleDeleteSnapshot = useCallback((id: string) => {
    setSnapshots((prev) => {
      const next = prev.filter((s) => s.id !== id);
      persistSavedRuns(next);
      return next;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setSnapshots([]);
    persistSavedRuns([]);
    flashNotice('Workspace history cleared.');
  }, [flashNotice]);

  const handleAfterExtensionDownload = useCallback(() => {
    setZipDownloaded(true);
    flashNotice('Chrome Extension ZIP downloaded!');
    window.setTimeout(() => {
      setActiveTab('hunter');
    }, 800);
  }, [flashNotice]);

  const filterButtons = useMemo(
    (): Array<{ id: FilterMode; label: string; controlId: ControlId }> => [
      { id: 'all', label: t.filterAll, controlId: 'filterAll' },
      { id: 'high', label: t.filterHigh, controlId: 'filterHigh' },
      { id: 'medium', label: t.filterMedium, controlId: 'filterMedium' },
      { id: 'low', label: t.filterLow, controlId: 'filterLow' },
      { id: 'unique', label: t.filterUnique, controlId: 'filterUnique' },
      { id: 'current_page', label: t.filterCurrentPage, controlId: 'filterCurrentPage' },
      { id: 'all_pages', label: t.filterAllPages, controlId: 'filterAllPages' },
    ],
    [t],
  );

  const visibleFilterButtons = filterButtons.filter((f) => ctrl(f.controlId).visible);
  const hasAnyOptionsRow =
    ctrl('extractionScope').visible ||
    ctrl('includeSubcategories').visible ||
    ctrl('includeExternalCardSites').visible;
  const hasAnyExportRow =
    ctrl('copyAllExcelBtn').visible ||
    ctrl('copyUniqueBtn').visible ||
    ctrl('exportTxtBtn').visible ||
    ctrl('exportCsvBtn').visible ||
    ctrl('exportXlsxBtn').visible ||
    ctrl('exportJsonBtn').visible ||
    ctrl('saveWorkspaceBtn').visible;

  const filterModeValue: FilterMode = filterMode === 'all_pages' ? 'all' : filterMode;

  return (
    <div
      className="min-h-screen flex flex-col relative"
      data-glow={settings.buttonGlow ? 'true' : 'false'}
    >
      {/* GPU-composited Cosmic Space + Starfield backdrop */}
      <div className="cosmic-backdrop" aria-hidden="true" />
      <div className="cosmic-stars" aria-hidden="true" />

      {/* Optional cosmic wallpaper layer controlled from Settings */}
      {settings.showWallpaper && (
        <div
          className="cosmic-wallpaper-layer"
          style={{ opacity: Math.min(0.45, settings.wallpaperOpacity * 0.55) }}
          aria-hidden="true"
        >
          <img
            src={`${import.meta.env.BASE_URL}src/assets/images/cosmic_dark_wallpaper_1798045228683.jpg`}
            alt=""
            referrerPolicy="no-referrer"
            className="cosmic-wallpaper-img"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}

      {/* Top Cosmic Header: Hamburger Menu | Rocket + Directory Collector */}
      <header className="sticky top-0 z-30 bg-[#020518]/92 border-b border-cyan-400/15">
        <div className="max-w-[1040px] mx-auto px-3 sm:px-6 h-18 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={t.openMenuAria}
            aria-expanded={drawerOpen}
            className="neon-menu-btn w-11 h-11 rounded-xl flex items-center justify-center text-white hover:text-cyan-200 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-6 h-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('hunter')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
          >
            <BrandRocketIcon className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 transition-transform group-hover:scale-105" />
            <div className="text-left min-w-0">
              <div className="text-lg sm:text-2xl font-extrabold tracking-tight leading-none whitespace-nowrap">
                <span className="text-white">Directory </span>
                <span className="text-[#00e5ff]">Collector</span>
              </div>
              <p className="text-[11px] sm:text-xs font-medium text-slate-200/90 mt-1 leading-none whitespace-nowrap">
                {t.tagline}
              </p>
            </div>
          </button>

          <div className="w-11 shrink-0" aria-hidden="true" />
        </div>
      </header>

      {/* Slide-out Cosmic Navigation Drawer matching reference screenshot */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#010310]/84"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="drawer-shell relative z-10 w-[332px] max-w-[88vw] h-full overflow-y-auto overflow-x-hidden flex flex-col"
          >
            {/* Unfrozen Top Hero Section inside Drawer (scrolls smoothly with menu) */}
            <div className="relative shrink-0 px-4 pt-5 pb-3.5 overflow-hidden">
              <DrawerPlanetArcGraphic className="w-28 h-28 absolute top-6 -right-4 pointer-events-none opacity-90" />

              <div className="relative z-10 flex items-center gap-3 pr-12">
                <div className="drawer-hero-ring w-18 h-18 rounded-full flex items-center justify-center shrink-0">
                  <BrandRocketIcon className="w-13 h-13" />
                </div>
                <div className="min-w-0">
                  <div className="text-[21px] font-extrabold leading-[1.08] tracking-tight text-white">
                    Directory
                    <br />
                    <span className="text-[#00e5ff]">Collector</span>
                  </div>
                </div>
              </div>
              <p className="relative z-10 text-[12px] font-medium text-slate-200/92 mt-2.5 leading-snug pr-12">
                {t.heroSubtitle}
              </p>

              {/* Close button placed after content with z-30 so nothing intercepts clicks */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDrawerOpen(false);
                }}
                aria-label={t.closeMenuAria}
                className="drawer-close-btn absolute top-3.5 right-3.5 z-30 w-10 h-10 rounded-full flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-transform cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[2.6]" aria-hidden="true" />
              </button>
            </div>

            {/* Menu Items */}
            <nav className="relative z-10 flex-1 px-3.5 pb-4 space-y-3">
              {/* Slot replacing "Advance Toolkit Pro": Extension menu (Web Demo Only — NOT inside ZIP or APK) */}
              {!isAndroidApp() && ctrl('menuExtension').visible && (
                <button
                  type="button"
                  disabled={!ctrl('menuExtension').enabled}
                  onClick={() => {
                    if (!ctrl('menuExtension').enabled) return;
                    setActiveTab('extension');
                    setDrawerOpen(false);
                  }}
                  className="drawer-item-extension w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/18 border border-cyan-300/45 flex items-center justify-center shrink-0">
                      <Chrome className="w-5 h-5 text-[#00e5ff]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-[#00e5ff] leading-tight truncate">
                        {t.navExtension}
                      </div>
                      <div className="text-[11px] text-slate-200/90 leading-tight truncate mt-0.5">
                        {t.drawerExtensionSub}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-cyan-200 shrink-0" aria-hidden="true" />
                </button>
              )}

              {/* Section 1: COLLECTION TOOLS */}
              {(ctrl('menuStartCollection').visible ||
                ctrl('menuSessionStats').visible ||
                ctrl('menuExportResults').visible ||
                ctrl('menuClearAll').visible) && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-2 px-0.5">
                    <div className="w-6 h-6 rounded-full bg-indigo-500/25 border border-cyan-400/40 flex items-center justify-center shrink-0">
                      <Rocket className="w-3.5 h-3.5 text-fuchsia-300" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-extrabold tracking-wider text-[#00e5ff] whitespace-nowrap">
                      {t.drawerCollectionTools}
                    </span>
                    <div className="drawer-section-line h-1.5 flex-1 rounded-full" />
                  </div>

                  {ctrl('menuStartCollection').visible && (
                    <button
                      type="button"
                      disabled={!ctrl('menuStartCollection').enabled}
                      onClick={() => {
                        if (!ctrl('menuStartCollection').enabled) return;
                        setActiveTab('hunter');
                        setDrawerOpen(false);
                        window.setTimeout(() => {
                          document.getElementById('bulk-url-input')?.focus();
                        }, 80);
                      }}
                      className="drawer-item-start w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Zap className="w-6 h-6 text-yellow-300 fill-yellow-300 shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-white leading-tight truncate">
                            {t.drawerStartTitle}
                          </div>
                          <div className="text-[11px] text-cyan-50/92 leading-tight truncate mt-0.5">
                            {t.drawerStartSub}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-white shrink-0" aria-hidden="true" />
                    </button>
                  )}

                  {ctrl('menuSessionStats').visible && (
                    <button
                      type="button"
                      disabled={!ctrl('menuSessionStats').enabled}
                      onClick={() => {
                        if (!ctrl('menuSessionStats').enabled) return;
                        setActiveTab('hunter');
                        setDrawerOpen(false);
                        window.setTimeout(() => {
                          document
                            .getElementById('session-statistics-section')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 80);
                      }}
                      className="drawer-item-card w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <BarChart3 className="w-6 h-6 text-[#00e5ff] shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white leading-tight truncate">
                            {t.drawerStatsTitle}
                          </div>
                          <div className="text-[11px] text-slate-300 leading-tight truncate mt-0.5">
                            {t.drawerStatsSub}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
                    </button>
                  )}

                  {ctrl('menuExportResults').visible && (
                    <button
                      type="button"
                      disabled={!ctrl('menuExportResults').enabled}
                      onClick={() => {
                        if (!ctrl('menuExportResults').enabled) return;
                        setActiveTab('hunter');
                        setDrawerOpen(false);
                        window.setTimeout(() => {
                          document
                            .getElementById('export-results-section')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 80);
                      }}
                      className="drawer-item-card w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Download className="w-6 h-6 text-[#00e5ff] shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white leading-tight truncate">
                            {t.drawerExportTitle}
                          </div>
                          <div className="text-[11px] text-slate-300 leading-tight truncate mt-0.5">
                            {t.drawerExportSub}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
                    </button>
                  )}

                  {ctrl('menuClearAll').visible && (
                    <button
                      type="button"
                      disabled={!ctrl('menuClearAll').enabled}
                      onClick={() => {
                        if (!ctrl('menuClearAll').enabled) return;
                        handleClearData();
                        setDrawerOpen(false);
                      }}
                      className="drawer-item-danger w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Trash2 className="w-6 h-6 text-rose-400 shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white leading-tight truncate">
                            {t.drawerClearTitle}
                          </div>
                          <div className="text-[11px] text-rose-100/85 leading-tight truncate mt-0.5">
                            {t.drawerClearSub}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              {/* Section 2: SETTINGS & OPTIONS */}
              <div className="space-y-2 pt-1.5">
                <div className="flex items-center gap-2 px-0.5">
                  <div className="w-6 h-6 rounded-full bg-indigo-500/25 border border-cyan-400/40 flex items-center justify-center shrink-0">
                    <Settings className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-extrabold tracking-wider text-[#00e5ff] whitespace-nowrap">
                    {t.drawerSettingsOptions}
                  </span>
                  <div className="drawer-section-line h-1.5 flex-1 rounded-full" />
                </div>

                {/* Settings is always visible so users can never lock themselves out */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('settings');
                    setDrawerOpen(false);
                  }}
                  className="drawer-item-card w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SlidersHorizontal className="w-6 h-6 text-[#00e5ff] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white leading-tight truncate">
                        {t.navSettings}
                      </div>
                      <div className="text-[11px] text-slate-300 leading-tight truncate mt-0.5">
                        {t.drawerSettingsSub}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
                </button>

                {ctrl('menuManual').visible && (
                  <button
                    type="button"
                    disabled={!ctrl('menuManual').enabled}
                    onClick={() => {
                      if (!ctrl('menuManual').enabled) return;
                      setActiveTab('manual');
                      setDrawerOpen(false);
                    }}
                    className="drawer-item-card w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <BookOpen className="w-6 h-6 text-violet-200 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white leading-tight truncate">
                          {t.navManual}
                        </div>
                        <div className="text-[11px] text-slate-300 leading-tight truncate mt-0.5">
                          {t.drawerManualSub}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
                  </button>
                )}

                {ctrl('menuWorkspace').visible && (
                  <button
                    type="button"
                    disabled={!ctrl('menuWorkspace').enabled}
                    onClick={() => {
                      if (!ctrl('menuWorkspace').enabled) return;
                      setActiveTab('workspace');
                      setDrawerOpen(false);
                    }}
                    className="drawer-item-card w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FolderArchive className="w-6 h-6 text-amber-300 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white leading-tight truncate">
                          {t.navWorkspace}
                        </div>
                        <div className="text-[11px] text-slate-300 leading-tight truncate mt-0.5">
                          {t.drawerWorkspaceSub}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
                  </button>
                )}

                {ctrl('menuAndroid').visible && (
                  <button
                    type="button"
                    disabled={!ctrl('menuAndroid').enabled}
                    onClick={() => {
                      if (!ctrl('menuAndroid').enabled) return;
                      setActiveTab('android');
                      setDrawerOpen(false);
                    }}
                    className="drawer-item-card w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Smartphone className="w-6 h-6 text-emerald-300 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white leading-tight truncate">
                          {t.navAndroid}
                        </div>
                        <div className="text-[11px] text-slate-300 leading-tight truncate mt-0.5">
                          {t.drawerAndroidSub}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
                  </button>
                )}

                {ctrl('menuAbout').visible && (
                  <button
                    type="button"
                    disabled={!ctrl('menuAbout').enabled}
                    onClick={() => {
                      if (!ctrl('menuAbout').enabled) return;
                      setActiveTab('about');
                      setDrawerOpen(false);
                    }}
                    className="drawer-item-card w-full rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Info className="w-6 h-6 text-[#00e5ff] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white leading-tight truncate">
                          {t.drawerAboutTitle}
                        </div>
                        <div className="text-[11px] text-slate-300 leading-tight truncate mt-0.5">
                          {t.drawerAboutSub}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            </nav>

            {/* Unfrozen Drawer Cosmic Skyline Footer (scrolls at bottom of menu) */}
            <div className="drawer-footer-frame relative z-10 shrink-0 mt-auto pt-3 overflow-hidden">
              <div className="relative z-10 text-center px-3 pb-1">
                <p className="text-xs font-semibold text-white">
                  © 2026{' '}
                  <a
                    href={AUTHOR_LINKEDIN}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cyan-300 hover:underline"
                  >
                    {AUTHOR_NAME}
                  </a>
                </p>
                <p className="text-xs font-bold text-[#00e5ff] mt-0.5">Directory Collector</p>
              </div>
              <DrawerSkylineGraphic className="w-full h-12 block" />
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1040px] mx-auto px-3 sm:px-6 py-4 sm:py-5 space-y-4">
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full neon-pill-cyan px-4 py-2 text-xs font-semibold text-cyan-100 shadow-lg"
          >
            <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {activeTab !== 'hunter' && (
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setActiveTab('hunter')}
              className="neon-pill-cyan inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-white hover:text-cyan-200 transition-transform active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#00e5ff]" aria-hidden="true" />
              <span>{t.backBtn}</span>
            </button>
          </div>
        )}

        {activeTab === 'hunter' && (
          <>
            {/* Hero Banner Card matching screenshot */}
            {ctrl('heroBanner').visible && (
              <section className="neon-card-hero rounded-2xl px-4 sm:px-7 py-4 sm:py-5 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2.5 flex-1 min-w-0">
                    <div className="flex items-center gap-3.5 sm:gap-5">
                      <BrandRocketIcon className="w-18 h-18 sm:w-22 sm:h-22 shrink-0" />
                      <h1 className="text-3xl sm:text-4xl font-extrabold leading-[1.06] tracking-tight text-white">
                        Directory
                        <br />
                        <span className="text-[#00e5ff]">Collector</span>
                      </h1>
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-200/92 max-w-md leading-snug">
                      {t.heroSubtitle}
                    </p>
                  </div>

                  <div className="flex justify-center sm:justify-end shrink-0">
                    <HeroGlobeCardGraphic className="w-52 sm:w-64 md:w-72 h-auto" />
                  </div>
                </div>
              </section>
            )}

            {/* Card 1: Enter URLs */}
            <section className="neon-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <Link2 className="w-6 h-6 text-[#00e5ff] shrink-0" aria-hidden="true" />
                  <label
                    htmlFor="bulk-url-input"
                    className="text-base sm:text-lg font-bold text-white tracking-tight"
                  >
                    {t.urlsLabel}
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  {ctrl('clearUrlsInput').visible && urlInput && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!ctrl('clearUrlsInput').enabled) return;
                        setUrlInput('');
                      }}
                      disabled={!ctrl('clearUrlsInput').enabled}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-slate-500/40 bg-[#070d30] text-xs font-medium text-slate-300 hover:text-white hover:border-cyan-400/50 disabled:opacity-40 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.clearBtn}</span>
                    </button>
                  )}

                  {ctrl('exampleUrlsBtn').visible && (
                    <button
                      type="button"
                      disabled={!ctrl('exampleUrlsBtn').enabled}
                      onClick={() => {
                        if (!ctrl('exampleUrlsBtn').enabled) return;
                        handleFillExampleUrls();
                      }}
                      className="neon-pill-purple inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-white cursor-pointer whitespace-nowrap transition-transform active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <Lightbulb className="w-4 h-4 text-amber-300 fill-amber-300" aria-hidden="true" />
                      <span>{t.exampleUrlsBtn}</span>
                    </button>
                  )}
                </div>
              </div>

              <textarea
                id="bulk-url-input"
                rows={3}
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder={t.urlsPlaceholder}
                className="cosmic-input-box w-full rounded-xl px-4 py-3 font-mono text-xs sm:text-sm text-white placeholder:text-slate-400/85 resize-y"
              />
            </section>

            {/* Card 2: Extraction Scope */}
            {hasAnyOptionsRow && (
              <section className="neon-card rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Crosshair className="w-6 h-6 text-[#00e5ff] shrink-0" aria-hidden="true" />
                    <label
                      htmlFor="extraction-scope"
                      className="text-base sm:text-lg font-bold text-white tracking-tight"
                    >
                      {t.extractionScope}
                    </label>
                  </div>

                  {ctrl('extractionScope').visible && (
                    <select
                      id="extraction-scope"
                      value={scope}
                      disabled={!ctrl('extractionScope').enabled}
                      onChange={(e) => setScope(e.target.value as ExtractionScope)}
                      className={`neon-pill-cyan rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-white focus:outline-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        !ctrl('extractionScope').enabled ? 'opacity-45' : ''
                      }`}
                    >
                      <option value="single" className="bg-[#050a28] text-white">
                        {t.scopeSingle}
                      </option>
                      <option value="multi" className="bg-[#050a28] text-white">
                        {t.scopeMulti}
                      </option>
                    </select>
                  )}
                </div>

                {(ctrl('includeSubcategories').visible ||
                  ctrl('includeExternalCardSites').visible) && (
                  <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-x-6 pt-1 text-sm font-medium text-slate-100">
                    {ctrl('includeSubcategories').visible && (
                      <label
                        className={`inline-flex items-center gap-3 select-none ${
                          ctrl('includeSubcategories').enabled
                            ? 'cursor-pointer'
                            : 'opacity-45 cursor-not-allowed'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={includeSubcategories}
                          disabled={!ctrl('includeSubcategories').enabled}
                          onChange={(e) => setIncludeSubcategories(e.target.checked)}
                          className="cosmic-checkbox"
                        />
                        <span>{t.includeSubcategories}</span>
                      </label>
                    )}

                    {ctrl('includeExternalCardSites').visible && (
                      <label
                        className={`inline-flex items-center gap-3 select-none ${
                          ctrl('includeExternalCardSites').enabled
                            ? 'cursor-pointer'
                            : 'opacity-45 cursor-not-allowed'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={includeExternalCardSites}
                          disabled={!ctrl('includeExternalCardSites').enabled}
                          onChange={(e) => setIncludeExternalCardSites(e.target.checked)}
                          className="cosmic-checkbox"
                        />
                        <span>{t.includeExternalCardSites}</span>
                      </label>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Giant Primary CTA Button: Start Collecting (or Pause & Stop while running) */}
            {(ctrl('extractBtn').visible || isRunning) && (
              <div className="space-y-2.5">
                {!isRunning ? (
                  <button
                    type="button"
                    onClick={handleStartExtraction}
                    disabled={!ctrl('extractBtn').enabled}
                    className="btn-start-collecting relative w-full h-14 sm:h-15 rounded-full flex items-center justify-center gap-3 text-white font-extrabold text-lg sm:text-2xl tracking-tight cursor-pointer transition-transform active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Play className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" aria-hidden="true" />
                    <span>{t.extractProfileUrls}</span>
                    <ChevronRight
                      className="w-6 h-6 absolute right-5 text-white/95"
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  <div className="neon-card rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2">
                        {ctrl('pauseResumeBtn').visible && (
                          <button
                            type="button"
                            disabled={!ctrl('pauseResumeBtn').enabled}
                            onClick={() => {
                              if (!ctrl('pauseResumeBtn').enabled) return;
                              handlePauseToggle();
                            }}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                              isPaused
                                ? 'btn-glow-emerald border-emerald-400 bg-emerald-500/20 text-emerald-100'
                                : 'btn-glow-amber border-amber-400 bg-amber-500/20 text-amber-100'
                            }`}
                          >
                            {isPaused ? (
                              <>
                                <Play className="w-4 h-4" aria-hidden="true" />
                                <span>{t.resumeBtn}</span>
                              </>
                            ) : (
                              <>
                                <Pause className="w-4 h-4" aria-hidden="true" />
                                <span>{t.pauseBtn}</span>
                              </>
                            )}
                          </button>
                        )}
                        {ctrl('stopBtn').visible && (
                          <button
                            type="button"
                            disabled={!ctrl('stopBtn').enabled}
                            onClick={() => {
                              if (!ctrl('stopBtn').enabled) return;
                              handleStop();
                            }}
                            className="btn-glow-rose inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-rose-400 bg-rose-500/20 text-xs sm:text-sm font-bold text-rose-100 cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            <Square className="w-4 h-4" aria-hidden="true" />
                            <span>{t.stopBtn}</span>
                          </button>
                        )}
                      </div>
                      <span className="font-mono text-sm font-bold text-cyan-300 tabular-nums">
                        {progressPct}%
                      </span>
                    </div>
                    <div className="text-xs font-mono text-slate-200 truncate">{statusText}</div>
                    {ctrl('progressBar').visible && (
                      <div className="h-2.5 rounded-full bg-[#030720] overflow-hidden border border-cyan-400/25">
                        <div
                          className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#00e5ff] via-[#3b82f6] to-[#f02ff5] transition-transform duration-200 ease-out"
                          style={{
                            transform: `scaleX(${Math.max(0, Math.min(1, progressPct / 100))})`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Live Progress Bar when finished with items */}
            {!isRunning && progressPct > 0 && ctrl('progressBar').visible && (
              <div className="flex items-center justify-between gap-3 px-1 text-xs">
                <span className="font-mono text-cyan-200/90 truncate">{statusText}</span>
                {ctrl('clearDataBtn').visible && (
                  <button
                    type="button"
                    onClick={handleClearData}
                    disabled={!ctrl('clearDataBtn').enabled}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-rose-400/40 bg-rose-500/12 text-rose-200 hover:bg-rose-500/22 disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    <span>{t.clearDataBtn}</span>
                  </button>
                )}
              </div>
            )}

            {/* Card 3: Session Statistics (5 / 5 / 4 grid matching screenshot) */}
            {ctrl('sessionStatsCard').visible && (
              <div id="session-statistics-section">
                <KpiGrid
                  stats={liveStats}
                  inputMetrics={inputMetrics}
                  isRunning={isRunning}
                  isPaused={isPaused}
                  t={t}
                />
              </div>
            )}

            {/* Restricted / Failed Pages Alert Box */}
            {failedPages.length > 0 && (
              <section
                aria-label="Restricted or failed pages"
                className="rounded-2xl border border-rose-400/50 bg-rose-950/45 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-rose-200">
                    <AlertTriangle className="w-4 h-4 text-rose-400" aria-hidden="true" />
                    <span>
                      {t.failedPagesTitle} ({failedPages.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('extension')}
                    className="text-xs font-semibold text-cyan-300 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    {t.openExtensionLink}
                  </button>
                </div>
                <ul className="space-y-1.5 max-h-36 overflow-auto text-xs">
                  {failedPages.map((fp, i) => (
                    <li
                      key={`${fp.url}-${i}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 rounded-lg bg-[#040820]/85 px-3 py-1.5 border border-rose-400/22"
                    >
                      <span className="font-mono text-rose-100 truncate">{fp.url}</span>
                      <span className="text-rose-300/90 shrink-0">{fp.reason}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Card 4: Results Preview Card */}
            {ctrl('resultsPreviewCard').visible && (
              <ResultsTable
                items={filteredItems}
                isRunning={isRunning}
                totalBeforeFilter={items.length}
                columnOrder={visibleColumnOrder}
                rowsPerPage={settings.rowsPerPage}
                compactTable={settings.compactTable}
                showViewAllBtn={ctrl('viewAllBtn').visible}
                viewAllEnabled={ctrl('viewAllBtn').enabled}
                t={t}
              />
            )}

            {/* Filter / Search / Sort Pill Row matching screenshot */}
            {(visibleFilterButtons.length > 0 ||
              ctrl('searchInput').visible ||
              ctrl('sortSelect').visible) && (
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                {visibleFilterButtons.length > 0 && (
                  <div className="relative flex items-center shrink-0">
                    <Filter
                      className="w-4 h-4 text-cyan-300 absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <select
                      aria-label={t.confidenceFilterLabel}
                      value={filterModeValue}
                      onChange={(e) => setFilterMode(e.target.value as FilterMode)}
                      className="neon-pill-cyan rounded-full pl-9 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-white cursor-pointer focus:outline-none"
                    >
                      {visibleFilterButtons.map((f) => (
                        <option
                          key={f.id}
                          value={f.id}
                          disabled={!ctrl(f.controlId).enabled}
                          className="bg-[#050a28] text-white"
                        >
                          {f.id === 'all' ? t.confidenceFilterLabel : f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {ctrl('searchInput').visible && (
                  <div className="relative flex-1 min-w-[180px]">
                    <Search
                      className="w-4 h-4 text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      disabled={!ctrl('searchInput').enabled}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="neon-pill-cyan w-full rounded-full pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-300/80 focus:outline-none focus:border-cyan-300 disabled:opacity-45 disabled:cursor-not-allowed"
                    />
                  </div>
                )}

                {ctrl('sortSelect').visible && (
                  <select
                    aria-label="Sort results"
                    value={sortMode}
                    disabled={!ctrl('sortSelect').enabled}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    className="neon-pill-cyan rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold text-white cursor-pointer focus:outline-none shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <option value="discovery" className="bg-[#050a28] text-white">
                      {t.sortDiscovery}
                    </option>
                    <option value="name_asc" className="bg-[#050a28] text-white">
                      {t.sortNameAsc}
                    </option>
                    <option value="name_desc" className="bg-[#050a28] text-white">
                      {t.sortNameDesc}
                    </option>
                    <option value="url_asc" className="bg-[#050a28] text-white">
                      {t.sortUrlAsc}
                    </option>
                    <option value="confidence_desc" className="bg-[#050a28] text-white">
                      {t.sortConfDesc}
                    </option>
                  </select>
                )}
              </div>
            )}

            {/* Source page picker when current_page filter is selected */}
            {analyzedPages.length > 0 &&
              filterMode === 'current_page' &&
              ctrl('filterCurrentPage').visible && (
                <select
                  aria-label="Select source listing page"
                  value={selectedSourcePage}
                  disabled={!ctrl('filterCurrentPage').enabled}
                  onChange={(e) => setSelectedSourcePage(e.target.value)}
                  className="neon-pill-cyan w-full sm:w-auto max-w-full rounded-full px-4 py-2 text-xs font-mono text-cyan-100 focus:outline-none"
                >
                  {analyzedPages.map((p) => (
                    <option key={p} value={p} className="bg-[#050a28] text-white">
                      {p}
                    </option>
                  ))}
                </select>
              )}

            {/* Copy & Export Buttons matching screenshot 2-row glowing pill grid */}
            {hasAnyExportRow && (
              <div id="export-results-section" className="space-y-3 pt-0.5">
                {(ctrl('copyAllExcelBtn').visible || ctrl('copyUniqueBtn').visible) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ctrl('copyAllExcelBtn').visible && (
                      <button
                        type="button"
                        onClick={handleCopyAllForExcel}
                        disabled={filteredItems.length === 0 || !ctrl('copyAllExcelBtn').enabled}
                        className="btn-copy-cyan w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full text-sm sm:text-base font-bold text-white cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed transition-transform active:scale-[0.99]"
                      >
                        <Copy className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-100 shrink-0" aria-hidden="true" />
                        <span className="truncate">{t.copyAllExcel}</span>
                      </button>
                    )}

                    {ctrl('copyUniqueBtn').visible && (
                      <button
                        type="button"
                        onClick={handleCopyUnique}
                        disabled={filteredItems.length === 0 || !ctrl('copyUniqueBtn').enabled}
                        className="btn-copy-magenta w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full text-sm sm:text-base font-bold text-white cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed transition-transform active:scale-[0.99]"
                      >
                        <Copy className="w-4 h-4 sm:w-5 sm:h-5 text-fuchsia-100 shrink-0" aria-hidden="true" />
                        <span className="truncate">{t.copyUnique}</span>
                      </button>
                    )}
                  </div>
                )}

                {(ctrl('exportTxtBtn').visible ||
                  ctrl('exportCsvBtn').visible ||
                  ctrl('exportXlsxBtn').visible ||
                  ctrl('exportJsonBtn').visible) && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {ctrl('exportTxtBtn').visible && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!ctrl('exportTxtBtn').enabled) return;
                          exportAsTxt(filteredItems, false);
                        }}
                        disabled={filteredItems.length === 0 || !ctrl('exportTxtBtn').enabled}
                        className="btn-export-txt inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <FileText className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                        <span>{t.exportTxt}</span>
                      </button>
                    )}

                    {ctrl('exportCsvBtn').visible && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!ctrl('exportCsvBtn').enabled) return;
                          exportAsCsv(filteredItems);
                        }}
                        disabled={filteredItems.length === 0 || !ctrl('exportCsvBtn').enabled}
                        className="btn-export-csv inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <Table2 className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
                        <span>{t.exportCsv}</span>
                      </button>
                    )}

                    {ctrl('exportXlsxBtn').visible && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!ctrl('exportXlsxBtn').enabled) return;
                          exportAsXlsx(filteredItems);
                        }}
                        disabled={filteredItems.length === 0 || !ctrl('exportXlsxBtn').enabled}
                        className="btn-export-xlsx inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                        <span>{t.exportXlsx}</span>
                      </button>
                    )}

                    {ctrl('exportJsonBtn').visible && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!ctrl('exportJsonBtn').enabled) return;
                          exportAsJson(filteredItems);
                        }}
                        disabled={filteredItems.length === 0 || !ctrl('exportJsonBtn').enabled}
                        className="btn-export-json inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        <Braces className="w-4 h-4 text-purple-300 shrink-0" aria-hidden="true" />
                        <span>{t.exportJson}</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Secondary subtle Workspace Save + Clear Data row when needed */}
                {(ctrl('saveWorkspaceBtn').visible ||
                  (ctrl('clearDataBtn').visible && items.length > 0)) && (
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    {ctrl('saveWorkspaceBtn').visible && (
                      <button
                        type="button"
                        onClick={handleSaveToWorkspace}
                        disabled={items.length === 0 || !ctrl('saveWorkspaceBtn').enabled}
                        className="neon-pill-purple inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5 text-fuchsia-300" aria-hidden="true" />
                        <span>{t.saveWorkspace}</span>
                      </button>
                    )}
                    {ctrl('clearDataBtn').visible && items.length > 0 && progressPct === 0 && (
                      <button
                        type="button"
                        onClick={handleClearData}
                        disabled={!ctrl('clearDataBtn').enabled}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-rose-400/40 bg-rose-500/12 text-xs font-semibold text-rose-200 hover:bg-rose-500/22 cursor-pointer disabled:opacity-45"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.clearDataBtn}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {activeTab === 'workspace' && (
          <WorkspaceTab
            snapshots={snapshots}
            columnOrder={settings.columnOrder}
            columnLabels={COLUMN_LABELS}
            onCopyNotice={flashNotice}
            onLoadSnapshot={handleLoadSnapshot}
            onDeleteSnapshot={handleDeleteSnapshot}
            onClearHistory={handleClearHistory}
            t={t}
          />
        )}

        {activeTab === 'extension' && (
          <ChromeExtensionTab
            zipDownloaded={zipDownloaded}
            onAfterDownload={handleAfterExtensionDownload}
            t={t}
          />
        )}

        {activeTab === 'android' && <AndroidBridgeTab t={t} />}

        {activeTab === 'settings' && (
          <SettingsTab settings={settings} onChange={setSettings} t={t} />
        )}

        {activeTab === 'manual' && <UserManualTab t={t} />}

        {activeTab === 'about' && <AboutTab t={t} />}
      </main>

      {/* Cosmic Horizon Arc Footer matching screenshot: ❤️ © 2026 Bikash Ahammed | Directory Collector */}
      {ctrl('footerBar').visible && (
        <footer className="cosmic-horizon mt-6 pt-9 pb-5 px-4 text-center">
          <p className="relative z-10 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs sm:text-sm font-medium text-slate-100">
            <Heart className="w-4 h-4 text-pink-500 fill-pink-500 shrink-0" aria-hidden="true" />
            <span>© 2026</span>
            <a
              href={AUTHOR_LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-cyan-300 hover:underline font-semibold inline-flex items-center gap-1"
            >
              <span>{AUTHOR_NAME}</span>
              <ExternalLink className="w-3 h-3 opacity-80" aria-hidden="true" />
            </a>
            <span className="text-slate-400">|</span>
            <button
              type="button"
              onClick={() => setActiveTab('hunter')}
              className="text-[#00e5ff] hover:text-cyan-200 font-bold cursor-pointer"
            >
              Directory Collector
            </button>
          </p>
        </footer>
      )}
    </div>
  );
}
