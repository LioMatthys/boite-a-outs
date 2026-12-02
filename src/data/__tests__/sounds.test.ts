import { expect, test } from '@jest/globals';
import { SONGS } from '../sounds';

test('chaque berceuse a un nom en français et en espagnol, et un identifiant unique', () => {
  expect(SONGS.length).toBeGreaterThanOrEqual(3);
  for (const s of SONGS) {
    expect(s.label.fr.trim()).not.toBe('');
    expect(s.label.es.trim()).not.toBe('');
  }
  expect(new Set(SONGS.map((s) => s.id)).size).toBe(SONGS.length);
});
