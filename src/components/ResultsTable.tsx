import { memo, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  Layers,
  List,
} from 'lucide-react';
import type { ConfidenceLevel, HunterItem } from '../../shared/types.ts';
import type { ColumnId } from '../types/settings.ts';
import type { TranslationPack } from '../i18n/translations.ts';
import { EmptyResultsSparkIcon } from './CosmicArtwork.tsx';

interface ResultsTableProps {
  items: HunterItem[];
  isRunning: boolean;
  totalBeforeFilter: number;
  columnOrder: ColumnId[];
  rowsPerPage: number;
  compactTable: boolean;
  showViewAllBtn?: boolean;
  viewAllEnabled?: boolean;
  t: TranslationPack;
}

function getColumnHeader(colId: ColumnId, t: TranslationPack): string {
  switch (colId) {
    case 'index':
      return t.colIndex;
    case 'businessName':
      return t.colBusinessName;
    case 'profileUrl':
      return t.colProfileUrl;
    case 'sourcePageUrl':
      return t.colSourcePage;
    case 'detectionMethod':
      return t.colDetectionMethod;
    case 'confidenceLevel':
      return t.colConfidenceLevel;
    case 'extractionStatus':
      return t.colExtractionStatus;
  }
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function ConfidenceIndicator({
  level,
  score,
  t,
}: {
  level: ConfidenceLevel;
  score: number;
  t: TranslationPack;
}) {
  if (level === 'High') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{t.confHigh}</span>
        <span className="font-mono tabular-nums text-emerald-400/80">({score})</span>
      </span>
    );
  }
  if (level === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 whitespace-nowrap">
        <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{t.confMedium}</span>
        <span className="font-mono tabular-nums text-amber-400/80">({score})</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 whitespace-nowrap">
      <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{t.confLow}</span>
      <span className="font-mono tabular-nums text-sky-400/80">({score})</span>
    </span>
  );
}

