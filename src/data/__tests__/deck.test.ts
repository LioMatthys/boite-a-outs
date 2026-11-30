import { describe, expect, test } from '@jest/globals';
import { drawOrder, markSeen, reshuffle } from '../deck';

/** Hasard reproductible pour les tests. */
function seeded(seed = 42) {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

describe('paquet sans répétition', () => {
  const pool = ['a', 'b', 'c', 'd', 'e'];

  test('toutes les cartes passent une fois avant de revoir la même', () => {
    let seen: string[] = [];
    const shown: string[] = [];
    const random = seeded();
    // trois parties courtes de 2 cartes : chaque partie reprend là où la précédente s'est arrêtée
    for (let game = 0; game < 3; game++) {
      const deck = drawOrder(pool, seen, random);
      for (const card of deck.slice(0, 2)) {
        shown.push(card);
        seen = markSeen(seen, card, pool);
      }
    }
    // les 5 premières cartes montrées sont toutes différentes
    expect(new Set(shown.slice(0, 5)).size).toBe(5);
  });

  test('au début d’une partie, seulement les cartes pas encore vues', () => {
    expect(drawOrder(pool, ['a', 'b', 'c'], seeded()).sort()).toEqual(['d', 'e']);
  });

  test('tout vu : le tour recommence avec tout le paquet', () => {
    let seen: string[] = [];
    for (const c of pool) seen = markSeen(seen, c, pool);
    expect(seen).toEqual([]);
    expect(drawOrder(pool, seen, seeded()).sort()).toEqual(pool);
  });

  test('les cartes vues d’un autre thème sont gardées', () => {
    let seen = ['x', 'y'];
    for (const c of pool) seen = markSeen(seen, c, pool);
    expect(seen).toEqual(['x', 'y']);
  });

  test('doublons ignorés', () => {
    expect(drawOrder(['a', 'a', 'b'], [], seeded()).sort()).toEqual(['a', 'b']);
    expect(markSeen(['a'], 'a', pool)).toEqual(['a']);
  });

  test('nouveau mélange : jamais la dernière carte jouée en premier', () => {
    for (let i = 0; i < 50; i++) {
      const deck = reshuffle(pool, 'c', seeded(i));
      expect(deck[0]).not.toBe('c');
      expect([...deck].sort()).toEqual(pool);
    }
  });
});
