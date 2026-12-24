const TRACKING_PARAM_PREFIXES = ['utm_', 'pk_', 'hsa_', 'mtm_', 'mc_', 'ga_'];

const TRACKING_PARAMS = new Set([
  'fbclid',
  'gclid',
  'gclsrc',
  'dclid',
  'wbraid',
  'gbraid',
  'msclkid',
  'yclid',
  'igshid',
  'ref',
  'ref_src',
  'ref_url',
  'referrer',
  'trk',
  'trkinfo',
  'tracking',
  'trackingid',
  '_ga',
  '_gl',
  '_hsenc',
  '_hsmi',
  '_openstat',
  'mkt_tok',
  'spm',
  'si',
  'srsltid',
  'ved',
  'ei',
  'usg',
  'sa',
  'source',
  'campaign',
  'medium',
  'term',
  'content',
  'aff',
  'affiliate',
  'share',
  'from',
  'sessionid',
  'jsessionid',
  'phpsessid',
  'sid',
  'cid',
]);

const MULTI_PART_TLDS = new Set([
  'co.uk',
  'org.uk',
  'ac.uk',
  'gov.uk',
  'net.uk',
  'me.uk',
  'ltd.uk',
  'plc.uk',
  'com.au',
  'net.au',
  'org.au',
  'edu.au',
  'gov.au',
  'asn.au',
  'id.au',
  'co.nz',
  'net.nz',
  'org.nz',
  'govt.nz',
  'co.in',
  'net.in',
  'org.in',
  'firm.in',
  'gen.in',
  'ind.in',
  'ac.in',
  'gov.in',
  'com.bd',
  'net.bd',
  'org.bd',
  'edu.bd',
  'gov.bd',
  'com.br',
  'net.br',
  'org.br',
  'gov.br',
  'co.jp',
  'ne.jp',
  'or.jp',
  'ac.jp',
  'go.jp',
  'co.za',
  'org.za',
  'com.sg',
  'com.my',
  'com.hk',
  'com.tw',
  'com.pk',
  'com.ng',
  'com.eg',
  'com.tr',
  'com.mx',
  'com.ar',
  'co.id',
  'co.kr',
  'co.il',
  'co.ke',
  'com.ph',
  'com.vn',
  'com.ua',
  'com.sa',
  'com.ae',
  'eu.org',
]);

function parseIpv4Octets(hostname: string): number[] | null {
  const clean = hostname.trim();
  if (/^\d+$/.test(clean)) {
    const num = Number(clean);
    if (Number.isInteger(num) && num >= 0 && num <= 0xffffffff) {
      return [
        (num >>> 24) & 255,
        (num >>> 16) & 255,
        (num >>> 8) & 255,
        num & 255,
      ];
    }
  }
  const parts = clean.split('.');
  if (parts.length !== 4) {
    return null;
  }
  const octets: number[] = [];
  for (const part of parts) {
    if (!part) return null;
    let value: number;
    if (/^0x[0-9a-f]+$/i.test(part)) {
      value = parseInt(part, 16);
    } else if (/^0[0-7]+$/.test(part)) {
      value = parseInt(part, 8);
    } else if (/^\d+$/.test(part)) {
      value = parseInt(part, 10);
    } else {
      return null;
    }
    if (!Number.isInteger(value) || value < 0 || value > 255) {
      return null;
    }
    octets.push(value);
  }
  return octets;
}

export function isPrivateOrReservedIp(ipOrHost: string): boolean {
  const lower = ipOrHost.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!lower) return true;

  if (
    lower === 'localhost' ||
    lower === 'localhost.localdomain' ||
    lower === 'broadcasthost' ||
    lower === 'metadata.google.internal' ||
    lower === 'metadata' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower.endsWith('.home.arpa')
  ) {
    return true;
  }

  // IPv6 checks
  if (lower.includes(':')) {
    if (lower === '::' || lower === '::1') return true;
    // IPv4-mapped IPv6 e.g. ::ffff:127.0.0.1
    const v4Mapped = lower.match(/^::ffff:(.+)$/);
    if (v4Mapped) {
      return isPrivateOrReservedIp(v4Mapped[1]);
    }
    // Unique local fc00::/7
    if (/^f[cd][0-9a-f]{2}:/.test(lower)) return true;
    // Link-local fe80::/10
    if (/^fe[89ab][0-9a-f]:/.test(lower)) return true;
    // Documentation / multicast
    if (/^ff[0-9a-f]{2}:/.test(lower)) return true;
    if (lower.startsWith('2001:db8:')) return true;
    return false;
  }

  const octets = parseIpv4Octets(lower);
  if (octets) {
    const [a, b] = octets;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // carrier-grade NAT 100.64.0.0/10
    if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
    if (a >= 224) return true; // multicast & reserved
  }

  return false;
}

