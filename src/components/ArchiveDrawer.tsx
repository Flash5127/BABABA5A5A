import React, { useEffect, useRef } from 'react';
import { RANGE_LABELS, SD_CLASS_OPTIONS, SD_STYLE_MAP } from '../data/levels';
import type { BackroomsLevel, LevelRange, SurvivalClass } from '../types/backrooms';

interface ArchiveDrawerProps {
  isOpen: boolean;
  searchQuery: string;
  activeRange: 'all' | LevelRange;
  activeSdClass: 'all' | SurvivalClass;
  photoOnly: boolean;
  filteredLevels: BackroomsLevel[];
  unrolledCount: number;
  seenLevelIds: string[];
  currentLevelId: string;
  onClose: () => void;
  onSearchChange: (q: string) => void;
  onSelectRange: (range: 'all' | LevelRange) => void;
  onSelectSdClass: (sd: 'all' | SurvivalClass) => void;
  onTogglePhotoOnly: () => void;
  onResetFilters: () => void;
  onRollFiltered: () => void;
  onResetSeenAndRoll: () => void;
  onSelectLevel: (level: BackroomsLevel) => void;
}

const DRAWER_RANGES: Array<'all' | LevelRange> = [
  'all',
  '0-99',
  '100-299',
  '300-999',
  '1000+',
  'sub',
  'unnumbered',
];

