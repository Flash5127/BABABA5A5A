import React from 'react';
import type { BackroomsLevel } from '../types/backrooms';

interface DossierDetailProps {
  level: BackroomsLevel;
  entryIndex: number;
  totalEntries: number;
}

export const DossierDetail: React.FC<DossierDetailProps> = ({
  level,
  entryIndex,
  totalEntries,
}) => {
  const paddedIndex = String(entryIndex + 1).padStart(3, '0');
  const hasNavigationCards = Boolean(level.entrances || level.exits);

  return (
    <article className="bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
      <div className="px-5 py-[18px] border-b border-[var(--border-subtle)] bg-gradient-to-br from-[rgba(229,193,88,0.06)] via-transparent to-transparent">
        <div className="flex items-center justify-between gap-2.5 flex-wrap mb-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[var(--accent-sodium)] bg-[var(--accent-sodium-dim)] border border-[var(--border-amber)] px-2.5 py-0.5 rounded-[3px]">
              {level.num}
            </span>
            {level.canonSource === 'fandom' ? (
              <span className="text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#d8b4fe] bg-[rgba(182,138,255,0.12)] border border-[rgba(182,138,255,0.42)] px-2 py-0.5 rounded-[3px]">
                [FANDOM CANON]
              </span>
            ) : level.canonSource === 'sandbox' ? (
              <span className="text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#f59e0b] bg-[rgba(245,158,11,0.12)] border border-[rgba(245,158,11,0.42)] px-2 py-0.5 rounded-[3px]">
                [WIKIDOT SANDBOX / NON-MAINLIST]
              </span>
            ) : level.canonSource === 'non_mainlist' ? (
              <span className="text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#fbbf24] bg-[rgba(251,191,36,0.12)] border border-[rgba(251,191,36,0.42)] px-2 py-0.5 rounded-[3px]">
                [ALT WIKI / NON-MAINLIST]
              </span>
            ) : (
              <span className="text-[10.5px] font-semibold tracking-[0.12em] uppercase text-[var(--accent-cyan)] bg-[rgba(103,195,255,0.08)] border border-[rgba(103,195,255,0.28)] px-2 py-0.5 rounded-[3px]">
                WIKIDOT CANON
              </span>
            )}
          </div>
          <span className="text-[10.5px] text-[var(--text-muted)] uppercase tracking-[0.1em] tabular-nums">
            ENTRY {paddedIndex} / {totalEntries}
          </span>
        </div>

        <h2 className="text-[22px] md:text-[24px] font-extrabold tracking-[-0.01em] text-[var(--text-primary)] leading-tight mb-1">
          {level.title}
        </h2>

        {level.altTitle && (
          <div className="text-[12px] text-[var(--text-secondary)] mb-3">
            Aliases: {level.altTitle}
          </div>
        )}

        <div className={`flex flex-wrap gap-1.5 ${level.altTitle ? '' : 'mt-2.5'}`}>
          {level.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] tracking-[0.08em] uppercase px-2 py-0.5 rounded-[3px] bg-white/[0.04] border border-white/10 text-[var(--text-secondary)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="p-5 flex flex-col gap-[18px]">
        <section className="flex flex-col gap-1.5">
          <h3 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent-sodium)] flex items-center gap-2 after:content-[''] after:flex-1 after:h-px after:bg-gradient-to-r after:from-[var(--border-amber)] after:to-transparent">
            01 // Environment &amp; Atmosphere
          </h3>
          <p className="text-[13px] text-[#d6dbe5] leading-[1.68]">{level.env}</p>
        </section>

        {level.entities && (
          <section className="flex flex-col gap-1.5">
            <h3 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent-sodium)] flex items-center gap-2 after:content-[''] after:flex-1 after:h-px after:bg-gradient-to-r after:from-[var(--border-amber)] after:to-transparent">
              02 // Notable Entities &amp; Hazards
            </h3>
            <p className="text-[13px] text-[#d6dbe5] leading-[1.68]">{level.entities}</p>
          </section>
        )}

        {(hasNavigationCards || level.navNote) && (
          <section className="flex flex-col gap-2">
            <h3 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent-sodium)] flex items-center gap-2 after:content-[''] after:flex-1 after:h-px after:bg-gradient-to-r after:from-[var(--border-amber)] after:to-transparent">
              03 // Entrances, Exits &amp; Navigation
            </h3>

            {hasNavigationCards && (
              <div
                className={`grid grid-cols-1 ${
                  level.entrances && level.exits ? 'sm:grid-cols-2' : ''
                } gap-3`}
              >
                {level.entrances && (
                  <div className="bg-[var(--bg-obsidian)] border border-[var(--border-subtle)] rounded-[4px] p-3">
                    <h4 className="text-[10.5px] tracking-[0.12em] uppercase text-[var(--accent-phosphor)] font-bold mb-1.5">
                      [→] Known Entrances
                    </h4>
                    <p className="text-[12px] text-[var(--text-secondary)] leading-[1.55]">
                      {level.entrances}
                    </p>
                  </div>
                )}

                {level.exits && (
                  <div className="bg-[var(--bg-obsidian)] border border-[var(--border-subtle)] rounded-[4px] p-3">
                    <h4 className="text-[10.5px] tracking-[0.12em] uppercase text-[var(--accent-cyan)] font-bold mb-1.5">
                      [←] Known Exits
                    </h4>
                    <p className="text-[12px] text-[var(--text-secondary)] leading-[1.55]">
                      {level.exits}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-1 px-3 py-2.5 rounded-[4px] bg-[rgba(103,195,255,0.06)] border border-[rgba(103,195,255,0.22)] text-[12px] text-[#cbe8ff]">
              <strong className="uppercase tracking-[0.06em] text-[var(--accent-cyan)] mr-1.5">
                NAV ADVISORY:
              </strong>
              {level.navNote}
            </div>
          </section>
        )}

        {level.canonNote && (
          <section className="flex flex-col gap-1.5">
            <h3 className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent-sodium)] flex items-center gap-2 after:content-[''] after:flex-1 after:h-px after:bg-gradient-to-r after:from-[var(--border-amber)] after:to-transparent">
              04 // Archival Canon Notes
            </h3>
            <div className="bg-white/[0.02] border border-dashed border-[rgba(229,193,88,0.3)] rounded-[4px] p-3 text-[12px] text-[var(--text-secondary)] leading-[1.6]">
              {level.canonNote}
            </div>
          </section>
        )}
      </div>
    </article>
  );
};
