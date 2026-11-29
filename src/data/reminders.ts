import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { AgendaEvent, Member, Reminder, addDays, fromKey, useAgenda } from './agenda';

export const REMINDER_KIND = 'agenda-reminder';
const KIND = REMINDER_KIND;
const CHANNEL = 'agenda';
/** Événement hebdomadaire qui n'a pas encore commencé : rappels datés sur ce nombre de semaines. */
const FUTURE_WEEKS = 8;

export const REMINDERS: { key: Reminder; label: string }[] = [
  { key: '15min', label: '15 min avant' },
  { key: '1h', label: '1 h avant' },
  { key: 'matin', label: 'Le matin (7 h 30)' },
  { key: 'veille', label: 'La veille (19 h)' },
];

/** Rappels qui ont un sens pour cet horaire (pas de « 15 min avant » sur une journée entière). */
export function reminderOptions(time?: string) {
  return REMINDERS.filter((r) => {
    if (!time) return r.key === 'matin' || r.key === 'veille';
    if (r.key === 'matin') return time >= '09:00';
    return true;
  });
}

/** Moment du rappel pour l'occurrence du jour `day`. */
export function reminderDate(day: Date, time: string | undefined, r: Reminder) {
  const [h, m] = (time ?? '00:00').split(':').map(Number);
  const y = day.getFullYear();
  const mo = day.getMonth();
  const d = day.getDate();
  switch (r) {
    case '15min':
      return new Date(new Date(y, mo, d, h, m).getTime() - 15 * 60_000);
    case '1h':
      return new Date(new Date(y, mo, d, h, m).getTime() - 60 * 60_000);
    case 'matin':
      return new Date(y, mo, d, 7, 30);
    case 'veille':
      return new Date(y, mo, d - 1, 19, 0);
  }
}

function content(e: AgendaEvent, members: Member[]): Notifications.NotificationContentInput {
  const when = {
    '15min': `Dans 15 min · ${e.time}`,
    '1h': `Dans 1 h · ${e.time}`,
    matin: e.time ? `Aujourd’hui à ${e.time}` : 'Aujourd’hui',
    veille: e.time ? `Demain à ${e.time}` : 'Demain',
  }[e.reminder!];
  const who = members.filter((m) => e.memberIds.includes(m.id)).map((m) => m.name);
  return {
    title: e.title,
    body: [who.join(', '), when, e.note].filter(Boolean).join(' · '),
    sound: 'default',
    data: { kind: KIND, eventId: e.id },
  };
}

/** Demande l'autorisation d'envoyer des notifications ; renvoie false si refusée. */
export async function ensureNotificationPermission() {
  try {
    const perm = await Notifications.getPermissionsAsync();
    if (perm.granted) return true;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

async function doSync(events: AgendaEvent[], members: Member[]) {
  // on repart de zéro : plus simple et sûr que de suivre chaque modification
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  // allSettled : une annulation qui échoue n'empêche pas de reprogrammer les autres
  await Promise.allSettled(
    scheduled
      .filter((n) => n.content.data?.kind === KIND)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );

  const list = events.filter((e) => e.reminder);
  if (list.length === 0) return;
  if (!(await Notifications.getPermissionsAsync()).granted) return;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Rappels de l’agenda',
      // eslint-disable-next-line import/namespace -- enum ré-exporté, présent à l'exécution
      importance: Notifications.AndroidImportance.HIGH,
      // prénoms et notes masqués sur l'écran de verrouillage
      // eslint-disable-next-line import/namespace -- enum ré-exporté, présent à l'exécution
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
      sound: 'default',
    });
  }

  const now = new Date();
  for (const e of list) {
    const r = e.reminder!;
    const start = fromKey(e.date);
    const first = reminderDate(start, e.time, r);
    try {
      if (e.weekly && first <= now) {
        // déjà commencé : un rappel hebdomadaire (1 = dimanche pour expo-notifications)
        await Notifications.scheduleNotificationAsync({
          content: content(e, members),
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: first.getDay() + 1,
            hour: first.getHours(),
            minute: first.getMinutes(),
            channelId: CHANNEL,
          },
        });
      } else {
        const count = e.weekly ? FUTURE_WEEKS : 1;
        for (let k = 0; k < count; k++) {
          const at = reminderDate(addDays(start, 7 * k), e.time, r);
          if (at <= now) continue;
          await Notifications.scheduleNotificationAsync({
            content: content(e, members),
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
          });
        }
      }
    } catch {
      // un rappel impossible à programmer ne bloque pas les autres
    }
  }
}

let queue: Promise<void> = Promise.resolve();
/** Reprogramme tous les rappels de l'agenda (appels mis en file pour ne jamais se chevaucher). */
export function syncReminders(events: AgendaEvent[], members: Member[]) {
  queue = queue.then(() => doSync(events, members)).catch(() => {});
  return queue;
}

/**
 * À monter une fois (layout racine) : garde les rappels à jour à chaque modification de l'agenda
 * et à chaque retour au premier plan (les rappels datés des événements hebdomadaires à venir
 * ne couvrent que quelques semaines ; une autorisation retirée puis redonnée est aussi rattrapée).
 */
export function useReminderSync() {
  const { events, members, loaded } = useAgenda();
  const [wakeups, setWakeups] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setWakeups((n) => n + 1);
    });
    return () => sub.remove();
  }, []);
  const payload = loaded ? JSON.stringify({ events: events.filter((e) => e.reminder), members }) : null;
  useEffect(() => {
    if (!payload) return;
    const p = JSON.parse(payload) as { events: AgendaEvent[]; members: Member[] };
    syncReminders(p.events, p.members);
  }, [payload, wakeups]);
}

/** Un événement au moins a-t-il un rappel ? (après une restauration, il faut redemander l'autorisation) */
export const hasReminders = (events: unknown) => Array.isArray(events) && events.some((e) => !!(e as AgendaEvent)?.reminder);
