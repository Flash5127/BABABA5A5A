import { useCallback, useEffect, useState } from 'react';
import type { BackroomsLevel, BiomeType } from '../types/backrooms';

export interface ArchivalPhotoCandidate {
  url: string;
  title: string;
  sourceLabel: string;
}

const COMMONS_ENDPOINT = 'https://commons.wikimedia.org/w/api.php';
const VALID_IMAGE_EXT_RE = /\.(jpe?g|png|webp)$/i;
const NON_PHOTO_RE =
  /(?:\b(diagram|map|chart|graph|schematic|blueprint|floorplan|plan|logo|icon|symbol|seal|coat[_\s-]of[_\s-]arms|flag|emblem|vector|svg|infographic|timeline|layout|screenshot|menu|poster|cover|scan|book|newspaper|wikitable|locator|orthographic|drawing|illustration|sketch)\b|^EFTA\d+)/i;

const TITLE_STOPWORDS = new Set([
  'the',
  'of',
  'a',
  'an',
  'and',
  'or',
  'in',
  'on',
  'at',
  'to',
  'from',
  'for',
  'with',
  'my',
  'you',
  'your',
  'all',
  'i',
  'got',
  'this',
  'that',
  'was',
  'is',
  'are',
  'back',
  'into',
  'towards',
  'across',
  'any',
  'beyond',
  'finally',
  'travelled',
  'dearly',
  'newly',
  'true',
  'end',
  'ending',
  'alone',
  'motion',
  'memories',
  'inverted',
  'cheated',
  'point',
  'fold',
  'pit',
  'stop',
  'hub',
  'void',
  'home',
  'chance',
  'game',
  'boiling',
  'frogs',
  'charwood',
  'brink',
  'cygnus',
  'blanche',
  'kitty',
  'kittys',
  'sanguine',
  'reservoir',
  'moribund',
  'th3',
  'sh4dy',
  'gr3y',
  'melanoleukophobia',
  'snackrooms',
  'playland',
  'redlands',
  'zenith',
  'aesthetic',
  'timeless',
  'diurnal',
  'petrified',
  'paradise',
  'forever',
  'eternal',
  'dune',
  'impaled',
  'lukewarm',
  'grand',
  'opening',
  'lights',
  'out',
  'run',
  'life',
  'fun',
  'redrooms',
  'manila',
  'enormous',
  'perfectly',
  'normal',
  'level',
  'remodeled',
  'mess',
  'corrupted',
  'numbered',
  'fragmented',
  'hell',
  'welcome',
  'quarter',
  'bunker',
  'dreaded',
  'rockin',
]);

const BIOME_FALLBACK_KEYWORDS: Record<BiomeType, string> = {
  yellow_lobby: 'empty office corridor yellow carpet',
  parking_warehouse: 'empty concrete parking garage interior',
  pipe_tunnel: 'industrial tunnel pipes corridor',
  electrical: 'electrical substation transformer corridor',
  office: 'empty office hallway fluorescent',
  hotel: 'empty hotel corridor hallway',
  darkness: 'dark tunnel corridor night',
  ocean: 'dark stormy ocean waves',
  cave: 'limestone cave cavern',
  suburbs: 'suburban street night fog',
  wheat: 'golden wheat field overcast',
  city: 'city skyscraper canyon street',
  forest: 'misty forest trees trail',
  cyber: 'futuristic metallic corridor interior',
  void: 'night sky deep space nebula',
  arcade: 'retro neon arcade interior',
  poolrooms: 'indoor tiled swimming pool',
  atrium: 'modern atrium interior skylight',
  desert: 'desert highway asphalt',
  staircase: 'spiral staircase architecture',
  snow: 'icy tundra winter landscape',
  subway: 'empty subway train interior',
  stopmotion: 'green rolling hills pastel sky',
  library: 'quiet library bookshelves hall',
  hospital_run: 'hospital corridor hallway',
  playground: 'playground swings night',
  amusement_park: 'roller coaster fog',
  diner: 'retro diner interior',
  party_room: 'birthday party balloons',
  indoor_play: 'indoor playground',
  theater: 'theater seats interior',
  grand_hotel: 'grand hotel corridor',
};