export const ArchiveDrawer: React.FC<ArchiveDrawerProps> = ({
  isOpen,
  searchQuery,
  activeRange,
  activeSdClass,
  photoOnly,
  filteredLevels,
  unrolledCount,
  seenLevelIds,
  currentLevelId,
  onClose,
  onSearchChange,
  onSelectRange,
  onSelectSdClass,
  onTogglePhotoOnly,
  onResetFilters,
  onRollFiltered,
  onResetSeenAndRoll,
  onSelectLevel,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const seenSet = new Set(seenLevelIds);
  const poolExhausted = filteredLevels.length > 0 && unrolledCount === 0;

  useEffect(() => {
    if (isOpen) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(t);
    }
  }, [isOpen]);

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/70 backdrop-blur-[4px] z-[700] transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="Archive Filter and Level Index"
        className={`fixed top-0 right-0 w-full max-w-[490px] h-screen bg-[var(--bg-obsidian)] border-l border-[var(--border-amber)] z-[750] flex flex-col transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="px-4 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2.5 bg-[var(--bg-panel)]">
          <span className="text-[13px] font-extrabold tracking-[0.1em] uppercase text-[var(--accent-sodium)]">
            M.E.G. ARCHIVE INDEX &amp; FILTERS
          </span>
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] px-3 py-1.5 rounded-[4px] cursor-pointer inline-flex items-center gap-1.5 hover:border-[var(--border-amber)] hover:text-[var(--accent-sodium)] transition-all"
          >
            <span>CLOSE</span>
            <span className="text-[9.5px] px-1.5 py-0.5 rounded-[3px] border border-white/20 bg-black/40 text-[var(--text-secondary)]">
              ESC
            </span>
          </button>
        </div>

        <div className="px-4 py-3.5 border-b border-[var(--border-subtle)] flex flex-col gap-3 bg-black/25">
          <div className="relative flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search level #, title, entity, or lore..."
              autoComplete="off"
              className="w-full font-mono text-[12.5px] bg-[#06080c] text-[var(--text-primary)] border border-[var(--border-amber)] rounded-[4px] py-2 pl-3 pr-14 outline-none focus:border-[var(--accent-sodium)] focus:shadow-[0_0_0_2px_rgba(229,193,88,0.15)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 font-mono text-[10px] bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)] px-1.5 py-0.5 rounded-[3px] cursor-pointer hover:text-[var(--text-primary)]"
              >
                CLR
              </button>
            )}
          </div>

          <div>
            <div className="text-[10px] tracking-[0.12em] uppercase text-[var(--text-muted)] mb-1.5">
              Cluster / Range
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DRAWER_RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onSelectRange(r)}
                  className={`font-mono text-[11px] px-2 py-1 rounded-[3px] border cursor-pointer transition-all ${
                    activeRange === r
                      ? 'bg-[var(--accent-sodium-dim)] border-[var(--accent-sodium)] text-[var(--accent-sodium)] font-bold'
                      : 'border-[var(--border-subtle)] bg-white/[0.02] text-[var(--text-secondary)] hover:border-[var(--border-amber)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {RANGE_LABELS[r]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] tracking-[0.12em] uppercase text-[var(--text-muted)] mb-1.5">
              Survival Difficulty Class
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SD_CLASS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSelectSdClass(opt.value)}
                  className={`font-mono text-[11px] px-2 py-1 rounded-[3px] border cursor-pointer transition-all ${
                    activeSdClass === opt.value
                      ? 'bg-[var(--accent-sodium-dim)] border-[var(--accent-sodium)] text-[var(--accent-sodium)] font-bold'
                      : 'border-[var(--border-subtle)] bg-white/[0.02] text-[var(--text-secondary)] hover:border-[var(--border-amber)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center gap-2 flex-wrap pt-1">
            <button
              type="button"
              onClick={onTogglePhotoOnly}
              className={`font-mono text-[11px] px-2.5 py-1 rounded-[3px] border cursor-pointer transition-all ${
                photoOnly
                  ? 'bg-[var(--accent-phosphor-dim)] border-[rgba(116,232,163,0.45)] text-[var(--accent-phosphor)] font-bold'
                  : 'border-[var(--border-subtle)] bg-white/[0.02] text-[var(--text-secondary)] hover:border-[var(--border-amber)]'
              }`}
            >
              Verified Photo Only: {photoOnly ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={poolExhausted ? onResetSeenAndRoll : onRollFiltered}
              disabled={filteredLevels.length === 0}
              className="font-mono text-[11px] font-bold tracking-[0.06em] uppercase border border-[var(--border-bright)] bg-gradient-to-br from-[rgba(229,193,88,0.22)] to-[rgba(229,193,88,0.08)] text-[var(--accent-sodium)] px-3 py-1.5 rounded-[4px] cursor-pointer hover:border-[var(--accent-sodium)] disabled:opacity-45 transition-all"
            >
              {poolExhausted
                ? 'RESET SEEN & ROLL AGAIN'
                : `ROLL UNROLLED (${unrolledCount}/${filteredLevels.length})`}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-3 flex flex-col gap-1.5">
          {filteredLevels.length === 0 ? (
            <div className="text-center py-10 px-4 flex flex-col items-center gap-3">
              <div className="text-[12px] text-[var(--text-secondary)]">
                No archival records match the active filter combination.
              </div>
              <button
                type="button"
                onClick={onResetFilters}
                className="font-mono text-[11px] uppercase px-3 py-1.5 rounded-[4px] border border-[var(--border-amber)] bg-[var(--accent-sodium-dim)] text-[var(--accent-sodium)] cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            filteredLevels.map((lvl) => {
              const isActive = lvl.id === currentLevelId;
              const dotColor = SD_STYLE_MAP[lvl.sdClass].color;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    onSelectLevel(lvl);
                    onClose();
                  }}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-[4px] border cursor-pointer transition-all text-left w-full font-mono ${
                    isActive
                      ? 'border-[var(--accent-sodium)] bg-[var(--accent-sodium-dim)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] hover:border-[var(--border-amber)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: dotColor }}
                    />
                    <span className="text-[11px] font-bold text-[var(--accent-sodium)] shrink-0 min-w-[74px]">
                      {lvl.num}
                    </span>
                    <span className="text-[12px] text-[var(--text-primary)] truncate">
                      {lvl.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-[10px] text-[var(--text-muted)]">
                    {seenSet.has(lvl.id) && (
                      <span
                        title="Already rolled this session"
                        className="text-[var(--text-muted)] border border-white/15 bg-white/[0.04] px-1 rounded-[2px]"
                      >
                        ROLLED
                      </span>
                    )}
                    {lvl.canonSource === 'fandom' && (
                      <span className="text-[#d8b4fe] font-bold border border-[rgba(182,138,255,0.4)] bg-[rgba(182,138,255,0.1)] px-1 rounded-[2px]">
                        FANDOM
                      </span>
                    )}
                    {lvl.canonSource === 'sandbox' && (
                      <span className="text-[#f59e0b] font-bold border border-[rgba(245,158,11,0.4)] bg-[rgba(245,158,11,0.1)] px-1 rounded-[2px]">
                        SANDBOX
                      </span>
                    )}
                    {lvl.canonSource === 'non_mainlist' && (
                      <span className="text-[#fbbf24] font-bold border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.1)] px-1 rounded-[2px]">
                        ALT WIKI
                      </span>
                    )}
                    {lvl.img && (
                      <span
                        title="Has archival photograph"
                        className="text-[var(--accent-phosphor)] font-bold"
                      >
                        IMG
                      </span>
                    )}
                    <span>{lvl.sdLabel}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
};
