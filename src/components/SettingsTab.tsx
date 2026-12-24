import { memo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Columns3,
  Gauge,
  Globe,
  GripVertical,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  ALL_COLUMNS,
  CONTROL_DEFINITIONS,
  createDefaultSettings,
  type AppSettings,
  type ColumnId,
  type ControlId,
} from '../types/settings.ts';
import type { LanguagePreference, TranslationPack } from '../i18n/translations.ts';

interface SettingsTabProps {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  t: TranslationPack;
}

interface SwitchProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  activeColor: 'cyan' | 'emerald' | 'indigo';
  disabled?: boolean;
}

function ToggleSwitch({
  checked,
  onToggle,
  label,
  activeColor,
  disabled = false,
}: SwitchProps) {
  const trackActive =
    activeColor === 'cyan'
      ? 'bg-cyan-400/95'
      : activeColor === 'emerald'
        ? 'bg-emerald-400/95'
        : 'bg-indigo-400/95';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
        disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
      } ${checked ? trackActive : 'bg-slate-700'}`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#050a26] transition-transform duration-150 ${
          checked ? 'translate-x-4.5' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

const GROUPS = [
  'Layout & Sections',
  'Extraction Options',
  'Main Actions',
  'Filter & Sort',
  'Copy & Export',
  'Drawer Menu',
] as const;

const COLUMN_LABEL_MAP = new Map<ColumnId, string>(
  ALL_COLUMNS.map((c) => [c.id, c.label]),
);

function getGroupLabel(group: (typeof GROUPS)[number], t: TranslationPack): string {
  switch (group) {
    case 'Layout & Sections':
      return t.groupLayoutSections;
    case 'Extraction Options':
      return t.groupExtractionOptions;
    case 'Main Actions':
      return t.groupMainActions;
    case 'Filter & Sort':
      return t.groupFilterSort;
    case 'Copy & Export':
      return t.groupCopyExport;
    case 'Drawer Menu':
      return t.groupDrawerMenu;
  }
}

export const SettingsTab = memo(function SettingsTab({
  settings,
  onChange,
  t,
}: SettingsTabProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const visibleColumnCount = settings.columnOrder.filter(
    (id) => settings.columnVisibility[id],
  ).length;

  function setLanguage(lang: LanguagePreference) {
    onChange({ ...settings, language: lang });
  }

  function toggleControl(id: ControlId, field: 'visible' | 'enabled') {
    const current = settings.controls[id];
    onChange({
      ...settings,
      controls: {
        ...settings.controls,
        [id]: {
          ...current,
          [field]: !current[field],
        },
      },
    });
  }

  function toggleColumnVisibility(id: ColumnId) {
    const currentlyVisible = settings.columnVisibility[id];
    // Keep at least 1 column visible
    if (currentlyVisible && visibleColumnCount <= 1) return;
    onChange({
      ...settings,
      columnVisibility: {
        ...settings.columnVisibility,
        [id]: !currentlyVisible,
      },
    });
  }

  function moveColumn(fromIdx: number, toIdx: number) {
    if (
      fromIdx === toIdx ||
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= settings.columnOrder.length ||
      toIdx >= settings.columnOrder.length
    ) {
      return;
    }
    const nextOrder = [...settings.columnOrder];
    const [moved] = nextOrder.splice(fromIdx, 1);
    nextOrder.splice(toIdx, 0, moved);
    onChange({ ...settings, columnOrder: nextOrder });
  }

  function handleShowAllButtons() {
    const next = { ...settings.controls };
    for (const def of CONTROL_DEFINITIONS) {
      next[def.id] = { ...next[def.id], visible: true };
    }
    onChange({ ...settings, controls: next });
  }

  function handleEnableAllButtons() {
    const next = { ...settings.controls };
    for (const def of CONTROL_DEFINITIONS) {
      next[def.id] = { ...next[def.id], enabled: true };
    }
    onChange({ ...settings, controls: next });
  }

  function handleMinimalMode() {
    const keepVisible = new Set<ControlId>([
      'sessionStatsCard',
      'resultsPreviewCard',
      'footerBar',
      'extractBtn',
      'pauseResumeBtn',
      'stopBtn',
      'progressBar',
      'clearDataBtn',
      'extractionScope',
      'searchInput',
      'copyAllExcelBtn',
      'exportXlsxBtn',
      'menuExtension',
      'menuStartCollection',
      'menuExportResults',
      'menuClearAll',
      'menuManual',
      'menuAbout',
    ]);
    const next = { ...settings.controls };
    for (const def of CONTROL_DEFINITIONS) {
      next[def.id] = {
        visible: keepVisible.has(def.id),
        enabled: true,
      };
    }
    onChange({ ...settings, controls: next });
  }

  function handleResetAll() {
    onChange(createDefaultSettings());
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">{t.settingsTitle}</h2>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">{t.settingsSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={handleResetAll}
          className="btn-glow-cyan inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-400/35 bg-[#050a26]/90 text-xs font-semibold text-cyan-200 hover:border-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
          <span>{t.resetDefaults}</span>
        </button>
      </div>

      {/* Top Row: Language + Cosmic Theme & Display + Pagination/Crawl Limits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Language */}
        <section className="rounded-xl border border-cyan-400/24 bg-[#0b1038]/85 p-5 flex flex-col gap-3.5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-300" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-white">{t.languageTitle}</h3>
            </div>
            <p className="text-xs text-slate-400">{t.languageSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-auto">
            {(
              [
                { id: 'en' as LanguagePreference, label: t.langEnglish },
                { id: 'bn' as LanguagePreference, label: t.langBangla },
                { id: 'system' as LanguagePreference, label: t.langSystem },
              ]
            ).map((opt) => {
              const active = settings.language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLanguage(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'btn-glow-cyan bg-cyan-400/22 text-cyan-200 border border-cyan-400/50'
                      : 'bg-[#050a26]/90 text-slate-300 border border-indigo-400/22 hover:border-indigo-400/45 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Cosmic Theme & Display */}
        <section className="rounded-xl border border-indigo-400/24 bg-[#0b1038]/85 p-5 space-y-3.5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-emerald-300" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-white">{t.appearanceTitle}</h3>
            </div>
            <p className="text-xs text-slate-400">{t.appearanceSubtitle}</p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-200">{t.wallpaperToggle}</span>
              <ToggleSwitch
                checked={settings.showWallpaper}
                onToggle={() =>
                  onChange({ ...settings, showWallpaper: !settings.showWallpaper })
                }
                label={t.wallpaperToggle}
                activeColor="cyan"
              />
            </div>

            {settings.showWallpaper && (
              <div className="flex items-center gap-3">
                <label
                  htmlFor="wallpaper-opacity"
                  className="text-slate-400 whitespace-nowrap"
                >
                  {t.wallpaperOpacityLabel}
                </label>
                <input
                  id="wallpaper-opacity"
                  type="range"
                  min={0.2}
                  max={1}
                  step={0.05}
                  value={settings.wallpaperOpacity}
                  onChange={(e) =>
                    onChange({ ...settings, wallpaperOpacity: Number(e.target.value) })
                  }
                  className="flex-1 accent-cyan-400 cursor-pointer"
                />
                <span className="font-mono text-cyan-300 tabular-nums w-9 text-right">
                  {Math.round(settings.wallpaperOpacity * 100)}%
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-200">{t.buttonGlowToggle}</span>
              <ToggleSwitch
                checked={settings.buttonGlow}
                onToggle={() =>
                  onChange({ ...settings, buttonGlow: !settings.buttonGlow })
                }
                label={t.buttonGlowToggle}
                activeColor="emerald"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-200">{t.compactTableToggle}</span>
              <ToggleSwitch
                checked={settings.compactTable}
                onToggle={() =>
                  onChange({ ...settings, compactTable: !settings.compactTable })
                }
                label={t.compactTableToggle}
                activeColor="indigo"
              />
            </div>
          </div>
        </section>

        {/* Pagination & Crawl Limits + Quick Presets */}
        <section className="rounded-xl border border-indigo-400/24 bg-[#0b1038]/85 p-5 space-y-3.5">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-indigo-300" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-white">{t.crawlDefaultsTitle}</h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="rows-per-page" className="text-slate-200">
                {t.rowsPerPageLabel}
              </label>
              <select
                id="rows-per-page"
                value={settings.rowsPerPage}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    rowsPerPage: Number(e.target.value) as 25 | 50 | 100,
                  })
                }
                className="rounded-lg border border-indigo-400/30 bg-[#050a26] px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor="max-pages-limit" className="text-slate-200">
                {t.maxPagesLabel}
              </label>
              <select
                id="max-pages-limit"
                value={settings.maxPagesLimit}
                onChange={(e) =>
                  onChange({ ...settings, maxPagesLimit: Number(e.target.value) })
                }
                className="rounded-lg border border-indigo-400/30 bg-[#050a26] px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                <option value={0}>{t.unlimitedLabel}</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-indigo-400/15 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <Sparkles className="w-3 h-3 text-cyan-300" aria-hidden="true" />
              <span>{t.quickActionsTitle}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleShowAllButtons}
                className="btn-glow-cyan px-2.5 py-1 rounded-md border border-cyan-400/30 bg-cyan-500/10 text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
              >
                {t.showAllButtons}
              </button>
              <button
                type="button"
                onClick={handleEnableAllButtons}
                className="btn-glow-emerald px-2.5 py-1 rounded-md border border-emerald-400/30 bg-emerald-500/10 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
              >
                {t.enableAllButtons}
              </button>
              <button
                type="button"
                onClick={handleMinimalMode}
                className="btn-glow-indigo px-2.5 py-1 rounded-md border border-indigo-400/30 bg-indigo-500/12 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/22 cursor-pointer"
              >
                {t.focusExportOnly}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Main Split: Button Controls (Dual Switches) + Result Column Order & ON/OFF */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-8 space-y-5 cv-auto">
          {GROUPS.map((groupName) => {
            const defs = CONTROL_DEFINITIONS.filter((d) => d.group === groupName);
            return (
              <div
                key={groupName}
                className="rounded-xl border border-indigo-400/22 bg-[#0b1038]/85 overflow-hidden"
              >
                <div className="flex items-center justify-between px-5 py-3 border-b border-indigo-400/16 bg-[#070c2e]/95">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-cyan-300" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-white">
                      {getGroupLabel(groupName, t)}
                    </h3>
                  </div>
                  <div className="flex items-center gap-6 text-[11px] font-medium text-slate-400">
                    <span className="w-16 text-center">{t.showHideHeader}</span>
                    <span className="w-16 text-center">{t.workOffHeader}</span>
                  </div>
                </div>

                <div className="divide-y divide-indigo-400/12">
                  {defs.map((def) => {
                    const state = settings.controls[def.id];
                    return (
                      <div
                        key={def.id}
                        className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-indigo-500/6 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-100 truncate">
                            {def.label}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                            <span
                              className={state.visible ? 'text-cyan-300/90' : 'text-rose-300/90'}
                            >
                              {state.visible ? t.statusVisible : t.statusHidden}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                state.enabled ? 'text-emerald-300/90' : 'text-amber-300/90'
                              }
                            >
                              {state.enabled ? t.statusWorking : t.statusDisabled}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-6 shrink-0">
                          <div className="w-16 flex justify-center">
                            <ToggleSwitch
                              checked={state.visible}
                              onToggle={() => toggleControl(def.id, 'visible')}
                              label={`${def.label} visibility`}
                              activeColor="cyan"
                            />
                          </div>
                          <div className="w-16 flex justify-center">
                            <ToggleSwitch
                              checked={state.enabled}
                              onToggle={() => toggleControl(def.id, 'enabled')}
                              label={`${def.label} enabled`}
                              activeColor="emerald"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {/* Result Column Reorder + Column ON/OFF Toggle */}
        <section className="xl:col-span-4 rounded-xl border border-indigo-400/22 bg-[#0b1038]/85 overflow-hidden sticky top-20">
          <div className="px-5 py-3.5 border-b border-indigo-400/16 bg-[#070c2e]/95 space-y-1">
            <div className="flex items-center gap-2">
              <Columns3 className="w-4 h-4 text-emerald-300" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-white">{t.columnOrderTitle}</h3>
            </div>
            <p className="text-xs text-slate-400">{t.columnOrderSubtitle}</p>
          </div>

          <ul className="p-3 space-y-2">
            {settings.columnOrder.map((colId, idx) => {
              const isVisible = settings.columnVisibility[colId];
              const isLastVisible = isVisible && visibleColumnCount <= 1;
              const isDragging = dragIndex === idx;
              const isOver = dragOverIndex === idx && dragIndex !== idx;
              return (
                <li
                  key={colId}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverIndex !== idx) setDragOverIndex(idx);
                  }}
                  onDragLeave={() => {
                    if (dragOverIndex === idx) setDragOverIndex(null);
                  }}
                  onDrop={() => {
                    if (dragIndex !== null) moveColumn(dragIndex, idx);
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 transition-colors cursor-grab active:cursor-grabbing ${
                    isOver
                      ? 'border-cyan-400 bg-cyan-500/12'
                      : isDragging
                        ? 'border-indigo-400/50 bg-indigo-500/15 opacity-75'
                        : isVisible
                          ? 'border-indigo-400/20 bg-[#050a26]/90 hover:border-indigo-400/45'
                          : 'border-slate-700/40 bg-[#050a26]/45 opacity-65'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                    <span className="font-mono text-xs text-cyan-300 tabular-nums w-4 shrink-0">
                      {idx + 1}.
                    </span>
                    <span className="text-xs font-medium text-slate-100 truncate">
                      {COLUMN_LABEL_MAP.get(colId) || colId}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <ToggleSwitch
                      checked={isVisible}
                      disabled={isLastVisible}
                      onToggle={() => toggleColumnVisibility(colId)}
                      label={`${COLUMN_LABEL_MAP.get(colId)} visibility`}
                      activeColor="cyan"
                    />
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveColumn(idx, idx - 1)}
                        disabled={idx === 0}
                        aria-label={`Move ${COLUMN_LABEL_MAP.get(colId)} up`}
                        className="p-1 rounded border border-indigo-400/20 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveColumn(idx, idx + 1)}
                        disabled={idx === settings.columnOrder.length - 1}
                        aria-label={`Move ${COLUMN_LABEL_MAP.get(colId)} down`}
                        className="p-1 rounded border border-indigo-400/20 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
});
