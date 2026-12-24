import { memo, useMemo, useState } from 'react';
import {
  Check,
  Chrome,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FolderOpen,
  ShieldCheck,
} from 'lucide-react';
import {
  AUTHOR_LINKEDIN,
  AUTHOR_NAME,
  downloadChromeExtensionZip,
  getExtensionSourceFiles,
} from '../utils/chromeExtensionBuilder.ts';
import type { TranslationPack } from '../i18n/translations.ts';

interface ChromeExtensionTabProps {
  zipDownloaded: boolean;
  onAfterDownload: () => void;
  t: TranslationPack;
}

export const ChromeExtensionTab = memo(function ChromeExtensionTab({
  zipDownloaded,
  onAfterDownload,
  t,
}: ChromeExtensionTabProps) {
  const files = useMemo(() => getExtensionSourceFiles(), []);
  const [selectedPath, setSelectedPath] = useState(files[0].path);
  const [downloading, setDownloading] = useState(false);
  const [downloadDone, setDownloadDone] = useState(false);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeFile = files.find((f) => f.path === selectedPath) || files[0];

  async function handleDownloadZip() {
    setDownloading(true);
    setErrorMsg(null);
    setDownloadDone(false);
    try {
      await downloadChromeExtensionZip();
      setDownloadDone(true);
      onAfterDownload();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to build ZIP package');
    } finally {
      setDownloading(false);
    }
  }

  async function handleCopyFile(content: string, path: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedPath(path);
      setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner / Download Trigger */}
      <section className="rounded-xl border border-cyan-400/25 bg-[#0b1038]/90 p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-cyan-300 font-medium">
            <Chrome className="w-4 h-4" aria-hidden="true" />
            <span>Manifest V3</span>
            <span aria-hidden="true">·</span>
            <span>Standalone Mode</span>
            <span aria-hidden="true">·</span>
            <span>Zero API Key Required</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {t.extTitle}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t.extSubtitle}{' '}
            <a
              href={AUTHOR_LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-300 hover:text-cyan-200 underline underline-offset-2 font-medium inline-flex items-center gap-1"
            >
              <span>{AUTHOR_NAME}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            .
          </p>
        </div>

        {!zipDownloaded && !downloadDone ? (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloading}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-400 text-[#050a26] font-semibold text-sm hover:brightness-110 transition-opacity cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{downloading ? t.extPackagingBtn : t.extDownloadBtn}</span>
            </button>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-emerald-400/35 bg-emerald-500/12 text-xs font-semibold text-emerald-200 shrink-0 whitespace-nowrap">
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{t.extDownloadedBadge}</span>
          </div>
        )}
      </section>

      {errorMsg && (
        <div className="rounded-lg border border-rose-400/35 bg-rose-950/35 px-4 py-3 text-sm text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Install Guide + Live Popup Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-indigo-400/18 bg-[#0b1038]/65 p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-4 h-4 text-emerald-300" aria-hidden="true" />
            <h3 className="text-base font-semibold text-white">
              {t.extInstallTitle}
            </h3>
          </div>

          <ol className="space-y-3 list-decimal list-inside text-sm text-slate-300 leading-relaxed">
            <li>{t.extInstallStep1}</li>
            <li>{t.extInstallStep2}</li>
            <li>{t.extInstallStep3}</li>
            <li>{t.extInstallStep4}</li>
            <li>{t.extInstallStep5}</li>
          </ol>

          <div className="pt-3 border-t border-indigo-400/15 flex items-start gap-2.5 text-xs text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.extInstallNote}</span>
          </div>
        </div>

        {/* Visual Mockup of Extension Popup */}
        <div className="lg:col-span-5 rounded-xl border border-indigo-400/20 bg-[#050a26] p-5 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.extPopupPreview}</span>
            <span className="font-mono">390px · MV3</span>
          </div>

          <div className="rounded-lg border border-indigo-400/30 bg-gradient-to-br from-[#050a26] via-[#0d1244] to-[#170e45] overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-indigo-400/20 bg-[#050a26]/70">
              <div>
                <div className="text-xs font-bold text-white">Directory Collector</div>
                <div className="text-[11px] text-slate-400">Business Link Hunter · Basic Mode</div>
              </div>
              <span className="text-[11px] text-cyan-300 font-medium">Full View ↗</span>
            </div>
            <div className="p-3.5 space-y-3">
              <div className="rounded border border-indigo-400/30 bg-[#050a26]/80 px-2.5 py-2 font-mono text-[11px] text-slate-300 truncate">
                https://directory.example.com/companies
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 text-center py-1.5 rounded bg-gradient-to-r from-cyan-400 to-indigo-400 text-[#050a26] text-xs font-semibold">
                  Scan Active Tab
                </div>
                <div className="px-2.5 py-1.5 rounded bg-slate-900/80 border border-slate-700 text-slate-300 text-xs">
                  Copy
                </div>
                <div className="px-2.5 py-1.5 rounded bg-slate-900/80 border border-slate-700 text-slate-300 text-xs">
                  CSV
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {[
                  { v: '142', l: 'Discovered', c: 'text-white' },
                  { v: '48', l: 'Business', c: 'text-cyan-300' },
                  { v: '31', l: 'High Conf.', c: 'text-emerald-300' },
                  { v: '12', l: 'Dupes Rm.', c: 'text-indigo-300' },
                ].map((k) => (
                  <div
                    key={k.l}
                    className="rounded border border-indigo-400/15 bg-[#0d1244]/70 py-1.5"
                  >
                    <div className={`font-mono text-sm font-bold tabular-nums ${k.c}`}>{k.v}</div>
                    <div className="text-[10px] text-slate-400">{k.l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-indigo-400/20 bg-[#050a26]/80 py-2 px-3 text-center text-[11px] text-slate-400">
              © 2026{' '}
              <a
                href={AUTHOR_LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 hover:underline font-semibold"
              >
                {AUTHOR_NAME}
              </a>
              . All Rights Reserved.
            </div>
          </div>
        </div>
      </div>

      {/* Extension Source Code Inspector */}
      <section className="rounded-xl border border-indigo-400/18 bg-[#070c2e]/80 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-indigo-400/18 bg-[#0b1038]/80">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-4 h-4 text-cyan-300" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-white">{t.extInspectorTitle}</h3>
            <span className="text-xs text-slate-400">· {files.length} files + 3 PNG icons</span>
          </div>
          <button
            type="button"
            onClick={() => handleCopyFile(activeFile.content, activeFile.path)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-indigo-400/25 bg-[#050a26]/70 text-xs text-slate-200 hover:border-cyan-400/40 transition-colors cursor-pointer"
          >
            {copiedPath === activeFile.path ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy {activeFile.path}</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[380px]">
          <nav
            aria-label="Extension files"
            className="md:col-span-3 border-b md:border-b-0 md:border-r border-indigo-400/15 bg-[#050a26]/50 p-2 space-y-1 max-h-[420px] overflow-auto"
          >
            {files.map((file) => {
              const active = file.path === activeFile.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-3 py-2 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-500/14 text-cyan-200 border border-cyan-400/30'
                      : 'text-slate-300 hover:bg-indigo-500/10 border border-transparent'
                  }`}
                >
                  {file.path}
                </button>
              );
            })}
          </nav>

          <div className="md:col-span-9 flex flex-col">
            <div className="px-4 py-2 text-xs text-slate-400 border-b border-indigo-400/12 bg-[#070c2e]">
              {activeFile.description}
            </div>
            <pre className="p-4 text-xs font-mono text-slate-200 overflow-auto max-h-[380px] leading-relaxed whitespace-pre">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
});
