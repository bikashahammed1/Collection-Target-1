import { memo, useState } from 'react';
import { Check, Copy, Download, Smartphone } from 'lucide-react';
import { ANDROID_NATIVE_BRIDGE_KOTLIN } from '../utils/androidBridgeCode.ts';
import type { TranslationPack } from '../i18n/translations.ts';

interface AndroidBridgeTabProps {
  t: TranslationPack;
}

export const AndroidBridgeTab = memo(function AndroidBridgeTab({ t }: AndroidBridgeTabProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(ANDROID_NATIVE_BRIDGE_KOTLIN);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  function handleDownload() {
    const blob = new Blob([ANDROID_NATIVE_BRIDGE_KOTLIN], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'NativeHunterBridge.kt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-indigo-400/20 bg-[#0b1038]/85 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-emerald-300 font-medium">
            <Smartphone className="w-4 h-4" aria-hidden="true" />
            <span>Standalone Android APK Bridge</span>
            <span aria-hidden="true">·</span>
            <span>AI Mode Permanently OFF</span>
            <span aria-hidden="true">·</span>
            <span>Zero-Drop 3 MB Transfer</span>
          </div>
          <h2 className="text-xl font-bold text-white">{t.androidTitle}</h2>
          <p className="text-sm text-slate-300">{t.androidSubtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-indigo-400/30 bg-[#050a26] text-xs font-medium text-slate-200 hover:border-cyan-400/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                <span>{t.copiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.copyKotlinBtn}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500/18 border border-cyan-400/35 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/28 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.downloadKtBtn}</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-indigo-400/18 bg-[#050a26] overflow-hidden">
        <div className="px-4 py-2.5 border-b border-indigo-400/15 text-xs font-mono text-slate-400 bg-[#0b1038]">
          app/src/main/java/com/bikashahammed/businesslinkhunter/bridge/NativeHunterBridge.kt
        </div>
        <pre className="p-4 text-xs font-mono text-slate-200 overflow-auto max-h-[520px] leading-relaxed whitespace-pre">
          <code>{ANDROID_NATIVE_BRIDGE_KOTLIN}</code>
        </pre>
      </div>
    </div>
  );
});
