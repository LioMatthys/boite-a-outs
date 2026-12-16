import { describe, expect, test } from '@jest/globals';
import { WHEEL_SAMPLE, wheelAfterFamilyChange, wheelEntries } from '../games';

describe('roue du tirage', () => {
  test('jamais modifiée : Papa, Maman et les enfants enregistrés, dans la langue courante', () => {
    expect(wheelEntries(WHEEL_SAMPLE.fr, 'fr', ['Emma', 'Noé'])).toEqual(['Papa', 'Maman', 'Emma', 'Noé']);
    expect(wheelEntries(WHEEL_SAMPLE.fr, 'es', ['Emma'])).toEqual(['Papá', 'Mamá', 'Emma']);
    expect(wheelEntries(WHEEL_SAMPLE.es, 'fr', [])).toEqual(['Papa', 'Maman']);
  });

  test('valeur absente ou abîmée : la famille', () => {
    expect(wheelEntries(null, 'fr', ['Emma'])).toEqual(['Papa', 'Maman', 'Emma']);
    expect(wheelEntries([1, 2], 'fr', [])).toEqual(['Papa', 'Maman']);
  });

  test('modifiée : affichée telle quelle', () => {
    expect(wheelEntries(['Glace', 'Crêpe'], 'fr', ['Emma'])).toEqual(['Glace', 'Crêpe']);
    expect(wheelEntries(['Papa', 'Emma'], 'es', ['Emma', 'Noé'])).toEqual(['Papa', 'Emma']);
  });
});

describe('roue quand la famille change', () => {
  test('jamais modifiée : rien à enregistrer, elle suit déjà la famille', () => {
    expect(wheelAfterFamilyChange(WHEEL_SAMPLE.fr, ['Emma'], ['Emma', 'Noé'])).toBe(WHEEL_SAMPLE.fr);
  });
  test('modifiée : un enfant ajouté y entre, sans doublon', () => {
    expect(wheelAfterFamilyChange(['Papa', 'Emma', 'Mamie'], ['Emma'], ['Emma', 'Noé'])).toEqual(['Papa', 'Emma', 'Mamie', 'Noé']);
    expect(wheelAfterFamilyChange(['Papa', 'noé '], [], ['Noé'])).toEqual(['Papa', 'noé ']);
  });
  test('modifiée : un enfant retiré de la famille en sort', () => {
    expect(wheelAfterFamilyChange(['Papa', 'Emma', 'Noé'], ['Emma', 'Noé'], ['Noé'])).toEqual(['Papa', 'Noé']);
  });
  test('un enfant enlevé de la roue à la main n’y revient pas', () => {
    expect(wheelAfterFamilyChange(['Papa', 'Emma'], ['Emma', 'Noé'], ['Emma', 'Noé', 'Zoé'])).toEqual(['Papa', 'Emma', 'Zoé']);
  });
  test('une roue sans prénom de la famille (desserts, gages) n’est pas touchée', () => {
    expect(wheelAfterFamilyChange(['Glace', 'Crêpe'], ['Emma'], ['Emma', 'Noé'])).toEqual(['Glace', 'Crêpe']);
  });
  test('changer seulement une couleur ne change rien', () => {
    expect(wheelAfterFamilyChange(['Papa', 'Emma'], ['Emma', 'Noé'], ['Emma', 'Noé'])).toEqual(['Papa', 'Emma']);
  });
  test('moins de deux cases restantes : la roue repart de la famille', () => {
    const next = wheelAfterFamilyChange(['Emma', 'Noé'], ['Emma', 'Noé'], ['Noé']);
    expect(wheelEntries(next, 'fr', ['Noé'])).toEqual(['Papa', 'Maman', 'Noé']);
  });
});
