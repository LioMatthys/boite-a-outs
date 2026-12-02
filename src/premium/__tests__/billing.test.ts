import { beforeEach, expect, jest, test } from '@jest/globals';
import { LANG_KEY } from '@/i18n';
import { __resetStoreForTests, readStored, writeStored } from '@/storage/useStoredState';
import { purchase, restore } from '../billing';

jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'fr' }] }));

beforeEach(() => {
  __resetStoreForTests();
});

test('tant que la facturation n’est pas branchée, le message suit la langue affichée', async () => {
  const fr = await purchase();
  expect(fr).toMatchObject({ ok: false, reason: 'unavailable' });
  expect(!fr.ok && fr.message).toContain('Les achats ne sont pas encore ouverts');

  // l'écriture attend le chargement de la clé : on attend qu'il soit fini
  await readStored(LANG_KEY, 'auto').ready;
  writeStored(LANG_KEY, 'auto', 'es');
  const es = await restore();
  expect(es).toMatchObject({ ok: false, reason: 'unavailable' });
  expect(!es.ok && es.message).toContain('Las compras aún no están disponibles');
});
