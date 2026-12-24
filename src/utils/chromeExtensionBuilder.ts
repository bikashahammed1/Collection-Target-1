import JSZip from 'jszip';
import { getAndroidProjectFiles } from './androidProjectBundle.ts';

export const AUTHOR_NAME = 'Bikash Ahammed';
export const AUTHOR_LINKEDIN = 'https://www.linkedin.com/in/bikash-ahammed-b351b7443';

export interface ExtensionFileEntry {
  path: string;
  language: string;
  description: string;
  content: string;
}

const MANIFEST_JSON = JSON.stringify(
  {
    manifest_version: 3,
    name: 'Directory Profile URL Collector',
    short_name: 'Link Hunter',
    version: '1.0.0',
    description:
      'Standalone Business Link Hunter — extract, score, deduplicate, and export business profile URLs from public directories. © 2026 Bikash Ahammed.',
    author: 'Bikash Ahammed (https://www.linkedin.com/in/bikash-ahammed-b351b7443)',
    permissions: [
      'activeTab',
      'scripting',
      'storage',
      'downloads',
      'clipboardWrite',
      'tabs',
    ],
    host_permissions: ['http://*/*', 'https://*/*'],
    action: {
      default_popup: 'popup.html',
      default_title: 'Directory Profile URL Collector',
      default_icon: {
        '16': 'icons/icon16.png',
        '48': 'icons/icon48.png',
        '128': 'icons/icon128.png',
      },
    },
    icons: {
      '16': 'icons/icon16.png',
      '48': 'icons/icon48.png',
      '128': 'icons/icon128.png',
    },
    background: {
      service_worker: 'background.js',
    },
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'self';",
    },
  },
  null,
  2,
);

const URL_ENGINE_JS = `/**
 * Shared URL Engine — Directory Profile URL Collector Chrome Extension
 * Copyright © 2026 Bikash Ahammed. All Rights Reserved.
 * LinkedIn: https://www.linkedin.com/in/bikash-ahammed-b351b7443
 */
(function (global) {
  const TRACKING_PREFIXES = ['utm_', 'pk_', 'hsa_', 'mtm_', 'mc_', 'ga_'];
  const TRACKING_PARAMS = new Set([
    'fbclid', 'gclid', 'gclsrc', 'dclid', 'wbraid', 'gbraid', 'msclkid', 'yclid',
    'igshid', 'ref', 'ref_src', 'ref_url', 'referrer', 'trk', 'trkinfo',
    'tracking', 'trackingid', '_ga', '_gl', '_hsenc', '_hsmi', '_openstat',
    'mkt_tok', 'spm', 'si', 'srsltid', 'ved', 'ei', 'usg', 'sa', 'source',
    'campaign', 'medium', 'term', 'content', 'aff', 'affiliate', 'share',
    'from', 'sessionid', 'jsessionid', 'phpsessid', 'sid', 'cid'
  ]);
  const MULTI_PART_TLDS = new Set([
    'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'net.uk', 'me.uk', 'com.au', 'net.au',
    'org.au', 'edu.au', 'gov.au', 'co.nz', 'net.nz', 'org.nz', 'co.in', 'net.in',
    'org.in', 'com.bd', 'net.bd', 'org.bd', 'edu.bd', 'gov.bd', 'com.br', 'net.br',
    'org.br', 'co.jp', 'ne.jp', 'or.jp', 'co.za', 'com.sg', 'com.my', 'com.hk',
    'com.tw', 'com.pk', 'com.ng', 'com.eg', 'com.tr', 'com.mx', 'com.ar', 'co.id',
    'co.kr', 'co.il', 'co.ke', 'com.ph', 'com.vn', 'com.ua', 'com.sa', 'com.ae'
  ]);

  function isPrivateHost(hostname) {
    const h = String(hostname || '').toLowerCase().replace(/^\\[|\\]$/g, '');
    if (!h) return true;
    if (
      h === 'localhost' ||
      h === 'localhost.localdomain' ||
      h.endsWith('.localhost') ||
      h.endsWith('.local') ||
      h.endsWith('.internal')
    ) return true;
    if (h === '::1' || h === '::' || h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80:')) return true;
    const m = h.match(/^(\\d{1,3})\\.(\\d{1,3})\\.(\\d{1,3})\\.(\\d{1,3})$/);
    if (m) {
      const a = Number(m[1]), b = Number(m[2]);
      if (a === 0 || a === 10 || a === 127 || a >= 224) return true;
      if (a === 169 && b === 254) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
      if (a === 192 && b === 168) return true;
      if (a === 100 && b >= 64 && b <= 127) return true;
    }
    return false;
  }

  function getRegistrableHost(hostname) {
    const clean = String(hostname || '').toLowerCase().replace(/^www\\./, '').replace(/\\.+$/, '');
    if (!clean) return '';
    const parts = clean.split('.').filter(Boolean);
    if (parts.length <= 2) return parts.join('.');
    const lastTwo = parts[parts.length - 2] + '.' + parts[parts.length - 1];
    if (MULTI_PART_TLDS.has(lastTwo) && parts.length >= 3) {
      return parts[parts.length - 3] + '.' + lastTwo;
    }
    return lastTwo;
  }

  function normalizeBusinessProfileUrl(rawUrl, baseUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    let c = rawUrl.trim();
    if (!c) return null;
    const low = c.toLowerCase();
    if (
      low.startsWith('javascript:') || low.startsWith('mailto:') ||
      low.startsWith('tel:') || low.startsWith('sms:') ||
      low.startsWith('data:') || low.startsWith('blob:') ||
      low.startsWith('file:') || low.startsWith('#')
    ) return null;

    if (c.startsWith('//')) {
      c = 'https:' + c;
    } else if (!baseUrl && !/^https?:\\/\\//i.test(c)) {
      if (/^[a-z0-9.-]+\\.[a-z]{2,}(\\/|\\?|#|$)/i.test(c)) c = 'https://' + c;
      else return null;
    }

    let parsed;
    try {
      parsed = baseUrl ? new URL(c, baseUrl) : new URL(c);
    } catch {
      return null;
    }

    const protocol = parsed.protocol.toLowerCase();
    if (protocol !== 'http:' && protocol !== 'https:') return null;
    const hostname = parsed.hostname.toLowerCase().replace(/\\.+$/, '');
    if (!hostname.includes('.') || isPrivateHost(hostname)) return null;

    parsed.username = '';
    parsed.password = '';
    let port = parsed.port;
    if ((protocol === 'http:' && port === '80') || (protocol === 'https:' && port === '443')) {
      port = '';
    }

    const kept = [];
    parsed.searchParams.forEach((v, k) => {
      const lk = k.toLowerCase();
      if (TRACKING_PARAMS.has(lk)) return;
      if (TRACKING_PREFIXES.some((p) => lk.startsWith(p))) return;
      kept.push([k, v]);
    });
    kept.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
    const sp = new URLSearchParams();
    kept.forEach(([k, v]) => sp.append(k, v));
    const searchStr = sp.toString();
    const search = searchStr ? '?' + searchStr : '';

    let pathname = parsed.pathname.replace(/\\/{2,}/g, '/');
    if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
    if (!pathname) pathname = '/';

    const portPart = port ? ':' + port : '';
    const normalizedUrl = protocol + '//' + hostname + portPart + pathname + search;
    const dedupeKey = protocol + '//' + hostname.replace(/^www\\./, '') + portPart + pathname.toLowerCase() + search;

    return {
      normalizedUrl,
      dedupeKey,
      hostname,
      registrableHost: getRegistrableHost(hostname),
      pathname,
      search
    };
  }

  function parseBulkUrls(input) {
    const tokens = String(input || '').split(/[\\r\\n,\\t]+/).map((t) => t.trim()).filter(Boolean);
    const seen = new Set();
    const out = [];
    for (const t of tokens) {
      const n = normalizeBusinessProfileUrl(t);
      if (n && !seen.has(n.dedupeKey)) {
        seen.add(n.dedupeKey);
        out.push(n.normalizedUrl);
      }
    }
    return out;
  }

  global.UrlEngine = {
    normalizeBusinessProfileUrl,
    getRegistrableHost,
    parseBulkUrls,
    isPrivateHost
  };
})(typeof self !== 'undefined' ? self : window);
`;

