import { useStoredState } from '@/storage/useStoredState';
import { personColor } from '@/theme';

export type Member = { id: string; name: string; color: string };
/** Rappel : X min avant, la veille au soir (19 h) ou le matin même (7 h 30). */
export type Reminder = '15min' | '1h' | 'veille' | 'matin';
export type AgendaEvent = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD (première occurrence si hebdo)
  time?: string; // HH:MM, absent = toute la journée
  memberIds: string[];
  weekly: boolean;
  note?: string;
  reminder?: Reminder;
};

export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const DAYS_SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
export const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function fromKey(k: string) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}
/** Lundi de la semaine contenant d. */
export function mondayOf(d: Date) {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const wd = (r.getDay() + 6) % 7; // lundi = 0
  return addDays(r, -wd);
}
export function weekdayIndex(d: Date) {
  return (d.getDay() + 6) % 7;
}
export function dayLabel(d: Date) {
  return `${DAYS[weekdayIndex(d)]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** Événements qui ont lieu un jour donné (y compris les hebdomadaires). */
export function eventsOn(events: AgendaEvent[], day: Date) {
  const key = toKey(day);
  return events
    .filter((e) => {
      if (e.date === key) return true;
      if (!e.weekly) return false;
      const start = fromKey(e.date);
      return start <= day && weekdayIndex(start) === weekdayIndex(day);
    })
    .sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''));
}

/** Remplace l'élément de même id, ou l'ajoute à la fin. */
export function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];
}

/** Identifiant du membre par défaut, qui n'est pas une personne (exclu des gommettes, routines). */
export const FAMILY_ID = 'famille';

const DEFAULT_MEMBERS: Member[] = [
  { id: FAMILY_ID, name: 'Toute la famille', color: personColor(0) },
];

export function useAgenda() {
  const [rawEvents, setEvents, loadedE] = useStoredState<AgendaEvent[]>('agenda.events', []);
  const [rawMembers, setMembers, loadedM] = useStoredState<Member[]>('agenda.members', DEFAULT_MEMBERS);
  // lecture défensive : une donnée abîmée ne doit pas faire planter l'app
  const events = Array.isArray(rawEvents) ? rawEvents : [];
  const members = Array.isArray(rawMembers) && rawMembers.length > 0 ? rawMembers : DEFAULT_MEMBERS;
  return {
    events,
    members,
    loaded: loadedE && loadedM,
    saveEvent: (ev: AgendaEvent) => setEvents((list) => upsert(Array.isArray(list) ? list : [], ev)),
    deleteEvent: (id: string) => setEvents((list) => (Array.isArray(list) ? list : []).filter((e) => e.id !== id)),
    setMembers,
  };
}
