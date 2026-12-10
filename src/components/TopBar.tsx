import React from 'react';

interface TopBarProps {
  filteredCount: number;
  crtEnabled: boolean;
  ambientMuted: boolean;
  ambientVolume: number;
  isRolling: boolean;
  onOpenDrawer: () => void;
  onToggleCrt: () => void;
  onToggleAmbientMute: () => void;
  onVolumeChange: (volume: number) => void;
  onRoll: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  filteredCount,
  crtEnabled,
  ambientMuted,
  ambientVolume,
  isRolling,
  onOpenDrawer,
  onToggleCrt,
  onToggleAmbientMute,
  onVolumeChange,
  onRoll,
}) => {
  return (
    <header className="sticky top-0 z-40 min-h-[64px] bg-[#080a0f]/90 backdrop-blur-md border-b border-[var(--border-amber)] flex items-center justify-between gap-3 px-4 md:px-5 py-2.5 flex-wrap">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-2.5 h-2.5 rounded-full bg-[var(--accent-sodium)] shadow-[0_0_10px_var(--accent-sodium)] shrink-0 animate-beacon"
          title="M.E.G. Terminal Online"
        />
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] tracking-[0.14em] text-[var(--accent-phosphor)] uppercase truncate">
            M.E.G. // ARCHIVAL NODE-04 // CROSS-WIKI DATABASE
          </span>
          <h1 className="text-[14px] md:text-[15px] font-extrabold tracking-[0.06em] text-[var(--text-primary)] drop-shadow-[0_0_12px_rgba(229,193,88,0.2)] truncate">
            THE BACKROOMS // LEVEL ROLLER &amp; ARCHIVE
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={onOpenDrawer}
          title="Open Level Index & Filters (Shortcut: F)"
          className="font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] px-3 py-2 rounded-[4px] cursor-pointer inline-flex items-center gap-2 hover:bg-[var(--bg-hover)] hover:border-[var(--border-amber)] hover:text-[var(--accent-sodium)] transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)]"
        >
          <span>INDEX / FILTERS</span>
          <span className="bg-[var(--accent-sodium)] text-[#090a0d] font-extrabold text-[10px] px-1.5 py-0.5 rounded-full tabular-nums">
            {filteredCount}
          </span>
          <span className="text-[9.5px] px-1.5 py-0.5 rounded-[3px] border border-white/20 bg-black/40 text-[var(--text-secondary)]">
            F
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleCrt}
          title="Toggle CRT Scanline Overlay"
          className={`font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase border px-3 py-2 rounded-[4px] cursor-pointer inline-flex items-center gap-1.5 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)] ${
            crtEnabled
              ? 'border-[rgba(116,232,163,0.45)] text-[var(--accent-phosphor)] bg-[var(--accent-phosphor-dim)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-amber)]'
          }`}
        >
          CRT: {crtEnabled ? 'ON' : 'OFF'}
        </button>

        <div className="inline-flex items-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] rounded-[4px] px-2.5 py-1.5">
          <button
            type="button"
            onClick={onToggleAmbientMute}
            title="Mute / Unmute Liminal Ambient Music"
            className={`font-mono text-[11px] font-semibold tracking-[0.06em] uppercase cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)] ${
              !ambientMuted
                ? 'text-[var(--accent-phosphor)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {ambientMuted ? 'MUTED' : 'AUDIO'}
          </button>

          <input
            type="range"
            min={0}
            max={100}
            value={ambientMuted ? 0 : ambientVolume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Ambient Volume"
            title={`Volume: ${ambientMuted ? 0 : ambientVolume}%`}
            className="w-[74px] accent-[var(--accent-sodium)] cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={onRoll}
          disabled={isRolling}
          title="Roll Random Level (Shortcut: Space)"
          className="font-mono text-[11.5px] font-bold tracking-[0.06em] uppercase border border-[var(--border-bright)] bg-gradient-to-br from-[rgba(229,193,88,0.22)] to-[rgba(229,193,88,0.08)] text-[var(--accent-sodium)] shadow-[0_0_18px_rgba(229,193,88,0.12)] px-3 py-2 rounded-[4px] cursor-pointer inline-flex items-center gap-2 hover:from-[rgba(229,193,88,0.34)] hover:to-[rgba(229,193,88,0.15)] hover:border-[var(--accent-sodium)] hover:text-[#fff3c4] transition-all whitespace-nowrap disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[var(--accent-sodium)]"
        >
          <span>{isRolling ? 'ROLLING...' : 'ROLL LEVEL'}</span>
          <span className="text-[9.5px] px-1.5 py-0.5 rounded-[3px] border border-white/20 bg-black/40 text-[var(--text-secondary)]">
            SPACE
          </span>
        </button>
      </div>
    </header>
  );
};