const ResultRow = memo(function ResultRow({
  item,
  globalIndex,
  columnOrder,
  compactTable,
  t,
}: {
  item: HunterItem;
  globalIndex: number;
  columnOrder: ColumnId[];
  compactTable: boolean;
  t: TranslationPack;
}) {
  const safeProfile = isSafeHttpUrl(item.profileUrl);
  const safeSource = isSafeHttpUrl(item.sourcePageUrl);
  const py = compactTable ? 'py-1.5' : 'py-2.5';

  return (
    <tr className="hover:bg-cyan-500/8 transition-colors">
      {columnOrder.map((colId) => {
        switch (colId) {
          case 'index':
            return (
              <td
                key={colId}
                className={`${py} px-3.5 font-mono text-xs text-slate-300 tabular-nums w-12`}
              >
                {globalIndex + 1}
              </td>
            );
          case 'businessName':
            return (
              <td
                key={colId}
                className={`${py} px-3.5 font-medium text-white max-w-[220px] truncate`}
                title={item.businessName}
              >
                {item.businessName}
              </td>
            );
          case 'profileUrl':
            return (
              <td key={colId} className={`${py} px-3.5 max-w-[320px]`}>
                {safeProfile ? (
                  <a
                    href={item.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300 hover:text-cyan-200 hover:underline max-w-full"
                    title={item.profileUrl}
                  >
                    <span className="truncate">{item.profileUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="font-mono text-xs text-slate-400 truncate block">
                    {item.profileUrl}
                  </span>
                )}
              </td>
            );
          case 'sourcePageUrl':
            return (
              <td key={colId} className={`${py} px-3.5 max-w-[230px]`}>
                {safeSource ? (
                  <a
                    href={item.sourcePageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-slate-300 hover:text-white truncate block"
                    title={item.sourcePageUrl}
                  >
                    {item.sourcePageUrl}
                  </a>
                ) : (
                  <span className="font-mono text-xs text-slate-500 truncate block">
                    {item.sourcePageUrl}
                  </span>
                )}
              </td>
            );
          case 'detectionMethod':
            return (
              <td
                key={colId}
                className={`${py} px-3.5 text-xs text-slate-200 whitespace-nowrap`}
              >
                {item.detectionMethod}
              </td>
            );
          case 'confidenceLevel':
            return (
              <td key={colId} className={`${py} px-3.5 whitespace-nowrap`}>
                <ConfidenceIndicator level={item.confidenceLevel} score={item.score} t={t} />
              </td>
            );
          case 'extractionStatus':
            return (
              <td
                key={colId}
                className={`${py} px-3.5 text-xs text-slate-200 whitespace-nowrap`}
              >
                {item.extractionStatus}
              </td>
            );
          default:
            return null;
        }
      })}
    </tr>
  );
});

export const ResultsTable = memo(function ResultsTable({
  items,
  isRunning,
  totalBeforeFilter,
  columnOrder,
  rowsPerPage,
  compactTable,
  showViewAllBtn = true,
  viewAllEnabled = true,
  t,
}: ResultsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [expanded, setExpanded] = useState(false);

  const effectivePerPage = expanded ? rowsPerPage : Math.min(rowsPerPage, 10);
  const totalPages = Math.max(1, Math.ceil(items.length / effectivePerPage));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const startIdx = (currentPage - 1) * effectivePerPage;
  const pageItems = useMemo(
    () => items.slice(startIdx, startIdx + effectivePerPage),
    [items, startIdx, effectivePerPage],
  );

  return (
    <section
      aria-label="Results Preview"
      className="neon-card rounded-2xl overflow-hidden"
    >
      {/* Header row matching screenshot: List Icon + Results Preview + View All → */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-indigo-400/25">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center shrink-0">
            <List className="w-4 h-4 text-cyan-300" aria-hidden="true" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
            {t.resultsPreviewTitle}
          </h2>
          {items.length > 0 && (
            <span className="font-mono text-xs text-cyan-300 tabular-nums shrink-0">
              ({items.length})
            </span>
          )}
        </div>

        {showViewAllBtn && (
          <button
            type="button"
            disabled={!viewAllEnabled}
            onClick={() => {
              if (!viewAllEnabled) return;
              setExpanded((prev) => !prev);
              setCurrentPage(1);
            }}
            className="neon-pill-purple inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer whitespace-nowrap shrink-0 transition-transform active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span>{expanded ? t.collapseBtn : t.viewAllBtn}</span>
            <ArrowRight className="w-3.5 h-3.5 text-cyan-200" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Table Header + Rows / Empty State */}
      <div className={`${expanded ? 'max-h-[600px]' : 'max-h-[420px]'} overflow-auto`}>
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead className="sticky top-0 z-10 bg-[#0b1f5c] border-b border-cyan-400/30">
            <tr className="divide-x divide-cyan-400/25">
              {columnOrder.map((colId) => (
                <th
                  key={colId}
                  className="py-2 px-3.5 text-xs font-bold text-slate-100 whitespace-nowrap"
                >
                  {getColumnHeader(colId, t)}
                </th>
              ))}
            </tr>
          </thead>

          {items.length > 0 || isRunning ? (
            <tbody className="divide-y divide-indigo-400/18 text-sm bg-[#040924]/70">
              {pageItems.map((item, idx) => (
                <ResultRow
                  key={`${item.id}-${startIdx + idx}`}
                  item={item}
                  globalIndex={startIdx + idx}
                  columnOrder={columnOrder}
                  compactTable={compactTable}
                  t={t}
                />
              ))}
              {isRunning && pageItems.length === 0 && (
                <>
                  {[1, 2, 3].map((row) => (
                    <tr key={`skel-${row}`}>
                      <td colSpan={columnOrder.length} className="py-3 px-4">
                        <div className="h-4 rounded bg-cyan-500/15" />
                      </td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
          ) : null}
        </table>

        {items.length === 0 && !isRunning && (
          <div className="py-8 px-6 text-center bg-[#040924]/55 flex flex-col items-center justify-center gap-1.5">
            <EmptyResultsSparkIcon className="w-20 h-14 mb-1" />
            <h3 className="text-sm sm:text-base font-bold text-white">
              {totalBeforeFilter > 0 ? t.emptyNoFilterTitle : t.emptyNoResultsTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300/90 max-w-md">
              {totalBeforeFilter > 0 ? t.emptyNoFilterDesc : t.emptyNoResultsDesc}
            </p>
          </div>
        )}
      </div>

      {/* Pagination Footer */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-t border-indigo-400/25 bg-[#060f36]/90 text-xs">
          <span className="text-slate-300 font-mono tabular-nums">
            {t.pageLabel} {currentPage} {t.ofText} {totalPages} · {t.showingLabel} {startIdx + 1}–
            {Math.min(startIdx + effectivePerPage, items.length)} {t.ofText} {items.length} ({effectivePerPage}/page)
          </span>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="neon-pill-cyan inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.prevBtn}</span>
              </button>

              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum = i + 1;
                if (totalPages > 5) {
                  if (currentPage <= 3) pageNum = i + 1;
                  else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                  else pageNum = currentPage - 2 + i;
                }
                const active = pageNum === currentPage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-7 h-7 rounded-full font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-cyan-400/25 text-cyan-200 border border-cyan-300 font-bold'
                        : 'border border-indigo-400/30 bg-[#050a26] text-slate-300 hover:border-cyan-400/50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="neon-pill-cyan inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>{t.nextBtn}</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
});
