import { describe, expect, jest, test } from '@jest/globals';
import { GAMES, GUESS_THEMES, TIMESUP_WORDS } from '../games';
import { Board, isComplete, withSticker } from '../gommettes';
import { totalMinutes } from '../routines';
import { BINGO, RIDDLES, TRAP_QUESTIONS, bingoLines } from '../voiture';

jest.mock('@/storage/useStoredState', () => ({ useStoredState: jest.fn() }));

describe('bingo', () => {
  test('3 × 3 : 3 lignes, 3 colonnes, 2 diagonales', () => {
    const lines = bingoLines(3);
    expect(lines).toHaveLength(8);
    expect(lines).toContainEqual([0, 1, 2]);
    expect(lines).toContainEqual([0, 3, 6]);
    expect(lines).toContainEqual([0, 4, 8]);
    expect(lines).toContainEqual([2, 4, 6]);
  });
  test('assez de cases différentes pour une grille 4 × 4', () => {
    expect(new Set(BINGO.map((b) => b.id)).size).toBe(BINGO.length);
    expect(BINGO.length).toBeGreaterThanOrEqual(16);
  });
});

describe('contenus', () => {
  test('pas de doublons dans les listes de mots', () => {
    const dup = (l: string[]) => l.filter((x, i) => l.indexOf(x) !== i);
    expect(dup(TIMESUP_WORDS)).toEqual([]);
    for (const t of GUESS_THEMES) expect(dup(t.cards.map((c) => c.word))).toEqual([]);
    expect(dup(RIDDLES.map((r) => r.q))).toEqual([]);
    expect(dup(TRAP_QUESTIONS)).toEqual([]);
  });
  test('la marque « Time’s Up » n’apparaît plus dans l’app', () => {
    for (const g of GAMES) expect(`${g.title} ${g.desc}`).not.toMatch(/time.?s up/i);
  });
});

describe('devine qui', () => {
  const cards = GUESS_THEMES.flatMap((t) => t.cards);
  test('chaque carte a un mot et un dessin', () => {
    for (const c of cards) {
      expect(c.word.trim()).not.toBe('');
      expect(c.emoji.trim()).not.toBe('');
      // un dessin, pas du texte ; teinte de peau par défaut (pas de modificateur)
      expect(c.emoji).not.toMatch(/[a-zA-Z0-9]/);
      expect(c.emoji).not.toMatch(/[\u{1F3FB}-\u{1F3FF}]/u);
    }
  });
  test('un mot n’apparaît que dans un seul thème', () => {
    const words = cards.map((c) => c.word.toLowerCase());
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  });
  test('au moins 40 cartes par thème, identifiants simples', () => {
    for (const t of GUESS_THEMES) {
      expect(t.cards.length).toBeGreaterThanOrEqual(40);
      expect(t.id).toMatch(/^[a-z]+$/);
    }
    expect(new Set(GUESS_THEMES.map((t) => t.id)).size).toBe(GUESS_THEMES.length);
  });
});

describe('gommettes', () => {
  const board: Board = { goal: 2, reward: '', stickers: [], earned: 0 };
  test('une gommette s’ajoute jusqu’à l’objectif, pas au-delà', () => {
    const one = withSticker(board, () => 'star');
    const two = withSticker(one, () => 'heart');
    expect(two.stickers).toEqual(['star', 'heart']);
    expect(isComplete(two)).toBe(true);
    expect(withSticker(two, () => 'paw')).toBe(two);
  });
});

test('durée totale d’une routine', () => {
  expect(
    totalMinutes({
      id: 'r',
      title: 'Soir',
      icon: 'moon',
      gradient: 'veilleuse',
      steps: [
        { id: '1', label: 'Bain', icon: 'water', minutes: 10 },
        { id: '2', label: 'Lit', icon: 'bed', minutes: 0 },
      ],
    }),
  ).toBe(10);
});
