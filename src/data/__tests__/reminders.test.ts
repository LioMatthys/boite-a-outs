import { describe, expect, jest, test } from '@jest/globals';
import { AgendaEvent, fromKey } from '../agenda';
import { REMINDERS, hasReminders, reminderContent, reminderDate, reminderOptions } from '../reminders';

jest.mock('expo-notifications', () => ({}));

const at = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(
    d.getHours(),
  ).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

describe('reminderOptions', () => {
  test('journée entière : seulement le matin ou la veille', () => {
    expect(reminderOptions(undefined).map((r) => r.key)).toEqual(['matin', 'veille']);
  });
  test('« le matin » n’a de sens qu’après 9 h', () => {
    expect(reminderOptions('08:30').map((r) => r.key)).toEqual(['15min', '1h', 'veille']);
    expect(reminderOptions('09:00').map((r) => r.key)).toEqual(['15min', '1h', 'matin', 'veille']);
  });
});

describe('reminderDate', () => {
  test('la veille au soir, y compris en changeant de mois', () => {
    expect(at(reminderDate(fromKey('2026-03-01'), '10:00', 'veille'))).toBe('2026-02-28 19:00');
  });
  test('15 min avant, y compris juste après minuit', () => {
    expect(at(reminderDate(fromKey('2026-11-04'), '00:10', '15min'))).toBe('2026-11-03 23:55');
  });
  test('1 h avant et le matin à 7 h 30', () => {
    expect(at(reminderDate(fromKey('2026-11-04'), '18:00', '1h'))).toBe('2026-11-04 17:00');
    expect(at(reminderDate(fromKey('2026-11-04'), '18:00', 'matin'))).toBe('2026-11-04 07:30');
  });
});

describe('textes des rappels', () => {
  const members = [
    { id: 'tom', name: 'Tom', color: '#000' },
    { id: 'lea', name: 'Léa', color: '#111' },
  ];
  const ev = (over: Partial<AgendaEvent>): AgendaEvent => ({
    id: 'e1',
    title: 'Piscine',
    date: '2026-11-04',
    time: '18:00',
    // un identifiant inconnu (ancien « Toute la famille ») n'ajoute aucun prénom
    memberIds: ['famille', 'tom', 'lea'],
    weekly: false,
    reminder: 'veille',
    ...over,
  });

  test('libellés des options dans les deux langues', () => {
    for (const r of REMINDERS) {
      expect(r.label.fr).toBeTruthy();
      expect(r.label.es).toBeTruthy();
    }
    expect(reminderOptions(undefined).map((r) => r.label.es)).toEqual(['Por la mañana (7:30)', 'La víspera (19:00)']);
  });

  test('notification en français', () => {
    const c = reminderContent(ev({ note: 'Bonnet' }), members, 'fr');
    expect(c.title).toBe('Piscine');
    expect(c.body).toBe('Tom, Léa · Demain à 18:00 · Bonnet');
    expect(c.data).toEqual({ kind: 'agenda-reminder', eventId: 'e1' });
    expect(reminderContent(ev({ reminder: '15min' }), members, 'fr').body).toBe('Tom, Léa · Dans 15 min · 18:00');
  });

  test('notification en espagnol (le titre saisi n’est pas traduit)', () => {
    const c = reminderContent(ev({}), members, 'es');
    expect(c.title).toBe('Piscine');
    expect(c.body).toBe('Tom, Léa · Mañana a las 18:00');
    expect(reminderContent(ev({ reminder: 'matin', time: '01:30' }), members, 'es').body).toBe('Tom, Léa · Hoy a la 01:30');
    expect(reminderContent(ev({ reminder: 'matin', time: undefined, memberIds: [] }), members, 'es').body).toBe('Hoy');
  });
});

test('hasReminders', () => {
  expect(hasReminders([{ reminder: 'veille' }])).toBe(true);
  expect(hasReminders([{}])).toBe(false);
  expect(hasReminders('n’importe quoi')).toBe(false);
});
