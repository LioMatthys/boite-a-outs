/**
 * Repères d'usage gardés sur le téléphone, jamais envoyés nulle part. Ils servent à :
 * - montrer la carte « Premier pas » de l'accueil tant qu'aucune routine n'a été menée au bout ;
 * - demander un avis Google Play après un bon moment (3e routine finie, tableau de gommettes rempli),
 *   au retour sur l'accueil plutôt qu'en pleine fête.
 * Hors des sauvegardes (PRIVATE_KEYS) : c'est l'histoire de ce téléphone, pas de la famille.
 */
import { useCallback, useMemo } from 'react';
import { useStoredState } from '@/storage/useStoredState';

export const ENGAGEMENT_KEY = 'engagement';

export type Engagement = {
  /** routines menées jusqu'à la dernière étape */
  routinesDone: number;
  /** carte « Premier pas » fermée à la main */
  firstStepHidden: boolean;
  /** un bon moment vient de passer : proposer l'avis au prochain passage sur l'accueil */
  reviewDue: boolean;
  /** dernière demande d'avis (ISO) */
  reviewAskedAt: string | null;
};

export const ENGAGEMENT_DEFAULT: Engagement = {
  routinesDone: 0,
  firstStepHidden: false,
  reviewDue: false,
  reviewAskedAt: null,
};

/** Demande d'avis après cette routine finie. */
export const REVIEW_AFTER_ROUTINES = 3;
/** Pas plus d'une demande d'avis tous les… (Google limite aussi de son côté). */
export const REVIEW_INTERVAL_DAYS = 60;

/** Lecture défensive : valeur abîmée ou absente → valeurs par défaut, champ par champ. */
export function readEngagement(v: unknown): Engagement {
  const o = v && typeof v === 'object' ? (v as Partial<Engagement>) : {};
  const n = Number(o.routinesDone);
  return {
    routinesDone: Number.isFinite(n) && n > 0 ? Math.floor(n) : 0,
    firstStepHidden: o.firstStepHidden === true,
    reviewDue: o.reviewDue === true,
    reviewAskedAt: typeof o.reviewAskedAt === 'string' ? o.reviewAskedAt : null,
  };
}

export function afterRoutineDone(e: Engagement): Engagement {
  const routinesDone = e.routinesDone + 1;
  return { ...e, routinesDone, reviewDue: e.reviewDue || routinesDone >= REVIEW_AFTER_ROUTINES };
}

export const afterBoardComplete = (e: Engagement): Engagement => ({ ...e, reviewDue: true });

export const afterReviewAsked = (e: Engagement, now = new Date()): Engagement => ({
  ...e,
  reviewDue: false,
  reviewAskedAt: now.toISOString(),
});

export function shouldAskReview(e: Engagement, now = new Date()): boolean {
  if (!e.reviewDue) return false;
  if (!e.reviewAskedAt) return true;
  const last = new Date(e.reviewAskedAt).getTime();
  // date illisible : on considère la demande comme ancienne
  if (!Number.isFinite(last)) return true;
  return now.getTime() - last >= REVIEW_INTERVAL_DAYS * 24 * 3600 * 1000;
}

export const showFirstStep = (e: Engagement) => !e.firstStepHidden && e.routinesDone === 0;

/** Routine proposée pour le premier pas : celle du matin, ou du soir après 16 h. */
export const firstStepRoutineId = (now = new Date()) => (now.getHours() >= 16 ? 'soir' : 'matin');

/** Repères d'usage et actions pour les mettre à jour (actions stables d'un rendu à l'autre). */
export function useEngagement() {
  const [raw, setRaw, loaded] = useStoredState<Engagement>(ENGAGEMENT_KEY, ENGAGEMENT_DEFAULT);
  const update = useCallback(
    (f: (e: Engagement) => Engagement) => setRaw((prev) => f(readEngagement(prev))),
    [setRaw],
  );
  const engagement = useMemo(() => readEngagement(raw), [raw]);
  return {
    engagement,
    loaded,
    routineDone: useCallback(() => update(afterRoutineDone), [update]),
    boardComplete: useCallback(() => update(afterBoardComplete), [update]),
    hideFirstStep: useCallback(() => update((e) => ({ ...e, firstStepHidden: true })), [update]),
    reviewAsked: useCallback(() => update((e) => afterReviewAsked(e)), [update]),
  };
}
