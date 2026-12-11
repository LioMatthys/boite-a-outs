import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useSyncExternalStore } from 'react';
import { sanitizeBackupData } from './validate';

const PREFIX = 'boite:v1:';

type Snapshot = { value: unknown; loaded: boolean };
type Entry = {
  value: unknown;
  initial: unknown;
  loaded: boolean;
  /** objet immuable renvoyé à React (useSyncExternalStore) */
  snap: Snapshot;
  listeners: Set<() => void>;
  loading?: Promise<void>;
};
const store = new Map<string, Entry>();

function entry(key: string, initial: unknown): Entry {
  let e = store.get(key);
  if (!e) {
    e = { value: initial, initial, loaded: false, snap: { value: initial, loaded: false }, listeners: new Set() };
    store.set(key, e);
  }
  return e;
}

function notify(e: Entry) {
  e.snap = { value: e.value, loaded: e.loaded };
  e.listeners.forEach((l) => l());
}

function persist(key: string, value: unknown) {
  AsyncStorage.setItem(PREFIX + key, JSON.stringify(value)).catch((err) => {
    if (__DEV__) console.warn(`[stockage] écriture impossible pour « ${key} »`, err);
  });
}

/** Charge la valeur enregistrée (une seule fois par clé). */
function load(key: string, e: Entry): Promise<void> {
  if (e.loading) return e.loading;
  e.loading = AsyncStorage.getItem(PREFIX + key)
    .then((raw) => {
      if (raw == null) return;
      try {
        e.value = JSON.parse(raw);
      } catch {
        // donnée corrompue : on garde la valeur initiale
      }
    })
    .catch(() => {})
    .finally(() => {
      e.loaded = true;
      notify(e);
    });
  return e.loading;
}

/**
 * Écrit une valeur. Si la clé n'est pas encore chargée, l'écriture attend la fin du chargement :
 * une mise à jour fonctionnelle s'applique toujours à la vraie valeur enregistrée (jamais à la valeur initiale),
 * sinon on écraserait les données de l'utilisateur au démarrage.
 */
export function writeStored<T>(key: string, initial: T, next: T | ((prev: T) => T)) {
  const e = entry(key, initial);
  if (!e.loaded) {
    void load(key, e).then(() => writeStored(key, initial, next));
    return;
  }
  const resolved = typeof next === 'function' ? (next as (prev: T) => T)(e.value as T) : next;
  e.value = resolved;
  persist(key, resolved);
  notify(e);
}

/** Valeur courante (chargée ou non) : utile aux tests et au code hors React. */
export function readStored<T>(key: string, initial: T): { value: T; loaded: boolean; ready: Promise<void> } {
  const e = entry(key, initial);
  return { value: e.value as T, loaded: e.loaded, ready: load(key, e) };
}

/**
 * État React persisté en JSON dans AsyncStorage (pas de base de données).
 * Toutes les instances qui utilisent la même clé partagent la même valeur.
 * Retourne [valeur, setValeur, chargé].
 */
export function useStoredState<T>(
  key: string,
  initial: T,
): [T, (next: T | ((prev: T) => T)) => void, boolean] {
  const e = entry(key, initial);
  const subscribe = useCallback(
    (listener: () => void) => {
      e.listeners.add(listener);
      void load(key, e);
      return () => {
        e.listeners.delete(listener);
      };
    },
    [key, e],
  );
  const snap = useSyncExternalStore(subscribe, () => e.snap);
  // identité stable par clé (la valeur initiale littérale change à chaque rendu, l'entrée non)
  const update = useCallback((next: T | ((prev: T) => T)) => writeStored(key, e.initial as T, next), [key, e]);
  return [snap.value as T, update, snap.loaded];
}

// ---------------------------------------------------------------------------
// Sauvegarde / restauration (fichier JSON)
// ---------------------------------------------------------------------------
export const BACKUP_APP = 'boite-a-outils';
export type Backup = { app: typeof BACKUP_APP; version: 1; createdAt: string; data: Record<string, unknown> };
/**
 * Clés jamais exportées ni importées : un achat ne se transmet pas par fichier, et les repères
 * d'usage (carte « Premier pas », demande d'avis) sont propres à chaque téléphone.
 */
const PRIVATE_KEYS = new Set(['premium', 'engagement']);

/** Toutes les données de l'app, prêtes à écrire dans un fichier. */
export async function exportAll(): Promise<Backup> {
  const keys = (await AsyncStorage.getAllKeys()).filter(
    (k) => k.startsWith(PREFIX) && !PRIVATE_KEYS.has(k.slice(PREFIX.length)),
  );
  const pairs = await AsyncStorage.multiGet(keys);
  const data: Record<string, unknown> = {};
  for (const [k, raw] of pairs) {
    if (raw == null) continue;
    try {
      data[k.slice(PREFIX.length)] = JSON.parse(raw);
    } catch {
      // valeur illisible : ignorée
    }
  }
  return { app: BACKUP_APP, version: 1, createdAt: new Date().toISOString(), data };
}

/** Vérifie l'enveloppe d'une sauvegarde (le contenu est nettoyé par importAll). */
export function isBackup(x: unknown): x is Backup {
  if (!x || typeof x !== 'object') return false;
  const b = x as Partial<Backup>;
  return b.app === BACKUP_APP && b.version === 1 && !!b.data && typeof b.data === 'object' && !Array.isArray(b.data);
}

/**
 * Remplace toutes les données par celles de la sauvegarde ; les écrans ouverts se mettent à jour.
 * Les valeurs invalides sont écartées. On écrit d'abord, puis on retire les anciennes clés absentes de la sauvegarde :
 * si l'écriture échoue, les données actuelles restent intactes.
 * Retourne les données réellement importées.
 */
export async function importAll(backup: Backup): Promise<Record<string, unknown>> {
  const data = sanitizeBackupData(backup.data);
  for (const k of PRIVATE_KEYS) delete data[k];
  await AsyncStorage.multiSet(Object.entries(data).map(([k, v]) => [PREFIX + k, JSON.stringify(v)]));
  const stale = (await AsyncStorage.getAllKeys()).filter((k) => {
    if (!k.startsWith(PREFIX)) return false;
    const key = k.slice(PREFIX.length);
    return !(key in data) && !PRIVATE_KEYS.has(key);
  });
  if (stale.length) await AsyncStorage.multiRemove(stale);
  store.forEach((e, key) => {
    if (PRIVATE_KEYS.has(key)) return;
    e.value = key in data ? data[key] : e.initial;
    e.loaded = true;
    e.loading = e.loading ?? Promise.resolve();
    notify(e);
  });
  return data;
}

/** Efface toutes les données de l'app (dernier recours si une donnée empêche l'app de s'ouvrir). */
export async function clearAll() {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
  await AsyncStorage.multiRemove(keys);
  store.forEach((e) => {
    e.value = e.initial;
    notify(e);
  });
}

/** Pour les tests : oublie l'état en mémoire. */
export function __resetStoreForTests() {
  store.clear();
}
