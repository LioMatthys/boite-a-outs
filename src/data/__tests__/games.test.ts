import { describe, expect, test } from '@jest/globals';
import { WHEEL_SAMPLE, wheelEntries } from '../games';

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

  test('modifiée : gardée telle quelle, même si la famille change', () => {
    expect(wheelEntries(['Glace', 'Crêpe'], 'fr', ['Emma'])).toEqual(['Glace', 'Crêpe']);
    expect(wheelEntries(['Papa', 'Emma'], 'es', ['Emma', 'Noé'])).toEqual(['Papa', 'Emma']);
  });
});
