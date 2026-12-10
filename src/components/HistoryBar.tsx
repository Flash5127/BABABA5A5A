import React from 'react';
import { SD_STYLE_MAP } from '../data/levels';
import type { BackroomsLevel } from '../types/backrooms';

interface HistoryBarProps {
  history: BackroomsLevel[];
  currentId: string;
  onSelectLevel: (level: BackroomsLevel) => void;
  onClearHistory: () => void;
}

export const HistoryBar: React.FC<HistoryBarProps> = ({
  history,
  currentId,
  onSelectLevel,
  onClearHistory,
}) => {
  return (
    <section
      aria-label="Recently Rolled Levels"
      className="flex items-center gap-2 bg-[var(--bg-obsidian)] border border-[var(--border-subtle)] rounded-[8px] px-3 py-2 overflow-x-auto"
    >
      <span className="text-[10.5px] text-[var(--text-muted)] uppercase tracking-[0.1em] shrink-0">
        RECENT ROLLS:
      </span>

      <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto pb-0.5">
        {history.length === 0 ? (
          <span className="text-[11px] text-[var(--text-muted)] italic">
            No rolls recorded yet — press SPACE or ROLL LEVEL.
          </span>
        ) : (
          history.map((item) => {
            const isCurrent = item.id === currentId;
            const dotColor = SD_STYLE_MAP[item.sdClass].color;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectLevel(item)}
                className={`font-mono text-[11px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border cursor-pointer whitespace-nowrap transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)] ${
                  isCurrent
                    ? 'border-[var(--accent-sodium)] text-[var(--accent-sodium)] bg-[var(--accent-sodium-dim)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:border-[var(--border-amber)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className="w-[7px] h-[7px] rounded-full shrink-0"
                  style={{ backgroundColor: dotColor }}
                />
                <span>{item.num}</span>
              </button>
            );
          })
        )}
      </div>

      {history.length > 0 && (
        <button
          type="button"
          onClick={onClearHistory}
          title="Clear Roll History"
          className="font-mono text-[11px] px-2.5 py-1 rounded-[3px] border border-[var(--border-subtle)] bg-white/[0.02] text-[var(--text-secondary)] hover:border-[var(--border-amber)] hover:text-[var(--text-primary)] cursor-pointer shrink-0 transition-all"
        >
          CLEAR
        </button>
      )}
    </section>
  );
};
