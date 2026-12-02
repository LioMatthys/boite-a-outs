import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { __resetStoreForTests, readStored, writeStored } from '@/storage/useStoredState';
import { LANG_KEY, currentLang, deviceLang, resolveLang, tr } from '..';

jest.mock('expo-localization', () => ({ getLocales: jest.fn() }));
const locales = getLocales as jest.MockedFunction<typeof getLocales>;
const phone = (languageCode: string | null) =>
  locales.mockReturnValue([{ languageCode } as ReturnType<typeof getLocales>[number]]);

beforeEach(async () => {
  __resetStoreForTests();
  await AsyncStorage.clear();
  phone('fr');
});

describe('langue', () => {
  test('automatique : la langue du téléphone si l’appli la parle, sinon le français', () => {
    phone('es');
    expect(deviceLang()).toBe('es');
    phone('fr');
    expect(deviceLang()).toBe('fr');
    phone('de');
    expect(deviceLang()).toBe('fr');
    phone(null);
    expect(deviceLang()).toBe('fr');
    locales.mockImplementation(() => {
      throw new Error('indisponible');
    });
    expect(deviceLang()).toBe('fr');
  });

  test('un choix explicite l’emporte sur le téléphone', () => {
    phone('es');
    expect(resolveLang('fr')).toBe('fr');
    expect(resolveLang('auto')).toBe('es');
    expect(resolveLang('n’importe quoi')).toBe('es');
    phone('fr');
    expect(resolveLang('es')).toBe('es');
  });

  test('hors de React : le réglage enregistré', async () => {
    expect(currentLang()).toBe('fr');
    await readStored(LANG_KEY, 'auto').ready;
    writeStored(LANG_KEY, 'auto', 'es');
    expect(currentLang()).toBe('es');
    expect(tr({ fr: 'Bonjour', es: 'Hola' })).toBe('Hola');
  });
});
