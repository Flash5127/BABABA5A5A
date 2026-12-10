import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArchiveDrawer } from './components/ArchiveDrawer';
import { DossierDetail } from './components/DossierDetail';
import { HistoryBar } from './components/HistoryBar';
import { RollerConsole } from './components/RollerConsole';
import { SurvivalMatrix } from './components/SurvivalMatrix';
import { TopBar } from './components/TopBar';
import { VisualViewport } from './components/VisualViewport';
import { LEVELS_DB } from './data/levels';
import type { BackroomsLevel, LevelRange, SurvivalClass } from './types/backrooms';
import { audioEngine } from './utils/audioEngine';

function getInitialLevel(): BackroomsLevel {
  if (typeof window !== 'undefined' && window.location.hash) {
    const match = window.location.hash.match(/level=([^&]+)/i);
    if (match?.[1]) {
      const decoded = decodeURIComponent(match[1]);
      const found = LEVELS_DB.find((l) => l.id === decoded);
      if (found) return found;
    }
  }
  return LEVELS_DB[0];
}

export default function App() {
  const [currentLevel, setCurrentLevel] = useState<BackroomsLevel>(getInitialLevel);
  const [tickerLevel, setTickerLevel] = useState<BackroomsLevel>(getInitialLevel);
  const [isRolling, setIsRolling] = useState(false);
  const [justLocked, setJustLocked] = useState(false);
  const [glitchSwap, setGlitchSwap] = useState(false);

  const [history, setHistory] = useState<BackroomsLevel[]>(() => [getInitialLevel()]);
  const [seenLevelIds, setSeenLevelIds] = useState<string[]>([]);
  const [activeRange, setActiveRange] = useState<'all' | LevelRange>('all');
  const [activeSdClass, setActiveSdClass] = useState<'all' | SurvivalClass>('all');
  const [photoOnly, setPhotoOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [crtEnabled, setCrtEnabled] = useState(true);
  const [ambientMuted, setAmbientMuted] = useState(false);
  const [ambientVolume, setAmbientVolume] = useState(35);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const rollTimersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const lockTimerRef = useRef<number | null>(null);
  const glitchTimerRef = useRef<number | null>(null);

  const clearRollTimers = useCallback(() => {
    rollTimersRef.current.forEach((id) => window.clearTimeout(id));
    rollTimersRef.current = [];
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const triggerGlitchEffect = useCallback(() => {
    setGlitchSwap(false);
    if (glitchTimerRef.current !== null) {
      window.clearTimeout(glitchTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      setGlitchSwap(true);
      glitchTimerRef.current = window.setTimeout(() => {
        setGlitchSwap(false);
      }, 360);
    });
  }, []);

  const triggerLockFlash = useCallback(() => {
    setJustLocked(false);
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      setJustLocked(true);
      lockTimerRef.current = window.setTimeout(() => {
        setJustLocked(false);
      }, 560);
    });
  }, []);

  const filteredLevels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LEVELS_DB.filter((lvl) => {
      if (activeRange !== 'all' && lvl.range !== activeRange) return false;
      if (activeSdClass !== 'all' && lvl.sdClass !== activeSdClass) return false;
      if (photoOnly && !lvl.img) return false;
      if (q) {
        const haystack = [
          lvl.id,
          lvl.num,
          lvl.title,
          lvl.altTitle ?? '',
          lvl.sdLabel,
          ...lvl.tags,
          lvl.env,
          lvl.entities ?? '',
          lvl.entrances ?? '',
          lvl.exits ?? '',
          lvl.canonNote ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [activeRange, activeSdClass, photoOnly, searchQuery]);

  const seenSet = useMemo(() => new Set(seenLevelIds), [seenLevelIds]);

  const unrolledLevels = useMemo(
    () => filteredLevels.filter((lvl) => !seenSet.has(lvl.id)),
    [filteredLevels, seenSet]
  );

  const isPoolExhausted = filteredLevels.length > 0 && unrolledLevels.length === 0;

  const commitLevelSelection = useCallback(
    (level: BackroomsLevel, recordHistory = true) => {
      setCurrentLevel(level);
      setTickerLevel(level);
      triggerGlitchEffect();
      audioEngine.adaptToLevel(level);

      if (recordHistory) {
        setHistory((prev) => {
          const deduped = prev.filter((item) => item.id !== level.id);
          return [level, ...deduped].slice(0, 15);
        });
      }

      if (typeof window !== 'undefined') {
        const targetHash = `#level=${encodeURIComponent(level.id)}`;
        if (window.location.hash !== targetHash) {
          window.history.replaceState(null, '', targetHash);
        }
      }
    },
    [triggerGlitchEffect]
  );

  const selectLevelDirectly = useCallback(
    (level: BackroomsLevel) => {
      clearRollTimers();
      setIsRolling(false);
      audioEngine.ensureStarted(level);
      commitLevelSelection(level, true);
    },
    [clearRollTimers, commitLevelSelection]
  );

  const executeRollFromPool = useCallback(
    (pool: BackroomsLevel[], resetSeenFirst = false) => {
      clearRollTimers();
      setIsRolling(true);

      let finalCandidate = pool[Math.floor(Math.random() * pool.length)];
      if (pool.length > 1 && finalCandidate.id === currentLevel.id) {
        const others = pool.filter((l) => l.id !== currentLevel.id);
        finalCandidate = others[Math.floor(Math.random() * others.length)];
      }

      if (resetSeenFirst) {
        setSeenLevelIds([finalCandidate.id]);
      } else {
        setSeenLevelIds((prev) =>
          prev.includes(finalCandidate.id) ? prev : [...prev, finalCandidate.id]
        );
      }

      const tickDelays = [0, 55, 115, 180, 255, 340, 435, 540];
      tickDelays.forEach((delay) => {
        const tid = window.setTimeout(() => {
          const randomTick =
            LEVELS_DB[Math.floor(Math.random() * LEVELS_DB.length)];
          setTickerLevel(randomTick);
        }, delay);
        rollTimersRef.current.push(tid);
      });

      const lockTid = window.setTimeout(() => {
        setIsRolling(false);
        commitLevelSelection(finalCandidate, true);
        triggerLockFlash();
      }, 640);
      rollTimersRef.current.push(lockTid);
    },
    [clearRollTimers, currentLevel.id, commitLevelSelection, triggerLockFlash]
  );

  const rollRandomLevel = useCallback(() => {
    audioEngine.ensureStarted(currentLevel);
    if (isRolling) return;
    if (filteredLevels.length === 0) {
      showToast('NO LEVELS MATCH ACTIVE FILTERS // RESET TO ROLL');
      return;
    }
    if (unrolledLevels.length === 0) {
      showToast('ALL LEVELS IN POOL ROLLED // RESET SEEN HISTORY TO ROLL AGAIN');
      return;
    }

    executeRollFromPool(unrolledLevels, false);
  }, [
    currentLevel,
    isRolling,
    filteredLevels.length,
    unrolledLevels,
    executeRollFromPool,
    showToast,
  ]);

  const handleResetSeenHistory = useCallback(() => {
    setSeenLevelIds([]);
    showToast('SEEN LEVEL HISTORY CLEARED // POOL RESTORED');
  }, [showToast]);

  const handleResetSeenAndRoll = useCallback(() => {
    audioEngine.ensureStarted(currentLevel);
    if (isRolling) return;
    if (filteredLevels.length === 0) {
      setSeenLevelIds([]);
      showToast('NO LEVELS MATCH ACTIVE FILTERS // RESET TO ROLL');
      return;
    }
    executeRollFromPool(filteredLevels, true);
    showToast('SEEN HISTORY RESET // ROLLING FRESH POOL');
  }, [currentLevel, isRolling, filteredLevels, executeRollFromPool, showToast]);

  const handleToggleAmbientMute = useCallback(() => {
    setAmbientMuted((prev) => {
      const next = !prev;
      if (!next) {
        audioEngine.ensureStarted(currentLevel);
      }
      audioEngine.setMuted(next);
      return next;
    });
  }, [currentLevel]);

  const handleVolumeChange = useCallback(
    (vol: number) => {
      const clamped = Math.max(0, Math.min(100, vol));
      setAmbientVolume(clamped);
      audioEngine.ensureStarted(currentLevel);
      audioEngine.setVolume(clamped);
      if (clamped === 0) {
        setAmbientMuted(true);
        audioEngine.setMuted(true);
      } else {
        setAmbientMuted(false);
        audioEngine.setMuted(false);
      }
    },
    [currentLevel]
  );

  const handlePrev = useCallback(() => {
    const pool = filteredLevels.length > 0 ? filteredLevels : LEVELS_DB;
    const idx = pool.findIndex((l) => l.id === currentLevel.id);
    const prevIdx = idx <= 0 ? pool.length - 1 : idx - 1;
    selectLevelDirectly(pool[prevIdx]);
  }, [filteredLevels, currentLevel.id, selectLevelDirectly]);

  const handleNext = useCallback(() => {
    const pool = filteredLevels.length > 0 ? filteredLevels : LEVELS_DB;
    const idx = pool.findIndex((l) => l.id === currentLevel.id);
    const nextIdx = idx === -1 || idx >= pool.length - 1 ? 0 : idx + 1;
    selectLevelDirectly(pool[nextIdx]);
  }, [filteredLevels, currentLevel.id, selectLevelDirectly]);

  const handleCopyLink = useCallback(async () => {
    const url = `${window.location.origin}${window.location.pathname}#level=${encodeURIComponent(currentLevel.id)}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        showToast(`LINK COPIED // ${currentLevel.num.toUpperCase()}`);
      } else {
        showToast(`DIRECT HASH // #level=${currentLevel.id}`);
      }
    } catch {
      showToast(`DIRECT HASH // #level=${currentLevel.id}`);
    }
  }, [currentLevel.id, currentLevel.num, showToast]);

  const handleResetFilters = useCallback(() => {
    setActiveRange('all');
    setActiveSdClass('all');
    setPhotoOnly(false);
    setSearchQuery('');
  }, []);

  const currentLevelRef = useRef(currentLevel);
  useEffect(() => {
    currentLevelRef.current = currentLevel;
  }, [currentLevel]);

  // Automatically start the autonomous soundscape on first user interaction
  useEffect(() => {
    const startOnGesture = () => {
      audioEngine.ensureStarted(currentLevelRef.current);
      audioEngine.setVolume(ambientVolume);
    };
    window.addEventListener('pointerdown', startOnGesture, { once: true });
    window.addEventListener('keydown', startOnGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', startOnGesture);
      window.removeEventListener('keydown', startOnGesture);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const match = window.location.hash.match(/level=([^&]+)/i);
      if (match?.[1]) {
        const decoded = decodeURIComponent(match[1]);
        const found = LEVELS_DB.find((l) => l.id === decoded);
        if (found) {
          selectLevelDirectly(found);
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [selectLevelDirectly]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
        return;
      }

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        rollRandomLevel();
      } else if (e.key === 'r' || e.key === 'R') {
        if (!e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          rollRandomLevel();
        }
      } else if (e.key === 'f' || e.key === 'F') {
        if (!e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          setDrawerOpen((prev) => !prev);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen, rollRandomLevel, handlePrev, handleNext]);

  useEffect(() => {
    return () => {
      clearRollTimers();
      audioEngine.dispose();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
      if (glitchTimerRef.current !== null) window.clearTimeout(glitchTimerRef.current);
    };
  }, [clearRollTimers]);

  const currentArchiveIndex = useMemo(() => {
    const idx = LEVELS_DB.findIndex((l) => l.id === currentLevel.id);
    return idx >= 0 ? idx : 0;
  }, [currentLevel.id]);

  return (
    <div className={crtEnabled ? '' : 'crt-off'}>
      <div className="crt-overlay" aria-hidden="true" />

      <TopBar
        filteredCount={filteredLevels.length}
        crtEnabled={crtEnabled}
        ambientMuted={ambientMuted}
        ambientVolume={ambientVolume}
        isRolling={isRolling}
        onOpenDrawer={() => setDrawerOpen(true)}
        onToggleCrt={() => setCrtEnabled((prev) => !prev)}
        onToggleAmbientMute={handleToggleAmbientMute}
        onVolumeChange={handleVolumeChange}
        onRoll={rollRandomLevel}
      />

      <main className="max-w-[1380px] mx-auto px-3 sm:px-5 pt-4 pb-10 flex flex-col gap-4">
        <RollerConsole
          tickerLevel={tickerLevel}
          isRolling={isRolling}
          justLocked={justLocked}
          activeRange={activeRange}
          filteredCount={filteredLevels.length}
          unrolledCount={unrolledLevels.length}
          seenCount={seenLevelIds.length}
          isPoolExhausted={isPoolExhausted}
          totalCount={LEVELS_DB.length}
          onRoll={rollRandomLevel}
          onResetSeenAndRoll={handleResetSeenAndRoll}
          onResetSeenHistory={handleResetSeenHistory}
          onPrev={handlePrev}
          onNext={handleNext}
          onCopyLink={handleCopyLink}
          onSelectRange={setActiveRange}
        />

        <HistoryBar
          history={history}
          currentId={currentLevel.id}
          onSelectLevel={selectLevelDirectly}
          onClearHistory={() => setHistory([])}
        />

        <section
          aria-label="Level Dossier"
          className={`grid grid-cols-1 lg:grid-cols-[minmax(320px,43%)_1fr] gap-[18px] items-start ${
            glitchSwap ? 'glitch-swap' : ''
          }`}
        >
          <div className="flex flex-col gap-4 lg:sticky lg:top-[80px]">
            <VisualViewport level={currentLevel} />
            <SurvivalMatrix level={currentLevel} />
          </div>

          <DossierDetail
            level={currentLevel}
            entryIndex={currentArchiveIndex}
            totalEntries={LEVELS_DB.length}
          />
        </section>
      </main>

      <ArchiveDrawer
        isOpen={drawerOpen}
        searchQuery={searchQuery}
        activeRange={activeRange}
        activeSdClass={activeSdClass}
        photoOnly={photoOnly}
        filteredLevels={filteredLevels}
        unrolledCount={unrolledLevels.length}
        seenLevelIds={seenLevelIds}
        currentLevelId={currentLevel.id}
        onClose={() => setDrawerOpen(false)}
        onSearchChange={setSearchQuery}
        onSelectRange={setActiveRange}
        onSelectSdClass={setActiveSdClass}
        onTogglePhotoOnly={() => setPhotoOnly((prev) => !prev)}
        onResetFilters={handleResetFilters}
        onRollFiltered={() => {
          setDrawerOpen(false);
          rollRandomLevel();
        }}
        onResetSeenAndRoll={() => {
          setDrawerOpen(false);
          handleResetSeenAndRoll();
        }}
        onSelectLevel={selectLevelDirectly}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[800] bg-[#0b0e15]/95 border border-[var(--accent-sodium)] text-[var(--accent-sodium)] text-[11.5px] font-bold tracking-[0.08em] uppercase px-4 py-2 rounded-[4px] shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-md"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
