import { describe, expect, jest, test } from '@jest/globals';
import type { Lang } from '@/i18n';
import {
  BAC_CATEGORIES,
  BAC_DEFAULT,
  GAMES,
  GUESS_THEMES,
  HARD_LETTERS,
  LETTERS,
  TIMESUP_WORDS,
  bacKey,
  bacLabel,
} from '../games';
import { Board, GOAL_MAX, STICKERS, isComplete, pickSticker, withSticker } from '../gommettes';
import { totalMinutes } from '../routines';
import { BINGO, RIDDLES, TRAP_QUESTIONS, bingoLines } from '../voiture';

jest.mock('@/storage/useStoredState', () => ({ useStoredState: jest.fn() }));

const LANGS: Lang[] = ['fr', 'es'];
const dup = (l: string[]) => l.filter((x, i) => l.indexOf(x) !== i);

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
  test.each(LANGS)('pas de doublons dans les listes de mots (%s)', (lang) => {
    expect(dup(TIMESUP_WORDS[lang])).toEqual([]);
    for (const t of GUESS_THEMES) expect(dup(t.cards.map((c) => c.word[lang]))).toEqual([]);
    expect(dup(RIDDLES[lang].map((r) => r.q))).toEqual([]);
    expect(dup(TRAP_QUESTIONS[lang])).toEqual([]);
  });
  test.each(LANGS)('la marque « Time’s Up » n’apparaît plus dans l’app (%s)', (lang) => {
    for (const g of GAMES) expect(`${g.title[lang]} ${g.short?.[lang] ?? ''} ${g.desc[lang]}`).not.toMatch(/time.?s up/i);
  });
  test('chaque contenu existe en espagnol, en quantité comparable au français', () => {
    const close = (fr: number, es: number) => {
      expect(es).toBeGreaterThanOrEqual(Math.floor(fr * 0.8));
      expect(es).toBeLessThanOrEqual(Math.ceil(fr * 1.25));
    };
    close(TIMESUP_WORDS.fr.length, TIMESUP_WORDS.es.length);
    close(LETTERS.fr.length, LETTERS.es.length);
    for (const t of GUESS_THEMES) for (const c of t.cards) expect(c.word.es.trim()).not.toBe('');
    for (const g of GAMES) for (const l of [g.title, g.desc, g.age, g.players, g.duration]) expect(l.es.trim()).not.toBe('');
  });
});

describe('petit bac', () => {
  test('les catégories enregistrées se lisent dans les deux langues', () => {
    // le nom français sert d'identifiant ; le nom espagnol est reconnu aussi
    expect(bacLabel('Prénom', 'es')).toBe('Nombre');
    expect(bacLabel('Nombre', 'fr')).toBe('Prénom');
    expect(bacKey('Fruta o verdura')).toBe('Fruit ou légume');
    // une catégorie ajoutée par l'utilisateur reste telle quelle
    expect(bacLabel('Super-héros', 'es')).toBe('Super-héros');
    expect(bacKey('Super-héros')).toBe('Super-héros');
  });
  test.each(LANGS)('catégories distinctes et lettres cohérentes (%s)', (lang) => {
    expect(dup(BAC_CATEGORIES.map((c) => c[lang]))).toEqual([]);
    for (const id of BAC_DEFAULT) expect(BAC_CATEGORIES.map((c) => c.fr)).toContain(id);
    for (const l of HARD_LETTERS[lang]) expect(LETTERS[lang]).toContain(l);
    // il reste assez de lettres faciles pour une partie
    expect(LETTERS[lang].length - HARD_LETTERS[lang].length).toBeGreaterThanOrEqual(18);
  });
  test('chaque nom, français ou espagnol, désigne sa propre catégorie', () => {
    for (const c of BAC_CATEGORIES) {
      expect(bacKey(c.fr)).toBe(c.fr);
      expect(bacKey(c.es)).toBe(c.fr);
    }
  });
});

describe('devine qui', () => {
  const cards = GUESS_THEMES.flatMap((t) => t.cards);
  test('chaque carte a un mot et un dessin', () => {
    for (const c of cards) {
      for (const lang of LANGS) expect(c.word[lang].trim()).not.toBe('');
      expect(c.emoji.trim()).not.toBe('');
      // un dessin, pas du texte ; teinte de peau par défaut (pas de modificateur)
      expect(c.emoji).not.toMatch(/[a-zA-Z0-9]/);
      expect(c.emoji).not.toMatch(/[\u{1F3FB}-\u{1F3FF}]/u);
    }
  });
  test.each(LANGS)('un mot n’apparaît que dans un seul thème (%s)', (lang) => {
    const words = cards.map((c) => c.word[lang].toLowerCase());
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  });
  test('au moins 40 cartes par thème, identifiants simples', () => {
    for (const t of GUESS_THEMES) {
      expect(t.cards.length).toBeGreaterThanOrEqual(40);
      expect(t.id).toMatch(/^[a-z]+$/);
      expect(t.label.es.trim()).not.toBe('');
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
  test('assez de gommettes différentes pour le plus grand tableau', () => {
    expect(new Set(STICKERS.map((s) => s.id)).size).toBe(STICKERS.length);
    expect(STICKERS.length).toBeGreaterThanOrEqual(GOAL_MAX);
  });
  test('un tableau rempli ne montre jamais deux fois la même gommette', () => {
    for (let run = 0; run < 20; run++) {
      let b: Board = { goal: GOAL_MAX, reward: '', stickers: [], earned: 0 };
      while (!isComplete(b)) b = withSticker(b, (used) => pickSticker(used));
      expect(new Set(b.stickers).size).toBe(GOAL_MAX);
    }
  });
  test('si toutes sont déjà collées, le tirage reprend parmi toutes', () => {
    const all = STICKERS.map((s) => s.id);
    expect(all).toContain(pickSticker(all, () => 0.5));
    expect(pickSticker(['star'], () => 0)).not.toBe('star');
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
