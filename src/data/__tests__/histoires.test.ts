import { describe, expect, test } from '@jest/globals';
import { LANGS } from '@/i18n';
import { STORY_PARTS, drawCard, drawStory } from '../histoires';

describe('histoires du soir', () => {
  test('chaque carte existe dans les deux langues, en nombre comparable et sans doublon', () => {
    for (const p of STORY_PARTS) {
      for (const lang of LANGS) {
        const cards = p.cards[lang];
        expect(p.label[lang].trim()).not.toBe('');
        expect(cards.length).toBeGreaterThanOrEqual(p.cards.fr.length * 0.8);
        expect(cards.filter((c, i) => cards.indexOf(c) !== i)).toEqual([]);
      }
    }
  });
  test('le tirage prend les cartes de la langue demandée', () => {
    const story = drawStory('es');
    for (const p of STORY_PARTS) expect(p.cards.es).toContain(story[p.key]);
  });
  test('une carte changée n’est jamais la même', () => {
    const first = STORY_PARTS[0].cards.fr[0];
    for (let i = 0; i < 30; i++) expect(drawCard('heros', 'fr', first)).not.toBe(first);
  });
});
