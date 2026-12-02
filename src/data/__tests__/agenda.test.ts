import { describe, expect, test } from '@jest/globals';
import {
  AgendaEvent,
  DAYS,
  DAYS_SHORT,
  DAY_LETTERS,
  LEGACY_FAMILY_ID,
  MONTHS,
  MONTHS_SHORT,
  addDays,
  dayLabel,
  eventsOn,
  formatDay,
  fromKey,
  mondayOf,
  newMember,
  readMembers,
  toKey,
  upsert,
  weekTitle,
  weekdayIndex,
} from '../agenda';
import { personColor } from '@/theme';

const ev = (over: Partial<AgendaEvent>): AgendaEvent => ({
  id: Math.random().toString(36).slice(2),
  title: 'Piscine',
  date: '2026-11-04', // un mercredi
  memberIds: [],
  weekly: false,
  ...over,
});

describe('dates', () => {
  test('toKey et fromKey sont réciproques', () => {
    for (const k of ['2026-01-01', '2026-02-28', '2026-12-31', '2028-02-29']) {
      expect(toKey(fromKey(k))).toBe(k);
    }
  });

  test('le lundi d’un dimanche est le lundi précédent', () => {
    expect(toKey(mondayOf(fromKey('2026-11-29')))).toBe('2026-11-23');
    expect(toKey(mondayOf(fromKey('2026-11-23')))).toBe('2026-11-23');
  });

  test('semaine à cheval sur deux années', () => {
    expect(toKey(mondayOf(fromKey('2027-01-01')))).toBe('2026-12-28');
  });

  test('weekdayIndex : lundi = 0, dimanche = 6', () => {
    expect(weekdayIndex(fromKey('2026-11-23'))).toBe(0);
    expect(weekdayIndex(fromKey('2026-11-29'))).toBe(6);
  });

  test('addDays traverse les changements d’heure', () => {
    expect(toKey(addDays(fromKey('2026-03-28'), 1))).toBe('2026-03-29');
    expect(toKey(addDays(fromKey('2026-10-24'), 2))).toBe('2026-10-26');
  });
});

describe('eventsOn', () => {
  test('un événement ponctuel n’apparaît que le jour même', () => {
    const e = ev({});
    expect(eventsOn([e], fromKey('2026-11-04'))).toEqual([e]);
    expect(eventsOn([e], fromKey('2026-11-11'))).toEqual([]);
  });

  test('un événement hebdomadaire revient le même jour de la semaine, à partir de sa date', () => {
    const e = ev({ weekly: true });
    expect(eventsOn([e], fromKey('2026-10-28'))).toEqual([]); // avant le début
    expect(eventsOn([e], fromKey('2026-11-04'))).toEqual([e]);
    expect(eventsOn([e], fromKey('2026-11-11'))).toEqual([e]);
    expect(eventsOn([e], fromKey('2026-11-12'))).toEqual([]); // jeudi
  });

  test('les semaines du changement d’heure sont bien comptées', () => {
    const e = ev({ date: '2026-03-25', weekly: true });
    expect(eventsOn([e], fromKey('2026-04-01'))).toEqual([e]);
    const f = ev({ date: '2026-10-21', weekly: true });
    expect(eventsOn([f], fromKey('2026-10-28'))).toEqual([f]);
  });

  test('les journées entières passent avant les horaires, puis tri par heure', () => {
    const a = ev({ id: 'a', time: '18:00' });
    const b = ev({ id: 'b' });
    const c = ev({ id: 'c', time: '08:30' });
    expect(eventsOn([a, b, c], fromKey('2026-11-04')).map((e) => e.id)).toEqual(['b', 'c', 'a']);
  });
});

describe('libellés des dates', () => {
  test('jours et mois complets dans les deux langues', () => {
    for (const lang of ['fr', 'es'] as const) {
      expect(DAYS[lang]).toHaveLength(7);
      expect(DAYS_SHORT[lang]).toHaveLength(7);
      expect(DAY_LETTERS[lang]).toHaveLength(7);
      expect(MONTHS[lang]).toHaveLength(12);
      expect(MONTHS_SHORT[lang]).toHaveLength(12);
    }
  });

  test('jour et date, en français et en espagnol', () => {
    const d = fromKey('2026-12-07'); // un lundi
    expect(formatDay(d, 'fr')).toBe('7 décembre');
    expect(formatDay(d, 'es')).toBe('7 de diciembre');
    expect(formatDay(d, 'es', true)).toBe('7 de diciembre de 2026');
    expect(dayLabel(d, 'fr')).toBe('Lundi 7 décembre');
    expect(dayLabel(d, 'es')).toBe('Lunes 7 de diciembre');
  });

  test('titre de la semaine, dans un même mois ou à cheval sur deux', () => {
    expect(weekTitle(fromKey('2026-12-07'), 'fr')).toBe('7 – 13 décembre');
    expect(weekTitle(fromKey('2026-12-07'), 'es')).toBe('7 – 13 de diciembre');
    expect(weekTitle(fromKey('2026-12-28'), 'fr')).toBe('28 déc. – 3 janv.');
    expect(weekTitle(fromKey('2026-12-28'), 'es')).toBe('28 dic. – 3 ene.');
  });
});

test('readMembers : seulement les enfants, l’ancien « Toute la famille » et les entrées abîmées sont écartés', () => {
  const lea = { id: 'lea', name: 'Léa', color: '#111' };
  expect(readMembers([{ id: LEGACY_FAMILY_ID, name: 'Toute la famille', color: '#000' }, lea])).toEqual([lea]);
  expect(readMembers([{ id: LEGACY_FAMILY_ID, name: 'Les Martin', color: '#000' }])).toEqual([]);
  expect(readMembers([lea, null, { id: 'x' }, 'Tom'])).toEqual([lea]);
  expect(readMembers('n’importe quoi')).toEqual([]);
  expect(readMembers(undefined)).toEqual([]);
});

test('newMember : prénom nettoyé, couleur selon la place', () => {
  const m = newMember('  Léa ', 1);
  expect(m.name).toBe('Léa');
  expect(m.color).toBe(personColor(1));
  expect(m.id).toBeTruthy();
  expect(newMember('Tom', 1).id).not.toBe(m.id);
});

test('upsert remplace ou ajoute', () => {
  const list = [{ id: 'a', n: 1 }];
  expect(upsert(list, { id: 'a', n: 2 })).toEqual([{ id: 'a', n: 2 }]);
  expect(upsert(list, { id: 'b', n: 3 })).toEqual([
    { id: 'a', n: 1 },
    { id: 'b', n: 3 },
  ]);
});
