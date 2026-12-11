import { beforeEach, expect, jest, test } from '@jest/globals';
import { LANG_KEY } from '@/i18n';
import { __resetStoreForTests, readStored, writeStored } from '@/storage/useStoredState';
import { checkOwned, purchase, restore, storePrice } from '../billing';

jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'fr' }] }));

beforeEach(() => {
  __resetStoreForTests();
});

// Ici, pas de Google Play (environnement de test iOS, comme Expo Go) : tout répond « indisponible ».
// Le parcours d'achat avec un store simulé est dans billing-android.test.ts.
test('sans Google Play, achat et restauration répondent « indisponible » dans la langue affichée', async () => {
  const fr = await purchase();
  expect(fr).toMatchObject({ ok: false, reason: 'unavailable' });
  expect(!fr.ok && fr.message).toContain('Google Play ne répond pas');

  // l'écriture attend le chargement de la clé : on attend qu'il soit fini
  await readStored(LANG_KEY, 'auto').ready;
  writeStored(LANG_KEY, 'auto', 'es');
  const es = await restore();
  expect(es).toMatchObject({ ok: false, reason: 'unavailable' });
  expect(!es.ok && es.message).toContain('Google Play no responde');
});

test('sans Google Play, ni prix ni vérification : on garde l’état connu', async () => {
  expect(await storePrice()).toBeNull();
  expect(await checkOwned()).toBeNull();
});