const CONTENT_EXTRACTOR_JS = `/**
 * Stage 3 Live DOM Extractor (runs directly inside real Chrome tabs — no API key needed)
 * Copyright © 2026 Bikash Ahammed. All Rights Reserved.
 */
function runDomExtraction(options) {
  const includeSubcategories = Boolean(options && options.includeSubcategories);
  const includeExternalCardSites = Boolean(options && options.includeExternalCardSites);
  const pageUrl = window.location.href;

  const SCHEMA_TYPES = new Set([
    'localbusiness','organization','corporation','store','restaurant','foodestablishment',
    'hotel','lodgingbusiness','medicalbusiness','physician','dentist','legalservice',
    'attorney','financialservice','realestateagent','autorepair','automotivebusiness',
    'homeandconstructionbusiness','professionalservice','healthandbeautybusiness',
    'sportsactivitylocation','touristattraction','educationalorganization'
  ]);
  const SOCIAL_HOSTS = new Set([
    't.co','lnkd.in','wa.me','t.me','bit.ly','tinyurl.com','goo.gl','ow.ly','rb.gy',
    'google.com','bing.com','duckduckgo.com','wikipedia.org'
  ]);
  const SOCIAL_PROFILE_HOSTS = new Set([
    'facebook.com','fb.com','instagram.com','twitter.com','x.com','linkedin.com',
    'youtube.com','youtu.be','tiktok.com','pinterest.com','reddit.com','snapchat.com',
    'whatsapp.com','discord.com','github.com','medium.com','vimeo.com','flickr.com','yelp.com'
  ]);
  const STATIC_EXT = /\\.(pdf|jpe?g|png|gif|webp|svg|ico|mp4|webm|mp3|zip|rar|7z|tar|gz|exe|apk|css|js|json|xml|txt|csv|xlsx?|docx?|woff2?|ttf)(\\?|$)/i;
  const EXCLUDED_PATHS = /(^|\\\/)(cdn-cgi|login|signin|logout|register|signup|account|auth|privacy|terms|legal|cookie|about|about-us|contact|contact-us|support|help|faq|blog|news|press|articles|careers|jobs|pricing|advertise|search|filter|cart|checkout|sitemap|wp-admin|api)(\\/|$|-)/i;
  const GENERIC_CTA = new Set([
    'read more','learn more','click here','view more','see more','show more','view all',
    'see all','more info','details','website','visit website','home','back','next','prev',
    'previous','login','log in','sign in','sign up','register','contact','about','privacy',
    'terms','menu','close','share','save','call','email','directions','reviews','book now'
  ]);
  const PROFILE_HINTS = /\\/(company|companies|business|businesses|biz|listing|listings|profile|profiles|place|places|vendor|vendors|clinic|doctor|lawyer|firm|store|shop|member|provider|agency|directory|org|brand|partner|supplier|dealer|location|restaurant|hotel|p|b)\\//i;
  const ID_KEYS = new Set(['id','bid','businessid','company','companyid','listing','listingid','store','storeid','pid','profile','member','vendor','org','place']);
  const CARD_CLS = /\\b(card|listing|item|result|entry|business|company|profile|vendor|directory|provider|member|merchant|dealer|clinic|store|shop|place|venue|grid-item)\\b/i;
  const BIZ_KW = /\\b(llc|inc|ltd|corp|company|business|services|solutions|clinic|dental|law|legal|firm|agency|studio|salon|hotel|restaurant|cafe|auto|repair|plumbing|consulting|group|partners|center|hospital|pharmacy|realty|store|shop|enterprise|tech|digital|design)\\b/i;
  const SUBCAT_RE = /\\/(category|categories|cat|industry|industries|sector|browse|tag|topic|specialty|service|services|location|city|state|region)\\//i;
  const TRACKING_PARAMS = new Set(['fbclid','gclid','msclkid','ref','trk','_ga','_gl','igshid','spm','source','si','ved','ei']);

  function getRegHost(h) {
    const clean = String(h || '').toLowerCase().replace(/^www\\./, '');
    const parts = clean.split('.').filter(Boolean);
    if (parts.length <= 2) return parts.join('.');
    const lastTwo = parts[parts.length - 2] + '.' + parts[parts.length - 1];
    const multi = ['co.uk','com.au','org.uk','co.in','com.bd','com.br','co.nz','co.jp','co.za'];
    if (multi.includes(lastTwo) && parts.length >= 3) return parts[parts.length - 3] + '.' + lastTwo;
    return lastTwo;
  }

  function normUrl(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    if (/^(javascript|mailto|tel|sms|data|blob|file):|#/i.test(s)) return null;
    let u;
    try { u = new URL(s, pageUrl); } catch { return null; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    const h = u.hostname.toLowerCase();
    if (h === 'localhost' || h.endsWith('.local') || /^127\\.|^10\\.|^192\\.168\\.|^169\\.254\\./.test(h)) return null;
    u.hash = '';
    const kept = [];
    u.searchParams.forEach((v, k) => {
      const lk = k.toLowerCase();
      if (lk.startsWith('utm_') || TRACKING_PARAMS.has(lk)) return;
      kept.push([k, v]);
    });
    kept.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
    const sp = new URLSearchParams();
    kept.forEach(([k, v]) => sp.append(k, v));
    const search = sp.toString() ? '?' + sp.toString() : '';
    let pathname = u.pathname.replace(/\\/{2,}/g, '/');
    if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
    const portPart = ((u.protocol === 'http:' && u.port === '80') || (u.protocol === 'https:' && u.port === '443') || !u.port) ? '' : ':' + u.port;
    const normalizedUrl = u.protocol + '//' + h + portPart + pathname + search;
    const dedupeKey = u.protocol + '//' + h.replace(/^www\\./, '') + portPart + pathname.toLowerCase() + search;
    return { normalizedUrl, dedupeKey, hostname: h, regHost: getRegHost(h), pathname, search };
  }

  function cleanText(t) { return String(t || '').replace(/\\s+/g, ' ').trim(); }
  function humanSlug(p) {
    const segs = p.split('/').filter(Boolean);
    if (!segs.length) return 'Not Detected';
    let last = segs[segs.length - 1];
    if (/^\\d+$/.test(last) && segs.length > 1) last = segs[segs.length - 2];
    try { last = decodeURIComponent(last); } catch {}
    last = last.replace(/\\.(html?|php|aspx?)$/i, '').replace(/[-_]+/g, ' ').trim();
    if (!last || last.length < 2) return 'Not Detected';
    return last.split(' ').slice(0, 7).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
  function hasIdParam(search) {
    let ok = false;
    new URLSearchParams(search).forEach((_, k) => { if (ID_KEYS.has(k.toLowerCase())) ok = true; });
    return ok;
  }

  const baseNorm = normUrl(pageUrl);
  const baseHost = baseNorm ? baseNorm.regHost : '';
  const basePath = baseNorm ? baseNorm.pathname.replace(/\\/$/, '') : '';
  const baseDedupe = baseNorm ? baseNorm.dedupeKey : '';

  // Repeating card class frequency
  const classFreq = new Map();
  document.querySelectorAll('main div[class], main article[class], main li[class], section div[class], section article[class], body div[class]').forEach((el) => {
    const cls = el.getAttribute('class') || '';
    cls.split(/\\s+/).forEach((t) => {
      if (t.length >= 3 && t.length <= 40) classFreq.set(t, (classFreq.get(t) || 0) + 1);
    });
  });
  const repeatingClasses = new Set();
  classFreq.forEach((cnt, cls) => {
    if (cnt >= 2 && (CARD_CLS.test(cls) || cnt >= 3)) repeatingClasses.add(cls);
  });

  const candidates = [];
  const nextPaginationUrls = new Set();
  const subcategoryUrls = new Set();
  let totalDiscovered = 0;
  let excludedCount = 0;

  // Pagination <link rel="next">
  document.querySelectorAll('link[rel="next"][href]').forEach((el) => {
    const n = normUrl(el.getAttribute('href'));
    if (n && n.regHost === baseHost && n.dedupeKey !== baseDedupe) nextPaginationUrls.add(n.normalizedUrl);
  });

  // JSON-LD recursive extraction
  function walkJsonLd(node, depth) {
    if (!node || depth > 8) return;
    if (Array.isArray(node)) { node.forEach((x) => walkJsonLd(x, depth + 1)); return; }
    if (typeof node !== 'object') return;
    const rawT = node['@type'];
    const types = Array.isArray(rawT) ? rawT : (typeof rawT === 'string' ? [rawT] : []);
    const matched = types.map((t) => String(t).toLowerCase().replace(/^https?:\\/\\/schema\\.org\\//, '')).find((t) => SCHEMA_TYPES.has(t));
    if (matched && (node.url || node['@id'])) {
      totalDiscovered++;
      const n = normUrl(node.url || node['@id']);
      if (n && n.dedupeKey !== baseDedupe && !SOCIAL_HOSTS.has(n.regHost) && !STATIC_EXT.test(n.pathname) && !EXCLUDED_PATHS.test(n.pathname)) {
        const same = n.regHost === baseHost;
        if (same || includeExternalCardSites) {
          const name = cleanText(node.name || node.legalName) || humanSlug(n.pathname);
          let score = 38 + (name !== 'Not Detected' ? 12 : 0) + (PROFILE_HINTS.test(n.pathname) ? 22 : 0);
          if (n.pathname.split('/').filter(Boolean).length >= 2) score += 10;
          if (basePath.length > 1 && n.pathname.startsWith(basePath + '/')) score += 32;
          if (BIZ_KW.test(name)) score += 8;
          candidates.push({
            businessName: name,
            profileUrl: n.normalizedUrl,
            dedupeKey: n.dedupeKey,
            sourcePageUrl: pageUrl,
            detectionMethod: 'JSON-LD (' + matched + ')',
            score,
            extractionStatus: 'Verified (Live Tab JSON-LD)',
            bucket: same ? 'strict' : 'external'
          });
        } else { excludedCount++; }
      } else { excludedCount++; }
    }
    if (node['@graph']) walkJsonLd(node['@graph'], depth + 1);
    if (node.mainEntity) walkJsonLd(node.mainEntity, depth + 1);
    if (Array.isArray(node.itemListElement)) {
      node.itemListElement.forEach((it) => walkJsonLd(it && it.item ? it.item : it, depth + 1));
    }
  }
  document.querySelectorAll('script[type="application/ld+json"]').forEach((sc) => {
    try { walkJsonLd(JSON.parse(sc.textContent || ''), 0); } catch {}
  });

  // Anchors & card data attributes
  document.querySelectorAll('a[href], [data-href], [data-url], [data-link]').forEach((el) => {
    const rawHref = el.getAttribute('href') || el.getAttribute('data-href') || el.getAttribute('data-url') || el.getAttribute('data-link') || '';
    if (!rawHref) return;
    totalDiscovered++;
    const n = normUrl(rawHref);
    if (!n || n.dedupeKey === baseDedupe) { excludedCount++; return; }

    const rel = (el.getAttribute('rel') || '').toLowerCase();
    const aria = (el.getAttribute('aria-label') || '').toLowerCase();
    const txt = cleanText(el.textContent);
    const lowTxt = txt.toLowerCase();

    if (n.regHost === baseHost && (rel.includes('next') || /\\bnext\\b|›|»/.test(aria) || lowTxt === 'next' || lowTxt === 'next page' || lowTxt === '›' || lowTxt === '»')) {
      nextPaginationUrls.add(n.normalizedUrl);
      return;
    }

    if (SOCIAL_HOSTS.has(n.regHost) || STATIC_EXT.test(n.pathname + n.search) || EXCLUDED_PATHS.test(n.pathname)) {
      excludedCount++;
      return;
    }

    const inChrome = Boolean(el.closest('header, footer, nav, [role="navigation"], .navbar, .footer, .pagination, .breadcrumbs'));
    const same = n.regHost === baseHost;
    if (includeSubcategories && same && SUBCAT_RE.test(n.pathname) && subcategoryUrls.size < 40) {
      subcategoryUrls.add(n.normalizedUrl);
    }
    if (inChrome) { excludedCount++; return; }

    const titleAttr = cleanText(el.getAttribute('title'));
    if (GENERIC_CTA.has(lowTxt.replace(/[^\\w\\s]/g, '').trim()) && !aria && !titleAttr) {
      excludedCount++;
      return;
    }

    const card = el.closest('article, li, tr, [itemtype], [class*="card"], [class*="listing"], [class*="item"], [class*="result"], [class*="business"], [class*="company"]');
    const cardClass = card ? (card.getAttribute('class') || '') : '';
    const cardText = card ? cleanText(card.textContent).slice(0, 500) : '';
    const hasCardCls = CARD_CLS.test(cardClass);
    const inRepCard = cardClass.split(/\\s+/).some((cls) => repeatingClasses.has(cls));
    const hasSignals = card && (Boolean(card.querySelector('a[href^="tel:"], [itemprop="telephone"], [itemprop="address"], [class*="phone"], [class*="rating"]')) || /\\+?\\d[\\d\\s().-]{7,}\\d|★/.test(cardText));

    const headingEl = card ? card.querySelector('[itemprop="name"], h1, h2, h3, h4') : null;
    let name = '';
    if (txt && !GENERIC_CTA.has(lowTxt) && txt.length >= 2 && txt.length <= 120) name = txt;
    else if (aria && aria.length <= 120) name = cleanText(el.getAttribute('aria-label'));
    else if (titleAttr && titleAttr.length <= 120) name = titleAttr;
    else if (headingEl && cleanText(headingEl.textContent).length >= 2) name = cleanText(headingEl.textContent).slice(0, 120);
    else name = humanSlug(n.pathname);

    const segs = n.pathname.split('/').filter(Boolean);
    const profileHint = PROFILE_HINTS.test(n.pathname);
    const idFlag = hasIdParam(n.search);
    const childDir = same && basePath.length > 1 && n.pathname.toLowerCase().startsWith(basePath.toLowerCase() + '/');

    let score = 0;
    const sigs = [];
    if (inRepCard) { score += 28; sigs.push('Repeating Card'); }
    if (childDir) { score += 32; sigs.push('Directory Child'); }
    if (hasSignals) { score += 20; sigs.push('Card Signals'); }
    if (profileHint) { score += 22; sigs.push('Profile Path'); }
    if (idFlag) { score += 18; sigs.push('ID Param'); }
    if (segs.length >= 2) score += 10;
    if (name !== 'Not Detected') score += 12;
    if (hasCardCls) score += 10;
    if (BIZ_KW.test(name) || BIZ_KW.test(cardText)) score += 8;
    if (segs.length === 1 && !profileHint && !idFlag && !hasSignals && !inRepCard && !childDir) score -= 22;

    if (same) {
      if (score >= 22) {
        candidates.push({
          businessName: name, profileUrl: n.normalizedUrl, dedupeKey: n.dedupeKey,
          sourcePageUrl: pageUrl,
          detectionMethod: sigs.length ? 'DOM (' + sigs.slice(0, 2).join(' + ') + ')' : 'Live Tab Anchor',
          score, extractionStatus: 'Extracted (Live Chrome Tab)', bucket: 'strict'
        });
      } else if (name !== 'Not Detected') {
        candidates.push({
          businessName: name, profileUrl: n.normalizedUrl, dedupeKey: n.dedupeKey,
          sourcePageUrl: pageUrl, detectionMethod: 'General Site Fallback',
          score: 22, extractionStatus: 'Fallback (General Link)', bucket: 'general'
        });
      } else { excludedCount++; }
    } else if (
      (includeExternalCardSites && (inRepCard || hasCardCls || hasSignals || name !== 'Not Detected')) ||
      (SOCIAL_PROFILE_HOSTS.has(n.regHost) && name !== 'Not Detected' && (inRepCard || hasCardCls || hasSignals))
    ) {
      candidates.push({
        businessName: name, profileUrl: n.normalizedUrl, dedupeKey: n.dedupeKey,
        sourcePageUrl: pageUrl,
        detectionMethod: SOCIAL_PROFILE_HOSTS.has(n.regHost) ? 'Social Media Profile' : 'External Card Website',
        score: Math.max(score, SOCIAL_PROFILE_HOSTS.has(n.regHost) ? 48 : 26),
        extractionStatus: SOCIAL_PROFILE_HOSTS.has(n.regHost) ? 'Extracted (Social Profile)' : 'Extracted (External Card)',
        bucket: 'external'
      });
    } else { excludedCount++; }
  });

  const strict = candidates.filter((c) => c.bucket === 'strict');
  const external = candidates.filter((c) => c.bucket === 'external');
  const general = candidates.filter((c) => c.bucket === 'general');
  let chosen = strict.length > 0
    ? (includeExternalCardSites ? strict.concat(external) : strict)
    : (includeExternalCardSites && external.length > 0 ? external : general.slice(0, 60));

  const map = new Map();
  chosen.forEach((c) => {
    const ex = map.get(c.dedupeKey);
    if (!ex || c.score > ex.score) {
      const bestName = ex && ex.businessName !== 'Not Detected' && ex.businessName.length > c.businessName.length
        ? ex.businessName : c.businessName;
      map.set(c.dedupeKey, Object.assign({}, c, { businessName: bestName }));
    }
  });

  const items = [];
  map.forEach((c) => {
    if (c.score < 22) return;
    const confidenceLevel = c.score >= 60 ? 'High' : c.score >= 36 ? 'Medium' : 'Low';
    items.push({
      id: btoa(unescape(encodeURIComponent(c.dedupeKey))).slice(0, 12).replace(/[^a-zA-Z0-9]/g, ''),
      businessName: c.businessName,
      profileUrl: c.profileUrl,
      dedupeKey: c.dedupeKey,
      sourcePageUrl: c.sourcePageUrl,
      detectionMethod: c.detectionMethod,
      confidenceLevel,
      extractionStatus: c.extractionStatus,
      score: c.score
    });
  });
  items.sort((a, b) => b.score - a.score);

  return {
    ok: true,
    pageUrl,
    items,
    totalDiscovered,
    excludedCount,
    nextPaginationUrls: Array.from(nextPaginationUrls).slice(0, 20),
    subcategoryUrls: Array.from(subcategoryUrls).slice(0, 30)
  };
}
`;

