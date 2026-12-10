export interface AmbientMusicTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
  mime: string;
}

// Curated CC0 / CC-BY liminal & atmospheric ambient music tracks (Wikimedia Commons)
const CURATED_AMBIENT_TRACKS: AmbientMusicTrack[] = [
  {
    id: 'moby-la11',
    title: 'LA11 (Long Ambients)',
    artist: 'Moby',
    url: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Moby_-_LA11.mp3',
    mime: 'audio/mpeg',
  },
  {
    id: 'scott-buckley-long-dark',
    title: 'The Long Dark (Ambient Piano)',
    artist: 'Scott Buckley',
    url: 'https://upload.wikimedia.org/wikipedia/commons/9/95/Scott_Buckley_%E2%80%93_The_Long_Dark_%28Ambient_Neoclassical_Piano%29.ogg',
    mime: 'audio/ogg',
  },
  {
    id: 'moby-la4',
    title: 'LA4 (Long Ambients)',
    artist: 'Moby',
    url: 'https://upload.wikimedia.org/wikipedia/commons/7/73/Moby_-_LA4.mp3',
    mime: 'audio/mpeg',
  },
  {
    id: 'dreamstate-zero-point',
    title: 'Zero Point',
    artist: 'Dreamstate Logic',
    url: 'https://upload.wikimedia.org/wikipedia/commons/5/55/Dreamstate_Logic_-_Zero_Point_%28space_ambient%2C_dark_ambient%29.ogg',
    mime: 'audio/ogg',
  },
  {
    id: 'rafael-krux-lights',
    title: 'Lights (Ambient Suspense)',
    artist: 'Rafael Krux',
    url: 'https://upload.wikimedia.org/wikipedia/commons/c/c9/Rafael_Krux_-_Lights_-_Creepy_Ambient_Suspense_%28cc-by%29_%28filmmusic%29.mp3',
    mime: 'audio/mpeg',
  },
  {
    id: 'moby-la2',
    title: 'LA2 (Long Ambients)',
    artist: 'Moby',
    url: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Moby_-_LA2.mp3',
    mime: 'audio/mpeg',
  },
  {
    id: 'alex-deep',
    title: 'Deep (Dark Ambient)',
    artist: 'Alex-Productions',
    url: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Alex-Productions_-_Deep_%28Dark_Ambient_Background_music%29.oga',
    mime: 'audio/ogg',
  },
  {
    id: 'pc3-awarm-signal',
    title: 'A.W.A.R.M. Signal',
    artist: 'P C III',
    url: 'https://upload.wikimedia.org/wikipedia/commons/2/24/P_C_III_-_A.W.A.R.M._Signal.mp3',
    mime: 'audio/mpeg',
  },
];

function shuffleTracks(
  tracks: AmbientMusicTrack[],
  lastTrackId?: string
): AmbientMusicTrack[] {
  const copy = [...tracks];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (lastTrackId && copy.length > 1 && copy[0].id === lastTrackId) {
    const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1));
    [copy[0], copy[swapIdx]] = [copy[swapIdx], copy[0]];
  }
  return copy;
}

class AmbientMusicQueueEngine {
  private audio: HTMLAudioElement | null = null;
  private queue: AmbientMusicTrack[] = [];
  private queueIndex = 0;
  private failedIds = new Set<string>();
  private fadeTimer: number | null = null;

  private isStarted = false;
  private isMuted = false;
  private volume = 0.22; // gentle comfortable default (22%)
  private consecutiveErrors = 0;

  private getTargetGain(): number {
    if (this.isMuted) return 0;
    return Math.max(0, Math.min(1, this.volume));
  }

