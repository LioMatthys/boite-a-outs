import { beforeEach, describe, expect, test } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  __resetStoreForTests,
  exportAll,
  importAll,
  isBackup,
  readStored,
  writeStored,
} from '../useStoredState';
import { sanitizeBackupData } from '../validate';

const PREFIX = 'boite:v1:';

beforeEach(async () => {
  __resetStoreForTests();
  await AsyncStorage.clear();
});

describe('écritures', () => {
  test('une écriture avant la fin du chargement ne remplace pas les données enregistrées', async () => {
    // tableau de gommettes déjà enregistré pour deux enfants
    await AsyncStorage.setItem(PREFIX + 'gommettes.boards', JSON.stringify({ lea: { stickers: ['star'] }, tom: { stickers: [] } }));
    // l'écran colle une gommette à Tom avant que la clé soit chargée
    writeStored<Record<string, { stickers: string[] }>>('gommettes.boards', {}, (all) => ({
      ...all,
      tom: { stickers: [...(all.tom?.stickers ?? []), 'heart'] },
    }));
    await readStored('gommettes.boards', {}).ready;
    await new Promise((r) => setTimeout(r, 0));

    const expected = { lea: { stickers: ['star'] }, tom: { stickers: ['heart'] } };
    expect(readStored('gommettes.boards', {}).value).toEqual(expected);
    expect(JSON.parse((await AsyncStorage.getItem(PREFIX + 'gommettes.boards'))!)).toEqual(expected);
  });

  test('une donnée illisible laisse la valeur initiale', async () => {
    await AsyncStorage.setItem(PREFIX + 'des.count', '{pas du json');
    const r = readStored('des.count', 2);
    await r.ready;
    expect(readStored('des.count', 2).value).toBe(2);
  });
});

describe('sauvegarde', () => {
  test('l’achat Tribukit Famille n’est jamais exporté', async () => {
    await AsyncStorage.setItem(PREFIX + 'premium', JSON.stringify({ unlocked: true }));
    await AsyncStorage.setItem(PREFIX + 'des.count', '3');
    const b = await exportAll();
    expect(isBackup(b)).toBe(true);
    expect(b.data).toEqual({ 'des.count': 3 });
  });

  test('isBackup refuse les fichiers étrangers', () => {
    expect(isBackup(null)).toBe(false);
    expect(isBackup({ app: 'autre', version: 1, data: {} })).toBe(false);
    expect(isBackup({ app: 'boite-a-outils', version: 2, data: {} })).toBe(false);
    expect(isBackup({ app: 'boite-a-outils', version: 1, data: null })).toBe(false);
    expect(isBackup({ app: 'boite-a-outils', version: 1, data: [] })).toBe(false);
  });

  test('l’import écarte les valeurs abîmées et garde le reste', async () => {
    await AsyncStorage.setItem(PREFIX + 'ancienne.cle', '1');
    await AsyncStorage.setItem(PREFIX + 'premium', JSON.stringify({ unlocked: true }));
    const data = await importAll({
      app: 'boite-a-outils',
      version: 1,
      createdAt: '2026-11-29T10:00:00.000Z',
      data: {
        'agenda.events': [
          { id: 'ok', title: 'Judo', date: '2026-11-04', memberIds: [], weekly: true, reminder: 'veille' },
          { id: 'ko', title: 42 },
        ],
        'routines.list': 'pas une liste',
        'des.count': 3,
        premium: { unlocked: true, source: 'store' },
      },
    });
    expect(data['agenda.events']).toHaveLength(1);
    expect('routines.list' in data).toBe(false);
    expect(await AsyncStorage.getItem(PREFIX + 'ancienne.cle')).toBeNull();
    expect(await AsyncStorage.getItem(PREFIX + 'des.count')).toBe('3');
    // l'achat de l'appareil n'est ni écrasé ni effacé par une sauvegarde
    expect(JSON.parse((await AsyncStorage.getItem(PREFIX + 'premium'))!)).toEqual({ unlocked: true });
  });
});

describe('sanitizeBackupData', () => {
  test('membres : une liste vide est refusée (il faut au moins « Toute la famille »)', () => {
    expect(sanitizeBackupData({ 'agenda.members': [] })).toEqual({});
  });
  test('gommettes : seuls les tableaux valides sont gardés', () => {
    expect(
      sanitizeBackupData({ 'gommettes.boards': { lea: { goal: 10, stickers: ['star'] }, tom: { goal: 'dix' } } }),
    ).toEqual({ 'gommettes.boards': { lea: { goal: 10, stickers: ['star'] } } });
  });
  test('routines par enfant : routines et listes abîmées écartées, une liste vide est gardée', () => {
    const ok = { id: 'matin', title: 'Le matin', icon: 'sunny', gradient: 'sablier', steps: [] };
    expect(
      sanitizeBackupData({ 'routines.parEnfant': { lea: [ok, { id: 'ko' }], tom: 'oups', zoe: [] } }),
    ).toEqual({ 'routines.parEnfant': { lea: [ok], zoe: [] } });
    expect(sanitizeBackupData({ 'routines.parEnfant': [ok] })).toEqual({});
  });
  test('chrono des routines : seulement « anneau » ou « sablier »', () => {
    expect(sanitizeBackupData({ 'routines.chrono': 'sablier' })).toEqual({ 'routines.chrono': 'sablier' });
    expect(sanitizeBackupData({ 'routines.chrono': 'horloge' })).toEqual({});
  });
  test('bouton pause des routines : un oui / non', () => {
    expect(sanitizeBackupData({ 'routines.pause': false })).toEqual({ 'routines.pause': false });
    expect(sanitizeBackupData({ 'routines.pause': 'non' })).toEqual({});
  });
  test('langue : « auto », « fr » ou « es »', () => {
    expect(sanitizeBackupData({ 'reglages.langue': 'es' })).toEqual({ 'reglages.langue': 'es' });
    expect(sanitizeBackupData({ 'reglages.langue': 'de' })).toEqual({});
  });
  test('calendrier de l’Avent : seules les cases 1 à 25 sont gardées', () => {
    expect(sanitizeBackupData({ 'avent.opened': { year: 2026, days: [1, 2, 26, 'trois'] } })).toEqual({
      'avent.opened': { year: 2026, days: [1, 2] },
    });
    expect(sanitizeBackupData({ 'avent.opened': [1, 2] })).toEqual({});
  });
  test('clés inconnues : valeurs simples acceptées, noms de clé suspects refusés', () => {
    expect(sanitizeBackupData({ 'voiture.tab': 'bingo', '../x': 1, 'a b': 2 })).toEqual({ 'voiture.tab': 'bingo' });
  });
});