const BACKGROUND_JS = `/**
 * Background Service Worker — Directory Profile URL Collector (MV3)
 * Zero API key required. Runs live extraction directly inside Chrome!
 * Copyright © 2026 Bikash Ahammed. All Rights Reserved.
 * https://www.linkedin.com/in/bikash-ahammed-b351b7443
 */
importScripts('url-engine.js');

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'OPEN_DASHBOARD') {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
    sendResponse({ ok: true });
    return true;
  }

  if (message.type === 'EXTRACT_URL_VIA_TAB') {
    extractUrlInBackgroundTab(message.payload)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({
        ok: false,
        failed: true,
        pageUrl: message.payload && message.payload.url,
        reason: err && err.message ? err.message : 'Tab extraction failed',
        items: [],
        totalDiscovered: 0,
        excludedCount: 0,
        nextPaginationUrls: [],
        subcategoryUrls: []
      }));
    return true; // keep channel open for async response
  }

  if (message.type === 'SEARCH_INDEX_FALLBACK') {
    runSearchFallback(message.payload && message.payload.url)
      .then((items) => sendResponse({ ok: true, items }))
      .catch(() => sendResponse({ ok: false, items: [] }));
    return true;
  }
});

async function extractUrlInBackgroundTab({ url, includeSubcategories, includeExternalCardSites }) {
  const norm = self.UrlEngine.normalizeBusinessProfileUrl(url);
  if (!norm) {
    return {
      ok: false, failed: true, pageUrl: url,
      reason: 'Invalid or restricted URL (only public http/https URLs allowed)',
      items: [], totalDiscovered: 0, excludedCount: 0,
      nextPaginationUrls: [], subcategoryUrls: []
    };
  }

  const tab = await chrome.tabs.create({ url: norm.normalizedUrl, active: false });
  try {
    await waitForTabComplete(tab.id, 18000);
    // Gentle scroll to trigger lazy-loaded directory cards (Stage 2)
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        window.scrollTo(0, document.body.scrollHeight * 0.45);
        setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 600);
      }
    });
    await new Promise((r) => setTimeout(r, 1400));

    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });

    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (opts) => runDomExtraction(opts),
      args: [{ includeSubcategories, includeExternalCardSites }]
    });

    if (result && result.items && result.items.length > 0) {
      return result;
    }

    // Stage 4: DuckDuckGo HTML fallback when page yields 0 items
    const fallbackItems = await runSearchFallback(norm.normalizedUrl);
    return {
      ok: true,
      pageUrl: norm.normalizedUrl,
      items: fallbackItems,
      totalDiscovered: (result ? result.totalDiscovered : 0) + fallbackItems.length,
      excludedCount: result ? result.excludedCount : 0,
      nextPaginationUrls: result ? result.nextPaginationUrls : [],
      subcategoryUrls: result ? result.subcategoryUrls : []
    };
  } finally {
    if (tab && tab.id) {
      try { await chrome.tabs.remove(tab.id); } catch {}
    }
  }
}

function waitForTabComplete(tabId, timeoutMs) {
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      chrome.tabs.onUpdated.removeListener(listener);
      clearTimeout(timer);
      resolve();
    };
    const listener = (id, changeInfo) => {
      if (id === tabId && changeInfo.status === 'complete') done();
    };
    chrome.tabs.onUpdated.addListener(listener);
    const timer = setTimeout(done, timeoutMs);
  });
}

async function runSearchFallback(targetUrl) {
  const norm = self.UrlEngine.normalizeBusinessProfileUrl(targetUrl);
  if (!norm) return [];
  const query = 'site:' + norm.registrableHost + (norm.pathname !== '/' ? norm.pathname : '');
  try {
    const res = await fetch('https://html.duckduckgo.com/html/?q=' + encodeURIComponent(query));
    const html = await res.text();
    if (/captcha|anomaly/i.test(html)) return [];
    const regex = /href="([^"]*duckduckgo\\.com\\/l\\/[^"]*|https?:\\/\\/[^"]+)"[^>]*>([^<]+)<\\/a>/gi;
    const items = [];
    const seen = new Set();
    let m;
    while ((m = regex.exec(html)) !== null && items.length < 30) {
      let rawHref = m[1].replace(/&amp;/g, '&');
      if (rawHref.includes('uddg=')) {
        try { rawHref = new URL(rawHref.startsWith('//') ? 'https:' + rawHref : rawHref).searchParams.get('uddg') || rawHref; } catch {}
      }
      const n = self.UrlEngine.normalizeBusinessProfileUrl(rawHref);
      if (!n || n.registrableHost !== norm.registrableHost || n.dedupeKey === norm.dedupeKey || seen.has(n.dedupeKey)) continue;
      seen.add(n.dedupeKey);
      items.push({
        id: n.dedupeKey.slice(-10).replace(/[^a-zA-Z0-9]/g, ''),
        businessName: m[2].replace(/<[^>]+>/g, '').trim().split(/\\s[-|]\\s/)[0] || 'Not Detected',
        profileUrl: n.normalizedUrl,
        dedupeKey: n.dedupeKey,
        sourcePageUrl: targetUrl,
        detectionMethod: 'Search Index Fallback',
        confidenceLevel: 'Medium',
        extractionStatus: 'Indexed (DuckDuckGo HTML)',
        score: 42
      });
    }
    return items;
  } catch {
    return [];
  }
}
`;

