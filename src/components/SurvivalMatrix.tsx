import React from 'react';
import { RANGE_LABELS, SD_STYLE_MAP } from '../data/levels';
import type { BackroomsLevel } from '../types/backrooms';

interface SurvivalMatrixProps {
  level: BackroomsLevel;
}

export const SurvivalMatrix: React.FC<SurvivalMatrixProps> = ({ level }) => {
  const sdStyle = SD_STYLE_MAP[level.sdClass];

  return (
    <div className="bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded-[8px] p-4 flex flex-col gap-3">
      <div
        className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-[4px] border"
        style={{
          backgroundColor: sdStyle.bg,
          borderColor: sdStyle.border,
          borderLeftWidth: '4px',
          borderLeftColor: sdStyle.color,
        }}
      >
        <div>
          <div className="text-[9.5px] tracking-[0.14em] text-[var(--text-secondary)] uppercase">
            SURVIVAL DIFFICULTY DESIGNATION
          </div>
          <div
            className="text-[17px] font-extrabold tracking-[0.06em]"
            style={{ color: sdStyle.color }}
          >
            {level.sdLabel}
          </div>
        </div>
        <span className="text-[10px] tracking-[0.08em] uppercase px-2 py-1 rounded-[3px] bg-white/[0.05] border border-white/10 text-[var(--text-secondary)] whitespace-nowrap">
          {RANGE_LABELS[level.range]}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2.5 text-[11.5px] px-2.5 py-1.5 rounded-[3px] bg-white/[0.025] border border-white/[0.04]">
          <span className="text-[var(--text-muted)] uppercase text-[10px] tracking-[0.08em]">
            Safety Index
          </span>
          <span className="text-[var(--text-primary)] font-semibold text-right">
            {level.safety}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2.5 text-[11.5px] px-2.5 py-1.5 rounded-[3px] bg-white/[0.025] border border-white/[0.04]">
          <span className="text-[var(--text-muted)] uppercase text-[10px] tracking-[0.08em]">
            Security &amp; Stability
          </span>
          <span className="text-[var(--text-primary)] font-semibold text-right">
            {level.security}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2.5 text-[11.5px] px-2.5 py-1.5 rounded-[3px] bg-white/[0.025] border border-white/[0.04]">
          <span className="text-[var(--text-muted)] uppercase text-[10px] tracking-[0.08em]">
            Entity Presence
          </span>
          <span className="text-[var(--text-primary)] font-semibold text-right">
            {level.entitiesStatus}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="bg-[var(--bg-obsidian)] border border-[var(--border-subtle)] rounded-[4px] px-2.5 py-2">
          <div className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--text-muted)] mb-0.5">
            Estimated Scale
          </div>
          <div className="text-[11.5px] text-[var(--text-primary)] font-semibold">
            {level.scale}
          </div>
        </div>
        <div className="bg-[var(--bg-obsidian)] border border-[var(--border-subtle)] rounded-[4px] px-2.5 py-2">
          <div className="text-[9.5px] uppercase tracking-[0.1em] text-[var(--text-muted)] mb-0.5">
            Colonies / Outposts
          </div>
          <div className="text-[11.5px] text-[var(--text-primary)] font-semibold">
            {level.colonies}
          </div>
        </div>
      </div>
    </div>
  );
};
