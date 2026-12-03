import { describe, expect, test } from '@jest/globals';
import { MAX_BACKUP_BYTES, familyFileRoute, parseBackup, readBackupFile } from '../backupFile';
import { BACKUP_APP } from '../useStoredState';

const backup = {
  app: BACKUP_APP,
  version: 1,
  createdAt: '2026-12-03T08:00:00.000Z',
  data: { 'agenda.members': [{ id: 'lea', name: 'Léa', color: '#111' }] },
};
const file = (text: string, size: number | null = text.length) => ({ size, text: async () => text });

describe('parseBackup', () => {
  test('un fichier « Partager famille »', () => {
    expect(parseBackup(JSON.stringify(backup))).toEqual(backup);
  });
  test('un autre JSON ou du texte quelconque ne passe pas', () => {
    expect(parseBackup(JSON.stringify({ app: 'autre', version: 1, data: {} }))).toBeNull();
    expect(parseBackup('{ pas du json')).toBeNull();
    expect(parseBackup('')).toBeNull();
  });
});

describe('readBackupFile', () => {
  test('fichier valide', async () => {
    expect(await readBackupFile(file(JSON.stringify(backup)))).toEqual({ ok: true, backup });
  });
  test('trop gros, que la taille soit connue ou non', async () => {
    expect(await readBackupFile(file('{}', MAX_BACKUP_BYTES + 1))).toEqual({ ok: false, reason: 'too-big' });
    expect(await readBackupFile(file('x'.repeat(MAX_BACKUP_BYTES + 1), null))).toEqual({ ok: false, reason: 'too-big' });
  });
  test('pas une sauvegarde Tribukit', async () => {
    expect(await readBackupFile(file('{"liste": [1, 2]}'))).toEqual({ ok: false, reason: 'invalid' });
  });
  test('fichier illisible', async () => {
    const broken = {
      size: 10,
      text: async (): Promise<string> => {
        throw new Error('permission refusée');
      },
    };
    expect(await readBackupFile(broken)).toEqual({ ok: false, reason: 'unreadable' });
  });
});

describe('familyFileRoute', () => {
  test('un fichier ouvert depuis une autre appli va vers l’écran de chargement', () => {
    const uri = 'content://com.whatsapp.provider.media/item/42';
    expect(familyFileRoute(uri)).toBe(`/charger?uri=${encodeURIComponent(uri)}`);
  });
  test('les liens de l’appli suivent le routage normal', () => {
    expect(familyFileRoute('tribukit://agenda')).toBeNull();
    expect(familyFileRoute('/routines')).toBeNull();
  });
});