const POPUP_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Directory Profile URL Collector</title>
    <link rel="stylesheet" href="popup.css" />
  </head>
  <body>
    <header class="hdr">
      <div class="brand">
        <img src="icons/icon48.png" alt="Logo" class="logo" />
        <div>
          <h1>Directory Profile URL Collector</h1>
          <p class="sub">Business Link Hunter · Basic Mode</p>
        </div>
      </div>
      <button id="openDashboard" class="btn-ghost" title="Open Full Workspace">Full View ↗</button>
    </header>

    <main class="body">
      <div class="field">
        <div class="field-top">
          <label for="urlInput">Target URL (auto-filled from tab)</label>
          <button id="useCurrentTab" class="link-btn">Use Active Tab</button>
        </div>
        <textarea id="urlInput" rows="2" placeholder="https://directory.example.com/listings"></textarea>
      </div>

      <div class="checks">
        <label><input type="checkbox" id="chkSub" /> Subcategories</label>
        <label><input type="checkbox" id="chkExt" checked /> External Card Sites</label>
      </div>

      <div class="actions">
        <button id="btnExtractTab" class="btn-primary">Scan Active Tab</button>
        <button id="btnCopy" class="btn-secondary" disabled>Copy URLs</button>
        <button id="btnCsv" class="btn-secondary" disabled>Export CSV</button>
      </div>

      <div class="kpis">
        <div class="kpi"><span id="kFound">0</span><small>Discovered</small></div>
        <div class="kpi cyan"><span id="kBiz">0</span><small>Business</small></div>
        <div class="kpi emerald"><span id="kHigh">0</span><small>High Conf.</small></div>
        <div class="kpi indigo"><span id="kDupes">0</span><small>Dupes Rm.</small></div>
      </div>

      <div id="status" class="status">Ready. Click "Scan Active Tab" to hunt profile URLs directly.</div>
      <ul id="results" class="results"></ul>
    </main>

    <footer class="ftr">
      © 2026
      <a href="${AUTHOR_LINKEDIN}" target="_blank" rel="noopener noreferrer">${AUTHOR_NAME}</a>.
      All Rights Reserved.
    </footer>

    <script src="url-engine.js"></script>
    <script src="popup.js"></script>
  </body>
