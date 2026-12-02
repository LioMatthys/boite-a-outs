import type { IconName } from '@/components/ui';
import type { L } from '@/i18n';

export type Song = { id: string; label: L; icon: IconName; source: number };

/**
 * Berceuses de la veilleuse, dans l'ordre d'enchaînement.
 * En espagnol, chaque air porte le nom de sa version connue en Espagne
 * (« Ah ! vous dirai-je » = « Estrellita, ¿dónde estás? », « Frère Jacques » = « Martinillo »).
 */
export const SONGS: Song[] = [
  {
    id: 'brahms',
    label: { fr: 'Berceuse de Brahms', es: 'Nana de Brahms' },
    icon: 'musical-notes',
    source: require('../../assets/sounds/berceuse-brahms.mp3'),
  },
  {
    id: 'lune',
    label: { fr: 'Au clair de la lune', es: 'A la luz de la luna' },
    icon: 'moon',
    source: require('../../assets/sounds/au-clair-de-la-lune.mp3'),
  },
  {
    id: 'maman',
    label: { fr: 'Ah ! vous dirai-je', es: 'Estrellita, ¿dónde estás?' },
    icon: 'star',
    source: require('../../assets/sounds/ah-vous-dirai-je.mp3'),
  },
  {
    id: 'jacques',
    label: { fr: 'Frère Jacques (canon)', es: 'Martinillo (canon)' },
    icon: 'people',
    source: require('../../assets/sounds/frere-jacques.mp3'),
  },
  { id: 'reverie', label: { fr: 'Rêverie', es: 'Ensueño' }, icon: 'sparkles', source: require('../../assets/sounds/reverie.mp3') },
];
