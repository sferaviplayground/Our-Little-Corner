const TRACKING_PARAMS = [
  'fbclid',
  'gclid',
  'dclid',
  'mc_cid',
  'mc_eid',
  'igshid',
  'igsh',
  'si',
  'ref_src',
  'ref_url',
  'spm',
];

export interface ValidatedUrlResult {
  valid: boolean;
  url: string;
  normalizedUrl: string;
  domain: string;
  error?: string;
}

export function normalizeAndValidateUrl(rawInput: string): ValidatedUrlResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, url: '', normalizedUrl: '', domain: '', error: 'Please paste a link.' };
  }

  // Block explicit dangerous schemes before prepending https://
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return {
      valid: false,
      url: '',
      normalizedUrl: '',
      domain: '',
      error: 'Only web links (http or https) are allowed.',
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        valid: false,
        url: '',
        normalizedUrl: '',
        domain: '',
        error: 'Only http:// and https:// links are supported.',
      };
    }

    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return {
        valid: false,
        url: '',
        normalizedUrl: '',
        domain: '',
        error: 'That does not look like a full website address.',
      };
    }

    // Strip UTM and common ad tracking parameters
    const keysToDelete: string[] = [];
    parsed.searchParams.forEach((_, key) => {
      const lower = key.toLowerCase();
      if (lower.startsWith('utm_') || TRACKING_PARAMS.includes(lower)) {
        keysToDelete.push(key);
      }
    });
    keysToDelete.forEach((key) => parsed.searchParams.delete(key));
    parsed.searchParams.sort();

    // Clean original URL to store
    const cleanUrl = parsed.toString();

    // Normalized URL for duplicate matching (lowercase host, no www., no trailing slash, no hash)
    const norm = new URL(cleanUrl);
    norm.hostname = norm.hostname.toLowerCase().replace(/^www\./, '');
    norm.hash = '';
    if (norm.pathname.length > 1 && norm.pathname.endsWith('/')) {
      norm.pathname = norm.pathname.slice(0, -1);
    }

    const domain = parsed.hostname.toLowerCase().replace(/^www\./, '');

    return {
      valid: true,
      url: cleanUrl,
      normalizedUrl: norm.toString(),
      domain,
    };
  } catch {
    return {
      valid: false,
      url: '',
      normalizedUrl: '',
      domain: '',
      error: 'Please check the link format and try again.',
    };
  }
}

export function extractUrlFromShareText(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : null;
}

export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  return /^https?:\/\//i.test(url.trim());
}

export function hashUrlToId(normalizedUrl: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < normalizedUrl.length; i++) {
    const ch = normalizedUrl.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x01000193);
  }
  const part1 = (h1 >>> 0).toString(36);
  const part2 = (h2 >>> 0).toString(36);
  return `url_${part1}_${part2}`;
}
