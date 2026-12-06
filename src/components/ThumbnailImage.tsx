import React, { useEffect, useMemo, useState } from 'react';
import { CATEGORY_MAP } from '../config/categories';
import { buildWebScreenshotUrl } from '../services/linkPreview';
import { isSafeHttpUrl } from '../services/urlUtils';
import { CategoryId } from '../types/board';

interface ThumbnailImageProps {
  url?: string;
  thumbnailBase64?: string;
  thumbnailUrl?: string;
  favicon?: string;
  domain: string;
  title: string;
  category: CategoryId;
  className?: string;
  aspectClass?: string;
}

export const ThumbnailImage: React.FC<ThumbnailImageProps> = ({
  url,
  thumbnailBase64,
  thumbnailUrl,
  favicon,
  domain,
  title,
  category,
  className = '',
  aspectClass = '',
}) => {
  const candidates = useMemo(() => {
    const list: string[] = [];
    if (thumbnailBase64) {
      list.push(thumbnailBase64);
      return list;
    }
    if (thumbnailUrl && isSafeHttpUrl(thumbnailUrl)) {
      list.push(thumbnailUrl);
      // If direct OG image blocks hotlinking (403), proxy cleanly via wsrv.nl
      if (!thumbnailUrl.includes('image.thum.io')) {
        list.push(
          `https://wsrv.nl/?url=${encodeURIComponent(thumbnailUrl)}&w=800&output=webp`
        );
      }
    }
    // Live webpage screenshot fallback whenever OG image is missing or blocked
    if (url && isSafeHttpUrl(url)) {
      const shot = buildWebScreenshotUrl(url);
      if (!list.includes(shot)) {
        list.push(shot);
      }
    }
    return list;
  }, [thumbnailBase64, thumbnailUrl, url]);

  const [candidateIdx, setCandidateIdx] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [faviconFailed, setFaviconFailed] = useState(false);

  const candidatesKey = candidates.join('|');
  useEffect(() => {
    setCandidateIdx(0);
    setImgLoaded(false);
    setFaviconFailed(false);
  }, [candidatesKey, favicon]);

  const catMeta = CATEGORY_MAP[category];
  const fallbackFavicon =
    favicon ||
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;

  const currentSrc =
    candidateIdx < candidates.length ? candidates[candidateIdx] : null;

  // 1. Visual preview image (uploaded photo -> OG image -> hotlink-safe proxy -> live webpage screenshot)
  if (currentSrc) {
    return (
      <div
        className={`relative overflow-hidden bg-[var(--bg-surface-warm)] ${aspectClass} ${className}`}
      >
        {!imgLoaded && (
          <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#CED46A]/25 via-[#FAF8EC] to-[#07553B]/10 dark:from-[#0B402E] dark:to-[#042419]" />
        )}
        <img
          src={currentSrc}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgLoaded(false);
            setCandidateIdx((prev) => prev + 1);
          }}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  // 2. Fallback: Site favicon on a warm botanical gradient tile with domain name
  if (domain && !faviconFailed) {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center p-5 text-center bg-gradient-to-br from-[#EEF2CB] via-[#FAF8EC] to-[#DCE8CE] dark:from-[#0D3C2B] dark:via-[#073324] dark:to-[#134A36] ${
          aspectClass || 'aspect-[4/3]'
        } ${className}`}
      >
        <div className="w-14 h-14 rounded-2xl bg-white/90 dark:bg-[#042419]/80 shadow-sm flex items-center justify-center mb-3 border border-[#07553B]/10 dark:border-[#CED46A]/20">
          <img
            src={fallbackFavicon}
            alt={`${domain} icon`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFaviconFailed(true)}
            className="w-8 h-8 object-contain rounded"
          />
        </div>
        <span className="text-xs font-medium text-[#07553B] dark:text-[#CED46A] truncate max-w-full px-2">
          {domain}
        </span>
      </div>
    );
  }

  // 3. Final Fallback: Bespoke gouache placeholder illustration in our palette
  return (
    <div
      className={`relative overflow-hidden bg-[var(--bg-surface-warm)] ${
        aspectClass || 'aspect-[4/3]'
      } ${className}`}
    >
      <img
        src={catMeta.fallbackImage}
        alt={catMeta.label}
        loading="lazy"
        className="w-full h-full object-cover"
      />
    </div>
  );
};
