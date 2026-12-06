import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { LinkPreviewMetadata } from '../types/board';
import { db } from './firebase';
import { hashUrlToId, isSafeHttpUrl, normalizeAndValidateUrl } from './urlUtils';

interface MicrolinkResponse {
  status?: string;
  data?: {
    title?: string;
    description?: string;
    publisher?: string;
    image?: { url?: string; width?: number; height?: number };
    logo?: { url?: string };
    screenshot?: { url?: string };
  };
}

function buildFaviconFallback(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}

export function buildWebScreenshotUrl(url: string): string {
  return `https://image.thum.io/get/width/800/crop/650/noanimate/${url}`;
}

function looksLikeTinyIcon(imageUrl: string, logoUrl?: string): boolean {
  if (!imageUrl) return true;
  if (logoUrl && imageUrl === logoUrl) return true;
  return /favicon|apple-touch-icon|\/faviconV2/i.test(imageUrl);
}

function friendlyTitleFromUrl(url: string, domain: string): string {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length > 0) {
      const last = decodeURIComponent(segments[segments.length - 1])
        .replace(/[-_]+/g, ' ')
        .replace(/\.[a-z0-9]+$/i, '')
        .trim();
      if (last.length >= 3) {
        return last.charAt(0).toUpperCase() + last.slice(1).slice(0, 80);
      }
    }
  } catch {
    // ignore
  }
  return domain;
}

export async function fetchLinkPreview(
  rawUrl: string,
  forceRefresh = false
): Promise<LinkPreviewMetadata> {
  const validated = normalizeAndValidateUrl(rawUrl);
  if (!validated.valid) {
    throw new Error(validated.error || 'Invalid URL');
  }

  const { url, normalizedUrl, domain } = validated;
  const cacheId = hashUrlToId(normalizedUrl);
  const cacheRef = doc(db, 'linkCache', cacheId);

  // 1. Check Firestore linkCache first (only if not forced and it actually cached an image)
  if (!forceRefresh) {
    try {
      const cachedSnap = await getDoc(cacheRef);
      if (cachedSnap.exists()) {
        const data = cachedSnap.data();
        const cachedThumb = String(data.thumbnailUrl || '');
        if (cachedThumb) {
          return {
            url,
            normalizedUrl,
            domain,
            title: String(data.title || friendlyTitleFromUrl(url, domain)),
            description: String(data.description || ''),
            siteName: String(data.siteName || domain),
            favicon: String(data.favicon || buildFaviconFallback(domain)),
            thumbnailUrl: cachedThumb,
            fromCache: true,
          };
        }
      }
    } catch {
      // Cache read failure shouldn't block preview fetching
    }
  }

  // 2. Fetch metadata from Microlink free tier
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 9000);

  let title = '';
  let description = '';
  let siteName = domain;
  let favicon = buildFaviconFallback(domain);
  let thumbnailUrl = '';
  let rateLimited = false;
  let fetchFailed = false;

  try {
    const res = await fetch(
      `https://api.microlink.io/?url=${encodeURIComponent(url)}`,
      { signal: controller.signal }
    );
    window.clearTimeout(timer);

    if (res.status === 429) {
      rateLimited = true;
      fetchFailed = true;
    } else if (res.ok) {
      const json = (await res.json()) as MicrolinkResponse;
      const d = json?.data;
      if (d) {
        title = (d.title || '').trim().slice(0, 240);
        description = (d.description || '').trim().slice(0, 1000);
        siteName = (d.publisher || domain).trim().slice(0, 120);
        if (isSafeHttpUrl(d.logo?.url)) {
          favicon = d.logo!.url!.slice(0, 1000);
        }
        if (
          isSafeHttpUrl(d.image?.url) &&
          !looksLikeTinyIcon(d.image!.url!, d.logo?.url)
        ) {
          thumbnailUrl = d.image!.url!.slice(0, 2000);
        }
      } else {
        fetchFailed = true;
      }
    } else {
      fetchFailed = true;
    }
  } catch {
    window.clearTimeout(timer);
    fetchFailed = true;
  }

  // 3. Fallback (a): If Microlink had no real OG image, try Microlink screenshot (12s timeout)
  if (!thumbnailUrl && !rateLimited && !fetchFailed) {
    try {
      const ssController = new AbortController();
      const ssTimer = window.setTimeout(() => ssController.abort(), 12000);
      const ssRes = await fetch(
        `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&meta=false`,
        { signal: ssController.signal }
      );
      window.clearTimeout(ssTimer);
      if (ssRes.ok) {
        const ssJson = (await ssRes.json()) as MicrolinkResponse;
        const ssUrl = ssJson?.data?.screenshot?.url;
        if (isSafeHttpUrl(ssUrl)) {
          thumbnailUrl = ssUrl!.slice(0, 2000);
        }
      }
    } catch {
      // Proceed to visual webpage screenshot fallback below
    }
  }

  // 4. Fallback (b): Live webpage screenshot so the card always previews the actual page instead of a favicon
  if (!thumbnailUrl) {
    thumbnailUrl = buildWebScreenshotUrl(url).slice(0, 2000);
  }

  const finalTitle = title || friendlyTitleFromUrl(url, domain);

  // 5. Persist successful lookup in Firestore linkCache
  if (!fetchFailed && (title || thumbnailUrl)) {
    try {
      await setDoc(cacheRef, {
        normalizedUrl: normalizedUrl.slice(0, 2000),
        title: finalTitle.slice(0, 240),
        description: description.slice(0, 1000),
        siteName: siteName.slice(0, 120),
        favicon: favicon.slice(0, 1000),
        thumbnailUrl: thumbnailUrl.slice(0, 2000),
        fetchedAt: serverTimestamp(),
      });
    } catch {
      // Non-fatal if cache write fails
    }
  }

  return {
    url,
    normalizedUrl,
    domain,
    title: finalTitle,
    description,
    siteName,
    favicon,
    thumbnailUrl,
    fetchFailed,
    rateLimited,
  };
}
