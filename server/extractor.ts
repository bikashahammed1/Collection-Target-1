import * as cheerio from 'cheerio';
import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import {
  getRegistrableHost,
  isPrivateOrReservedIp,
  isPublicHttpHostname,
  normalizeBusinessProfileUrl,
} from '../shared/urlEngine.ts';
import type {
  ConfidenceLevel,
  HunterItem,
  HunterPageResponse,
} from '../shared/types.ts';

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB strict payload cap
const MAX_REDIRECTS = 7;
const REQUEST_TIMEOUT_MS = 14000;

const DESKTOP_CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const SCHEMA_BUSINESS_TYPES = new Set([
  'localbusiness',
  'organization',
  'corporation',
  'store',
  'restaurant',
  'foodestablishment',
  'hotel',
  'lodgingbusiness',
  'medicalbusiness',
  'physician',
  'dentist',
  'legalservice',
  'attorney',
  'financialservice',
  'realestateagent',
  'autorepair',
  'automotivebusiness',
  'homeandconstructionbusiness',
  'professionalservice',
  'healthandbeautybusiness',
  'sportsactivitylocation',
  'touristattraction',
  'educationalorganization',
]);

const SOCIAL_AND_SHORTENER_HOSTS = new Set([
  't.co',
  'lnkd.in',
  'pin.it',
  'wa.me',
  't.me',
  'telegram.me',
  'bit.ly',
  'tinyurl.com',
  'goo.gl',
  'ow.ly',
  'buff.ly',
  'rb.gy',
  'is.gd',
  'shorturl.at',
  'cutt.ly',
  'rebrand.ly',
  'maps.google.com',
  'goo.gl',
  'play.google.com',
  'apps.apple.com',
  'itunes.apple.com',
  'wikipedia.org',
  'github.com',
  'medium.com',
  'vimeo.com',
  'flickr.com',
  'yelp.com',
  'duckduckgo.com',
  'bing.com',
  'google.com',
  'yahoo.com',
]);

const SOCIAL_PROFILE_HOSTS = new Set([
  'facebook.com',
  'fb.com',
  'instagram.com',
  'twitter.com',
  'x.com',
  'linkedin.com',
  'youtube.com',
  'youtu.be',
  'tiktok.com',
  'pinterest.com',
  'reddit.com',
  'snapchat.com',
  'whatsapp.com',
  'discord.com',
  'github.com',
  'medium.com',
  'vimeo.com',
  'flickr.com',
  'yelp.com',
]);

const STATIC_EXTENSIONS_REGEX =
  /\.(pdf|jpe?g|png|gif|webp|svg|ico|bmp|tiff?|avif|mp4|webm|avi|mov|mp3|wav|ogg|m4a|zip|rar|7z|tar|gz|bz2|exe|dmg|apk|msi|iso|css|js|mjs|cjs|json|xml|rss|atom|txt|csv|xlsx?|docx?|pptx?|woff2?|ttf|otf|eot|map)(\?|$)/i;

const EXCLUDED_PATH_REGEX =
  /(^|\/)(cdn-cgi|login|signin|sign-in|log-in|logout|register|signup|sign-up|account|auth|password|forgot|privacy|privacy-policy|terms|terms-of-service|tos|legal|cookie|cookies|gdpr|dmca|disclaimer|accessibility|about|about-us|contact|contact-us|support|help|faq|faqs|blog|blogs|news|press|media|articles|article|stories|careers|career|jobs|job-board|pricing|plans|advertise|advertising|sponsor|claim|add-listing|submit|submit-listing|search|find|filter|sort|cart|checkout|wishlist|favorites|compare|rss|feed|sitemap|wp-admin|wp-content|wp-json|api|static|assets|images|img|uploads)(\/|$|-)/i;

const GENERIC_CTA_ANCHORS = new Set([
  'read more',
  'learn more',
  'click here',
  'view more',
  'see more',
  'show more',
  'view all',
  'see all',
  'more info',
  'more details',
  'details',
  'website',
  'visit website',
  'visit site',
  'official website',
  'home',
  'back',
  'next',
  'prev',
  'previous',
  'page',
  'login',
  'log in',
  'sign in',
  'sign up',
  'register',
  'contact',
  'contact us',
  'about',
  'about us',
  'privacy',
  'terms',
  'menu',
  'close',
  'open',
  'share',
  'save',
  'claim',
  'call',
  'call now',
  'email',
  'directions',
  'get directions',
  'map',
  'reviews',
  'write a review',
  'book now',
  'apply now',
  'download',
  'subscribe',
  'submit',
  'filter',
  'reset',
]);

const PROFILE_PATH_HINTS =
  /\/(company|companies|business|businesses|biz|listing|listings|profile|profiles|place|places|vendor|vendors|clinic|clinics|doctor|doctors|lawyer|lawyers|firm|firms|store|stores|shop|shops|member|members|provider|providers|agency|agencies|directory|organization|organizations|org|brand|brands|partner|partners|supplier|suppliers|dealer|dealers|branch|branches|location|locations|studio|studios|salon|salons|restaurant|restaurants|hotel|hotels|contractor|contractors|professional|professionals|expert|experts|p|b|co|org)\//i;

const ID_PARAM_KEYS = new Set([
  'id',
  'bid',
  'businessid',
  'business_id',
  'company',
  'companyid',
  'company_id',
  'listing',
  'listingid',
  'listing_id',
  'store',
  'storeid',
  'store_id',
  'pid',
  'profile',
  'profileid',
  'member',
  'memberid',
  'vendor',
  'vendorid',
  'org',
  'orgid',
  'place',
  'placeid',
  'item',
  'entity',
]);

const CARD_CLASS_KEYWORDS =
  /\b(card|listing|item|result|entry|business|company|profile|vendor|directory|provider|member|merchant|dealer|clinic|store|shop|place|venue|grid-item|col-item|hit|record|row-card|box-item|teaser)\b/i;

const BUSINESS_KEYWORDS_REGEX =
  /\b(llc|inc|ltd|corp|co\.|company|business|services|solutions|clinic|dental|law|legal|firm|agency|studio|salon|hotel|inn|restaurant|cafe|bakery|motors|auto|repair|plumbing|roofing|consulting|group|partners|center|centre|hospital|pharmacy|bank|insurance|realty|properties|academy|school|institute|store|shop|mart|market|enterprise|industries|logistics|tech|digital|design|media|construction|builders|electric|hvac|fitness|gym|spa|wellness)\b/i;

const SUBCATEGORY_KEYWORDS =
  /\/(category|categories|cat|cats|industry|industries|sector|sectors|browse|tag|tags|topic|topics|type|types|specialty|specialties|department|departments|service|services|location|locations|city|cities|state|states|region|regions|country|countries|area|areas|neighborhood)\//i;

interface RawFetchResult {
  ok: boolean;
  status: number;
  finalUrl: string;
  contentType: string;
  html: string;
  error?: string;
  isBlocked?: boolean;
  blockedReason?: string;
  truncated?: boolean;
}

class SimpleCookieJar {
  private cookies = new Map<string, string>();

