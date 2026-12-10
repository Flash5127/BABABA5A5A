import React from 'react';
import { BIOME_DISPLAY_NAMES } from '../data/levels';
import { useLevelPhotos } from '../hooks/useWikimediaLevelPhotos';
import type { BackroomsLevel } from '../types/backrooms';

interface VisualViewportProps {
  level: BackroomsLevel;
}

export const VisualViewport: React.FC<VisualViewportProps> = ({ level }) => {
  const {
    candidates,
    activeCandidate,
    activeIndex,
    isSearching,
    isVerifiedLoaded,
    hasMultiplePhotos,
    handleImageLoad,
    handleImageError,
    cycleNextPhoto,
  } = useLevelPhotos(level);

  const showPhoto = Boolean(activeCandidate) && isVerifiedLoaded;
  const camCode = `CAM-${level.id.toUpperCase().slice(0, 6).padStart(3, '0')}`;
  const biomeLabel = BIOME_DISPLAY_NAMES[level.biome] ?? level.biome.toUpperCase();
  const canonTag = level.canonSource === 'fandom' ? 'FANDOM CANON' : 'WIKIDOT CANON';

  const headerStatus = showPhoto
    ? level.img
      ? 'ARCHIVAL PHOTO'
      : 'COMMONS MATCH'
    : isSearching
      ? 'QUERYING COMMONS...'
      : 'NO PHOTOGRAPH';

  return (
    <div className="bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
      <div className="bg-black/30 border-b border-[var(--border-subtle)] px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-[11px] tracking-[0.1em] uppercase text-[var(--text-secondary)]">
        <span>VISUAL RECON // ARCHIVAL FEED</span>
        <span
          className={`font-semibold ${
            showPhoto ? 'text-[var(--accent-sodium)]' : 'text-[var(--text-muted)]'
          }`}
        >
          {headerStatus}
        </span>
      </div>

      <div className="relative aspect-[16/10] bg-[#040507] overflow-hidden flex items-center justify-center">
        {activeCandidate && (
          <img
            key={activeCandidate.url}
            src={activeCandidate.url}
            alt={activeCandidate.title || `${level.num} archival photograph`}
            referrerPolicy="no-referrer"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={
              showPhoto
                ? 'w-full h-full object-cover block contrast-[1.06] saturate-[0.9] transition-opacity duration-200 opacity-100'
                : 'absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none'
            }
          />
        )}

        {!showPhoto && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-5 gap-2 fallback-grid-bg">
            <span className="text-[11px] tracking-[0.18em] text-[var(--accent-sodium)] border border-[var(--border-amber)] px-3 py-1.5 bg-[rgba(229,193,88,0.06)] font-semibold">
              {isSearching
                ? 'SEARCHING WIKIMEDIA COMMONS...'
                : 'NO ARCHIVAL PHOTOGRAPH ON FILE'}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-2.5 flex flex-col justify-between z-10">
          <div className="flex justify-between items-center text-[10px] tracking-[0.1em] text-[#ebf0f8]/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
            <span className="bg-black/65 px-2 py-0.5 rounded-[2px] inline-flex items-center gap-1.5 border border-white/15">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-crimson)] animate-rec" />
              {showPhoto ? 'ARCHIVE // PHOTO' : 'ARCHIVE // NO FEED'}
            </span>
            <span className="bg-black/50 px-1.5 py-0.5 rounded-[2px]">{camCode}</span>
          </div>

          <div className="flex justify-between items-center text-[10px] tracking-[0.1em] text-[#ebf0f8]/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
            <span className="bg-black/50 px-1.5 py-0.5 rounded-[2px]">
              BIOME: {biomeLabel}
            </span>
            <span className="bg-black/50 px-1.5 py-0.5 rounded-[2px]">{canonTag}</span>
          </div>
        </div>
      </div>

      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2.5 flex-wrap bg-black/20 border-t border-[var(--border-subtle)]">
        <div className="text-[10.5px] text-[var(--text-muted)] leading-snug flex-1 min-w-[170px] truncate">
          {showPhoto && activeCandidate
            ? `Archival Photo: ${activeCandidate.sourceLabel}`
            : isSearching
              ? 'Querying Wikimedia Commons photo archive...'
              : 'No verified archival photograph on file for this entry.'}
        </div>

        {hasMultiplePhotos && (
          <button
            type="button"
            onClick={cycleNextPhoto}
            className="font-mono text-[10px] font-bold tracking-[0.08em] uppercase px-2.5 py-1 rounded-[3px] border border-[var(--border-amber)] bg-[var(--accent-sodium-dim)] text-[var(--accent-sodium)] cursor-pointer hover:border-[var(--accent-sodium)] hover:text-[#fff3c4] transition-all shrink-0 tabular-nums"
          >
            NEXT PHOTO ({activeIndex + 1}/{candidates.length})
          </button>
        )}
      </div>
    </div>
  );
};
