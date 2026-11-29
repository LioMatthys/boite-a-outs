import { describe, expect, test } from '@jest/globals';
import { AgendaEvent, addDays, eventsOn, fromKey, mondayOf, toKey, upsert, weekdayIndex } from '../agenda';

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

test('upsert remplace ou ajoute', () => {
  const list = [{ id: 'a', n: 1 }];
  expect(upsert(list, { id: 'a', n: 2 })).toEqual([{ id: 'a', n: 2 }]);
  expect(upsert(list, { id: 'b', n: 3 })).toEqual([
    { id: 'a', n: 1 },
    { id: 'b', n: 3 },
  ]);
});
