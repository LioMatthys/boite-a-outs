import { describe, expect, jest, test } from '@jest/globals';
import {
  FEATURE_PITCH,
  FREE_LIMITS,
  PERKS,
  PREMIUM_GAMES,
  canAddRoutine,
  isBoardLocked,
  isGameLocked,
  isSongLocked,
  isWakeLocked,
} from '../features';
import { GAMES } from '@/data/games';
import { SONGS } from '@/data/sounds';

jest.mock('@/data/sounds', () => ({ SONGS: [1, 2, 3, 4, 5].map((n) => ({ id: `s${n}` })) }));

describe('version gratuite', () => {
  test('les jeux réservés existent bien dans le catalogue', () => {
    const ids = GAMES.map((g) => g.id);
    for (const id of PREMIUM_GAMES) expect(ids).toContain(id);
  });
  test('au moins deux jeux restent gratuits', () => {
    expect(GAMES.filter((g) => !isGameLocked(g.id, false)).length).toBeGreaterThanOrEqual(2);
  });
  test('routines : on peut ajouter jusqu’à la limite', () => {
    expect(canAddRoutine(FREE_LIMITS.routines - 1, false)).toBe(true);
    expect(canAddRoutine(FREE_LIMITS.routines, false)).toBe(false);
  });
  test('gommettes : les premiers tableaux sont libres', () => {
    expect(isBoardLocked(0, false)).toBe(false);
    expect(isBoardLocked(FREE_LIMITS.boards - 1, false)).toBe(false);
    expect(isBoardLocked(FREE_LIMITS.boards, false)).toBe(true);
  });
  test('veilleuse : les premières berceuses sont libres, il en reste à débloquer', () => {
    expect(isSongLocked(0, false)).toBe(false);
    expect(isSongLocked(FREE_LIMITS.songs, false)).toBe(true);
    expect(SONGS.length).toBeGreaterThan(FREE_LIMITS.songs);
    expect(isWakeLocked(false)).toBe(true);
  });
});

test('Tribukit Famille débloque tout', () => {
  for (const id of PREMIUM_GAMES) expect(isGameLocked(id, true)).toBe(false);
  expect(canAddRoutine(99, true)).toBe(true);
  expect(isBoardLocked(99, true)).toBe(false);
  expect(isSongLocked(99, true)).toBe(false);
  expect(isWakeLocked(true)).toBe(false);
});

describe('textes de l’offre, en français et en espagnol', () => {
  test('chaque avantage et chaque accroche existe dans les deux langues', () => {
    expect(PERKS.length).toBeGreaterThanOrEqual(3);
    for (const perk of PERKS) {
      for (const text of [perk.title, perk.desc]) {
        expect(text.fr.trim()).not.toBe('');
        expect(text.es.trim()).not.toBe('');
      }
    }
    for (const pitch of Object.values(FEATURE_PITCH)) {
      expect(pitch.fr).toContain('Tribukit Famille');
      expect(pitch.es).toContain('Tribukit Familia');
    }
  });
  test('les accroches citent les vraies limites dans les deux langues', () => {
    for (const lang of ['fr', 'es'] as const) {
      expect(FEATURE_PITCH.routines[lang]).toContain(String(FREE_LIMITS.routines));
      expect(FEATURE_PITCH.boards[lang]).toContain(String(FREE_LIMITS.boards));
    }
  });
});
