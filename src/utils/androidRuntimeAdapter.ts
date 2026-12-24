import type { ConfidenceLevel, HunterItem, HunterPageResponse } from '../../shared/types.ts';
import {
  getRegistrableHost,
  isPublicHttpHostname,
  normalizeBusinessProfileUrl,
} from '../../shared/urlEngine.ts';

interface NativeHunterBridgeApi {
  isAndroidApp?: () => boolean;
  fetchStage1Async?: (reqId: string, rawUrl: string) => void;
  renderStage2Async?: (reqId: string, rawUrl: string) => void;
  takeResult?: (reqId: string) => string;
  saveFileBase64?: (filename: string, mimeType: string, base64Data: string) => boolean;
}

declare global {
  interface Window {
    NativeHunterBridge?: NativeHunterBridgeApi;
    __dcResolveBridge?: (reqId: string) => void;
  }
}

interface BridgeFetchPayload {
  ok: boolean;
  status: number;
  finalUrl: string;
  html: string;
  error?: string;
}

const pendingResolvers = new Map<string, (rawJson: string) => void>();

function ensureResolverHook(): void {
  if (typeof window === 'undefined') return;
  if (!window.__dcResolveBridge) {
    window.__dcResolveBridge = (reqId: string) => {
      const resolver = pendingResolvers.get(reqId);
      if (!resolver) return;
      pendingResolvers.delete(reqId);
      try {
        const raw = window.NativeHunterBridge?.takeResult?.(reqId) || '';
        resolver(raw);
      } catch {
        resolver('');
      }
    };
  }
}

export function isAndroidApp(): boolean {
  if (typeof window === 'undefined') return false;
  const bridge = window.NativeHunterBridge;
  if (!bridge) return false;
  try {
    return typeof bridge.isAndroidApp === 'function' ? bridge.isAndroidApp() : true;
  } catch {
    return true;
  }
}