  addFromHeaders(setCookieHeader: string | string[] | undefined): void {
    if (!setCookieHeader) return;
    const list = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader];
    for (const raw of list) {
      const firstPart = raw.split(';')[0]?.trim();
      if (!firstPart) continue;
      const eqIdx = firstPart.indexOf('=');
      if (eqIdx <= 0) continue;
      const name = firstPart.slice(0, eqIdx).trim();
      const val = firstPart.slice(eqIdx + 1).trim();
      if (name) {
        this.cookies.set(name, val);
      }
    }
  }

  getHeaderValue(): string {
    if (this.cookies.size === 0) return '';
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }
}

async function assertHostnameIsPublic(hostname: string): Promise<void> {
  if (!isPublicHttpHostname(hostname)) {
    throw new Error('Blocked non-public or restricted hostname');
  }
  const cleanHost = hostname.replace(/^\[|\]$/g, '');
  // If already an IP literal, we already verified with isPublicHttpHostname
  if (/^\d+\.\d+\.\d+\.\d+$/.test(cleanHost) || cleanHost.includes(':')) {
    if (isPrivateOrReservedIp(cleanHost)) {
      throw new Error('Blocked private or loopback IP address');
    }
    return;
  }

  try {
    const addresses = await dns.lookup(cleanHost, { all: true, verbatim: true });
    if (!addresses || addresses.length === 0) {
      throw new Error('Could not resolve hostname');
    }
    for (const entry of addresses) {
      if (isPrivateOrReservedIp(entry.address)) {
        throw new Error('Host resolves to a private or reserved network address');
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('Host resolves')) {
      throw err;
    }
    throw new Error(`DNS resolution failed for ${cleanHost}`);
  }
}

function decompressBuffer(buffer: Buffer, encoding: string | undefined): Buffer {
  const enc = (encoding || '').toLowerCase();
  try {
    if (enc.includes('gzip')) {
      return zlib.gunzipSync(buffer, { maxOutputLength: MAX_BYTES * 2 });
    }
    if (enc.includes('deflate')) {
      try {
        return zlib.inflateSync(buffer, { maxOutputLength: MAX_BYTES * 2 });
      } catch {
        return zlib.inflateRawSync(buffer, { maxOutputLength: MAX_BYTES * 2 });
      }
    }
    if (enc.includes('br')) {
      return zlib.brotliDecompressSync(buffer, { maxOutputLength: MAX_BYTES * 2 });
    }
  } catch {
    return buffer;
  }
  return buffer;
}

function singleHttpRequest(
  targetUrl: URL,
  cookieHeader: string,
  timeoutMs: number,
  extraHeaders?: Record<string, string>,
): Promise<{
  status: number;
  headers: http.IncomingHttpHeaders;
  body: Buffer;
  truncated: boolean;
}> {
  return new Promise((resolve, reject) => {
    const lib = targetUrl.protocol === 'https:' ? https : http;
    const headers: Record<string, string> = {
      'User-Agent': DESKTOP_CHROME_UA,
      Accept:
        'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
      'Upgrade-Insecure-Requests': '1',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      'Sec-Fetch-User': '?1',
      ...(extraHeaders || {}),
    };
    if (cookieHeader) {
      headers.Cookie = cookieHeader;
    }

    const req = lib.request(
      {
        protocol: targetUrl.protocol,
        hostname: targetUrl.hostname,
        port: targetUrl.port || (targetUrl.protocol === 'https:' ? 443 : 80),
        path: `${targetUrl.pathname}${targetUrl.search}`,
        method: 'GET',
        headers,
        timeout: timeoutMs,
      },
      (res) => {
        const status = res.statusCode || 0;
        const chunks: Buffer[] = [];
        let totalLen = 0;
        let truncated = false;

        res.on('data', (chunk: Buffer) => {
          if (totalLen + chunk.length > MAX_BYTES) {
            const remaining = MAX_BYTES - totalLen;
            if (remaining > 0) {
              chunks.push(chunk.subarray(0, remaining));
              totalLen += remaining;
            }
            truncated = true;
            res.destroy();
            return;
          }
          chunks.push(chunk);
          totalLen += chunk.length;
        });

        res.on('end', () => {
          resolve({
            status,
            headers: res.headers,
            body: Buffer.concat(chunks),
            truncated,
          });
        });

        res.on('close', () => {
          resolve({
            status,
            headers: res.headers,
            body: Buffer.concat(chunks),
            truncated,
          });
        });

        res.on('error', (err) => {
          if (truncated && chunks.length > 0) {
            resolve({
              status,
              headers: res.headers,
              body: Buffer.concat(chunks),
              truncated,
            });
          } else {
            reject(err);
          }
        });
      },
    );

    req.on('timeout', () => {
      req.destroy(new Error('Request timed out'));
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.end();
  });
}

function detectBlockOrChallenge(status: number, html: string): { isBlocked: boolean; reason?: string } {
  if (status === 401 || status === 403) {
    return { isBlocked: true, reason: `HTTP ${status} Access Restricted` };
  }
  if (status === 429) {
    return { isBlocked: true, reason: 'HTTP 429 Rate Limited' };
  }
  if (status === 503 && /cloudflare|cf-browser-verification|just a moment/i.test(html)) {
    return { isBlocked: true, reason: 'Cloudflare JS Challenge (503)' };
  }
  const lowerSample = html.slice(0, 12000).toLowerCase();
  if (
    lowerSample.includes('just a moment...') ||
    lowerSample.includes('cf-chl-bypass') ||
    lowerSample.includes('checking your browser before accessing') ||
    lowerSample.includes('enable javascript and cookies to continue') ||
    lowerSample.includes('attention required! | cloudflare') ||
    lowerSample.includes('ddos-guard') ||
    lowerSample.includes('px-captcha') ||
    (lowerSample.includes('recaptcha') && lowerSample.length < 6000) ||
    (lowerSample.includes('hcaptcha') && lowerSample.length < 6000)
  ) {
    return { isBlocked: true, reason: 'Bot protection / JS challenge detected' };
  }
  return { isBlocked: false };
}

/**
 * Stage 1: Raw HTML Fetch with Desktop Chrome UA, Cookie Jar, Accept-Language,
 * gzip/deflate/brotli decoding, manual cross-protocol redirect loop (up to 7 hops),
 * SSRF validation on every hop, and 3 MB payload cap.
 */
async function stage1FetchHtml(initialUrl: string): Promise<RawFetchResult> {
  const cookieJar = new SimpleCookieJar();
  let currentUrlStr = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    let parsed: URL;
    try {
      parsed = new URL(currentUrlStr);
    } catch {
      return {
        ok: false,
        status: 0,
        finalUrl: currentUrlStr,
        contentType: '',
        html: '',
        error: 'Invalid URL format',
      };
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        ok: false,
        status: 0,
        finalUrl: currentUrlStr,
        contentType: '',
        html: '',
        error: `Unsupported protocol: ${parsed.protocol}`,
      };
    }

    try {
      await assertHostnameIsPublic(parsed.hostname);
    } catch (err) {
      return {
        ok: false,
        status: 0,
        finalUrl: currentUrlStr,
        contentType: '',
        html: '',
        error: err instanceof Error ? err.message : 'Restricted host',
      };
    }

    let response;
    try {
      response = await singleHttpRequest(parsed, cookieJar.getHeaderValue(), REQUEST_TIMEOUT_MS);
    } catch (err) {
      return {
        ok: false,
        status: 0,
        finalUrl: currentUrlStr,
        contentType: '',
        html: '',
        error: err instanceof Error ? err.message : 'Network fetch error',
      };
    }

    cookieJar.addFromHeaders(response.headers['set-cookie']);

    // Manual redirect handling (cross-protocol safe)
    if (
      [301, 302, 303, 307, 308].includes(response.status) &&
      response.headers.location
    ) {
      if (hop === MAX_REDIRECTS) {
        return {
          ok: false,
          status: response.status,
          finalUrl: currentUrlStr,
          contentType: '',
          html: '',
          error: `Exceeded maximum redirect limit (${MAX_REDIRECTS} hops)`,
        };
      }
      const nextRaw = Array.isArray(response.headers.location)
        ? response.headers.location[0]
        : response.headers.location;
      try {
        const nextUrl = new URL(nextRaw, currentUrlStr);
        if (nextUrl.protocol !== 'http:' && nextUrl.protocol !== 'https:') {
          return {
            ok: false,
            status: response.status,
            finalUrl: currentUrlStr,
            contentType: '',
            html: '',
            error: 'Redirect target uses unsupported scheme',
          };
        }
        currentUrlStr = nextUrl.toString();
        continue;
      } catch {
        return {
          ok: false,
          status: response.status,
          finalUrl: currentUrlStr,
          contentType: '',
          html: '',
          error: 'Malformed redirect location',
        };
      }
    }

    const contentType = String(response.headers['content-type'] || '');
    const decoded = decompressBuffer(
      response.body,
      typeof response.headers['content-encoding'] === 'string'
        ? response.headers['content-encoding']
        : undefined,
    );
    const html = decoded.toString('utf8');
    const blockCheck = detectBlockOrChallenge(response.status, html);

    if (response.status >= 400 && !blockCheck.isBlocked) {
      return {
        ok: false,
        status: response.status,
        finalUrl: currentUrlStr,
        contentType,
        html,
        error: `HTTP ${response.status} response`,
      };
    }

    return {
      ok: true,
      status: response.status,
      finalUrl: currentUrlStr,
      contentType,
      html,
      isBlocked: blockCheck.isBlocked,
      blockedReason: blockCheck.reason,
      truncated: response.truncated,
    };
  }

  return {
    ok: false,
    status: 0,
    finalUrl: initialUrl,
    contentType: '',
    html: '',
    error: 'Unexpected redirect loop termination',
  };
}

function cleanText(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw.replace(/\s+/g, ' ').replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
}

function humanizeSlug(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return 'Not Detected';
  let last = segments[segments.length - 1];
  // If last segment is purely numeric or tiny id, check previous
  if (/^\d+$/.test(last) && segments.length >= 2) {
    last = segments[segments.length - 2];
  }
  try {
    last = decodeURIComponent(last);
  } catch {
    // keep raw
  }
  last = last
    .replace(/\.(html?|php|aspx?|jsp)$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\d{4,}\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!last || last.length < 2 || /^\d+$/.test(last)) return 'Not Detected';
  return last
    .split(' ')
    .slice(0, 8)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function isSocialOrExcludedHost(hostname: string): boolean {
  const regHost = getRegistrableHost(hostname);
  const lower = hostname.toLowerCase().replace(/^www\./, '');
  return SOCIAL_AND_SHORTENER_HOSTS.has(regHost) || SOCIAL_AND_SHORTENER_HOSTS.has(lower);
}

function isExcludedUrl(pathname: string, search: string): boolean {
  const full = `${pathname}${search}`;
  if (STATIC_EXTENSIONS_REGEX.test(full)) return true;
  if (EXCLUDED_PATH_REGEX.test(pathname)) return true;
  if (/[?&](sort|order|filter|facet|view|lang|currency|logout|login|signin)=/i.test(search)) {
    return true;
  }
  return false;
}

function isGenericAnchorText(text: string): boolean {
  const normalized = cleanText(text).toLowerCase().replace(/[^\w\s]/g, '').trim();
  if (!normalized) return false;
  if (GENERIC_CTA_ANCHORS.has(normalized)) return true;
  if (normalized.length <= 2 && !/^[a-z0-9]{2}$/i.test(normalized)) return true;
  if (/^page\s+\d+$/i.test(normalized)) return true;
  if (/^\d+$/.test(normalized)) return true;
  return false;
}

function getScoreConfidence(score: number): ConfidenceLevel | null {
  if (score < 22) return null;
  if (score >= 60) return 'High';
  if (score >= 36) return 'Medium';
  return 'Low';
}

function parseOnclickUrl(onclickAttr: string | undefined): string | null {
  if (!onclickAttr) return null;
  const patterns = [
    /window\.location(?:\.href)?\s*=\s*['"]([^'"]+)['"]/i,
    /location\.href\s*=\s*['"]([^'"]+)['"]/i,
    /window\.open\(\s*['"]([^'"]+)['"]/i,
    /navigate\(\s*['"]([^'"]+)['"]/i,
  ];
  for (const re of patterns) {
    const match = onclickAttr.match(re);
    if (match?.[1]) return match[1];
  }
  return null;
}

function makeItemId(dedupeKey: string, sourceUrl: string): string {
  return crypto
    .createHash('sha1')
    .update(`${dedupeKey}|${sourceUrl}`)
    .digest('hex')
    .slice(0, 12);
}

interface CandidateEntry {
  businessName: string;
  profileUrl: string;
  dedupeKey: string;
  sourcePageUrl: string;
  detectionMethod: string;
  score: number;
  extractionStatus: string;
  bucket: 'strict' | 'external' | 'general';
}

function extractSchemaTypeNames(node: Record<string, unknown>): string[] {
  const rawType = node['@type'];
  if (typeof rawType === 'string') return [rawType.toLowerCase()];
  if (Array.isArray(rawType)) {
    return rawType
      .filter((t): t is string => typeof t === 'string')
      .map((t) => t.toLowerCase());
  }
  return [];
}

function collectJsonLdEntities(
  node: unknown,
  results: Array<{ name: string; url: string; method: string }>,
  depth = 0,
): void {
  if (depth > 8 || node === null || node === undefined) return;
  if (Array.isArray(node)) {
    for (const child of node) {
      collectJsonLdEntities(child, results, depth + 1);
    }
    return;
  }
  if (typeof node !== 'object') return;
  const obj = node as Record<string, unknown>;
  const types = extractSchemaTypeNames(obj);

  const isBusinessType = types.some((t) => {
    const shortType = t.replace(/^https?:\/\/schema\.org\//, '');
    return SCHEMA_BUSINESS_TYPES.has(shortType);
  });

  if (isBusinessType) {
    const rawUrl =
      (typeof obj.url === 'string' && obj.url) ||
      (typeof obj['@id'] === 'string' && obj['@id']) ||
      (typeof obj.sameAs === 'string' && obj.sameAs) ||
      '';
    const rawName =
      (typeof obj.name === 'string' && cleanText(obj.name)) ||
      (typeof obj.legalName === 'string' && cleanText(obj.legalName)) ||
      '';
    if (rawUrl) {
      results.push({
        name: rawName,
        url: rawUrl,
        method: `JSON-LD (${types[0]?.replace(/^https?:\/\/schema\.org\//, '') || 'Schema'})`,
      });
    }
  }

  // Recurse into common structured containers
  if (Array.isArray(obj['@graph'])) {
    collectJsonLdEntities(obj['@graph'], results, depth + 1);
  }
  if (obj.itemListElement) {
    const list = Array.isArray(obj.itemListElement) ? obj.itemListElement : [obj.itemListElement];
    for (const el of list) {
      if (el && typeof el === 'object') {
        const listItem = el as Record<string, unknown>;
        if (listItem.item && typeof listItem.item === 'object') {
          collectJsonLdEntities(listItem.item, results, depth + 1);
        } else if (typeof listItem.url === 'string') {
          results.push({
            name: typeof listItem.name === 'string' ? cleanText(listItem.name) : '',
            url: listItem.url,
            method: 'JSON-LD ItemList',
          });
        }
      }
    }
  }
  if (obj.mainEntity) {
    collectJsonLdEntities(obj.mainEntity, results, depth + 1);
  }
  if (obj.subOrganization) {
    collectJsonLdEntities(obj.subOrganization, results, depth + 1);
  }
  if (obj.department) {
    collectJsonLdEntities(obj.department, results, depth + 1);
  }
}

function collectEmbeddedJsonBusinesses(
  node: unknown,
  results: Array<{ name: string; url: string; method: string }>,
  depth = 0,
): void {
  if (depth > 7 || !node || results.length > 350) return;
  if (Array.isArray(node)) {
    for (const el of node) {
      collectEmbeddedJsonBusinesses(el, results, depth + 1);
    }
    return;
  }
  if (typeof node !== 'object') return;
  const obj = node as Record<string, unknown>;

  const nameCandidate =
    (typeof obj.businessName === 'string' && obj.businessName) ||
    (typeof obj.companyName === 'string' && obj.companyName) ||
    (typeof obj.company_name === 'string' && obj.company_name) ||
    (typeof obj.business_name === 'string' && obj.business_name) ||
    (typeof obj.name === 'string' && obj.name) ||
    (typeof obj.title === 'string' && obj.title) ||
    '';

  const urlCandidate =
    (typeof obj.profileUrl === 'string' && obj.profileUrl) ||
    (typeof obj.profile_url === 'string' && obj.profile_url) ||
    (typeof obj.listingUrl === 'string' && obj.listingUrl) ||
    (typeof obj.listing_url === 'string' && obj.listing_url) ||
    (typeof obj.companyUrl === 'string' && obj.companyUrl) ||
    (typeof obj.url === 'string' && obj.url) ||
    (typeof obj.permalink === 'string' && obj.permalink) ||
    (typeof obj.href === 'string' && obj.href) ||
    '';

  const hasBusinessSignals =
    Boolean(obj.phone || obj.telephone || obj.address || obj.streetAddress || obj.rating || obj.reviews || obj.category || obj.industry || obj.city || obj.slug || obj.companyName || obj.businessName);

  if (urlCandidate && hasBusinessSignals && /^(\/|https?:\/\/)/i.test(urlCandidate.trim())) {
    results.push({
      name: cleanText(nameCandidate),
      url: urlCandidate.trim(),
      method: 'Embedded JSON (__NEXT_DATA__/State)',
    });
  }

  for (const key of Object.keys(obj)) {
    if (key === 'style' || key === 'styles' || key === 'theme' || key === 'i18n') continue;
    const val = obj[key];
    if (val && typeof val === 'object') {
      collectEmbeddedJsonBusinesses(val, results, depth + 1);
    }
  }
}

function isThinSpaShell(html: string, anchorCount: number): boolean {
  const hasSpaMount =
    /<div[^>]+id=["'](?:root|__next|app|__nuxt)["']/i.test(html) ||
    html.includes('__NEXT_DATA__');
  return hasSpaMount && anchorCount < 5;
}

/**
 * Stage 3: Multi-signal HTML/DOM Extraction
 */
function stage3ExtractFromHtml(
  html: string,
  pageUrl: string,
  options: { includeSubcategories: boolean; includeExternalCardSites: boolean },
): {
  items: HunterItem[];
  totalDiscovered: number;
  excludedCount: number;
  nextPaginationUrls: string[];
  subcategoryUrls: string[];
  isThinSpa: boolean;
  strictMatchCount: number;
} {
  const $ = cheerio.load(html);
  const baseNorm = normalizeBusinessProfileUrl(pageUrl);
  const baseHost = baseNorm?.registrableHost || '';
  const basePath = (baseNorm?.pathname || '/').replace(/\/$/, '');
  const baseDedupe = baseNorm?.dedupeKey || '';

  const totalAnchors = $('a[href]').length;
  const isThinSpa = isThinSpaShell(html, totalAnchors);

  // Track repeating class frequency for card detection (>= 2)
  const classCounts = new Map<string, number>();
  $('main div[class], main article[class], main li[class], section div[class], section article[class], body div[class], body article[class], body li[class]').each(
    (_, el) => {
      const cls = $(el).attr('class');
      if (!cls) return;
      const tokens = cls.trim().split(/\s+/).filter((t) => t.length >= 3 && t.length <= 40);
      for (const token of tokens) {
        if (/^(flex|grid|col|row|p-|m-|px-|py-|mx-|my-|text-|bg-|border|rounded|w-|h-|gap-|items-|justify-|relative|absolute|block|inline|hidden|sm:|md:|lg:|xl:)/.test(token)) {
          continue;
        }
        classCounts.set(token, (classCounts.get(token) || 0) + 1);
      }
    },
  );

  const repeatingCardClasses = new Set<string>();
  classCounts.forEach((count, cls) => {
    if (count >= 2 && (CARD_CLASS_KEYWORDS.test(cls) || count >= 3)) {
      repeatingCardClasses.add(cls);
    }
  });

  const candidates: CandidateEntry[] = [];
  const nextPaginationSet = new Set<string>();
  const subcategorySet = new Set<string>();
  let totalDiscovered = 0;
  let excludedCount = 0;

  // (e) Pagination extraction: <link rel="next">, a[rel="next"], aria-label/text Next/›/», /page/N
  $('link[rel="next"][href]').each((_, el) => {
    const href = $(el).attr('href');
    if (!href) return;
    const norm = normalizeBusinessProfileUrl(href, pageUrl);
    if (norm && norm.registrableHost === baseHost && norm.dedupeKey !== baseDedupe) {
      nextPaginationSet.add(norm.normalizedUrl);
    }
  });

  $('a[href]').each((_, el) => {
    const $a = $(el);
    const href = $a.attr('href') || '';
    const rel = ($a.attr('rel') || '').toLowerCase();
    const aria = ($a.attr('aria-label') || '').toLowerCase();
    const text = cleanText($a.text()).toLowerCase();

    const looksNext =
      rel.includes('next') ||
      /\bnext\b|next page|›|»|→/.test(aria) ||
      text === 'next' ||
      text === 'next page' ||
      text === '›' ||
      text === '»' ||
      text === '>' ||
      /next\s*›|next\s*»/i.test(text);

    if (looksNext) {
      const norm = normalizeBusinessProfileUrl(href, pageUrl);
      if (norm && norm.registrableHost === baseHost && norm.dedupeKey !== baseDedupe) {
        nextPaginationSet.add(norm.normalizedUrl);
      }
    } else if (/(\/page\/\d+|[?&]page=\d+)/i.test(href)) {
      const norm = normalizeBusinessProfileUrl(href, pageUrl);
      if (norm && norm.registrableHost === baseHost && norm.dedupeKey !== baseDedupe) {
        if (nextPaginationSet.size < 12) {
          nextPaginationSet.add(norm.normalizedUrl);
        }
      }
    }
  });

  // (a) Recursive JSON-LD parsing across 23 schema.org business types
  const jsonLdResults: Array<{ name: string; url: string; method: string }> = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).html();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      collectJsonLdEntities(parsed, jsonLdResults);
    } catch {
      // Ignore malformed JSON-LD block
    }
  });

  for (const entity of jsonLdResults) {
    totalDiscovered++;
    const norm = normalizeBusinessProfileUrl(entity.url, pageUrl);
    if (!norm || norm.dedupeKey === baseDedupe) {
      excludedCount++;
      continue;
    }
    if (
      isSocialOrExcludedHost(norm.hostname) &&
      !SOCIAL_PROFILE_HOSTS.has(norm.registrableHost)
      || isExcludedUrl(norm.pathname, norm.search)
    ) {
      excludedCount++;
      continue;
    }
    const isSameSite = norm.registrableHost === baseHost;
    if (!isSameSite && !options.includeExternalCardSites) {
      excludedCount++;
      continue;
    }
    const resolvedName = entity.name || humanizeSlug(norm.pathname);
    let score = 38; // JSON-LD base +38
    if (resolvedName !== 'Not Detected') score += 12;
    if (PROFILE_PATH_HINTS.test(norm.pathname)) score += 22;
    const segCount = norm.pathname.split('/').filter(Boolean).length;
    if (segCount >= 2) score += 10;
    if (basePath && basePath !== '/' && norm.pathname.startsWith(`${basePath}/`)) score += 32;
    if (BUSINESS_KEYWORDS_REGEX.test(resolvedName)) score += 8;

    candidates.push({
      businessName: resolvedName,
      profileUrl: norm.normalizedUrl,
      dedupeKey: norm.dedupeKey,
      sourcePageUrl: pageUrl,
      detectionMethod: entity.method,
      score,
      extractionStatus: 'Verified (JSON-LD)',
      bucket: isSameSite ? 'strict' : 'external',
    });
  }

  // (b) Embedded JSON (__NEXT_DATA__ / application/json) business objects
  const embeddedResults: Array<{ name: string; url: string; method: string }> = [];
  $('script#__NEXT_DATA__, script[type="application/json"]').each((_, el) => {
    const raw = $(el).html();
    if (!raw || raw.length > 1_500_000) return;
    try {
      const parsed = JSON.parse(raw);
      collectEmbeddedJsonBusinesses(parsed, embeddedResults);
    } catch {
      // Ignore malformed JSON script
    }
  });

  for (const entity of embeddedResults) {
    totalDiscovered++;
    const norm = normalizeBusinessProfileUrl(entity.url, pageUrl);
    if (!norm || norm.dedupeKey === baseDedupe) {
      excludedCount++;
      continue;
    }
    if (
      isSocialOrExcludedHost(norm.hostname) &&
      !SOCIAL_PROFILE_HOSTS.has(norm.registrableHost)
      || isExcludedUrl(norm.pathname, norm.search)
    ) {
      excludedCount++;
      continue;
    }
    const isSameSite = norm.registrableHost === baseHost;
    if (!isSameSite && !options.includeExternalCardSites) {
      excludedCount++;
      continue;
    }
    const resolvedName = entity.name || humanizeSlug(norm.pathname);
    let score = 28;
    if (resolvedName !== 'Not Detected') score += 12;
    if (PROFILE_PATH_HINTS.test(norm.pathname)) score += 22;
    const segCount = norm.pathname.split('/').filter(Boolean).length;
    if (segCount >= 2) score += 10;
    if (basePath && basePath !== '/' && norm.pathname.startsWith(`${basePath}/`)) score += 32;
    if (hasIdParam(norm.search)) score += 18;
    if (BUSINESS_KEYWORDS_REGEX.test(resolvedName)) score += 8;

    if (score >= 22) {
      candidates.push({
        businessName: resolvedName,
        profileUrl: norm.normalizedUrl,
        dedupeKey: norm.dedupeKey,
        sourcePageUrl: pageUrl,
        detectionMethod: entity.method,
        score,
        extractionStatus: 'Extracted (Embedded JSON)',
        bucket: isSameSite ? 'strict' : 'external',
      });
    } else {
      excludedCount++;
    }
  }

  // (c) DOM anchor scanning plus data-href / data-url / data-link / onclick card links
  const elements = $('a[href], [data-href], [data-url], [data-link], [onclick]');
  elements.each((_, el) => {
    const $el = $(el);
    const rawHref =
      $el.attr('href') ||
      $el.attr('data-href') ||
      $el.attr('data-url') ||
      $el.attr('data-link') ||
      parseOnclickUrl($el.attr('onclick')) ||
      '';

    if (!rawHref) return;
    totalDiscovered++;

    const norm = normalizeBusinessProfileUrl(rawHref, pageUrl);
    if (!norm || norm.dedupeKey === baseDedupe) {
      excludedCount++;
      return;
    }

    if (
      isSocialOrExcludedHost(norm.hostname) &&
      !SOCIAL_PROFILE_HOSTS.has(norm.registrableHost)
      || isExcludedUrl(norm.pathname, norm.search)
    ) {
      excludedCount++;
      return;
    }

    // (d) Chrome masking: skip header / footer / nav / menu links (unless explicit subcategory check)
    const inChrome = $el.closest('header, footer, nav, [role="navigation"], [role="banner"], [role="contentinfo"], .navbar, .nav-menu, .footer, .site-header, .site-footer, .breadcrumb, .breadcrumbs, .pagination').length > 0;
    const isSameSite = norm.registrableHost === baseHost;

    // Subcategory discovery (only when enabled)
    if (
      options.includeSubcategories &&
      isSameSite &&
      (SUBCATEGORY_KEYWORDS.test(norm.pathname) ||
        (basePath !== '/' &&
          norm.pathname.startsWith(`${basePath}/`) &&
          norm.pathname.split('/').filter(Boolean).length ===
            basePath.split('/').filter(Boolean).length + 1 &&
          inChrome))
    ) {
      if (subcategorySet.size < 40) {
        subcategorySet.add(norm.normalizedUrl);
      }
    }

    if (inChrome) {
      excludedCount++;
      return;
    }

    const anchorText = cleanText($el.text());
    const ariaLabel = cleanText($el.attr('aria-label'));
    const titleAttr = cleanText($el.attr('title'));

    if (isGenericAnchorText(anchorText) && !ariaLabel && !titleAttr) {
      excludedCount++;
      return;
    }

    // Locate enclosing card element for repeating card & signal detection
    const $card = $el.closest('article, li, tr, [itemtype], [class*="card"], [class*="listing"], [class*="item"], [class*="result"], [class*="entry"], [class*="business"], [class*="company"], [class*="vendor"], [class*="profile"]');
    const cardClass = ($card.attr('class') || '').trim();
    const cardText = cleanText($card.text()).slice(0, 600);
    const hasCardParentClass = CARD_CLASS_KEYWORDS.test(cardClass);

    let inRepeatingCard = false;
    if (cardClass) {
      const tokens = cardClass.split(/\s+/);
      for (const token of tokens) {
        if (repeatingCardClasses.has(token)) {
          inRepeatingCard = true;
          break;
        }
      }
    }

    // Card signals: phone/address/rating/tel:
    const hasTelOrAddressSignal =
      $card.find('a[href^="tel:"], [itemprop="telephone"], [itemprop="address"], [itemprop="aggregateRating"], [class*="phone"], [class*="rating"], [class*="address"], [class*="stars"]').length > 0 ||
      /(\+?\d[\d\s().-]{7,}\d|★|\b\d\.\d\s*(?:\/5|stars?|reviews?)\b|\b(?:street|st\.|ave\.|avenue|road|rd\.|blvd|suite|ste\.)\b)/i.test(cardText);

    // (g) Business name resolution: JSON-LD -> anchor/aria/title -> card heading h1-h4/[itemprop=name] -> slug -> 'Not Detected'
    const cardHeading = cleanText(
      $card.find('[itemprop="name"], h1, h2, h3, h4').first().text(),
    );
    let resolvedName = '';
    if (anchorText && !isGenericAnchorText(anchorText) && anchorText.length >= 2 && anchorText.length <= 120) {
      resolvedName = anchorText;
    } else if (ariaLabel && !isGenericAnchorText(ariaLabel) && ariaLabel.length <= 120) {
      resolvedName = ariaLabel;
    } else if (titleAttr && !isGenericAnchorText(titleAttr) && titleAttr.length <= 120) {
      resolvedName = titleAttr;
    } else if (cardHeading && cardHeading.length >= 2 && cardHeading.length <= 120) {
      resolvedName = cardHeading;
    } else {
      resolvedName = humanizeSlug(norm.pathname);
    }

    // (h) Exact Scoring Formula
    const segments = norm.pathname.split('/').filter(Boolean);
    const hasProfileHint = PROFILE_PATH_HINTS.test(norm.pathname);
    const hasId = hasIdParam(norm.search);
    const isChildUnderDir =
      isSameSite &&
      basePath.length > 1 &&
      norm.pathname.toLowerCase().startsWith(`${basePath.toLowerCase()}/`);
    const hasMultiSegment = segments.length >= 2;
    const hasDetectedName = resolvedName !== 'Not Detected';
    const hasKeyword =
      BUSINESS_KEYWORDS_REGEX.test(resolvedName) || BUSINESS_KEYWORDS_REGEX.test(cardText);

    let score = 0;
    const signals: string[] = [];

    if (inRepeatingCard) {
      score += 28;
      signals.push('Repeating Card');
    }
    if (isChildUnderDir) {
      score += 32;
      signals.push('Directory Child');
    }
    if (hasTelOrAddressSignal) {
      score += 20;
      signals.push('Card Signals');
    }
    if (hasProfileHint) {
      score += 22;
      signals.push('Profile Path');
    }
    if (hasId) {
      score += 18;
      signals.push('ID Param');
    }
    if (hasMultiSegment) {
      score += 10;
      signals.push('Multi-Segment');
    }
    if (hasDetectedName) {
      score += 12;
    }
    if (hasCardParentClass) {
      score += 10;
      signals.push('Card Class');
    }
    if (hasKeyword) {
      score += 8;
    }
    if (
      segments.length === 1 &&
      !hasProfileHint &&
      !hasId &&
      !hasTelOrAddressSignal &&
      !inRepeatingCard &&
      !isChildUnderDir
    ) {
      score -= 22;
    }

    const detectionMethod =
      signals.length > 0
        ? `DOM (${signals.slice(0, 2).join(' + ')})`
        : $el.attr('data-href') || $el.attr('data-url') || $el.attr('data-link')
          ? 'Card Data Attribute'
          : 'Anchor Scan';

    // Bucket classification for fallback cascade
    if (isSameSite) {
      if (score >= 22) {
        candidates.push({
          businessName: resolvedName,
          profileUrl: norm.normalizedUrl,
          dedupeKey: norm.dedupeKey,
          sourcePageUrl: pageUrl,
          detectionMethod,
          score,
          extractionStatus: 'Extracted (Stage 3 DOM)',
          bucket: 'strict',
        });
      } else if (hasDetectedName && segments.length >= 1) {
        candidates.push({
          businessName: resolvedName,
          profileUrl: norm.normalizedUrl,
          dedupeKey: norm.dedupeKey,
          sourcePageUrl: pageUrl,
          detectionMethod: 'General Site Fallback',
          score: Math.max(score, 22),
          extractionStatus: 'Fallback (General Link)',
          bucket: 'general',
        });
      } else {
        excludedCount++;
      }
    } else if (
      options.includeExternalCardSites &&
      (inRepeatingCard || hasCardParentClass || hasTelOrAddressSignal || hasDetectedName)
    ) {
      candidates.push({
        businessName: resolvedName,
        profileUrl: norm.normalizedUrl,
        dedupeKey: norm.dedupeKey,
        sourcePageUrl: pageUrl,
        detectionMethod: SOCIAL_PROFILE_HOSTS.has(norm.registrableHost)
          ? 'Social Media Profile'
          : 'External Card Website',
        score: Math.max(score, SOCIAL_PROFILE_HOSTS.has(norm.registrableHost) ? 48 : 24),
        extractionStatus: 'Extracted (External Card)',
        bucket: 'external',
      });
    } else if (
      SOCIAL_PROFILE_HOSTS.has(norm.registrableHost) &&
      hasDetectedName &&
      (inRepeatingCard || hasCardParentClass || hasTelOrAddressSignal)
    ) {
      candidates.push({
        businessName: resolvedName,
        profileUrl: norm.normalizedUrl,
        dedupeKey: norm.dedupeKey,
        sourcePageUrl: pageUrl,
        detectionMethod: 'Social Media Profile',
        score: Math.max(score, 48),
        extractionStatus: 'Extracted (Social Profile)',
        bucket: 'external',
      });
    } else {
      excludedCount++;
    }
  });

  // (i) Fallback cascade: strict -> externalCardFallbacks -> generalSiteFallbacks when strict === 0
  const strictList = candidates.filter((c) => c.bucket === 'strict');
  const externalList = candidates.filter((c) => c.bucket === 'external');
  const generalList = candidates.filter((c) => c.bucket === 'general');

  let selected: CandidateEntry[];
  if (strictList.length > 0) {
    selected = options.includeExternalCardSites ? [...strictList, ...externalList] : strictList;
  } else if (options.includeExternalCardSites && externalList.length > 0) {
    selected = externalList;
  } else {
    selected = generalList.slice(0, 60);
  }

  // Deduplicate keeping highest score and richest name
  const dedupeMap = new Map<string, CandidateEntry>();
  for (const cand of selected) {
    const existing = dedupeMap.get(cand.dedupeKey);
    if (!existing) {
      dedupeMap.set(cand.dedupeKey, cand);
    } else {
      const winnerScore = Math.max(existing.score, cand.score);
      const existingNameValid = existing.businessName !== 'Not Detected';
      const candNameValid = cand.businessName !== 'Not Detected';
      const winnerName =
        candNameValid && (!existingNameValid || cand.businessName.length > existing.businessName.length)
          ? cand.businessName
          : existing.businessName;
      const winnerMethod = cand.score > existing.score ? cand.detectionMethod : existing.detectionMethod;
      const winnerStatus = cand.score > existing.score ? cand.extractionStatus : existing.extractionStatus;
      dedupeMap.set(cand.dedupeKey, {
        ...existing,
        score: winnerScore,
        businessName: winnerName,
        detectionMethod: winnerMethod,
        extractionStatus: winnerStatus,
      });
    }
  }

  const now = Date.now();
  const items: HunterItem[] = [];
  dedupeMap.forEach((entry) => {
    const confidence = getScoreConfidence(entry.score);
    if (!confidence) {
      excludedCount++;
      return;
    }
    items.push({
      id: makeItemId(entry.dedupeKey, pageUrl),
      businessName: entry.businessName,
      profileUrl: entry.profileUrl,
      dedupeKey: entry.dedupeKey,
      sourcePageUrl: entry.sourcePageUrl,
      detectionMethod: entry.detectionMethod,
      confidenceLevel: confidence,
      extractionStatus: entry.extractionStatus,
      score: entry.score,
      discoveredAt: now,
    });
  });

  items.sort((a, b) => b.score - a.score);

  return {
    items,
    totalDiscovered,
    excludedCount,
    nextPaginationUrls: Array.from(nextPaginationSet).slice(0, 20),
    subcategoryUrls: Array.from(subcategorySet).slice(0, 30),
    isThinSpa,
    strictMatchCount: strictList.length,
  };
}

function hasIdParam(search: string): boolean {
  if (!search) return false;
  const params = new URLSearchParams(search);
  let found = false;
  params.forEach((_, key) => {
    if (ID_PARAM_KEYS.has(key.toLowerCase())) {
      found = true;
    }
  });
  return found;
}

function decodeDdgRedirect(href: string): string {
  try {
    if (href.includes('duckduckgo.com/l/') || href.startsWith('//duckduckgo.com/l/')) {
      const full = href.startsWith('//') ? `https:${href}` : href;
      const parsed = new URL(full);
      const uddg = parsed.searchParams.get('uddg');
      if (uddg) return uddg;
    }
  } catch {
    // ignore
  }
  return href;
}

/**
 * Stage 4: Public Search Index Fallback (DuckDuckGo HTML + Bing HTML)
 * Triggers ONLY when Stages 1–3 are hard-blocked or yield 0 items.
 * Never bypasses CAPTCHAs.
 */
async function stage4SearchIndexFallback(
  targetPageUrl: string,
): Promise<HunterItem[]> {
  const targetNorm = normalizeBusinessProfileUrl(targetPageUrl);
  if (!targetNorm) return [];

  const targetHost = targetNorm.registrableHost;
  const pathPart = targetNorm.pathname !== '/' ? targetNorm.pathname.replace(/\/$/, '') : '';
  const queries = pathPart
    ? [`site:${targetHost}${pathPart}`, `site:${targetHost}`]
    : [`site:${targetHost}`];

  const found = new Map<string, HunterItem>();
  const now = Date.now();

  for (const query of queries) {
    // 1. DuckDuckGo HTML
    try {
      const ddgUrl = new URL(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`);
      const res = await singleHttpRequest(ddgUrl, '', 10000);
      const html = decompressBuffer(
        res.body,
        typeof res.headers['content-encoding'] === 'string'
          ? res.headers['content-encoding']
          : undefined,
      ).toString('utf8');

      // Respect CAPTCHA/bot challenges — stop cleanly
      if (!/captcha|anomaly\.js|please confirm/i.test(html)) {
        const $ = cheerio.load(html);
        $('a.result__a, .result__title a').each((_, el) => {
          const rawHref = $(el).attr('href') || '';
          const decodedHref = decodeDdgRedirect(rawHref);
          const norm = normalizeBusinessProfileUrl(decodedHref);
          if (!norm) return;
          if (norm.registrableHost !== targetHost) return;
          if (norm.dedupeKey === targetNorm.dedupeKey) return;
          if (isExcludedUrl(norm.pathname, norm.search)) return;

          const title = cleanText($(el).text()).split(/\s[-|—]\s/)[0]?.trim() || humanizeSlug(norm.pathname);
          if (!found.has(norm.dedupeKey)) {
            const score = PROFILE_PATH_HINTS.test(norm.pathname) ? 54 : 38;
            found.set(norm.dedupeKey, {
              id: makeItemId(norm.dedupeKey, targetPageUrl),
              businessName: title || 'Not Detected',
              profileUrl: norm.normalizedUrl,
              dedupeKey: norm.dedupeKey,
              sourcePageUrl: targetPageUrl,
              detectionMethod: 'Search Index Fallback',
              confidenceLevel: getScoreConfidence(score) || 'Medium',
              extractionStatus: 'Indexed (DuckDuckGo HTML)',
              score,
              discoveredAt: now,
            });
          }
        });
      }
    } catch {
      // gracefully continue to Bing
    }

    // 2. Bing HTML
    if (found.size < 10) {
      try {
        const bingUrl = new URL(`https://www.bing.com/search?q=${encodeURIComponent(query)}`);
        const res = await singleHttpRequest(bingUrl, '', 10000);
        const html = decompressBuffer(
          res.body,
          typeof res.headers['content-encoding'] === 'string'
            ? res.headers['content-encoding']
            : undefined,
        ).toString('utf8');

        if (!/captcha|challenge|verify you are human/i.test(html)) {
          const $ = cheerio.load(html);
          $('li.b_algo h2 a').each((_, el) => {
            const rawHref = $(el).attr('href') || '';
            const norm = normalizeBusinessProfileUrl(rawHref);
            if (!norm) return;
            if (norm.registrableHost !== targetHost) return;
            if (norm.dedupeKey === targetNorm.dedupeKey) return;
            if (isExcludedUrl(norm.pathname, norm.search)) return;

            const title = cleanText($(el).text()).split(/\s[-|—]\s/)[0]?.trim() || humanizeSlug(norm.pathname);
            if (!found.has(norm.dedupeKey)) {
              const score = PROFILE_PATH_HINTS.test(norm.pathname) ? 54 : 38;
              found.set(norm.dedupeKey, {
                id: makeItemId(norm.dedupeKey, targetPageUrl),
                businessName: title || 'Not Detected',
                profileUrl: norm.normalizedUrl,
                dedupeKey: norm.dedupeKey,
                sourcePageUrl: targetPageUrl,
                detectionMethod: 'Search Index Fallback',
                confidenceLevel: getScoreConfidence(score) || 'Medium',
                extractionStatus: 'Indexed (Bing HTML)',
                score,
                discoveredAt: now,
              });
            }
          });
        }
      } catch {
        // gracefully finish
      }
    }

    if (found.size >= 15) break;
  }

  return Array.from(found.values()).slice(0, 40);
}

/**
 * Full 4-Stage Pipeline entry point for POST /api/business-link-hunter-page
 */
export async function runBusinessLinkHunterPage(input: {
  url: string;
  includeSubcategories: boolean;
  includeExternalCardSites: boolean;
}): Promise<HunterPageResponse> {
  const normalizedInput = normalizeBusinessProfileUrl(input.url);
  if (!normalizedInput) {
    return {
      ok: false,
      failed: true,
      pageUrl: String(input.url || ''),
      reason: 'Invalid or restricted URL. Only public http/https URLs are permitted.',
      items: [],
      totalDiscovered: 0,
      excludedCount: 0,
      nextPaginationUrls: [],
      subcategoryUrls: [],
    };
  }

  const targetUrl = normalizedInput.normalizedUrl;

  // Stage 1: Direct HTTP fetch
  const fetchRes = await stage1FetchHtml(targetUrl);

  // If Stage 1 completely failed with network/SSRF error
  if (!fetchRes.ok && !fetchRes.isBlocked) {
    // Only invoke Stage 4 if it's a reachable public host that timed out/rejected (never bypass SSRF blocks!)
    const isSecurityBlock = /blocked|restricted|private|loopback|unsupported/i.test(fetchRes.error || '');
    if (!isSecurityBlock) {
      const fallbackItems = await stage4SearchIndexFallback(targetUrl);
      if (fallbackItems.length > 0) {
        return {
          ok: true,
          pageUrl: targetUrl,
          stageUsed: 'Stage 4 (Search Index Fallback)',
          reason: `${fetchRes.error || 'Fetch failed'} — recovered via Search Index Fallback`,
          items: fallbackItems,
          totalDiscovered: fallbackItems.length,
          excludedCount: 0,
          nextPaginationUrls: [],
          subcategoryUrls: [],
        };
      }
    }
    return {
      ok: false,
      failed: true,
      pageUrl: targetUrl,
      reason: fetchRes.error || 'Unable to fetch page',
      items: [],
      totalDiscovered: 0,
      excludedCount: 0,
      nextPaginationUrls: [],
      subcategoryUrls: [],
    };
  }

  // Stage 2 & Stage 3: Always parse Stage 1 HTML first
  let extraction = {
    items: [] as HunterItem[],
    totalDiscovered: 0,
    excludedCount: 0,
    nextPaginationUrls: [] as string[],
    subcategoryUrls: [] as string[],
    isThinSpa: false,
    strictMatchCount: 0,
  };

  if (fetchRes.html && !fetchRes.isBlocked) {
    extraction = stage3ExtractFromHtml(fetchRes.html, fetchRes.finalUrl || targetUrl, {
      includeSubcategories: input.includeSubcategories,
      includeExternalCardSites: input.includeExternalCardSites,
    });
  }

  const needsDynamicOrFallback =
    Boolean(fetchRes.isBlocked) ||
    extraction.isThinSpa ||
    extraction.items.length < 2;

  if (!needsDynamicOrFallback || extraction.items.length >= 2) {
    return {
      ok: true,
      pageUrl: fetchRes.finalUrl || targetUrl,
      stageUsed: 'Stage 3 (Multi-Signal DOM)',
      items: extraction.items,
      totalDiscovered: extraction.totalDiscovered,
      excludedCount: extraction.excludedCount,
      nextPaginationUrls: extraction.nextPaginationUrls,
      subcategoryUrls: extraction.subcategoryUrls,
    };
  }

  // Stage 4: Search Index Fallback (triggers only when blocked or 0 items yielded)
  if (fetchRes.isBlocked || extraction.items.length === 0) {
    const fallbackItems = await stage4SearchIndexFallback(fetchRes.finalUrl || targetUrl);
    if (fallbackItems.length > 0) {
      return {
        ok: true,
        pageUrl: fetchRes.finalUrl || targetUrl,
        stageUsed: 'Stage 4 (Search Index Fallback)',
        reason: fetchRes.isBlocked
          ? `${fetchRes.blockedReason || 'Blocked by site'} — recovered via Search Index Fallback`
          : extraction.isThinSpa
            ? 'Thin SPA shell detected — recovered via Search Index Fallback'
            : 'No direct links found — recovered via Search Index Fallback',
        items: fallbackItems,
        totalDiscovered: extraction.totalDiscovered + fallbackItems.length,
        excludedCount: extraction.excludedCount,
        nextPaginationUrls: extraction.nextPaginationUrls,
        subcategoryUrls: extraction.subcategoryUrls,
      };
    }
  }

  // If Stage 1 was hard-blocked and Stage 4 yielded nothing, report failure clearly
  if (fetchRes.isBlocked && extraction.items.length === 0) {
    return {
      ok: false,
      failed: true,
      pageUrl: fetchRes.finalUrl || targetUrl,
      reason: `${fetchRes.blockedReason || 'Site restricted automated access'}. Try the Chrome Extension on the live rendered tab.`,
      items: [],
      totalDiscovered: extraction.totalDiscovered,
      excludedCount: extraction.excludedCount,
      nextPaginationUrls: [],
      subcategoryUrls: [],
    };
  }

  return {
    ok: true,
    pageUrl: fetchRes.finalUrl || targetUrl,
    stageUsed: extraction.isThinSpa
      ? 'Stage 2 (SPA Shell Check)'
      : 'Stage 1 (Direct HTTP)',
    reason: extraction.isThinSpa
      ? 'Page appears to be a JS-rendered SPA shell. Use the Chrome Extension to extract from the rendered tab DOM.'
      : undefined,
    items: extraction.items,
    totalDiscovered: extraction.totalDiscovered,
    excludedCount: extraction.excludedCount,
    nextPaginationUrls: extraction.nextPaginationUrls,
    subcategoryUrls: extraction.subcategoryUrls,
  };
}
