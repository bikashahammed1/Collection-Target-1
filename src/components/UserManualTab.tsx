import { memo, type ReactNode } from 'react';
import {
  BookmarkPlus,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Pause,
  Save,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type { TranslationPack } from '../i18n/translations.ts';

interface UserManualTabProps {
  t: TranslationPack;
}

interface ManualEntry {
  key: string;
  preview: ReactNode;
  description: string;
}

export const UserManualTab = memo(function UserManualTab({ t }: UserManualTabProps) {
  const entries: ManualEntry[] = [
    {
      key: 'extract',
      preview: (
        <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-400 via-emerald-300 to-indigo-400 text-[#050a26] font-semibold text-sm select-none pointer-events-none">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>{t.extractProfileUrls}</span>
        </span>
      ),
      description: t.manualDescExtract,
    },
    {
      key: 'pause_stop',
      preview: (
        <div className="inline-flex items-center gap-2 select-none pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-400/45 bg-amber-500/12 text-xs font-semibold text-amber-200">
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.pauseBtn}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-400/45 bg-rose-500/14 text-xs font-semibold text-rose-200">
            <Square className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.stopBtn}</span>
          </span>
        </div>
      ),
      description: t.manualDescPauseStop,
    },
    {
      key: 'clear_url',
      preview: (
        <span className="inline-flex items-center gap-1 text-xs text-slate-300 px-2.5 py-1.5 rounded border border-indigo-400/20 bg-[#050a26] select-none pointer-events-none">
          <X className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.clearBtn}</span>
        </span>
      ),
      description: t.manualDescClearUrl,
    },
    {
      key: 'clear_data',
      preview: (
        <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-600/40 bg-[#050a26] text-xs font-medium text-slate-300 select-none pointer-events-none">
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.clearDataBtn}</span>
        </span>
      ),
      description: t.manualDescClearData,
    },
    {
      key: 'scope',
      preview: (
        <span className="inline-flex items-center rounded-lg border border-indigo-400/30 bg-[#050a26] px-3 py-2 text-xs font-medium text-slate-100 select-none pointer-events-none">
          {t.scopeSingle} ▾ / {t.scopeMulti}
        </span>
      ),
      description: t.manualDescScope,
    },
    {
      key: 'subcat',
      preview: (
        <span className="inline-flex items-center gap-2 text-xs text-slate-200 select-none pointer-events-none">
          <span className="w-4 h-4 rounded border border-cyan-400 bg-cyan-400/20 inline-flex items-center justify-center text-[10px] text-cyan-300">
            ✓
          </span>
          <span>{t.includeSubcategories}</span>
        </span>
      ),
      description: t.manualDescSubcat,
    },
    {
      key: 'external',
      preview: (
        <span className="inline-flex items-center gap-2 text-xs text-slate-200 select-none pointer-events-none">
          <span className="w-4 h-4 rounded border border-cyan-400 bg-cyan-400/20 inline-flex items-center justify-center text-[10px] text-cyan-300">
            ✓
          </span>
          <span>{t.includeExternalCardSites}</span>
        </span>
      ),
      description: t.manualDescExternal,
    },
    {
      key: 'filters',
      preview: (
        <div className="inline-flex flex-wrap items-center gap-1.5 select-none pointer-events-none">
          <span className="px-3 py-1.5 rounded-md text-xs font-medium bg-cyan-400/18 text-cyan-200 border border-cyan-400/40">
            {t.filterAll}
          </span>
          <span className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#050a26] text-slate-300 border border-indigo-400/15">
            {t.filterHigh}
          </span>
          <span className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#050a26] text-slate-300 border border-indigo-400/15">
            {t.filterMedium}
          </span>
          <span className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#050a26] text-slate-300 border border-indigo-400/15">
            {t.filterLow}
          </span>
          <span className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#050a26] text-slate-300 border border-indigo-400/15">
            {t.filterUnique}
          </span>
        </div>
      ),
      description: t.manualDescFilters,
    },
    {
      key: 'copy_all',
      preview: (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-400/35 bg-cyan-500/12 text-xs font-medium text-cyan-200 select-none pointer-events-none">
          <Copy className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
          <span>{t.copyAllExcel}</span>
        </span>
      ),
      description: t.manualDescCopyAll,
    },
    {
      key: 'copy_unique',
      preview: (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-400/25 bg-[#050a26] text-xs font-medium text-slate-200 select-none pointer-events-none">
          <Copy className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
          <span>{t.copyUnique}</span>
        </span>
      ),
      description: t.manualDescCopyUnique,
    },
    {
      key: 'export_txt',
      preview: (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-400/25 bg-[#050a26] text-xs font-medium text-slate-200 select-none pointer-events-none">
          <FileText className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
          <span>{t.exportTxt}</span>
        </span>
      ),
      description: t.manualDescExportTxt,
    },
    {
      key: 'export_csv',
      preview: (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-400/25 bg-[#050a26] text-xs font-medium text-slate-200 select-none pointer-events-none">
          <Download className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
          <span>{t.exportCsv}</span>
        </span>
      ),
      description: t.manualDescExportCsv,
    },
    {
      key: 'export_xlsx',
      preview: (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/12 text-xs font-medium text-emerald-200 select-none pointer-events-none">
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
          <span>{t.exportXlsx}</span>
        </span>
      ),
      description: t.manualDescExportXlsx,
    },
    {
      key: 'export_json',
      preview: (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-400/25 bg-[#050a26] text-xs font-medium text-slate-200 select-none pointer-events-none">
          <Save className="w-3.5 h-3.5 text-indigo-300" aria-hidden="true" />
          <span>{t.exportJson}</span>
        </span>
      ),
      description: t.manualDescExportJson,
    },
    {
      key: 'save_workspace',
      preview: (
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-500/20 border border-indigo-400/40 text-xs font-semibold text-indigo-100 select-none pointer-events-none">
          <BookmarkPlus className="w-3.5 h-3.5 text-indigo-200" aria-hidden="true" />
          <span>{t.saveWorkspace}</span>
        </span>
      ),
      description: t.manualDescSaveWorkspace,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">{t.manualTitle}</h2>
        <p className="text-sm text-slate-300 mt-1 max-w-2xl">{t.manualSubtitle}</p>
      </div>

      <div className="rounded-xl border border-emerald-400/25 bg-emerald-950/22 px-4 py-3 flex items-start gap-2.5 text-xs text-emerald-200">
        <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t.manualAutoDedupeNote}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 cv-auto">
        {entries.map((entry) => (
          <div
            key={entry.key}
            className="rounded-xl border border-indigo-400/18 bg-[#0b1038]/85 p-5 flex flex-col gap-3.5"
          >
            <div className="flex items-center min-h-[44px]" aria-hidden="true">
              {entry.preview}
            </div>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed border-t border-indigo-400/12 pt-3">
              {entry.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
});