</html>
`;

const POPUP_CSS = `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 390px;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  background: linear-gradient(155deg, #050a26 0%, #0d1244 55%, #170e45 100%);
  color: #e2e8f0;
  font-size: 13px;
}
.hdr {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 12px 14px; border-bottom: 1px solid rgba(148,163,184,0.16);
  background: rgba(5,10,38,0.65);
}
.brand { display: flex; align-items: center; gap: 10px; }
.logo { width: 28px; height: 28px; border-radius: 7px; }
.hdr h1 { font-size: 13.5px; font-weight: 700; color: #f8fafc; line-height: 1.2; }
.sub { font-size: 10.5px; color: #94a3b8; margin-top: 2px; }
.body { padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }
.field-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; font-size: 11px; color: #94a3b8; }
textarea {
  width: 100%; background: rgba(5,10,38,0.8); color: #e2e8f0;
  border: 1px solid rgba(99,102,241,0.35); border-radius: 8px;
  padding: 7px 9px; font-family: ui-monospace, monospace; font-size: 11px; resize: vertical;
}
textarea:focus { outline: none; border-color: #22d3ee; }
.checks { display: flex; flex-wrap: wrap; gap: 10px; font-size: 11px; color: #cbd5e1; }
.checks label { display: flex; align-items: center; gap: 5px; cursor: pointer; }
.actions { display: flex; gap: 6px; }
button { cursor: pointer; border-radius: 7px; font-weight: 600; font-size: 11.5px; border: 1px solid transparent; transition: 150ms; white-space: nowrap; }
.btn-primary { flex: 1; padding: 8px 10px; background: linear-gradient(90deg, #06b6d4, #6366f1); color: #050a26; }
.btn-primary:hover { filter: brightness(1.1); }
.btn-secondary { padding: 8px 10px; background: rgba(15,23,42,0.75); color: #cbd5e1; border-color: rgba(148,163,184,0.25); }
.btn-secondary:disabled { opacity: 0.45; cursor: not-allowed; }
.btn-ghost { padding: 5px 8px; background: rgba(34,211,238,0.12); color: #67e8f9; border-color: rgba(34,211,238,0.3); font-size: 10.5px; }
.link-btn { background: none; color: #22d3ee; border: none; font-size: 11px; padding: 0; }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.kpi {
  background: rgba(13,18,68,0.7); border: 1px solid rgba(148,163,184,0.15);
  border-radius: 8px; padding: 6px 4px; text-align: center;
}
.kpi span { display: block; font-family: ui-monospace, monospace; font-size: 15px; font-weight: 700; color: #f8fafc; font-variant-numeric: tabular-nums; }
.kpi.cyan span { color: #22d3ee; }
.kpi.emerald span { color: #34d399; }
.kpi.indigo span { color: #818cf8; }
.kpi small { font-size: 9.5px; color: #94a3b8; }
.status { font-size: 11px; color: #a5b4fc; background: rgba(15,23,42,0.65); padding: 6px 9px; border-radius: 6px; border: 1px solid rgba(99,102,241,0.2); }
.results { list-style: none; max-height: 170px; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; }
.results li {
  background: rgba(5,10,38,0.7); border: 1px solid rgba(148,163,184,0.14);
  border-radius: 6px; padding: 6px 8px; display: flex; justify-content: space-between; gap: 8px; align-items: center;
}
.r-name { font-weight: 600; font-size: 11.5px; color: #f1f5f9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 240px; }
.r-url { font-family: ui-monospace, monospace; font-size: 10px; color: #67e8f9; text-decoration: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; max-width: 240px; }
.badge { font-size: 9.5px; font-weight: 700; padding: 2px 6px; border-radius: 4px; flex-shrink: 0; }
.badge.High { background: rgba(16,185,129,0.2); color: #34d399; }
.badge.Medium { background: rgba(245,158,11,0.2); color: #fbbf24; }
.badge.Low { background: rgba(99,102,241,0.2); color: #a5b4fc; }
.ftr {
  padding: 9px 14px; border-top: 1px solid rgba(148,163,184,0.15);
  text-align: center; font-size: 10.5px; color: #94a3b8; background: rgba(5,10,38,0.75);
}
.ftr a { color: #22d3ee; text-decoration: none; font-weight: 600; }
.ftr a:hover { text-decoration: underline; }
`;

const POPUP_JS = `let currentItems = [];

const urlInput = document.getElementById('urlInput');
const btnExtractTab = document.getElementById('btnExtractTab');
const btnCopy = document.getElementById('btnCopy');
const btnCsv = document.getElementById('btnCsv');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');

async function loadActiveTabUrl() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.url && /^https?:\\/\\//i.test(tab.url)) {
    urlInput.value = tab.url;
  }
}

loadActiveTabUrl();
document.getElementById('useCurrentTab').addEventListener('click', loadActiveTabUrl);
document.getElementById('openDashboard').addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'OPEN_DASHBOARD' });
});

function renderItems(items, discovered, dupes) {
  currentItems = items;
  document.getElementById('kFound').textContent = String(discovered);
  document.getElementById('kBiz').textContent = String(items.length);
  document.getElementById('kHigh').textContent = String(items.filter((i) => i.confidenceLevel === 'High').length);
  document.getElementById('kDupes').textContent = String(dupes);

  btnCopy.disabled = items.length === 0;
  btnCsv.disabled = items.length === 0;

  resultsEl.innerHTML = '';
  items.slice(0, 40).forEach((item) => {
    const li = document.createElement('li');
    const info = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'r-name';
    name.textContent = item.businessName;
    const link = document.createElement('a');
    link.className = 'r-url';
    link.href = item.profileUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.profileUrl;
    info.appendChild(name);
    info.appendChild(link);
    const badge = document.createElement('span');
    badge.className = 'badge ' + item.confidenceLevel;
    badge.textContent = item.confidenceLevel;
    li.appendChild(info);
    li.appendChild(badge);
    resultsEl.appendChild(li);
  });
}

btnExtractTab.addEventListener('click', async () => {
  btnExtractTab.disabled = true;
  statusEl.textContent = 'Scanning live rendered DOM on active tab...';
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id || !/^https?:\\/\\//i.test(tab.url || '')) {
      statusEl.textContent = 'Please switch to a public http/https directory page.';
      return;
    }

    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
    const opts = {
      includeSubcategories: document.getElementById('chkSub').checked,
      includeExternalCardSites: document.getElementById('chkExt').checked
    };
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (o) => runDomExtraction(o),
      args: [opts]
    });

    const items = (result && result.items) || [];
    const dupes = 0;

    renderItems(items, (result && result.totalDiscovered) || 0, dupes);
    statusEl.textContent = items.length > 0
      ? 'Extracted ' + items.length + ' verified profile URLs directly from this tab!'
      : 'No profile URLs found on this page. Try Full View for multi-page or fallback search.';

    chrome.storage.local.set({ lastPopupItems: items, lastPopupUrl: tab.url });
  } catch (err) {
    statusEl.textContent = 'Scan error: ' + (err && err.message ? err.message : 'Restricted Chrome page');
  } finally {
    btnExtractTab.disabled = false;
  }
});

btnCopy.addEventListener('click', async () => {
  if (!currentItems.length) return;
  await navigator.clipboard.writeText(currentItems.map((i) => i.profileUrl).join('\\n'));
  statusEl.textContent = 'Copied ' + currentItems.length + ' URLs to clipboard!';
});

btnCsv.addEventListener('click', () => {
  if (!currentItems.length) return;
  const esc = (v) => {
    const s = String(v ?? '');
    const safe = /^[=+\\-@\\t\\r]/.test(s) ? "'" + s : s;
    return '"' + safe.replace(/"/g, '""') + '"';
  };
  const header = ['#','Business Name','Business Profile URL','Source Page','Detection Method','Confidence','Score','Status'].map(esc).join(',');
  const rows = currentItems.map((it, i) => [i+1, it.businessName, it.profileUrl, it.sourcePageUrl, it.detectionMethod, it.confidenceLevel, it.score, it.extractionStatus].map(esc).join(','));
  const blob = new Blob(['\\uFEFF' + [header, ...rows].join('\\r\\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  chrome.downloads.download({ url, filename: 'directory-profile-urls.csv', saveAs: false });
  statusEl.textContent = 'CSV downloaded!';
});
`;

const DASHBOARD_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Directory Profile URL Collector — Workspace</title>
    <link rel="stylesheet" href="dashboard.css" />
  </head>
  <body>
    <header class="topbar">
      <div class="tb-brand">
        <img src="icons/icon48.png" alt="Logo" />
        <span>Directory Profile URL Collector</span>
      </div>
      <div class="tb-meta">Business Link Hunter · Standalone MV3 · No API Key Needed</div>
    </header>

    <main class="container">
      <section class="panel">
        <label class="label">Target Directory / Listing URLs (newline, comma, or tab separated)</label>
        <textarea id="bulkUrls" rows="4" placeholder="https://example-directory.com/businesses"></textarea>
        <div class="controls-row">
          <select id="scopeSel">
            <option value="single">Single Page Extraction</option>
            <option value="multi">Multi-Page Extraction (Unlimited)</option>
          </select>
          <label><input type="checkbox" id="optSub" /> Include Subcategories</label>
          <label><input type="checkbox" id="optExt" checked /> Include External Card Websites</label>
        </div>
        <div class="btn-row">
          <button id="btnStart" class="primary">Extract Profile URLs</button>
          <button id="btnPause" disabled>Pause Extraction</button>
          <button id="btnResume" disabled>Resume Extraction</button>
          <button id="btnStop" disabled>Stop Extraction</button>
          <button id="btnClear">Clear Data</button>
        </div>
        <div class="progress-wrap"><div id="progressBar" class="progress-bar"></div></div>
        <div id="statusText" class="status-text">Ready — 0%</div>
      </section>

      <section class="kpi-grid">
        <div class="kcard"><span id="sPages">0</span><label>Pages Analyzed</label></div>
        <div class="kcard"><span id="sDisc">0</span><label>Links Discovered</label></div>
        <div class="kcard cyan"><span id="sBiz">0</span><label>Business Links</label></div>
        <div class="kcard"><span id="sExcl">0</span><label>Excluded Links</label></div>
        <div class="kcard"><span id="sDupes">0</span><label>Dupes Removed</label></div>
        <div class="kcard emerald"><span id="sHigh">0</span><label>High Conf.</label></div>
        <div class="kcard amber"><span id="sMed">0</span><label>Medium Conf.</label></div>
        <div class="kcard indigo"><span id="sLow">0</span><label>Low Conf.</label></div>
        <div class="kcard rose"><span id="sFail">0</span><label>Failed Pages</label></div>
      </section>

      <section id="failBox" class="fail-box" hidden></section>

      <section class="panel">
        <div class="toolbar">
          <input id="searchInput" type="search" placeholder="Search name, URL, or source page..." />
          <select id="filterSel">
            <option value="all">All Business Links</option>
            <option value="high">High Confidence</option>
            <option value="medium">Medium Confidence</option>
            <option value="low">Low Confidence</option>
            <option value="unique">Unique URLs</option>
          </select>
          <select id="sortSel">
            <option value="discovery">Discovery Order</option>
            <option value="name_asc">Name A→Z</option>
            <option value="name_desc">Name Z→A</option>
            <option value="url_asc">URL A→Z</option>
            <option value="confidence_desc">Confidence High→Low</option>
          </select>
          <button id="btnCopyAll">Copy All</button>
          <button id="btnExportTxt">Export TXT</button>
          <button id="btnExportCsv">Export CSV</button>
          <button id="btnExportJson">Export JSON</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Business Name</th>
                <th>Business Profile URL</th>
                <th>Source Listing Page</th>
                <th>Detection Method</th>
                <th>Confidence Level</th>
                <th>Extraction Status</th>
              </tr>
            </thead>
            <tbody id="tableBody"></tbody>
          </table>
        </div>
      </section>
    </main>

    <footer class="footer">
      Copyright © 2026
      <a href="${AUTHOR_LINKEDIN}" target="_blank" rel="noopener noreferrer">${AUTHOR_NAME}</a>.
      All Rights Reserved.
    </footer>

    <script src="url-engine.js"></script>
    <script src="dashboard.js"></script>
  </body>
</html>
`;

const DASHBOARD_CSS = `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  background: linear-gradient(155deg, #050a26 0%, #0d1244 52%, #170e45 100%);
  color: #e2e8f0; min-height: 100vh; display: flex; flex-direction: column;
}
.topbar {
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 28px; border-bottom: 1px solid rgba(148,163,184,0.16);
  background: rgba(5,10,38,0.75);
}
.tb-brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 16px; }
.tb-brand img { width: 26px; height: 26px; border-radius: 6px; }
.tb-meta { font-size: 12px; color: #94a3b8; }
.container { width: 100%; max-width: 1320px; margin: 0 auto; padding: 20px 28px; flex: 1; display: flex; flex-direction: column; gap: 16px; }
.panel {
  background: rgba(13,18,68,0.55); border: 1px solid rgba(148,163,184,0.16);
  border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 12px;
}
.label { font-size: 12.5px; color: #cbd5e1; font-weight: 600; }
textarea {
  width: 100%; background: rgba(5,10,38,0.85); color: #f1f5f9;
  border: 1px solid rgba(99,102,241,0.35); border-radius: 8px;
  padding: 10px 12px; font-family: ui-monospace, monospace; font-size: 12.5px;
}
.controls-row, .btn-row, .toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
select, input[type="search"] {
  background: rgba(5,10,38,0.85); color: #e2e8f0; border: 1px solid rgba(148,163,184,0.25);
  border-radius: 7px; padding: 7px 10px; font-size: 12px;
}
input[type="search"] { flex: 1; min-width: 220px; }
button {
  background: rgba(15,23,42,0.8); color: #e2e8f0; border: 1px solid rgba(148,163,184,0.25);
  border-radius: 7px; padding: 8px 13px; font-size: 12px; font-weight: 600; cursor: pointer;
}
button.primary { background: linear-gradient(90deg, #06b6d4, #6366f1); color: #050a26; border: none; }
button:disabled { opacity: 0.45; cursor: not-allowed; }
.progress-wrap { height: 7px; border-radius: 99px; background: rgba(5,10,38,0.8); overflow: hidden; }
.progress-bar { height: 100%; width: 0%; background: linear-gradient(90deg, #22d3ee, #34d399, #818cf8); transition: width 200ms; }
.status-text { font-size: 12px; color: #a5b4fc; font-family: ui-monospace, monospace; }
.kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: 10px; }
.kcard {
  background: rgba(13,18,68,0.55); border: 1px solid rgba(148,163,184,0.16);
  border-radius: 10px; padding: 12px;
}
.kcard span { display: block; font-family: ui-monospace, monospace; font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; }
.kcard label { font-size: 11px; color: #94a3b8; }
.kcard.cyan span { color: #22d3ee; }
.kcard.emerald span { color: #34d399; }
.kcard.amber span { color: #fbbf24; }
.kcard.indigo span { color: #818cf8; }
.kcard.rose span { color: #fb7185; }
.fail-box {
  background: rgba(127,29,29,0.28); border: 1px solid rgba(251,113,133,0.4);
  border-radius: 10px; padding: 12px; font-size: 12px; color: #fecdd3;
}
.table-wrap { max-height: 460px; overflow: auto; border: 1px solid rgba(148,163,184,0.14); border-radius: 8px; }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
thead th {
  position: sticky; top: 0; background: #0a0f33; color: #cbd5e1;
  text-align: left; padding: 10px; border-bottom: 1px solid rgba(148,163,184,0.2);
  white-space: nowrap;
}
tbody td { padding: 9px 10px; border-bottom: 1px solid rgba(148,163,184,0.1); vertical-align: middle; }
tbody td a { color: #22d3ee; text-decoration: none; font-family: ui-monospace, monospace; font-size: 11.5px; }
.pill-high { color: #34d399; font-weight: 700; }
.pill-medium { color: #fbbf24; font-weight: 700; }
.pill-low { color: #a5b4fc; font-weight: 700; }
.footer {
  text-align: center; padding: 14px; font-size: 12px; color: #94a3b8;
  border-top: 1px solid rgba(148,163,184,0.14); background: rgba(5,10,38,0.65);
}
.footer a { color: #22d3ee; text-decoration: none; font-weight: 600; }
.footer a:hover { text-decoration: underline; }
`;

const DASHBOARD_JS = `let allItems = [];
let seenKeys = new Set();
let failedPages = [];
let stats = { pages: 0, discovered: 0, excluded: 0, dupes: 0 };
let paused = false;
let stopped = false;
let running = false;

const el = (id) => document.getElementById(id);

chrome.storage.local.get(['lastPopupItems', 'lastPopupUrl'], (data) => {
  if (data.lastPopupUrl) el('bulkUrls').value = data.lastPopupUrl;
  if (Array.isArray(data.lastPopupItems) && data.lastPopupItems.length) {
    allItems = data.lastPopupItems;
    data.lastPopupItems.forEach((it) => seenKeys.add(it.dedupeKey));
    updateStats(); renderTable();
  }
});

function updateStats() {
  el('sPages').textContent = String(stats.pages);
  el('sDisc').textContent = String(stats.discovered);
  el('sBiz').textContent = String(allItems.length);
  el('sExcl').textContent = String(stats.excluded);
  el('sDupes').textContent = String(stats.dupes);
  el('sHigh').textContent = String(allItems.filter((i) => i.confidenceLevel === 'High').length);
  el('sMed').textContent = String(allItems.filter((i) => i.confidenceLevel === 'Medium').length);
  el('sLow').textContent = String(allItems.filter((i) => i.confidenceLevel === 'Low').length);
  el('sFail').textContent = String(failedPages.length);

  const fb = el('failBox');
  if (failedPages.length === 0) { fb.hidden = true; }
  else {
    fb.hidden = false;
    fb.textContent = 'Restricted/Failed Pages (' + failedPages.length + '): ' + failedPages.map((f) => f.url + ' — ' + f.reason).join(' | ');
  }
}

function getFiltered() {
  const q = el('searchInput').value.trim().toLowerCase();
  const f = el('filterSel').value;
  const s = el('sortSel').value;
  let list = allItems.slice();
  if (f === 'high') list = list.filter((i) => i.confidenceLevel === 'High');
  else if (f === 'medium') list = list.filter((i) => i.confidenceLevel === 'Medium');
  else if (f === 'low') list = list.filter((i) => i.confidenceLevel === 'Low');
  else if (f === 'unique') {
    const u = new Set();
    list = list.filter((i) => { if (u.has(i.dedupeKey)) return false; u.add(i.dedupeKey); return true; });
  }
  if (q) {
    list = list.filter((i) =>
      i.businessName.toLowerCase().includes(q) ||
      i.profileUrl.toLowerCase().includes(q) ||
      i.sourcePageUrl.toLowerCase().includes(q)
    );
  }
  if (s === 'name_asc') list.sort((a, b) => a.businessName.localeCompare(b.businessName));
  else if (s === 'name_desc') list.sort((a, b) => b.businessName.localeCompare(a.businessName));
  else if (s === 'url_asc') list.sort((a, b) => a.profileUrl.localeCompare(b.profileUrl));
  else if (s === 'confidence_desc') list.sort((a, b) => b.score - a.score);
  return list;
}

function renderTable() {
  const rows = getFiltered();
  const tbody = el('tableBody');
  tbody.innerHTML = '';
  rows.forEach((it, idx) => {
    const tr = document.createElement('tr');
    const c1 = document.createElement('td'); c1.textContent = String(idx + 1);
    const c2 = document.createElement('td'); c2.textContent = it.businessName;
    const c3 = document.createElement('td');
    const a = document.createElement('a'); a.href = it.profileUrl; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = it.profileUrl;
    c3.appendChild(a);
    const c4 = document.createElement('td'); c4.textContent = it.sourcePageUrl;
    const c5 = document.createElement('td'); c5.textContent = it.detectionMethod;
    const c6 = document.createElement('td');
    const sp = document.createElement('span');
    sp.className = 'pill-' + it.confidenceLevel.toLowerCase();
    sp.textContent = it.confidenceLevel + ' (' + it.score + ')';
    c6.appendChild(sp);
    const c7 = document.createElement('td'); c7.textContent = it.extractionStatus;
    tr.append(c1, c2, c3, c4, c5, c6, c7);
    tbody.appendChild(tr);
  });
}

el('btnStart').addEventListener('click', async () => {
  const seeds = self.UrlEngine.parseBulkUrls(el('bulkUrls').value);
  if (!seeds.length) { el('statusText').textContent = 'Enter at least one valid public http/https URL.'; return; }

  const multi = el('scopeSel').value === 'multi';
  const includeSubcategories = el('optSub').checked;
  const includeExternalCardSites = el('optExt').checked;
  running = true; paused = false; stopped = false;
  el('btnStart').disabled = true; el('btnPause').disabled = false; el('btnStop').disabled = false; el('btnResume').disabled = true;

  const queue = seeds.slice();
  const visited = new Set(queue);
  let processed = 0;

  while (queue.length > 0 && !stopped) {
    while (paused && !stopped) { await new Promise((r) => setTimeout(r, 250)); }
    if (stopped) break;

    const currentUrl = queue.shift();
    const pct = Math.min(99, Math.round((processed / (processed + queue.length + 1)) * 100));
    el('progressBar').style.width = pct + '%';
    el('statusText').textContent = 'Extracting ' + currentUrl + ' (' + pct + '%)';

    const res = await new Promise((resolve) => {
      chrome.runtime.sendMessage({
        type: 'EXTRACT_URL_VIA_TAB',
        payload: { url: currentUrl, includeSubcategories, includeExternalCardSites }
      }, resolve);
    });

    processed++;
    stats.pages++;
    if (!res || res.failed) {
      failedPages.push({ url: currentUrl, reason: (res && res.reason) || 'Blocked or failed' });
    } else {
      stats.discovered += res.totalDiscovered || 0;
      stats.excluded += res.excludedCount || 0;
      (res.items || []).forEach((it) => {
          if (seenKeys.has(it.dedupeKey)) {
            stats.dupes++;
          } else {
            seenKeys.add(it.dedupeKey);
            allItems.push(it);
          }
      });
      if (multi) {
        (res.nextPaginationUrls || []).concat(includeSubcategories ? (res.subcategoryUrls || []) : []).forEach((u) => {
          if (!visited.has(u) && visited.size < 200) { visited.add(u); queue.push(u); }
        });
      }
    }
    updateStats(); renderTable();
  }

  running = false;
  el('progressBar').style.width = stopped ? '0%' : '100%';
  el('statusText').textContent = stopped ? 'Stopped.' : 'Completed! Analyzed ' + stats.pages + ' page(s).';
  el('btnStart').disabled = false; el('btnPause').disabled = true; el('btnResume').disabled = true; el('btnStop').disabled = true;
  chrome.storage.local.set({ workspaceItems: allItems });
});

el('btnPause').addEventListener('click', () => { paused = true; el('btnPause').disabled = true; el('btnResume').disabled = false; });
el('btnResume').addEventListener('click', () => { paused = false; el('btnPause').disabled = false; el('btnResume').disabled = true; });
el('btnStop').addEventListener('click', () => { stopped = true; paused = false; });
el('btnClear').addEventListener('click', () => {
  allItems = []; seenKeys = new Set(); failedPages = [];
  stats = { pages: 0, discovered: 0, excluded: 0, dupes: 0 };
  updateStats(); renderTable(); el('progressBar').style.width = '0%'; el('statusText').textContent = 'Cleared.';
});

el('searchInput').addEventListener('input', renderTable);
el('filterSel').addEventListener('change', renderTable);
el('sortSel').addEventListener('change', renderTable);

el('btnCopyAll').addEventListener('click', () => {
  navigator.clipboard.writeText(getFiltered().map((i) => i.profileUrl).join('\\n'));
  el('statusText').textContent = 'Copied ' + getFiltered().length + ' URLs.';
});
el('btnExportTxt').addEventListener('click', () => downloadBlob(getFiltered().map((i) => i.profileUrl).join('\\n'), 'text/plain', 'directory-profile-urls.txt'));
el('btnExportJson').addEventListener('click', () => downloadBlob(JSON.stringify({ copyright: '© 2026 Bikash Ahammed', items: getFiltered() }, null, 2), 'application/json', 'directory-profile-urls.json'));
el('btnExportCsv').addEventListener('click', () => {
  const esc = (v) => { const s = String(v ?? ''); const safe = /^[=+\\-@\\t\\r]/.test(s) ? "'" + s : s; return '"' + safe.replace(/"/g, '""') + '"'; };
  const h = ['#','Business Name','Business Profile URL','Source Listing Page','Detection Method','Confidence Level','Score','Extraction Status'].map(esc).join(',');
  const r = getFiltered().map((it, i) => [i+1, it.businessName, it.profileUrl, it.sourcePageUrl, it.detectionMethod, it.confidenceLevel, it.score, it.extractionStatus].map(esc).join(','));
  downloadBlob('\\uFEFF' + [h, ...r].join('\\r\\n'), 'text/csv;charset=utf-8', 'directory-profile-urls.csv');
});

function downloadBlob(text, mime, filename) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  chrome.downloads.download({ url, filename, saveAs: false });
}
`;

const README_MD = `# Directory Profile URL Collector — Chrome Extension (MV3)

**Copyright © 2026 [Bikash Ahammed](https://www.linkedin.com/in/bikash-ahammed-b351b7443). All Rights Reserved.**

Zero API key required — runs completely standalone inside Google Chrome using your active tab's live rendered DOM, background tab SPA capture, and DuckDuckGo HTML fallback!

## How to Install (English)
1. Unzip this folder somewhere permanent on your computer.
2. Open Google Chrome and visit \`chrome://extensions\`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the unzipped folder containing \`manifest.json\`.
5. Pin **Directory Profile URL Collector** to your Chrome toolbar and click it on any public business directory page!
`;

export function getExtensionSourceFiles(): ExtensionFileEntry[] {
  return [
    {
      path: 'manifest.json',
      language: 'json',
      description: 'Manifest V3 configuration, permissions, and author metadata',
      content: MANIFEST_JSON,
    },
    {
      path: 'url-engine.js',
      language: 'javascript',
      description: 'SSRF-safe URL normalizer, dedupeKey builder, and multi-part TLD host helper',
      content: URL_ENGINE_JS,
    },
    {
      path: 'content.js',
      language: 'javascript',
      description: 'Stage 3 live DOM & JSON-LD extractor injected directly into Chrome tabs',
      content: CONTENT_EXTRACTOR_JS,
    },
    {
      path: 'background.js',
      language: 'javascript',
      description: 'MV3 service worker handling background tab SPA capture & search fallback',
      content: BACKGROUND_JS,
    },
    {
      path: 'popup.html',
      language: 'html',
      description: 'Compact Cosmic Midnight popup UI with clickable LinkedIn copyright',
      content: POPUP_HTML,
    },
    {
      path: 'popup.css',
      language: 'css',
      description: 'Cosmic Midnight popup styles',
      content: POPUP_CSS,
    },
    {
      path: 'popup.js',
      language: 'javascript',
      description: 'Popup controller for active-tab scanning, copy, and CSV export',
      content: POPUP_JS,
    },
    {
      path: 'dashboard.html',
      language: 'html',
      description: 'Full-tab Chrome Extension workspace dashboard with 9 KPIs & sticky table',
      content: DASHBOARD_HTML,
    },
    {
      path: 'dashboard.css',
      language: 'css',
      description: 'Workspace dashboard Cosmic Midnight styles',
      content: DASHBOARD_CSS,
    },
    {
      path: 'dashboard.js',
      language: 'javascript',
      description: 'Multi-page queue engine with Pause/Resume/Stop, filters, and exports',
      content: DASHBOARD_JS,
    },
    {
      path: 'README.md',
      language: 'markdown',
      description: 'English & Bengali Chrome Load Unpacked installation instructions',
      content: README_MD,
    },
  ];
}

function generatePngIcon(size: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas context unavailable'));
      return;
    }

    const r = Math.round(size * 0.22);
    // Rounded cosmic midnight background
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#050a26');
    bg.addColorStop(0.55, '#0d1244');
    bg.addColorStop(1, '#170e45');

    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(size - r, 0);
    ctx.quadraticCurveTo(size, 0, size, r);
    ctx.lineTo(size, size - r);
    ctx.quadraticCurveTo(size, size, size - r, size);
    ctx.lineTo(r, size);
    ctx.quadraticCurveTo(0, size, 0, size - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fillStyle = bg;
    ctx.fill();

    // Subtle border ring
    ctx.lineWidth = Math.max(1, size * 0.045);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.stroke();

    // Outer target arc
    const cx = size / 2;
    const cy = size / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.27, 0, Math.PI * 2);
    const arcGrad = ctx.createLinearGradient(0, 0, size, size);
    arcGrad.addColorStop(0, '#22d3ee');
    arcGrad.addColorStop(0.5, '#34d399');
    arcGrad.addColorStop(1, '#818cf8');
    ctx.strokeStyle = arcGrad;
    ctx.lineWidth = Math.max(1.5, size * 0.085);
    ctx.stroke();

    // Inner glowing node
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#22d3ee';
    ctx.fill();

    // Crosshair notch for "Hunter" mark
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = Math.max(1.2, size * 0.065);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, size * 0.14);
    ctx.lineTo(cx, size * 0.24);
    ctx.moveTo(cx, size * 0.76);
    ctx.lineTo(cx, size * 0.86);
    ctx.stroke();

    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create icon PNG'));
    }, 'image/png');
  });
}

export async function downloadChromeExtensionZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('directory-profile-url-collector-extension');
  if (!root) throw new Error('Unable to create zip folder');

  const files = getExtensionSourceFiles();
  for (const f of files) {
    root.file(f.path, f.content);
  }

  const iconsFolder = root.folder('icons');
  if (iconsFolder) {
    const [icon16, icon48, icon128] = await Promise.all([
      generatePngIcon(16),
      generatePngIcon(48),
      generatePngIcon(128),
    ]);
    iconsFolder.file('icon16.png', icon16);
    iconsFolder.file('icon48.png', icon48);
    iconsFolder.file('icon128.png', icon128);
  }

  // Include ready-to-build Android APK project as a separate sibling folder in the ZIP
  const androidFolder = zip.folder('android-project');
  if (androidFolder) {
    for (const af of getAndroidProjectFiles()) {
      androidFolder.file(af.path, af.content);
    }
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'directory-profile-url-collector-chrome-extension.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
