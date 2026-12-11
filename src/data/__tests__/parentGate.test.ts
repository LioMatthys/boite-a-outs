import { expect, test } from '@jest/globals';
import { makeParentQuestion } from '../parentGate';

/** Générateur pseudo-aléatoire reproductible. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2 ** 31;
    return s / 2 ** 31;
  };
}

test('une multiplication des tables de 6 à 9, trois réponses distinctes dont la bonne', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const q = makeParentQuestion(seeded(seed));
    expect(q.a).toBeGreaterThanOrEqual(6);
    expect(q.a).toBeLessThanOrEqual(9);
    expect(q.b).toBeGreaterThanOrEqual(6);
    expect(q.b).toBeLessThanOrEqual(9);
    expect(q.answer).toBe(q.a * q.b);
    expect(q.choices).toHaveLength(3);
    expect(new Set(q.choices).size).toBe(3);
    expect(q.choices).toContain(q.answer);
    expect(q.choices.every((n) => n > 0)).toBe(true);
  }
});

test('la bonne réponse ne tombe pas toujours au même endroit', () => {
  const positions = new Set<number>();
  for (let seed = 1; seed <= 50; seed++) {
    const q = makeParentQuestion(seeded(seed));
    positions.add(q.choices.indexOf(q.answer));
  }
  expect(positions.size).toBe(3);
});
