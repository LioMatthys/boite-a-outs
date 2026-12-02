import { describe, expect, test } from '@jest/globals';
import { LANGS } from '@/i18n';
import {
  ADVENT_GIFTS,
  CHRISTMAS,
  TREE,
  adventDay,
  adventHeadline,
  canOpenDoor,
  missedDoors,
  openDoor,
  openedDays,
} from '../avent';

describe('période', () => {
  test('du 1er au 25 décembre seulement : il disparaît le 26', () => {
    expect(adventDay(new Date(2026, 10, 30, 23, 59))).toBeNull();
    expect(adventDay(new Date(2026, 11, 1, 0, 0))).toBe(1);
    expect(adventDay(new Date(2026, 11, 24, 18, 0))).toBe(24);
    expect(adventDay(new Date(2026, 11, 25, 23, 59))).toBe(25);
    expect(adventDay(new Date(2026, 11, 26, 0, 0))).toBeNull();
    expect(adventDay(new Date(2027, 0, 1))).toBeNull();
  });
});

describe('cases', () => {
  test('une case par jour : un sapin à deux étages pour les jours 1 à 24, l’étoile pour Noël', () => {
    expect(ADVENT_GIFTS).toHaveLength(CHRISTMAS);
    const doors = [...TREE.flat(), CHRISTMAS].sort((a, b) => a - b);
    expect(doors).toEqual(Array.from({ length: CHRISTMAS }, (_, i) => i + 1));
    expect(TREE.map((row) => row.length)).toEqual([1, 2, 3, 4, 2, 3, 4, 5]);
  });
  test('chaque cadeau est un objet différent, avec un dessin, un nom et une phrase dans chaque langue', () => {
    expect(new Set(ADVENT_GIFTS.map((g) => g.emoji)).size).toBe(ADVENT_GIFTS.length);
    for (const lang of LANGS) {
      expect(new Set(ADVENT_GIFTS.map((g) => g.name[lang])).size).toBe(ADVENT_GIFTS.length);
      for (const g of ADVENT_GIFTS) {
        expect(g.emoji.length).toBeGreaterThan(0);
        expect(g.name[lang].trim().length).toBeGreaterThan(0);
        expect(g.line[lang].trim().length).toBeGreaterThan(0);
      }
    }
  });
  test('on ne peut pas ouvrir une case en avance, les jours passés restent ouvrables', () => {
    expect(canOpenDoor(5, 5)).toBe(true);
    expect(canOpenDoor(3, 5)).toBe(true);
    expect(canOpenDoor(6, 5)).toBe(false);
    expect(canOpenDoor(25, 24)).toBe(false);
    expect(canOpenDoor(0, 5)).toBe(false);
  });
  test('ouvrir une case : ajoutée une fois, et jamais en avance', () => {
    let s = openDoor(undefined, 2026, 1, 3);
    expect(s).toEqual({ year: 2026, days: [1] });
    s = openDoor(s, 2026, 1, 3);
    expect(s.days).toEqual([1]);
    s = openDoor(s, 2026, 4, 3);
    expect(s.days).toEqual([1]);
    s = openDoor(s, 2026, 3, 3);
    expect(s.days).toEqual([1, 3]);
  });
  test('l’année suivante, le calendrier repart de zéro', () => {
    const last = { year: 2026, days: [1, 2, 3] };
    expect(openedDays(last, 2026)).toEqual([1, 2, 3]);
    expect(openedDays(last, 2027)).toEqual([]);
    expect(openDoor(last, 2027, 1, 1)).toEqual({ year: 2027, days: [1] });
  });
  test('une valeur abîmée ne fait rien planter', () => {
    expect(openedDays(null, 2026)).toEqual([]);
    expect(openedDays('cases', 2026)).toEqual([]);
    expect(openedDays({ year: 2026, days: [1, 'deux', 40, 2.5, 3] }, 2026)).toEqual([1, 3]);
  });
});

describe('textes', () => {
  test('la case du jour, puis le compte à rebours', () => {
    expect(adventHeadline(1, [], 'fr')).toBe('Aujourd’hui, on ouvre la case 1 !');
    expect(adventHeadline(1, [1], 'fr')).toBe('Plus que 24 dodos avant Noël !');
    expect(adventHeadline(24, [24], 'fr')).toBe('Plus qu’un dodo avant Noël !');
    expect(adventHeadline(25, [], 'fr')).toBe('Joyeux Noël ! On ouvre l’étoile du sapin.');
    expect(adventHeadline(25, [25], 'fr')).toBe('Joyeux Noël !');
  });
  test('en espagnol, on compte les nuits', () => {
    expect(adventHeadline(1, [], 'es')).toBe('¡Hoy se abre la casilla 1!');
    expect(adventHeadline(1, [1], 'es')).toBe('¡Faltan 24 noches para Navidad!');
    expect(adventHeadline(24, [24], 'es')).toBe('¡Solo falta una noche para Navidad!');
    expect(adventHeadline(25, [], 'es')).toBe('¡Feliz Navidad! Se abre la estrella del árbol.');
    expect(adventHeadline(25, [25], 'es')).toBe('¡Feliz Navidad!');
  });
  test('les cases oubliées', () => {
    expect(missedDoors(1, [])).toEqual([]);
    expect(missedDoors(4, [1, 3])).toEqual([2]);
    expect(missedDoors(4, [1, 2, 3, 4])).toEqual([]);
  });
});
