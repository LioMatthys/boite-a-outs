import { afterEach, describe, expect, jest, test } from '@jest/globals';
import type { ConfigContext } from 'expo/config';
import makeConfig from '../../../app.config';
import eas from '../../../eas.json';

/** Charge features.ts avec une config embarquée donnée (expo-constants simulé). */
function loadFeatures(extra?: object): typeof import('../features') {
  let mod: typeof import('../features') | undefined;
  jest.isolateModules(() => {
    jest.doMock('expo-constants', () => ({ __esModule: true, default: { expoConfig: { extra } } }));
    // import() dynamique indisponible sous jest-expo (pas de --experimental-vm-modules)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('../features');
  });
  return mod!;
}

describe('build de test fermé', () => {
  test('le drapeau vient de extra.closedTest, et seulement s’il vaut true', () => {
    expect(loadFeatures(undefined).CLOSED_TEST_BUILD).toBe(false);
    expect(loadFeatures({}).CLOSED_TEST_BUILD).toBe(false);
    expect(loadFeatures({ closedTest: 'true' }).CLOSED_TEST_BUILD).toBe(false);
    const closed = loadFeatures({ closedTest: true });
    expect(closed.CLOSED_TEST_BUILD).toBe(true);
    expect(closed.TEST_UNLOCK).toBe(true);
  });
});

describe('app.config.ts', () => {
  const ctx = { config: { extra: { eas: { projectId: 'p' } } } } as unknown as ConfigContext;
  afterEach(() => {
    delete process.env.TRIBUKIT_CLOSED_TEST;
  });

  test('sans la variable, pas de test fermé, et extra garde le reste', () => {
    expect(makeConfig(ctx).extra).toEqual({ eas: { projectId: 'p' }, closedTest: false });
  });
  test('TRIBUKIT_CLOSED_TEST=1 allume le test fermé', () => {
    process.env.TRIBUKIT_CLOSED_TEST = '1';
    expect(makeConfig(ctx).extra?.closedTest).toBe(true);
  });
});

describe('eas.json', () => {
  const profiles = eas.build as Record<string, { env?: Record<string, string>; channel?: string; extends?: string }>;

  test('seul le profil closed-test pose TRIBUKIT_CLOSED_TEST', () => {
    for (const [name, profile] of Object.entries(profiles))
      expect([name, profile.env?.TRIBUKIT_CLOSED_TEST]).toEqual([name, name === 'closed-test' ? '1' : undefined]);
  });
  test('le test fermé n’hérite de rien et ne reçoit pas de mise à jour OTA', () => {
    expect(profiles['closed-test'].extends).toBeUndefined();
    expect(profiles['closed-test'].channel).toBeUndefined();
    expect(profiles['closed-test'].env?.TRIBUKIT_OTA).toBeUndefined();
  });
});
