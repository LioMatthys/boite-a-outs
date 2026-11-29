import { describe, expect, jest, test } from '@jest/globals';
import { fromKey } from '../agenda';
import { hasReminders, reminderDate, reminderOptions } from '../reminders';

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

test('hasReminders', () => {
  expect(hasReminders([{ reminder: 'veille' }])).toBe(true);
  expect(hasReminders([{}])).toBe(false);
  expect(hasReminders('n’importe quoi')).toBe(false);
});