  private clearFade(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private fadeVolumeTo(target: number, durationMs = 1100): void {
    const audio = this.audio;
    if (!audio) return;
    this.clearFade();

    const clampedTarget = Math.max(0, Math.min(1, target));
    const startVol = audio.volume;
    const steps = 20;
    const stepMs = Math.max(20, Math.floor(durationMs / steps));
    let step = 0;

    this.fadeTimer = window.setInterval(() => {
      if (!this.audio) {
        this.clearFade();
        return;
      }
      step += 1;
      const ratio = Math.min(1, step / steps);
      this.audio.volume = Math.max(
        0,
        Math.min(1, startVol + (clampedTarget - startVol) * ratio)
      );
      if (ratio >= 1) {
        this.clearFade();
      }
    }, stepMs);
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (this.audio) return this.audio;

    const audio = new Audio();
    audio.preload = 'auto';
    audio.loop = false;
    audio.volume = 0;

    const playable = CURATED_AMBIENT_TRACKS.filter((track) => {
      const support = audio.canPlayType(track.mime);
      return support === 'probably' || support === 'maybe';
    });
    const sourcePool =
      playable.length > 0
        ? playable
        : CURATED_AMBIENT_TRACKS.filter((t) => t.mime === 'audio/mpeg');

    this.queue = shuffleTracks(sourcePool);
    this.queueIndex = 0;

    audio.onended = () => {
      this.consecutiveErrors = 0;
      this.advanceQueue();
    };

    audio.onerror = () => {
      const current = this.queue[this.queueIndex];
      if (current) {
        this.failedIds.add(current.id);
      }
      this.consecutiveErrors += 1;
      if (this.consecutiveErrors < this.queue.length && !this.isMuted) {
        this.advanceQueue();
      }
    };

    this.audio = audio;
    return audio;
  }

  private playCurrentTrack(): void {
    const audio = this.ensureAudioElement();
    if (!audio || this.queue.length === 0) return;

    const track = this.queue[this.queueIndex];
    if (!track) return;

    this.clearFade();
    audio.volume = 0;
    audio.src = track.url;
    audio.load();

    if (this.isMuted) return;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          this.consecutiveErrors = 0;
          this.fadeVolumeTo(this.getTargetGain(), 1200);
        })
        .catch(() => {
          // Browser autoplay may require another user gesture; keep ready without errors
        });
    } else {
      this.fadeVolumeTo(this.getTargetGain(), 1200);
    }
  }

  private advanceQueue(): void {
    if (this.queue.length === 0) return;
    const finishedTrack = this.queue[this.queueIndex];

    let nextIndex = this.queueIndex + 1;
    if (nextIndex >= this.queue.length) {
      const usable = this.queue.filter((t) => !this.failedIds.has(t.id));
      const pool = usable.length > 0 ? usable : this.queue;
      this.queue = shuffleTracks(pool, finishedTrack?.id);
      nextIndex = 0;
    }

    this.queueIndex = nextIndex;
    this.playCurrentTrack();
  }

  public ensureStarted(): void {
    const audio = this.ensureAudioElement();
    if (!audio) return;

    if (!this.isStarted) {
      this.isStarted = true;
      this.playCurrentTrack();
      return;
    }

    if (!this.isMuted && audio.paused) {
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          this.fadeVolumeTo(this.getTargetGain(), 900);
        }).catch(() => {
          // ignore pending autoplay block
        });
      }
    }
  }

  public setVolume(percent: number): void {
    this.volume = Math.max(0, Math.min(1, percent / 100));
    if (this.audio && !this.isMuted) {
      this.clearFade();
      this.audio.volume = this.getTargetGain();
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    const audio = this.ensureAudioElement();
    if (!audio) return;

    if (muted) {
      this.clearFade();
      audio.volume = 0;
      if (!audio.paused) {
        audio.pause();
      }
    } else {
      if (!this.isStarted) {
        this.ensureStarted();
      } else {
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            this.fadeVolumeTo(this.getTargetGain(), 700);
          }).catch(() => {
            // ignore autoplay block
          });
        }
      }
    }
  }

  public dispose(): void {
    this.clearFade();
    if (this.audio) {
      this.audio.onended = null;
      this.audio.onerror = null;
      this.audio.pause();
      this.audio.src = '';
      this.audio = null;
    }
    this.isStarted = false;
  }
}

export const audioEngine = new AmbientMusicQueueEngine();
