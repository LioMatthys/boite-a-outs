import { useMemo } from 'react';
import type { L, Lang } from '@/i18n';
import { useStoredState, writeStored } from '@/storage/useStoredState';
import { personColor } from '@/theme';
import { WHEEL_KEY, WHEEL_SAMPLE, wheelAfterFamilyChange } from './games';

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

/** Jours (lundi en premier) et mois, dans chaque langue : `DAYS[lang][i]`. */
export const DAYS: L<string[]> = {
  fr: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
  es: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
};
export const DAYS_SHORT: L<string[]> = {
  fr: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  es: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
};
/** Initiales des jours (bandeaux de semaine). En espagnol, mercredi s'écrit « X » pour le distinguer de mardi. */
export const DAY_LETTERS: L<string[]> = {
  fr: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
  es: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
};
/** Mois abrégés. */
export const MONTHS_SHORT: L<string[]> = {
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  es: ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'],
};
export const MONTHS: L<string[]> = {
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
};

/** « 3 décembre » / « 3 de diciembre » (avec l'année si `year`). */
export function formatDay(d: Date, lang: Lang, year = false) {
  const y = year ? ` ${lang === 'es' ? 'de ' : ''}${d.getFullYear()}` : '';
  return lang === 'es' ? `${d.getDate()} de ${MONTHS.es[d.getMonth()]}${y}` : `${d.getDate()} ${MONTHS.fr[d.getMonth()]}${y}`;
}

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
/** « Lundi 3 décembre » / « Lunes 3 de diciembre ». */
export function dayLabel(d: Date, lang: Lang) {
  return `${DAYS[lang][weekdayIndex(d)]} ${formatDay(d, lang)}`;
}
/** Titre de la semaine qui commence le lundi `monday` : « 3 – 9 décembre » ou « 29 déc. – 4 janv. ». */
export function weekTitle(monday: Date, lang: Lang) {
  const sunday = addDays(monday, 6);
  if (monday.getMonth() === sunday.getMonth()) {
    return `${monday.getDate()} – ${formatDay(sunday, lang)}`;
  }
  const short = (d: Date) => `${d.getDate()} ${MONTHS_SHORT[lang][d.getMonth()]}`;
  return `${short(monday)} – ${short(sunday)}`;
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

/**
 * Ancien membre « Toute la famille », créé d'office par les premières versions. Il n'est plus proposé :
 * la famille ne compte que les enfants. Il est écarté à la lecture (ses événements restent, sans prénom).
 */
export const LEGACY_FAMILY_ID = 'famille';

const NO_MEMBERS: Member[] = [];

const isMember = (m: unknown): m is Member =>
  !!m &&
  typeof m === 'object' &&
  typeof (m as Member).id === 'string' &&
  typeof (m as Member).name === 'string' &&
  typeof (m as Member).color === 'string';

/** Enfants enregistrés, lus défensivement : entrées abîmées et ancien membre « Toute la famille » écartés. */
export function readMembers(raw: unknown): Member[] {
  return Array.isArray(raw) ? raw.filter((m) => isMember(m) && m.id !== LEGACY_FAMILY_ID) : NO_MEMBERS;
}

/** Nouvel enfant : la couleur suit celles déjà prises. */
export const newMember = (name: string, index: number): Member => ({ id: uid(), name: name.trim(), color: personColor(index) });

export function useAgenda() {
  const [rawEvents, setEvents, loadedE] = useStoredState<AgendaEvent[]>('agenda.events', []);
  const [rawMembers, setRawMembers, loadedM] = useStoredState<Member[]>('agenda.members', NO_MEMBERS);
  // lecture défensive : une donnée abîmée ne doit pas faire planter l'app
  const events = Array.isArray(rawEvents) ? rawEvents : [];
  // une nouvelle liste à chaque rendu ferait recalculer les rappels pour rien
  const members = useMemo(() => readMembers(rawMembers), [rawMembers]);
  return {
    events,
    members,
    loaded: loadedE && loadedM,
    saveEvent: (ev: AgendaEvent) => setEvents((list) => upsert(Array.isArray(list) ? list : [], ev)),
    deleteEvent: (id: string) => setEvents((list) => (Array.isArray(list) ? list : []).filter((e) => e.id !== id)),
    /** enregistre les enfants ; la roue du tirage suit, quel que soit l'écran où la famille change */
    setMembers: (next: Member[]) => {
      const names = (list: Member[]) => list.map((m) => m.name);
      writeStored(WHEEL_KEY, WHEEL_SAMPLE.fr as unknown, (w: unknown) => wheelAfterFamilyChange(w, names(members), names(next)));
      setRawMembers(next);
    },
  };
}
