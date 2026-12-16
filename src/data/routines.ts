import { useCallback } from 'react';
import type { PictoName } from '@/components/Picto';
import type { IconName } from '@/components/ui';
import { L, Lang, LANGS, useLang } from '@/i18n';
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

type DefaultStep = Omit<RoutineStep, 'label'> & { label: L };
type DefaultRoutine = Omit<Routine, 'title' | 'steps'> & { title: L; steps: DefaultStep[] };

/** Routines de départ, dans chaque langue. */
const DEFAULT_ROUTINE_TEXTS: DefaultRoutine[] = [
  {
    id: 'matin',
    title: { fr: 'Le matin', es: 'La mañana' },
    icon: 'sunny',
    gradient: 'sablier',
    steps: [
      { id: 'm1', label: { fr: 'S’habiller', es: 'Vestirse' }, icon: 'shirt', minutes: 5 },
      { id: 'm2', label: { fr: 'Petit-déjeuner', es: 'Desayunar' }, icon: 'cafe', minutes: 15 },
      { id: 'm3', label: { fr: 'Se brosser les dents', es: 'Lavarse los dientes' }, icon: 'tk-brosse-a-dents', minutes: 2 },
      { id: 'm4', label: { fr: 'Chaussures et manteau', es: 'Zapatos y abrigo' }, icon: 'tk-bottes-manteau', minutes: 3 },
      { id: 'm5', label: { fr: 'Prendre son cartable', es: 'Coger la mochila' }, icon: 'tk-cartable', minutes: 0 },
    ],
  },
  {
    id: 'soir',
    // « Le soir » : la routine du coucher, donc « La noche » plutôt que « La tarde »
    title: { fr: 'Le soir', es: 'La noche' },
    icon: 'moon',
    gradient: 'veilleuse',
    steps: [
      { id: 's1', label: { fr: 'Ranger ses jouets', es: 'Recoger los juguetes' }, icon: 'cube', minutes: 5 },
      { id: 's2', label: { fr: 'Bain ou douche', es: 'Baño o ducha' }, icon: 'water', minutes: 10 },
      { id: 's3', label: { fr: 'Mettre son pyjama', es: 'Ponerse el pijama' }, icon: 'shirt', minutes: 3 },
      { id: 's4', label: { fr: 'Se brosser les dents', es: 'Lavarse los dientes' }, icon: 'tk-brosse-a-dents', minutes: 2 },
      { id: 's5', label: { fr: 'Une histoire', es: 'Un cuento' }, icon: 'book', minutes: 10 },
      { id: 's6', label: { fr: 'Au lit !', es: '¡A la cama!' }, icon: 'bed', minutes: 0 },
    ],
  },
];

/** Les routines de départ, écrites dans une langue (même format que les routines enregistrées). */
export function defaultRoutines(lang: Lang): Routine[] {
  return DEFAULT_ROUTINE_TEXTS.map((r) => ({
    ...r,
    title: r.title[lang],
    steps: r.steps.map((s) => ({ ...s, label: s.label[lang] })),
  }));
}

// valeur de départ enregistrée : en français, comme sur les téléphones existants (l'affichage suit la langue)
const DEFAULT_ROUTINES = defaultRoutines('fr');

/** Texte d'origine (dans une langue ou l'autre) → sa version dans `lang` ; sinon `undefined` (texte de l'utilisateur). */
const translated = (text: unknown, def: L | undefined, lang: Lang) =>
  def && LANGS.some((l) => def[l] === text) && def[lang] !== text ? def[lang] : undefined;

/**
 * Affiche une routine de départ dans la langue de l'appli : un titre ou une étape garde la version de la langue
 * courante tant que son texte est encore celui d'origine (reconnu par son id et son texte, en français ou en espagnol).
 * Dès que l'utilisateur l'a modifié, c'est son texte qui s'affiche. Rien n'est réécrit dans le stockage.
 */
export function localizeRoutine(r: Routine, lang: Lang): Routine {
  const def = DEFAULT_ROUTINE_TEXTS.find((d) => d.id === r?.id);
  if (!def) return r;
  const title = translated(r.title, def.title, lang);
  const steps = Array.isArray(r.steps)
    ? r.steps.map((s) => {
        const label = translated(s?.label, def.steps.find((d) => d.id === s?.id)?.label, lang);
        return label === undefined ? s : { ...s, label };
      })
    : r.steps;
  return { ...r, title: title ?? r.title, steps };
}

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

/** Routines propres à chaque enfant, par identifiant d'enfant. */
export type RoutinesByChild = Record<string, Routine[]>;

const asByChild = (v: unknown): RoutinesByChild =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as RoutinesByChild) : {};

/**
 * Routines d'un enfant, telles qu'enregistrées. Tant qu'on n'a rien changé pour lui, il suit la liste
 * commune : celles de départ, ou celles que la famille avait réglées avant que les routines soient par
 * enfant. Une liste vide est un choix (tout a été supprimé) : elle reste vide.
 */
export function routinesOfChild(byChild: unknown, shared: unknown, childId: string): Routine[] {
  const own = asByChild(byChild)[childId];
  if (Array.isArray(own)) return own;
  return Array.isArray(shared) ? (shared as Routine[]) : DEFAULT_ROUTINES;
}

/** Change les routines d'un seul enfant : sa liste se détache alors de la liste commune. */
export const withChildRoutines = (
  byChild: unknown,
  shared: unknown,
  childId: string,
  change: (list: Routine[]) => Routine[],
): RoutinesByChild => ({ ...asByChild(byChild), [childId]: change(routinesOfChild(byChild, shared, childId)) });

/**
 * Les routines, par enfant. La même routine de départ garde le même id chez chaque enfant :
 * une routine se désigne donc toujours par l'enfant ET son id.
 */
export function useRoutines() {
  const lang = useLang();
  // liste commune : lue seulement, comme point de départ de chaque enfant
  const [shared, , sharedLoaded] = useStoredState<Routine[]>('routines.list', DEFAULT_ROUTINES);
  const [byChild, setByChild, byChildLoaded] = useStoredState<RoutinesByChild>('routines.parEnfant', {});
  // routines de départ non modifiées : affichées (et proposées à la modification) dans la langue de l'appli
  const routinesOf = useCallback(
    (childId: string) => upgrade(routinesOfChild(byChild, shared, childId)).map((r) => localizeRoutine(r, lang)),
    [byChild, shared, lang],
  );
  return {
    routinesOf,
    loaded: sharedLoaded && byChildLoaded,
    saveRoutine: (childId: string, r: Routine) =>
      setByChild((all) => withChildRoutines(all, shared, childId, (list) => upsert(list, r))),
    deleteRoutine: (childId: string, id: string) =>
      setByChild((all) => withChildRoutines(all, shared, childId, (list) => list.filter((x) => x.id !== id))),
  };
}

/** Bouton pause pendant une routine (réglage des parents, affiché par défaut). */
export function useRoutinePause() {
  const [raw, setPause] = useStoredState<boolean>('routines.pause', true);
  return [typeof raw === 'boolean' ? raw : true, setPause] as const;
}
