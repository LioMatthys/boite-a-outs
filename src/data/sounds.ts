import type { IconName } from '@/components/ui';

export type Song = { id: string; label: string; icon: IconName; source: number };

/** Berceuses de la veilleuse, dans l'ordre d'enchaînement. */
export const SONGS: Song[] = [
  { id: 'brahms', label: 'Berceuse de Brahms', icon: 'musical-notes', source: require('../../assets/sounds/berceuse-brahms.mp3') },
  { id: 'lune', label: 'Au clair de la lune', icon: 'moon', source: require('../../assets/sounds/au-clair-de-la-lune.mp3') },
  { id: 'maman', label: 'Ah ! vous dirai-je', icon: 'star', source: require('../../assets/sounds/ah-vous-dirai-je.mp3') },
  { id: 'jacques', label: 'Frère Jacques (canon)', icon: 'people', source: require('../../assets/sounds/frere-jacques.mp3') },
  { id: 'reverie', label: 'Rêverie', icon: 'sparkles', source: require('../../assets/sounds/reverie.mp3') },
];
