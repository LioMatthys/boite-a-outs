import { useMemo } from 'react';
import type { PictoName } from '@/components/Picto';
import type { IconName } from '@/components/ui';
import { useStoredState } from '@/storage/useStoredState';
import type { GradientName } from '@/theme';
import { upsert } from './agenda';

export type RoutineStep = { id: string; label: string; icon: PictoName; /** 0 = sans chrono */ minutes: number };
export type Routine = { id: string; title: string; icon: IconName; gradient: GradientName; steps: RoutineStep[] };

/** Pictos proposés pour les étapes (lisibles par un enfant qui ne lit pas encore). */
export const STEP_ICONS: PictoName[] = [
  'shirt', 'cafe', 'restaurant', 'tk-brosse-a-dents', 'water', 'tk-bottes-manteau',
  'footsteps', 'tk-cartable', 'school', 'book', 'bed', 'cube', 'happy',
  'musical-notes', 'basketball', 'bicycle', 'paw', 'leaf', 'medkit',
  'tv', 'alarm', 'heart', 'star', 'pencil', 'color-palette',
  'ice-cream', 'hand-left', 'body', 'glasses', 'sunny', 'moon',
];
export const ROUTINE_ICONS: IconName[] = ['sunny', 'moon', 'school', 'water', 'book', 'star', 'football', 'home'];
export const ROUTINE_GRADIENTS: GradientName[] = ['sablier', 'routines', 'gommettes', 'veilleuse', 'histoires', 'des'];

const DEFAULT_ROUTINES: Routine[] = [
  {
    id: 'matin',
    title: 'Le matin',
    icon: 'sunny',
    gradient: 'sablier',
    steps: [
      { id: 'm1', label: 'S’habiller', icon: 'shirt', minutes: 5 },
      { id: 'm2', label: 'Petit-déjeuner', icon: 'cafe', minutes: 15 },
      { id: 'm3', label: 'Se brosser les dents', icon: 'tk-brosse-a-dents', minutes: 2 },
      { id: 'm4', label: 'Chaussures et manteau', icon: 'tk-bottes-manteau', minutes: 3 },
      { id: 'm5', label: 'Prendre son cartable', icon: 'tk-cartable', minutes: 0 },
    ],
  },
  {
    id: 'soir',
    title: 'Le soir',
    icon: 'moon',
    gradient: 'veilleuse',
    steps: [
      { id: 's1', label: 'Ranger ses jouets', icon: 'cube', minutes: 5 },
      { id: 's2', label: 'Bain ou douche', icon: 'water', minutes: 10 },
      { id: 's3', label: 'Mettre son pyjama', icon: 'shirt', minutes: 3 },
      { id: 's4', label: 'Se brosser les dents', icon: 'tk-brosse-a-dents', minutes: 2 },
      { id: 's5', label: 'Une histoire', icon: 'book', minutes: 10 },
      { id: 's6', label: 'Au lit !', icon: 'bed', minutes: 0 },
    ],
  },
];

export function totalMinutes(r: Routine) {
  return r.steps.reduce((n, s) => n + s.minutes, 0);
}

/**
 * Pictos remplacés depuis la première version : les routines déjà enregistrées sur le téléphone
 * (ou restaurées d'une sauvegarde) prennent les nouveaux pictos, sans toucher aux choix personnels.
 */
export function upgradeStepIcon(step: RoutineStep): RoutineStep {
  const label = typeof step.label === 'string' ? step.label.toLowerCase() : '';
  // « brush » d'Ionicons est un pinceau : il servait pour les dents
  if (step.icon === 'brush' && label.includes('dent')) return { ...step, icon: 'tk-brosse-a-dents' };
  if (step.icon === 'footsteps' && label.includes('manteau')) return { ...step, icon: 'tk-bottes-manteau' };
  if (step.icon === 'school' && label.includes('cartable')) return { ...step, icon: 'tk-cartable' };
  return step;
}
const upgrade = (list: Routine[]) =>
  list.map((r) => (Array.isArray(r?.steps) ? { ...r, steps: r.steps.map(upgradeStepIcon) } : r));

export function useRoutines() {
  const [raw, setRoutines, loaded] = useStoredState<Routine[]>('routines.list', DEFAULT_ROUTINES);
  const routines = useMemo(() => upgrade(Array.isArray(raw) ? raw : DEFAULT_ROUTINES), [raw]);
  const safe = (list: Routine[]) => (Array.isArray(list) ? list : DEFAULT_ROUTINES);
  return {
    routines,
    loaded,
    saveRoutine: (r: Routine) => setRoutines((list) => upsert(safe(list), r)),
    deleteRoutine: (id: string) => setRoutines((list) => safe(list).filter((x) => x.id !== id)),
  };
}
