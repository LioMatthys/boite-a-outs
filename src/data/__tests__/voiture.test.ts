import { describe, expect, test } from '@jest/globals';
import { LANGS } from '@/i18n';
import { BINGO, PLATES, RIDDLES, TRAP_QUESTIONS, newPlate, plateText } from '../voiture';

const dup = (l: string[]) => l.filter((x, i) => l.indexOf(x) !== i);

describe('en voiture : les deux langues', () => {
  test('chaque case du bingo a un libellé dans chaque langue', () => {
    for (const b of BINGO) for (const lang of LANGS) expect(b.label[lang].trim()).not.toBe('');
  });
  test('devinettes et questions pièges : autant de contenu en espagnol, sans doublon', () => {
    for (const lang of LANGS) {
      expect(RIDDLES[lang].length).toBeGreaterThanOrEqual(RIDDLES.fr.length * 0.8);
      expect(TRAP_QUESTIONS[lang].length).toBeGreaterThanOrEqual(TRAP_QUESTIONS.fr.length * 0.8);
      expect(dup(RIDDLES[lang].map((r) => r.q))).toEqual([]);
      expect(dup(TRAP_QUESTIONS[lang])).toEqual([]);
      for (const r of RIDDLES[lang]) {
        expect(r.q.trim()).not.toBe('');
        expect(r.a.trim()).not.toBe('');
      }
    }
  });
  test('ponctuation espagnole : ¿…? pour chaque question piège', () => {
    for (const q of TRAP_QUESTIONS.es) expect(q).toMatch(/^¿.*\?$/);
  });
});

describe('plaques', () => {
  test('France : AA-123-AA', () => {
    const plate = newPlate('fr');
    expect(plate.letters).toHaveLength(4);
    expect(plate.digits).toHaveLength(3);
    expect(plateText('fr', { letters: ['A', 'B', 'C', 'D'], digits: [1, 2, 3] })).toBe('AB-123-CD');
  });
  test('Espagne : 1234 BCD, sans voyelles', () => {
    const plate = newPlate('es');
    expect(plate.letters).toHaveLength(3);
    expect(plate.digits).toHaveLength(4);
    expect(plateText('es', { letters: ['B', 'C', 'D'], digits: [1, 2, 3, 4] })).toBe('1234 BCD');
    expect(PLATES.es.letters.join('')).not.toMatch(/[AEIOU]/);
  });
  test('chiffres de 1 à 9, lettres de la liste', () => {
    for (const lang of LANGS) {
      for (let i = 0; i < 50; i++) {
        const p = newPlate(lang);
        for (const d of p.digits) expect(d >= 1 && d <= 9).toBe(true);
        for (const l of p.letters) expect(PLATES[lang].letters).toContain(l);
      }
    }
  });
});