export function isPublicHttpHostname(hostname: string): boolean {
  const lower = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!lower) return false;
  if (isPrivateOrReservedIp(lower)) return false;
  if (!lower.includes('.') && !lower.includes(':')) return false;
  return true;
}

export function getRegistrableHost(hostname: string): string {
  const clean = hostname.trim().toLowerCase().replace(/^www\./, '').replace(/\.+$/, '');
  if (!clean) return '';
  if (clean.includes(':') || parseIpv4Octets(clean)) return clean;

  const parts = clean.split('.').filter(Boolean);
  if (parts.length <= 2) {
    return parts.join('.');
  }
  const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  if (MULTI_PART_TLDS.has(lastTwo) && parts.length >= 3) {
    return `${parts[parts.length - 3]}.${lastTwo}`;
  }
  return lastTwo;
}

export interface NormalizedUrlResult {
  normalizedUrl: string;
  dedupeKey: string;
  hostname: string;
  registrableHost: string;
  pathname: string;
  search: string;
}

export function normalizeBusinessProfileUrl(
  rawUrl: string,
  baseUrl?: string,
): NormalizedUrlResult | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  let candidate = rawUrl.trim();
  if (!candidate) return null;

  // Reject dangerous or non-web schemes explicitly
  const lowerStart = candidate.toLowerCase();
  if (
    lowerStart.startsWith('javascript:') ||
    lowerStart.startsWith('mailto:') ||
    lowerStart.startsWith('tel:') ||
    lowerStart.startsWith('sms:') ||
    lowerStart.startsWith('data:') ||
    lowerStart.startsWith('blob:') ||
    lowerStart.startsWith('file:') ||
    lowerStart.startsWith('ftp:') ||
    lowerStart.startsWith('#')
  ) {
    return null;
  }

  // Handle protocol-relative URLs and bare domains
  if (candidate.startsWith('//')) {
    candidate = `https:${candidate}`;
  } else if (!baseUrl && !/^https?:\/\//i.test(candidate)) {
    if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$|\?|#)/i.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      return null;
    }
  }

  let parsed: URL;
  try {
    parsed = baseUrl ? new URL(candidate, baseUrl) : new URL(candidate);
  } catch {
    return null;
  }

  const protocol = parsed.protocol.toLowerCase();
  if (protocol !== 'http:' && protocol !== 'https:') {
    return null;
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  if (!isPublicHttpHostname(hostname)) {
    return null;
  }

  // Strip embedded credentials
  parsed.username = '';
  parsed.password = '';
  parsed.protocol = protocol;
  parsed.hostname = hostname;

  // Strip default ports
  let port = parsed.port;
  if ((protocol === 'http:' && port === '80') || (protocol === 'https:' && port === '443')) {
    port = '';
    parsed.port = '';
  }

  // Strip hash
  parsed.hash = '';

  // Strip tracking params and sort remaining params
  const keptParams: Array<[string, string]> = [];
  parsed.searchParams.forEach((value, key) => {
    const lowerKey = key.toLowerCase();
    if (TRACKING_PARAMS.has(lowerKey)) return;
    if (TRACKING_PARAM_PREFIXES.some((prefix) => lowerKey.startsWith(prefix))) return;
    if (lowerKey.startsWith('amp;')) return;
    keptParams.push([key, value]);
  });

  keptParams.sort((a, b) => {
    const keyCmp = a[0].localeCompare(b[0]);
    if (keyCmp !== 0) return keyCmp;
    return a[1].localeCompare(b[1]);
  });

  const sortedSearchParams = new URLSearchParams();
  for (const [k, v] of keptParams) {
    sortedSearchParams.append(k, v);
  }
  const searchStr = sortedSearchParams.toString();
  const search = searchStr ? `?${searchStr}` : '';

  // Normalize pathname (collapse duplicate slashes, trim trailing slash except root)
  let pathname = parsed.pathname.replace(/\/{2,}/g, '/');
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }
  if (!pathname) pathname = '/';

  const portPart = port ? `:${port}` : '';
  const normalizedUrl = `${protocol}//${hostname}${portPart}${pathname}${search}`;
  const dedupeHost = hostname.replace(/^www\./, '');
  const dedupeKey = `${protocol}//${dedupeHost}${portPart}${pathname.toLowerCase()}${search}`;

  return {
    normalizedUrl,
    dedupeKey,
    hostname,
    registrableHost: getRegistrableHost(hostname),
    pathname,
    search,
  };
}

export function parseBulkUrls(input: string): string[] {
  if (!input) return [];
  const rawTokens = input
    .split(/[\r\n,\t]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const result: string[] = [];
  for (const token of rawTokens) {
    const normalized = normalizeBusinessProfileUrl(token);
    if (normalized && !seen.has(normalized.dedupeKey)) {
      seen.add(normalized.dedupeKey);
      result.push(normalized.normalizedUrl);
    }
  }
  return result;
}
