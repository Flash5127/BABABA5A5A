export type LevelRange =
  | '0-99'
  | '100-299'
  | '300-999'
  | '1000+'
  | 'sub'
  | 'unnumbered';

export type SurvivalClass =
  | 'class-0'
  | 'class-1'
  | 'class-2'
  | 'class-3'
  | 'class-4'
  | 'class-5'
  | 'habitable'
  | 'deadzone'
  | 'undetermined'
  | 'special';

export type BiomeType =
  | 'yellow_lobby'
  | 'parking_warehouse'
  | 'pipe_tunnel'
  | 'electrical'
  | 'office'
  | 'hotel'
  | 'darkness'
  | 'ocean'
  | 'cave'
  | 'suburbs'
  | 'wheat'
  | 'city'
  | 'forest'
  | 'cyber'
  | 'void'
  | 'arcade'
  | 'poolrooms'
  | 'atrium'
  | 'desert'
  | 'staircase'
  | 'snow'
  | 'subway'
  | 'stopmotion'
  | 'library'
  | 'hospital_run'
  | 'playground'
  | 'amusement_park'
  | 'diner'
  | 'party_room'
  | 'indoor_play'
  | 'theater'
  | 'grand_hotel';

export interface BackroomsLevel {
  id: string;
  num: string;
  title: string;
  altTitle?: string;
  range: LevelRange;
  sdClass: SurvivalClass;
  sdLabel: string;
  safety: string;
  security: string;
  entitiesStatus: string;
  biome: BiomeType;
  scale: string;
  colonies: string;
  tags: string[];
  env: string;
  entities?: string;
  entrances?: string;
  exits?: string;
  navNote: string;
  canonSource: 'wikidot' | 'fandom' | 'sandbox' | 'non_mainlist';
  canonNote?: string;
  photoSearchQuery?: string;
  img: string | null;
  imgAlt: string;
  imgSource: string;
}
