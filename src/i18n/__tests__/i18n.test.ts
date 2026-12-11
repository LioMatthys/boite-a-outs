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
    // donnée abîmée : le français, pas la langue du téléphone
    expect(resolveLang('n’importe quoi')).toBe('fr');
    phone('fr');
    expect(resolveLang('es')).toBe('es');
  });

  test('français par défaut, même sur un téléphone en espagnol', async () => {
    phone('es');
    expect(currentLang()).toBe('fr');
    await readStored(LANG_KEY, 'fr').ready;
    expect(currentLang()).toBe('fr');
    writeStored(LANG_KEY, 'fr', 'auto');
    expect(currentLang()).toBe('es');
  });

  test('hors de React : le réglage enregistré', async () => {
    expect(currentLang()).toBe('fr');
    await readStored(LANG_KEY, 'fr').ready;
    writeStored(LANG_KEY, 'fr', 'es');
    expect(currentLang()).toBe('es');
    expect(tr({ fr: 'Bonjour', es: 'Hola' })).toBe('Hola');
  });
});
