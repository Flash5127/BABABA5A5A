import type { BackroomsLevel, LevelRange, SurvivalClass } from '../types/backrooms';
import { LEVELS_CLUSTER_1 } from './levelsCluster1';
import { LEVELS_CLUSTER_2 } from './levelsCluster2';
import { LEVELS_SUB_AND_ENIGMATIC } from './levelsSubAndEnigmatic';

export const LEVELS_DB: BackroomsLevel[] = [
  ...LEVELS_CLUSTER_1,
  ...LEVELS_CLUSTER_2,
  ...LEVELS_SUB_AND_ENIGMATIC,
];

export const RANGE_LABELS: Record<'all' | LevelRange, string> = {
  all: 'ALL',
  '0-99': '0–99',
  '100-299': '100–299',
  '300-999': '300–999',
  '1000+': '1000+',
  sub: 'SUB-LEVELS',
  unnumbered: 'UNNUMBERED / NEGATIVE',
};

export const SD_CLASS_OPTIONS: Array<{ value: 'all' | SurvivalClass; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'class-0', label: 'Class 0' },
  { value: 'class-1', label: 'Class 1' },
  { value: 'class-2', label: 'Class 2' },
  { value: 'class-3', label: 'Class 3' },
  { value: 'class-4', label: 'Class 4' },
  { value: 'class-5', label: 'Class 5' },
  { value: 'habitable', label: 'Habitable' },
  { value: 'deadzone', label: 'Deadzone' },
  { value: 'undetermined', label: 'Undetermined' },
  { value: 'special', label: 'Variable / Special' },
];

export const SD_STYLE_MAP: Record<
  SurvivalClass,
  { color: string; bg: string; border: string }
> = {
  'class-0': {
    color: '#74e8a3',
    bg: 'rgba(116, 232, 163, 0.09)',
    border: 'rgba(116, 232, 163, 0.35)',
  },
  'class-1': {
    color: '#e5c158',
    bg: 'rgba(229, 193, 88, 0.09)',
    border: 'rgba(229, 193, 88, 0.38)',
  },
  'class-2': {
    color: '#f4b740',
    bg: 'rgba(244, 183, 64, 0.10)',
    border: 'rgba(244, 183, 64, 0.40)',
  },
  'class-3': {
    color: '#ff9c47',
    bg: 'rgba(255, 156, 71, 0.11)',
    border: 'rgba(255, 156, 71, 0.42)',
  },
  'class-4': {
    color: '#ff6b4a',
    bg: 'rgba(255, 107, 74, 0.12)',
    border: 'rgba(255, 107, 74, 0.45)',
  },
  'class-5': {
    color: '#ff4444',
    bg: 'rgba(255, 68, 68, 0.14)',
    border: 'rgba(255, 68, 68, 0.50)',
  },
  habitable: {
    color: '#67c3ff',
    bg: 'rgba(103, 195, 255, 0.11)',
    border: 'rgba(103, 195, 255, 0.42)',
  },
  deadzone: {
    color: '#ff2e55',
    bg: 'rgba(255, 46, 85, 0.15)',
    border: 'rgba(255, 46, 85, 0.52)',
  },
  undetermined: {
    color: '#98a2b3',
    bg: 'rgba(152, 162, 179, 0.10)',
    border: 'rgba(152, 162, 179, 0.35)',
  },
  special: {
    color: '#b68aff',
    bg: 'rgba(182, 138, 255, 0.12)',
    border: 'rgba(182, 138, 255, 0.42)',
  },
};

export const BIOME_DISPLAY_NAMES: Record<string, string> = {
  yellow_lobby: 'MONO-YELLOW',
  parking_warehouse: 'CONCRETE BAY',
  pipe_tunnel: 'UTILITY CONDUIT',
  electrical: 'HIGH VOLTAGE',
  office: 'CORPORATE GRID',
  hotel: 'PATTERNED HALL',
  darkness: 'SENSORY BLACKOUT',
  ocean: 'OPEN WATER',
  cave: 'SUBTERRANEAN',
  suburbs: 'RESIDENTIAL NIGHT',
  wheat: 'OVERCAST PLAIN',
  city: 'URBAN SPRAWL',
  forest: 'CANOPY BIOME',
  cyber: 'DATA MATRIX',
  void: 'VOID EXPANSE',
  arcade: 'NEON INTERIOR',
  poolrooms: 'TILED AQUATICS',
  atrium: 'ATRIUM COURT',
  desert: 'ARID DUNES',
  staircase: 'SPIRAL SHAFT',
  snow: 'GLACIAL ZONE',
  subway: 'RAIL TUNNEL',
  stopmotion: 'PASTEL HILLS',
  library: 'STACKED ARCHIVE',
  hospital_run: 'CRIMSON CORRIDOR',
  playground: 'PLAYGROUND COURTYARD',
  amusement_park: 'AMUSEMENT PARK',
  diner: 'DINER / CAFÉ',
  party_room: 'PARTY HALL',
  indoor_play: 'INDOOR PLAY COMPLEX',
  theater: 'THEATER COMPLEX',
  grand_hotel: 'GRAND HOTEL TOWER',
};
