import { describe, expect, test } from '@jest/globals';
import {
  ENGAGEMENT_DEFAULT,
  REVIEW_AFTER_ROUTINES,
  REVIEW_INTERVAL_DAYS,
  afterBoardComplete,
  afterReviewAsked,
  afterRoutineDone,
  firstStepRoutineId,
  readEngagement,
  shouldAskReview,
  showFirstStep,
} from '../engagement';

const DAY = 24 * 3600 * 1000;
const NOW = new Date('2026-12-11T10:00:00');

test('lecture défensive : valeur abîmée → valeurs par défaut, champ par champ', () => {
  expect(readEngagement(null)).toEqual(ENGAGEMENT_DEFAULT);
  expect(readEngagement('x')).toEqual(ENGAGEMENT_DEFAULT);
  expect(readEngagement({ routinesDone: -3, firstStepHidden: 'oui', reviewDue: 1, reviewAskedAt: 42 })).toEqual(
    ENGAGEMENT_DEFAULT,
  );
  expect(readEngagement({ routinesDone: 2.7, reviewDue: true })).toEqual({ ...ENGAGEMENT_DEFAULT, routinesDone: 2, reviewDue: true });
});

describe('premier pas', () => {
  test('visible jusqu’à la première routine finie, ou fermé à la main', () => {
    expect(showFirstStep(ENGAGEMENT_DEFAULT)).toBe(true);
    expect(showFirstStep(afterRoutineDone(ENGAGEMENT_DEFAULT))).toBe(false);
    expect(showFirstStep({ ...ENGAGEMENT_DEFAULT, firstStepHidden: true })).toBe(false);
  });

  test('routine du matin, ou du soir à partir de 16 h', () => {
    expect(firstStepRoutineId(new Date('2026-12-11T07:30:00'))).toBe('matin');
    expect(firstStepRoutineId(new Date('2026-12-11T15:59:00'))).toBe('matin');
    expect(firstStepRoutineId(new Date('2026-12-11T16:00:00'))).toBe('soir');
  });
});

describe('demande d’avis', () => {
  test(`après la ${REVIEW_AFTER_ROUTINES}e routine finie`, () => {
    let e = ENGAGEMENT_DEFAULT;
    for (let i = 1; i < REVIEW_AFTER_ROUTINES; i++) {
      e = afterRoutineDone(e);
      expect(shouldAskReview(e, NOW)).toBe(false);
    }
    e = afterRoutineDone(e);
    expect(e.routinesDone).toBe(REVIEW_AFTER_ROUTINES);
    expect(shouldAskReview(e, NOW)).toBe(true);
  });

  test('après un tableau de gommettes rempli', () => {
    expect(shouldAskReview(afterBoardComplete(ENGAGEMENT_DEFAULT), NOW)).toBe(true);
  });

  test(`pas plus d’une fois tous les ${REVIEW_INTERVAL_DAYS} jours`, () => {
    const asked = afterReviewAsked(afterBoardComplete(ENGAGEMENT_DEFAULT), NOW);
    expect(shouldAskReview(asked, NOW)).toBe(false);
    // nouveau bon moment, mais trop tôt
    const again = afterRoutineDone(afterBoardComplete(asked));
    expect(shouldAskReview(again, new Date(NOW.getTime() + (REVIEW_INTERVAL_DAYS - 1) * DAY))).toBe(false);
    expect(shouldAskReview(again, new Date(NOW.getTime() + REVIEW_INTERVAL_DAYS * DAY))).toBe(true);
    // date illisible : la demande compte comme ancienne
    expect(shouldAskReview({ ...again, reviewAskedAt: 'hier' }, NOW)).toBe(true);
  });
});
