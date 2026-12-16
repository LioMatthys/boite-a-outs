/**
 * Nettoyage d'une sauvegarde avant import : une valeur au mauvais format (fichier modifié à la main, abîmé…)
 * ne doit jamais faire planter l'app au lancement. Les données structurées sont vérifiées en détail ;
 * les éléments invalides d'une liste sont écartés un par un, le reste est conservé.
 */

type Check = (v: unknown) => unknown | undefined; // renvoie la valeur nettoyée, ou undefined si inutilisable

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isDateKey = (v: unknown) => isStr(v) && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isTime = (v: unknown) => isStr(v) && /^\d{2}:\d{2}$/.test(v);
const REMINDERS = ['15min', '1h', 'veille', 'matin'];

/** Liste dont on garde seulement les éléments valides. */
const listOf =
  (item: (v: unknown) => boolean): Check =>
  (v) =>
    Array.isArray(v) ? v.filter(item) : undefined;
const strings = listOf(isStr);

const event = (v: unknown) =>
  isObj(v) &&
  isStr(v.id) &&
  isStr(v.title) &&
  isDateKey(v.date) &&
  (v.time === undefined || isTime(v.time)) &&
  Array.isArray(v.memberIds) &&
  v.memberIds.every(isStr) &&
  typeof v.weekly === 'boolean' &&
  (v.note === undefined || isStr(v.note)) &&
  (v.reminder === undefined || REMINDERS.includes(v.reminder as string));

const member = (v: unknown) => isObj(v) && isStr(v.id) && isStr(v.name) && isStr(v.color);

const step = (v: unknown) => isObj(v) && isStr(v.id) && isStr(v.label) && isStr(v.icon) && isNum(v.minutes) && v.minutes >= 0;
const routine = (v: unknown) =>
  isObj(v) && isStr(v.id) && isStr(v.title) && isStr(v.icon) && isStr(v.gradient) && Array.isArray(v.steps) && v.steps.every(step);

/** Routines par enfant : une liste abîmée est écartée, l'enfant repart alors de la liste commune. */
const routinesByChild: Check = (v) => {
  if (!isObj(v)) return undefined;
  return Object.fromEntries(
    Object.entries(v)
      .filter(([, list]) => Array.isArray(list))
      .map(([child, list]) => [child, (list as unknown[]).filter(routine)]),
  );
};

const board = (v: unknown) =>
  isObj(v) &&
  (v.goal === undefined || isNum(v.goal)) &&
  (v.reward === undefined || isStr(v.reward)) &&
  (v.stickers === undefined || (Array.isArray(v.stickers) && v.stickers.every(isStr))) &&
  (v.earned === undefined || isNum(v.earned));

const boards: Check = (v) => {
  if (!isObj(v)) return undefined;
  return Object.fromEntries(Object.entries(v).filter(([, b]) => board(b)));
};

/** Vérifications par clé connue. Les autres clés (petits réglages) passent si ce sont des valeurs JSON simples. */
export const CHECKS: Record<string, Check> = {
  'agenda.events': listOf(event),
  'agenda.members': (v) => {
    const list = listOf(member)(v) as unknown[] | undefined;
    return list && list.length > 0 ? list : undefined;
  },
  'routines.list': listOf(routine),
  'routines.parEnfant': routinesByChild,
  'routines.chrono': (v) => (v === 'anneau' || v === 'sablier' ? v : undefined),
  'routines.pause': (v) => (typeof v === 'boolean' ? v : undefined),
  'gommettes.boards': boards,
  'bac.categories': strings,
  'bac.extra': strings,
  'devine.themes': strings,
  'devine.seen': strings,
  'gommettes.musicOff': (v) => (typeof v === 'boolean' ? v : undefined),
  'timesup.teams': strings,
  'timesup.custom': strings,
  'reglages.lastBackup': (v) => (v === null || isStr(v) ? v : undefined),
  'reglages.langue': (v) => (v === 'auto' || v === 'fr' || v === 'es' ? v : undefined),
  'avent.opened': (v) =>
    isObj(v) && isNum(v.year) && Array.isArray(v.days)
      ? { year: v.year, days: v.days.filter((d) => Number.isInteger(d) && (d as number) >= 1 && (d as number) <= 25) }
      : undefined,
};

const isSimple = (v: unknown): boolean =>
  v === null ||
  ['string', 'number', 'boolean'].includes(typeof v) ||
  (Array.isArray(v) && v.every(isSimple)) ||
  (isObj(v) && Object.values(v).every(isSimple));

/** Données d'une sauvegarde, nettoyées : seules les valeurs utilisables sont gardées. */
export function sanitizeBackupData(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (!/^[a-zA-Z]+(\.[a-zA-Z]+)*$/.test(key)) continue;
    const check = CHECKS[key];
    const clean = check ? check(value) : isSimple(value) ? value : undefined;
    if (clean !== undefined) out[key] = clean;
  }
  return out;
}
