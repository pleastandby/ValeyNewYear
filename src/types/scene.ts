export type SceneId =
  | 'arrival'
  | 'world'
  | 'message'
  | 'wish'
  | 'newyear'
  | 'gift';

export interface SceneMeta {
  id: SceneId;
  index: number;
  label: string;
  shortLabel: string;
}

export const SCENE_ORDER: SceneMeta[] = [
  { id: 'arrival', index: 0, label: 'The Arrival', shortLabel: 'Arrival' },
  { id: 'world', index: 1, label: 'The Little World', shortLabel: 'World' },
  { id: 'message', index: 2, label: 'A Little Message', shortLabel: 'Letter' },
  { id: 'wish', index: 3, label: 'Make a Wish', shortLabel: 'Wish' },
  { id: 'newyear', index: 4, label: 'Midnight', shortLabel: 'New Year' },
  { id: 'gift', index: 5, label: 'The Final Surprise', shortLabel: 'Gift' },
];
