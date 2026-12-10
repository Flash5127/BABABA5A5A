import React from 'react';
import { RANGE_LABELS, SD_STYLE_MAP } from '../data/levels';
import type { BackroomsLevel, LevelRange } from '../types/backrooms';

interface RollerConsoleProps {
  tickerLevel: BackroomsLevel;
  isRolling: boolean;
  justLocked: boolean;
  activeRange: 'all' | LevelRange;
  filteredCount: number;
  unrolledCount: number;
  seenCount: number;
  isPoolExhausted: boolean;
  totalCount: number;
  onRoll: () => void;
  onResetSeenAndRoll: () => void;
  onResetSeenHistory: () => void;
  onPrev: () => void;
  onNext: () => void;
  onCopyLink: () => void;
  onSelectRange: (range: 'all' | LevelRange) => void;
}

const RANGE_KEYS: Array<'all' | LevelRange> = [
  'all',
  '0-99',
  '100-299',
  '300-999',
  '1000+',
  'sub',
  'unnumbered',
];

export const RollerConsole: React.FC<RollerConsoleProps> = ({
  tickerLevel,
  isRolling,
  justLocked,
  activeRange,
  filteredCount,
  unrolledCount,
  seenCount,
  isPoolExhausted,
  totalCount,
  onRoll,
  onResetSeenAndRoll,
  onResetSeenHistory,
  onPrev,
  onNext,
  onCopyLink,
  onSelectRange,
}) => {
  const sdStyle = SD_STYLE_MAP[tickerLevel.sdClass];

  return (
    <section
      aria-label="Level Roller Console"
      className="relative overflow-hidden rounded-[8px] border border-[var(--border-amber)] bg-gradient-to-b from-[var(--bg-panel)] to-[var(--bg-obsidian)] p-4 md:px-[18px] shadow-[0_0_28px_rgba(229,193,88,0.09)] flex flex-col gap-3.5 roller-grid-bg"
    >
      <div className="flex items-center justify-between gap-3.5 flex-wrap relative z-10">
        <div
          className={`flex-1 min-w-[260px] bg-[#05070b] border border-white/10 rounded-[4px] px-4 py-3 flex items-center justify-between gap-3.5 min-h-[62px] overflow-hidden ${
            isRolling ? 'is-rolling' : ''
          } ${justLocked ? 'just-locked' : ''}`}
        >
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
              {isRolling
                ? 'SCANNING ARCHIVAL FREQUENCIES...'
                : 'TERMINAL READY // LOCKED RECORD'}
            </span>
            <div className="text-[15px] md:text-[17px] font-extrabold text-[var(--accent-sodium)] truncate">
              {tickerLevel.num.toUpperCase()} // &ldquo;{tickerLevel.title.toUpperCase()}&rdquo;
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {tickerLevel.canonSource === 'fandom' && (
              <span className="text-[10px] font-bold tracking-[0.1em] uppercase px-2 py-1 rounded-[3px] border text-[#d8b4fe] bg-[rgba(182,138,255,0.12)] border-[rgba(182,138,255,0.42)] whitespace-nowrap">
                [FANDOM CANON]
              </span>
            )}
            <span
              className="text-[11px] font-bold tracking-[0.12em] uppercase px-2.5 py-1 rounded-[3px] border whitespace-nowrap"
              style={{
                color: sdStyle.color,
                backgroundColor: sdStyle.bg,
                borderColor: sdStyle.border,
              }}
            >
              {tickerLevel.sdLabel}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onRoll}
            disabled={isRolling}
            className="font-mono text-[13px] font-extrabold tracking-[0.1em] uppercase border border-[var(--border-bright)] bg-gradient-to-br from-[rgba(229,193,88,0.22)] to-[rgba(229,193,88,0.08)] text-[var(--accent-sodium)] shadow-[0_0_18px_rgba(229,193,88,0.12)] px-5 py-3 rounded-[4px] cursor-pointer inline-flex items-center gap-2 hover:from-[rgba(229,193,88,0.34)] hover:to-[rgba(229,193,88,0.15)] hover:border-[var(--accent-sodium)] hover:text-[#fff3c4] transition-all whitespace-nowrap disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)]"
          >
            {isRolling ? '⟳ SCANNING...' : '▶ ROLL LEVEL'}
          </button>

          <button
            type="button"
            onClick={onRoll}
            disabled={isRolling}
            title="Roll Another Unrolled Level (Shortcut: R)"
            className="font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] px-3 py-2.5 rounded-[4px] cursor-pointer inline-flex items-center gap-2 hover:bg-[var(--bg-hover)] hover:border-[var(--border-amber)] hover:text-[var(--accent-sodium)] transition-all whitespace-nowrap disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)]"
          >
            <span>↻ REROLL</span>
            <span className="text-[9.5px] px-1.5 py-0.5 rounded-[3px] border border-white/20 bg-black/40 text-[var(--text-secondary)]">
              R
            </span>
          </button>

          <button
            type="button"
            onClick={onPrev}
            title="Previous Entry in Archive (Arrow Left)"
            aria-label="Previous Level"
            className="font-mono text-[12px] font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] px-3 py-2.5 rounded-[4px] cursor-pointer hover:bg-[var(--bg-hover)] hover:border-[var(--border-amber)] hover:text-[var(--accent-sodium)] transition-all focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)]"
          >
            ←
          </button>

          <button
            type="button"
            onClick={onNext}
            title="Next Entry in Archive (Arrow Right)"
            aria-label="Next Level"
            className="font-mono text-[12px] font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] px-3 py-2.5 rounded-[4px] cursor-pointer hover:bg-[var(--bg-hover)] hover:border-[var(--border-amber)] hover:text-[var(--accent-sodium)] transition-all focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)]"
          >
            →
          </button>

          <button
            type="button"
            onClick={onCopyLink}
            title="Copy Direct Level Link"
            className="font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] px-3 py-2.5 rounded-[4px] cursor-pointer hover:bg-[var(--bg-hover)] hover:border-[var(--border-amber)] hover:text-[var(--accent-sodium)] transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)]"
          >
            LINK
          </button>
        </div>
      </div>

      {isPoolExhausted && (
        <div
          role="status"
          aria-live="polite"
          className="relative z-10 flex items-center justify-between gap-3 flex-wrap bg-[rgba(255,95,95,0.1)] border border-[rgba(255,95,95,0.45)] rounded-[4px] px-3.5 py-2.5"
        >
          <div className="flex flex-col gap-0.5">
            <span className="text-[11.5px] font-extrabold tracking-[0.12em] uppercase text-[#fca5a5]">
              ALL LEVELS IN POOL ROLLED
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">
              All {filteredCount} matching {filteredCount === 1 ? 'level has' : 'levels have'} been rolled in this session.
            </span>
          </div>
          <button
            type="button"
            onClick={onResetSeenAndRoll}
            disabled={isRolling}
            className="font-mono text-[11px] font-bold tracking-[0.08em] uppercase border border-[var(--accent-sodium)] bg-[var(--accent-sodium-dim)] text-[var(--accent-sodium)] px-3 py-1.5 rounded-[4px] cursor-pointer hover:bg-[var(--accent-sodium)] hover:text-[#090a0d] transition-all whitespace-nowrap disabled:opacity-60"
          >
            ↻ RESET SEEN HISTORY &amp; ROLL AGAIN
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-2.5 flex-wrap border-t border-[var(--border-subtle)] pt-2.5 relative z-10">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10.5px] text-[var(--text-muted)] uppercase tracking-[0.1em] mr-1">
            Cluster:
          </span>
          {RANGE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onSelectRange(key)}
              className={`font-mono text-[11px] px-2.5 py-1 rounded-[3px] border cursor-pointer transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)] ${
                activeRange === key
                  ? 'bg-[var(--accent-sodium-dim)] border-[var(--accent-sodium)] text-[var(--accent-sodium)] font-bold'
                  : 'border-[var(--border-subtle)] bg-white/[0.02] text-[var(--text-secondary)] hover:border-[var(--border-amber)] hover:text-[var(--text-primary)]'
              }`}
            >
              {RANGE_LABELS[key]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="text-[11px] text-[var(--accent-phosphor)] tracking-[0.06em] tabular-nums">
            UNROLLED: {unrolledCount} / {filteredCount} IN POOL ({totalCount} ARCHIVED)
          </div>
          {seenCount > 0 && !isPoolExhausted && (
            <button
              type="button"
              onClick={onResetSeenHistory}
              title={`Clear ${seenCount} rolled level(s) from session history`}
              className="font-mono text-[10px] uppercase tracking-[0.06em] px-2 py-0.5 rounded-[3px] border border-[var(--border-subtle)] bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--border-amber)] hover:text-[var(--accent-sodium)] cursor-pointer transition-all"
            >
              RESET SEEN ({seenCount})
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