const ENV_KEYWORD_RULES: Array<[RegExp, string]> = [
  [/aircraft carrier|essex-class/i, 'aircraft carrier interior corridor'],
  [/casino|roulette|morgana/i, 'casino neon street interior'],
  [/trampoline/i, 'indoor trampoline park'],
  [/playland|crawl tubes|ball pits/i, 'indoor playground plastic'],
  [/roller-skating|roller rink/i, 'roller skating rink interior'],
  [/pizza|roller rockin/i, 'retro pizza arcade neon'],
  [/art gallery|museum/i, 'art gallery museum interior'],
  [/tea fields|tea plantations|charwood/i, 'tea plantation misty hills'],
  [/hot spring|mineral spring/i, 'underground cave hot spring'],
  [/diner|snackrooms|café/i, 'retro diner interior'],
  [/victorian library|cygnus/i, 'victorian library bookshelves'],
  [/modern public library|the end/i, 'modern library bookshelves'],
  [/ikea|furniture store|showroom/i, 'furniture warehouse showroom'],
  [/sunset.*beach|sandbar/i, 'sunset beach ocean coast'],
  [/stilt houses|saline ocean/i, 'wooden stilt house ocean'],
  [/stop-motion|rolling grass hills/i, 'green rolling hills sky'],
  [/desert highway|two-lane|asphalt highway/i, 'desert highway road'],
  [/sand dunes|gold dust|dune/i, 'desert sand dunes'],
  [/zero-gravity orbital station|space station/i, 'space station interior'],
  [/1:1.*moon|plastic.*moon/i, 'moon craters surface'],
  [/attic|rafters|floorboards/i, 'old wooden attic interior'],
  [/apartment|boiling frogs/i, 'empty apartment hallway corridor'],
  [/mansion|decay zone/i, 'abandoned victorian mansion interior'],
  [/pastel-pink|kitty/i, 'pastel pink bedroom interior'],
  [/sewer/i, 'brick sewer tunnel underground'],
  [/parking garage|car park/i, 'empty concrete parking garage'],
  [/airport|concourse|baggage/i, 'empty airport terminal interior'],
  [/shopping mall|storefronts/i, 'empty shopping mall interior'],
  [/spiral stairwell|wooden spiral/i, 'wooden spiral staircase'],
  [/crimson forest|blood-red forest/i, 'red autumn forest mist'],
  [/enchanted forest|dusk/i, 'twilight forest trees path'],
  [/autumn park|streetlamps/i, 'autumn park night streetlamp'],
  [/passenger train/i, 'passenger train interior seats'],
  [/metro|subway/i, 'empty subway station platform'],
  [/hospital/i, 'hospital corridor hallway'],
  [/crimson.*pool|red.*pool/i, 'indoor pool red light'],
  [/white-tiled|poolrooms/i, 'indoor tiled swimming pool'],
  [/monochrome|light switch/i, 'black and white hallway interior'],
  [/cinder-block|blue floor/i, 'concrete hallway corridor'],
  [/rustic restaurant|pit stop/i, 'empty diner restaurant interior'],
  [/neon.*vaporwave|aesthetic/i, 'neon city night retro'],
  [/gaming hall|theater backstage/i, 'theater backstage corridor'],
  [/suburban.*house|suburban.*home/i, 'suburban house interior room'],
  [/hotel|beverly room|lukewarm hotel/i, 'hotel corridor hallway'],
];

const resultsCache = new Map<string, ArchivalPhotoCandidate[]>();

export function buildCommonsSearchQueries(level: BackroomsLevel): string[] {
  const queries: string[] = [];

  if (level.photoSearchQuery && level.photoSearchQuery.trim()) {
    const cleanCustom = level.photoSearchQuery.trim();
    queries.push(`filetype:bitmap ${cleanCustom}`);

    // If 3+ words return 0 hits due to Wikimedia AND semantics, fall back once to first 2 words
    const words = cleanCustom.split(/\s+/).filter(Boolean);
    if (words.length >= 3) {
      queries.push(`filetype:bitmap ${words.slice(0, 2).join(' ')}`);
    }
    return queries;
  }

  const combinedText = `${level.title} ${level.tags.join(' ')} ${level.env}`;

  let envPhrase = BIOME_FALLBACK_KEYWORDS[level.biome] ?? 'empty interior';
  for (const [pattern, keyword] of ENV_KEYWORD_RULES) {
    if (pattern.test(combinedText)) {
      envPhrase = keyword;
      break;
    }
  }

  const rawTitleWords = level.title
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length >= 3 && !TITLE_STOPWORDS.has(w) && !/^\d+$/.test(w));

  const uniqueTitleWords = Array.from(new Set(rawTitleWords)).slice(0, 2);
  const envWords = envPhrase.split(/\s+/);
  const mergedPrimary = [
    ...uniqueTitleWords,
    ...envWords.filter((ew) => !uniqueTitleWords.includes(ew.toLowerCase())),
  ]
    .slice(0, 3)
    .join(' ');

  if (mergedPrimary) {
    queries.push(`filetype:bitmap ${mergedPrimary}`);
  }
  const pureEnvQuery = `filetype:bitmap ${envWords.slice(0, 2).join(' ')}`;
  if (pureEnvQuery !== queries[0]) {
    queries.push(pureEnvQuery);
  }

  return queries;
}

interface CommonsPage {
  title?: string;
  index?: number;
  imageinfo?: Array<{
    url?: string;
    thumburl?: string;
  }>;
}

