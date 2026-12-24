import { memo, useState } from 'react';
import { Check, Copy, Download, FolderArchive, Trash2, Upload } from 'lucide-react';
import type { WorkspaceRunSnapshot } from '../../shared/types.ts';
import type { TranslationPack } from '../i18n/translations.ts';
import { copyItemsForExcel, exportAsCsv, exportAsXlsx } from '../utils/exporters.ts';

interface WorkspaceTabProps {
  snapshots: WorkspaceRunSnapshot[];
  columnOrder: string[];
  columnLabels: Record<string, string>;
  onCopyNotice: (msg: string) => void;
  onLoadSnapshot: (snapshot: WorkspaceRunSnapshot) => void;
  onDeleteSnapshot: (id: string) => void;
  onClearHistory: () => void;
  t: TranslationPack;
}

export const WorkspaceTab = memo(function WorkspaceTab({
  snapshots,
  columnOrder,
  columnLabels,
  onCopyNotice,
  onLoadSnapshot,
  onDeleteSnapshot,
  onClearHistory,
  t,
}: WorkspaceTabProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleCopySnapshotExcel(snap: WorkspaceRunSnapshot) {
    if (snap.items.length === 0) return;
    const ok = await copyItemsForExcel(snap.items, columnOrder, columnLabels);
    if (ok) {
      setCopiedId(snap.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === snap.id ? null : prev)), 1800);
      onCopyNotice(`Copied ${snap.items.length} rows for Excel.`);
    } else {
      onCopyNotice('Clipboard permission denied.');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">{t.workspaceTitle}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{t.workspaceSubtitle}</p>
        </div>
        {snapshots.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-400/30 bg-rose-950/35 text-xs font-medium text-rose-200 hover:bg-rose-900/45 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.clearHistoryBtn}</span>
          </button>
        )}
      </div>

      {snapshots.length === 0 ? (
        <div className="rounded-xl border border-indigo-400/18 bg-[#0b1038]/85 py-16 px-6 text-center">
          <FolderArchive className="w-8 h-8 text-indigo-300 mx-auto mb-3 opacity-80" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-100">{t.noSavedRunsTitle}</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">{t.noSavedRunsDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 cv-auto">
          {snapshots.map((snap) => (
            <div
              key={snap.id}
              className="rounded-xl border border-indigo-400/18 bg-[#0b1038]/85 p-5 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white truncate">{snap.label}</h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
                    <span>{new Date(snap.createdAt).toLocaleString()}</span>
                    <span aria-hidden="true">·</span>
                    <span>{snap.scope === 'multi' ? 'Multi-Page' : 'Single Page'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-cyan-300">
                      {snap.items.length} URLs
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteSnapshot(snap.id)}
                  className="p-1.5 rounded text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  aria-label="Delete snapshot"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center border-y border-indigo-400/12 py-2.5 text-xs">
                <div>
                  <div className="font-mono font-semibold text-slate-100 tabular-nums">
                    {snap.stats.pagesAnalyzed}
                  </div>
                  <div className="text-slate-400 text-[11px]">{t.pagesShort}</div>
                </div>
                <div>
                  <div className="font-mono font-semibold text-emerald-300 tabular-nums">
                    {snap.stats.highConf}
                  </div>
                  <div className="text-slate-400 text-[11px]">{t.confHigh}</div>
                </div>
                <div>
                  <div className="font-mono font-semibold text-amber-300 tabular-nums">
                    {snap.stats.mediumConf}
                  </div>
                  <div className="text-slate-400 text-[11px]">{t.confMedium}</div>
                </div>
                <div>
                  <div className="font-mono font-semibold text-rose-300 tabular-nums">
                    {snap.stats.failedPages}
                  </div>
                  <div className="text-slate-400 text-[11px]">{t.kpiFailedPages}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLoadSnapshot(snap)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.loadInHunterBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopySnapshotExcel(snap)}
                  disabled={snap.items.length === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {copiedId === snap.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                      <span>{t.copiedBtn}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.copyToExcelBtn}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => exportAsCsv(snap.items)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-400/25 bg-[#050a26] text-xs text-slate-200 hover:border-cyan-400/35 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportAsXlsx(snap.items)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-400/25 bg-[#050a26] text-xs text-slate-200 hover:border-cyan-400/35 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>XLSX</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
