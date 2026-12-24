import { memo } from 'react';
import {
  AlertTriangle,
  Ban,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Link2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Star,
  XCircle,
} from 'lucide-react';
import type { HunterKpiStats } from '../../shared/types.ts';
import type { TranslationPack } from '../i18n/translations.ts';

export interface InputUrlMetrics {
  totalUrls: number;
  validUrls: number;
  inputDuplicates: number;
  invalidUrls: number;
}

interface KpiGridProps {
  stats: HunterKpiStats;
  inputMetrics: InputUrlMetrics;
  isRunning: boolean;
  isPaused: boolean;
  t: TranslationPack;
}

interface StatCellItem {
  label: string;
  value: number;
  icon: typeof Link2;
  iconClass: string;
}

export const KpiGrid = memo(function KpiGrid({
  stats,
  inputMetrics,
  isRunning,
  isPaused,
  t,
}: KpiGridProps) {
  const row1: StatCellItem[] = [
    {
      label: t.statTotalUrls,
      value: inputMetrics.totalUrls,
      icon: Link2,
      iconClass: 'text-cyan-400',
    },
    {
      label: t.statValidUrls,
      value: inputMetrics.validUrls,
      icon: CheckCircle2,
      iconClass: 'text-emerald-400',
    },
    {
      label: t.statDuplicates,
      value: inputMetrics.inputDuplicates,
      icon: FileSpreadsheet,
      iconClass: 'text-amber-300',
    },
    {
      label: t.statFailed,
      value: inputMetrics.invalidUrls + stats.failedPages,
      icon: AlertTriangle,
      iconClass: 'text-rose-400',
    },
    {
      label: t.statBusinesses,
      value: stats.businessLinks,
      icon: Building2,
      iconClass: 'text-sky-400',
    },
  ];

  const row2: StatCellItem[] = [
    {
      label: t.kpiPagesAnalyzed,
      value: stats.pagesAnalyzed,
      icon: FileText,
      iconClass: 'text-purple-400',
    },
    {
      label: t.kpiLinksDiscovered,
      value: stats.linksDiscovered,
      icon: Link2,
      iconClass: 'text-cyan-300',
    },
    {
      label: t.kpiBusinessLinks,
      value: stats.businessLinks,
      icon: Briefcase,
      iconClass: 'text-emerald-400',
    },
    {
      label: t.kpiExcludedLinks,
      value: stats.excludedLinks,
      icon: Ban,
      iconClass: 'text-rose-400',
    },
    {
      label: t.kpiDupesRemoved,
      value: stats.dupesRemoved,
      icon: Star,
      iconClass: 'text-sky-400',
    },
  ];

  const row3: StatCellItem[] = [
    {
      label: t.kpiHighConf,
      value: stats.highConf,
      icon: ShieldCheck,
      iconClass: 'text-emerald-400',
    },
    {
      label: t.kpiMediumConf,
      value: stats.mediumConf,
      icon: ShieldAlert,
      iconClass: 'text-amber-400',
    },
    {
      label: t.kpiLowConf,
      value: stats.lowConf,
      icon: Shield,
      iconClass: 'text-blue-400',
    },
    {
      label: t.kpiFailedPages,
      value: stats.failedPages,
      icon: XCircle,
      iconClass: 'text-rose-500',
    },
  ];

  const statusBadgeClass = isRunning
    ? isPaused
      ? 'status-pill-paused text-amber-200'
      : 'status-pill-running text-cyan-200'
    : 'status-pill-ready text-emerald-200';

  const dotClass = isRunning
    ? isPaused
      ? 'bg-amber-400'
      : 'bg-cyan-300 animate-pulse'
    : 'bg-emerald-400';

  const statusBadgeText = isRunning
    ? isPaused
      ? t.pausedStatus
      : t.extractingStatus
    : t.readyToStart;

  return (
    <section
      aria-label="Session Statistics"
      className="neon-card rounded-2xl overflow-hidden"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-indigo-400/25">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4 text-cyan-300" aria-hidden="true" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
            {t.sessionStatsTitle}
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusBadgeClass}`}
        >
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotClass}`} aria-hidden="true" />
          <span>{statusBadgeText}</span>
        </span>
      </div>

      {/* Row 1: 5 columns */}
      <div className="grid grid-cols-2 sm:grid-cols-5 border-b border-indigo-400/22">
        {row1.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`flex flex-col items-center justify-center px-2 py-3 text-center gap-1 ${
                idx < row1.length - 1 ? 'sm:border-r border-indigo-400/22' : ''
              } ${idx % 2 === 0 ? 'border-r sm:border-r border-indigo-400/22' : ''} ${
                idx === row1.length - 1 ? 'col-span-2 sm:col-span-1 border-r-0 border-t sm:border-t-0' : ''
              }`}
            >
              <Icon className={`w-6 h-6 ${item.iconClass}`} aria-hidden="true" />
              <span className="font-mono text-xl sm:text-2xl font-bold text-white leading-tight tabular-nums">
                {item.value.toLocaleString()}
              </span>
              <span className="text-[11px] sm:text-xs font-medium text-slate-200/90 leading-tight whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Row 2: 5 columns */}
      <div className="grid grid-cols-2 sm:grid-cols-5 border-b border-indigo-400/22">
        {row2.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`flex flex-col items-center justify-center px-2 py-3 text-center gap-1 ${
                idx < row2.length - 1 ? 'sm:border-r border-indigo-400/22' : ''
              } ${idx % 2 === 0 ? 'border-r sm:border-r border-indigo-400/22' : ''} ${
                idx === row2.length - 1 ? 'col-span-2 sm:col-span-1 border-r-0 border-t sm:border-t-0' : ''
              }`}
            >
              <Icon className={`w-6 h-6 ${item.iconClass}`} aria-hidden="true" />
              <span className="font-mono text-xl sm:text-2xl font-bold text-white leading-tight tabular-nums">
                {item.value.toLocaleString()}
              </span>
              <span className="text-[11px] sm:text-xs font-medium text-slate-200/90 leading-tight whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Row 3: 4 columns */}
      <div className="grid grid-cols-2 sm:grid-cols-4">
        {row3.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`flex flex-col items-center justify-center px-2 py-3 text-center gap-1 ${
                idx < row3.length - 1 ? 'sm:border-r border-indigo-400/22' : ''
              } ${idx % 2 === 0 ? 'border-r sm:border-r border-indigo-400/22' : ''} ${
                idx >= 2 ? 'border-t sm:border-t-0 border-indigo-400/22' : ''
              }`}
            >
              <Icon className={`w-6 h-6 ${item.iconClass}`} aria-hidden="true" />
              <span className="font-mono text-xl sm:text-2xl font-bold text-white leading-tight tabular-nums">
                {item.value.toLocaleString()}
              </span>
              <span className="text-[11px] sm:text-xs font-medium text-slate-200/90 leading-tight whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
});