function parseCommonsPages(pagesMap: Record<string, CommonsPage> | undefined): ArchivalPhotoCandidate[] {
  if (!pagesMap) return [];

  const pages = Object.values(pagesMap).sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
  const candidates: ArchivalPhotoCandidate[] = [];
  const seenUrls = new Set<string>();

  for (const page of pages) {
    const rawTitle = page.title ?? '';
    const info = page.imageinfo?.[0];
    const imageUrl = info?.thumburl || info?.url;
    if (!imageUrl || seenUrls.has(imageUrl)) continue;

    // Strip "File:" and query string when checking extension
    const cleanFileName = rawTitle.replace(/^File:/i, '');
    if (!VALID_IMAGE_EXT_RE.test(cleanFileName)) continue;
    if (NON_PHOTO_RE.test(cleanFileName)) continue;

    seenUrls.add(imageUrl);
    const readableTitle = cleanFileName.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ');
    candidates.push({
      url: imageUrl,
      title: readableTitle,
      sourceLabel: `Wikimedia Commons (${readableTitle})`,
    });
  }

  return candidates;
}

async function fetchCommonsPhotos(
  query: string,
  signal: AbortSignal
): Promise<ArchivalPhotoCandidate[]> {
  const url = `${COMMONS_ENDPOINT}?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url&iiurlwidth=1000&gsrsearch=${encodeURIComponent(query)}`;

  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    query?: { pages?: Record<string, CommonsPage> };
  };
  return parseCommonsPages(data?.query?.pages);
}

export interface UseLevelPhotosResult {
  candidates: ArchivalPhotoCandidate[];
  activeCandidate: ArchivalPhotoCandidate | null;
  activeIndex: number;
  validCandidatesCount: number;
  isSearching: boolean;
  isVerifiedLoaded: boolean;
  hasMultiplePhotos: boolean;
  handleImageLoad: () => void;
  handleImageError: () => void;
  cycleNextPhoto: () => void;
}

export function useLevelPhotos(level: BackroomsLevel): UseLevelPhotosResult {
  const [candidates, setCandidates] = useState<ArchivalPhotoCandidate[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(() => new Set());
  const [isSearching, setIsSearching] = useState(false);
  const [isVerifiedLoaded, setIsVerifiedLoaded] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setFailedUrls(new Set());
    setIsVerifiedLoaded(false);

    // Preserve curated level.img directly without querying Commons
    if (level.img) {
      setCandidates([
        {
          url: level.img,
          title: level.imgAlt || `${level.num} archival photograph`,
          sourceLabel: level.imgSource,
        },
      ]);
      setIsSearching(false);
      return;
    }

    const cached = resultsCache.get(level.id);
    if (cached) {
      setCandidates(cached);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setCandidates([]);
    setIsSearching(true);

    (async () => {
      const queries = buildCommonsSearchQueries(level);
      let found: ArchivalPhotoCandidate[] = [];

      for (const query of queries) {
        if (controller.signal.aborted) return;
        try {
          const matches = await fetchCommonsPhotos(query, controller.signal);
          if (matches.length > 0) {
            found = matches;
            break;
          }
        } catch {
          if (controller.signal.aborted) return;
          // Stop cleanly on abort or network/rate error and fall back
          break;
        }
      }

      if (!cancelled && !controller.signal.aborted) {
        if (found.length > 0) {
          resultsCache.set(level.id, found);
        }
        setCandidates(found);
        setIsSearching(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [level.id, level.img, level.imgAlt, level.imgSource, level.num, level.title, level.biome, level.env, level.tags, level.photoSearchQuery]);

  // Compute remaining candidates that haven't failed onload
  const activeCandidate =
    candidates[activeIndex] && !failedUrls.has(candidates[activeIndex].url)
      ? candidates[activeIndex]
      : null;

  const remainingValid = candidates.filter((c) => !failedUrls.has(c.url));
  const hasMultiplePhotos = !level.img && remainingValid.length > 1;

  const handleImageLoad = useCallback(() => {
    setIsVerifiedLoaded(true);
  }, []);

  const handleImageError = useCallback(() => {
    setIsVerifiedLoaded(false);
    const current = candidates[activeIndex];
    if (!current) return;

    const nextSet = new Set(failedUrls);
    nextSet.add(current.url);
    setFailedUrls(nextSet);

    const nextValidIdx = candidates.findIndex(
      (c, idx) => idx !== activeIndex && !nextSet.has(c.url)
    );
    if (nextValidIdx !== -1) {
      setActiveIndex(nextValidIdx);
    }
  }, [activeIndex, candidates, failedUrls]);

  const cycleNextPhoto = useCallback(() => {
    if (candidates.length <= 1) return;
    setIsVerifiedLoaded(false);
    for (let offset = 1; offset <= candidates.length; offset++) {
      const idx = (activeIndex + offset) % candidates.length;
      if (!failedUrls.has(candidates[idx].url)) {
        setActiveIndex(idx);
        return;
      }
    }
  }, [activeIndex, candidates, failedUrls]);

  return {
    candidates,
    activeCandidate,
    activeIndex,
    validCandidatesCount: remainingValid.length,
    isSearching,
    isVerifiedLoaded,
    hasMultiplePhotos,
    handleImageLoad,
    handleImageError,
    cycleNextPhoto,
  };
}