function invokeBridgeAsync(
  mode: 'stage1' | 'stage2',
  url: string,
  timeoutMs = 22000,
): Promise<BridgeFetchPayload> {
  return new Promise((resolve) => {
    const bridge = window.NativeHunterBridge;
    if (!bridge) {
      resolve({ ok: false, status: 0, finalUrl: url, html: '', error: 'Android bridge unavailable' });
      return;
    }
    ensureResolverHook();
    const reqId = `dc_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

    const timer = window.setTimeout(() => {
      if (pendingResolvers.has(reqId)) {
        pendingResolvers.delete(reqId);
        resolve({ ok: false, status: 0, finalUrl: url, html: '', error: 'Request timed out' });
      }
    }, timeoutMs);

    pendingResolvers.set(reqId, (rawJson) => {
      window.clearTimeout(timer);
      if (!rawJson) {
        resolve({ ok: false, status: 0, finalUrl: url, html: '', error: 'Empty response' });
        return;
      }
      try {
        const parsed = JSON.parse(rawJson) as Partial<BridgeFetchPayload>;
        resolve({
          ok: Boolean(parsed.ok),
          status: Number(parsed.status) || 0,
          finalUrl: parsed.finalUrl || url,
          html: parsed.html || '',
          error: parsed.error,
        });
      } catch {
        resolve({ ok: false, status: 0, finalUrl: url, html: '', error: 'Invalid bridge payload' });
      }
    });

    try {
      if (mode === 'stage2' && typeof bridge.renderStage2Async === 'function') {
        bridge.renderStage2Async(reqId, url);
      } else if (typeof bridge.fetchStage1Async === 'function') {
        bridge.fetchStage1Async(reqId, url);
      } else {
        window.clearTimeout(timer);
        pendingResolvers.delete(reqId);
        resolve({ ok: false, status: 0, finalUrl: url, html: '', error: 'Bridge method missing' });
      }
    } catch (err) {
      window.clearTimeout(timer);
      pendingResolvers.delete(reqId);
      resolve({
        ok: false,
        status: 0,
        finalUrl: url,
        html: '',
        error: err instanceof Error ? err.message : 'Bridge call failed',
      });
    }
  });
}

export async function saveBlobOnAndroid(
  blob: Blob,
  filename: string,
  mimeType: string,
): Promise<boolean> {
  const bridge = window.NativeHunterBridge;
  if (!bridge || typeof bridge.saveFileBase64 !== 'function') return false;
  try {
    const buffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    const base64 = btoa(binary);
    return Boolean(bridge.saveFileBase64(filename, mimeType || blob.type || 'application/octet-stream', base64));
  } catch {
    return false;
  }
}

const EXCLUDED_HOSTS = new Set([
  't.co', 'lnkd.in', 'lnk.to', 'pin.it', 'wa.me', 't.me', 'discord.gg', 'bit.ly',
  'tinyurl.com', 'goo.gl', 'ow.ly', 'rb.gy', 'shorturl.at', 'cutt.ly',
  'maps.google.com', 'google.com', 'duckduckgo.com', 'bing.com', 'yahoo.com',
  'wikipedia.org',
  'play.google.com', 'apps.apple.com',
]);
const SOCIAL_PROFILE_HOSTS = new Set([
  'facebook.com', 'fb.com', 'instagram.com', 'twitter.com', 'x.com',
  'linkedin.com', 'youtube.com', 'youtu.be', 'tiktok.com', 'pinterest.com',
  'reddit.com', 'snapchat.com', 'whatsapp.com', 'discord.com', 'vimeo.com',
  'flickr.com', 'github.com', 'medium.com', 'yelp.com',
]);

const STATIC_EXT = /\.(pdf|jpe?g|png|gif|webp|svg|ico|mp4|mp3|zip|css|js|json|xml|rss|txt|csv|xlsx?|woff2?|ttf)(\?|$)/i;
const EXCLUDED_PATH = /(^|\/)(cdn-cgi|login|signin|logout|register|signup|account|auth|privacy|terms|legal|cookie|about|contact|support|help|faq|blog|news|press|careers|pricing|advertise|claim|submit|cart|checkout|sitemap|wp-admin|wp-content|api|static|assets)(\/|$|-)/i;
const PROFILE_PATH = /(^|\/)(company|companies|business|businesses|profile|profiles|listing|listings|vendor|vendors|agency|agencies|provider|providers|member|members|store|stores|shop|merchant|brand|supplier|firm|clinic|lawyer|doctor|contractor|place|venue|detail|biz)(\/|$|-)/i;
const SUBCATEGORY_PATH = /(^|\/)(category|categories|cat|sector|industry|industries|niche|browse|directory|location|locations|city|cities|state|region|tag|tags)(\/|$|-)/i;
const GENERIC_CTA = new Set([
  'read more', 'learn more', 'click here', 'view more', 'see more', 'show more',
  'view all', 'see all', 'more info', 'details', 'website', 'visit website',
  'next', 'prev', 'previous', 'home', 'back', 'menu', 'skip to content',
]);

function looksLikeSpaShell(html: string): boolean {
  const lower = html.toLowerCase();
  const textOnly = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const hasRoot =
    lower.includes('id="root"') ||
    lower.includes("id='root'") ||
    lower.includes('id="__next"') ||
    lower.includes('id="app"');
  return (textOnly.length < 350 && hasRoot) || textOnly.length < 140;
}

function classifyConfidence(score: number): ConfidenceLevel {
  if (score >= 60) return 'High';
  if (score >= 36) return 'Medium';
  return 'Low';
}

function cleanName(raw: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length < 2 || cleaned.length > 110) return 'Not Detected';
  if (GENERIC_CTA.has(cleaned.toLowerCase())) return 'Not Detected';
  return cleaned;
}

function extractNameFromAnchor(el: Element): string {
  const direct = cleanName(el.textContent || '');
  if (direct !== 'Not Detected') return direct;
  for (const attr of ['aria-label', 'title', 'data-name', 'data-title', 'data-business-name']) {
    const named = cleanName(el.getAttribute(attr) || '');
    if (named !== 'Not Detected') return named;
  }
  const heading = el.closest('article, li, [class*="card"], [class*="listing"], [class*="item"], section')
    ?.querySelector('h1, h2, h3, h4, strong');
  if (heading) {
    const hName = cleanName(heading.textContent || '');
    if (hName !== 'Not Detected') return hName;
  }
  const aria = cleanName(el.getAttribute('aria-label') || el.getAttribute('title') || '');
  if (aria !== 'Not Detected') return aria;
  return 'Not Detected';
}

export async function extractPageOnAndroid(
  rawUrl: string,
  includeSubcategories: boolean,
  includeExternalCardSites: boolean,
): Promise<HunterPageResponse> {
  const normSource = normalizeBusinessProfileUrl(rawUrl);
  if (!normSource) {
    return {
      ok: false,
      failed: true,
      pageUrl: rawUrl,
      reason: 'Invalid or non-public URL',
      items: [],
      totalDiscovered: 0,
      excludedCount: 0,
      nextPaginationUrls: [],
      subcategoryUrls: [],
    };
  }

  let fetchRes = await invokeBridgeAsync('stage1', normSource.normalizedUrl);
  let stageLabel = 'Stage 1 HTTP';

  if ((!fetchRes.ok || !fetchRes.html || looksLikeSpaShell(fetchRes.html)) && fetchRes.status !== 404) {
    const spaRes = await invokeBridgeAsync('stage2', normSource.normalizedUrl, 26000);
    if (spaRes.ok && spaRes.html && spaRes.html.length > fetchRes.html.length) {
      fetchRes = spaRes;
      stageLabel = 'Stage 2 WebView';
    }
  }

  if (!fetchRes.ok || !fetchRes.html) {
    return {
      ok: false,
      failed: true,
      pageUrl: fetchRes.finalUrl || normSource.normalizedUrl,
      reason: fetchRes.error || `HTTP ${fetchRes.status || 'Error'}`,
      items: [],
      totalDiscovered: 0,
      excludedCount: 0,
      nextPaginationUrls: [],
      subcategoryUrls: [],
    };
  }

  const finalPageUrl = fetchRes.finalUrl || normSource.normalizedUrl;
  const sourceHost = getRegistrableHost(new URL(finalPageUrl).hostname);
  const doc = new DOMParser().parseFromString(fetchRes.html, 'text/html');

  const items: HunterItem[] = [];
  const nextPaginationUrls = new Set<string>();
  const subcategoryUrls = new Set<string>();
  let totalDiscovered = 0;
  let excludedCount = 0;
  const seenKeys = new Set<string>();

  const pushCandidate = (
    href: string,
    name: string,
    score: number,
    method: string,
    status: string,
    isExternal: boolean,
  ) => {
    const norm = normalizeBusinessProfileUrl(href);
    if (!norm) {
      excludedCount++;
      return;
    }
    const host = getRegistrableHost(norm.hostname);
    if (!isPublicHttpHostname(norm.hostname) || EXCLUDED_HOSTS.has(host)) {
      excludedCount++;
      return;
    }
    if (norm.normalizedUrl === finalPageUrl || STATIC_EXT.test(norm.pathname)) {
      excludedCount++;
      return;
    }
    if (EXCLUDED_PATH.test(norm.pathname) && !isExternal) {
      excludedCount++;
      return;
    }
    if (score < 22) {
      excludedCount++;
      return;
    }
    if (seenKeys.has(norm.dedupeKey)) return;
    seenKeys.add(norm.dedupeKey);

    items.push({
      id: `and_${items.length}_${Math.random().toString(36).slice(2, 8)}`,
      businessName: name,
      profileUrl: norm.normalizedUrl,
      dedupeKey: norm.dedupeKey,
      sourcePageUrl: finalPageUrl,
      detectionMethod: method,
      confidenceLevel: classifyConfidence(score),
      score,
      extractionStatus: status,
      discoveredAt: Date.now(),
    });
  };

  // 1) JSON-LD structured data extraction
  doc.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    try {
      const parsed = JSON.parse(script.textContent || '');
      const stack: unknown[] = [parsed];
      while (stack.length > 0) {
        const node = stack.pop();
        if (!node || typeof node !== 'object') continue;
        if (Array.isArray(node)) {
          stack.push(...node);
          continue;
        }
        const obj = node as Record<string, unknown>;
        if (typeof obj.url === 'string') {
          totalDiscovered++;
          const resolved = new URL(obj.url, finalPageUrl).toString();
          const name = typeof obj.name === 'string' ? cleanName(obj.name) : 'Not Detected';
          const norm = normalizeBusinessProfileUrl(resolved);
          const sameHost = norm ? getRegistrableHost(norm.hostname) === sourceHost : false;
          if (sameHost || includeExternalCardSites) {
            pushCandidate(
              resolved,
              name,
              sameHost ? 84 : 68,
              'JSON-LD Schema',
              stageLabel,
              !sameHost,
            );
          }
        }
        for (const val of Object.values(obj)) {
          if (val && typeof val === 'object') stack.push(val);
        }
      }
    } catch {
      // ignore malformed JSON-LD
    }
  });

  // 2) Anchor / DOM multi-signal scoring
  doc.querySelectorAll('a[href]').forEach((a) => {
    const rawHref = (a.getAttribute('href') || '').trim();
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
      return;
    }
    let resolved: string;
    try {
      resolved = new URL(rawHref, finalPageUrl).toString();
    } catch {
      return;
    }
    const norm = normalizeBusinessProfileUrl(resolved);
    if (!norm) return;
    totalDiscovered++;

    const linkHost = getRegistrableHost(norm.hostname);
    const sameHost = linkHost === sourceHost;
    const rel = (a.getAttribute('rel') || '').toLowerCase();
    const text = (a.textContent || '').trim().toLowerCase();
    const pathLower = norm.pathname.toLowerCase();

    // Pagination detection
    if (
      sameHost &&
      (rel.includes('next') ||
        /[?&](page|p|pg|offset|start)=\d+/i.test(norm.search) ||
        /\/page\/\d+/i.test(pathLower) ||
        text === 'next' ||
        text === 'next page' ||
        text === '»' ||
        text === '›')
    ) {
      nextPaginationUrls.add(norm.normalizedUrl);
      return;
    }

    // Subcategory detection
    if (sameHost && includeSubcategories && SUBCATEGORY_PATH.test(pathLower)) {
      subcategoryUrls.add(norm.normalizedUrl);
    }

    // Business link scoring
    let score = 0;
    let method = 'DOM Link Analysis';
    const inCard = Boolean(
      a.closest('article, [itemtype*="Business"], [class*="card"], [class*="listing"], [class*="result"], [class*="vendor"], [class*="company"]'),
    );

    if (sameHost) {
      if (PROFILE_PATH.test(pathLower)) {
        score += 48;
        method = 'Profile Path Match';
      }
      if (inCard) score += 26;
      const segments = pathLower.split('/').filter(Boolean);
      if (segments.length >= 2 && segments.length <= 5) score += 10;
      if (a.querySelector('h1, h2, h3, h4')) score += 14;
      if (EXCLUDED_PATH.test(pathLower) || SUBCATEGORY_PATH.test(pathLower)) {
        score -= 40;
      }
    } else if (
      !EXCLUDED_HOSTS.has(linkHost) &&
      (
        (includeExternalCardSites && (inCard || extractNameFromAnchor(a) !== 'Not Detected')) ||
        (SOCIAL_PROFILE_HOSTS.has(linkHost) && (inCard || extractNameFromAnchor(a) !== 'Not Detected'))
      )
    ) {
      score += SOCIAL_PROFILE_HOSTS.has(linkHost) ? 48 : 42;
      method = SOCIAL_PROFILE_HOSTS.has(linkHost) ? 'Social Media Profile' : 'External Card Website';
    } else {
      excludedCount++;
      return;
    }

    if (score >= 22) {
      pushCandidate(
        norm.normalizedUrl,
        extractNameFromAnchor(a),
        Math.min(98, score),
        method,
        stageLabel,
        !sameHost,
      );
    } else {
      excludedCount++;
    }
  });

  return {
    ok: true,
    failed: false,
    pageUrl: finalPageUrl,
    items,
    totalDiscovered,
    excludedCount,
    nextPaginationUrls: Array.from(nextPaginationUrls).slice(0, 12),
    subcategoryUrls: includeSubcategories ? Array.from(subcategoryUrls).slice(0, 12) : [],
  };
}
