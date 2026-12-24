import { memo } from 'react';
import {
  CheckCircle2,
  Chrome,
  ExternalLink,
  Globe,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { AUTHOR_LINKEDIN, AUTHOR_NAME } from '../utils/chromeExtensionBuilder.ts';
import type { TranslationPack } from '../i18n/translations.ts';
import { BrandRocketIcon } from './CosmicArtwork.tsx';

interface AboutTabProps {
  t: TranslationPack;
}

export const AboutTab = memo(function AboutTab({ t }: AboutTabProps) {
  return (
    <div className="space-y-5">
      <div className="neon-card-hero rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl border border-cyan-300/45 bg-[#061142] flex items-center justify-center shrink-0">
            <BrandRocketIcon className="w-11 h-11" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              Directory <span className="text-[#00e5ff]">Collector</span>
            </h2>
            <p className="text-sm text-slate-200/90 mt-1">{t.aboutSubtitle}</p>
            <p className="text-xs font-mono text-cyan-300 mt-1.5">Version 1.0.0 · Cosmic Edition</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="neon-card rounded-2xl p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center">
            <Globe className="w-5 h-5 text-cyan-300" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-white">4-Stage Pipeline</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Direct HTTP fetch, SPA shell detection, multi-signal JSON-LD/DOM scoring, and search index fallback with automatic deduplication.
          </p>
        </div>

        <div className="neon-card rounded-2xl p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-400/35 flex items-center justify-center">
            <Chrome className="w-5 h-5 text-purple-300" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-white">Extension & Android</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Download a ready-to-load Manifest V3 Chrome Extension (without the download menu inside the ZIP) or copy the Kotlin WebView bridge.
          </p>
        </div>

        <div className="neon-card rounded-2xl p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-emerald-300" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-white">Safety & Privacy</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            SSRF-protected public http/https fetching, zero API keys required, and formula-safe CSV/XLSX/TXT/JSON exports.
          </p>
        </div>
      </div>

      <section className="neon-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-300" aria-hidden="true" />
          <h3 className="text-base font-bold text-white">Key Highlights</h3>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-200">
          {[
            'Single & Multi-Page crawling with customizable crawl limits',
            'Silent automatic duplicate removal across all runs',
            'Customizable column ordering & ON/OFF toggles',
            'One-click Excel copy across all paginated rows',
            'Full dual-switch control (Show/Hide & Work/Off) in Settings',
            'Bilingual English / Bangla / System Language support',
          ].map((feat) => (
            <li key={feat} className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        <div className="pt-4 border-t border-cyan-400/20 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-cyan-300" aria-hidden="true" />
            <span>Web App · Chrome Extension · Android APK Bridge</span>
          </div>
          <div>
            © 2026{' '}
            <a
              href={AUTHOR_LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-300 hover:underline font-semibold inline-flex items-center gap-1"
            >
              <span>{AUTHOR_NAME}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            . {t.footerRights}
          </div>
        </div>
      </section>
    </div>
  );
});
