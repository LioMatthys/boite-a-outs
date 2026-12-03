/**
 * Fichier « Partager famille » : lecture et vérification, et ouverture depuis une autre appli
 * (WhatsApp, e-mail, Drive… → « Ouvrir avec Tribukit »). Pas de module natif ici : tout se teste tel quel.
 */
import { Backup, isBackup } from './useStoredState';

/** Taille maximale d'un fichier accepté (largement au-dessus d'un usage normal). */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

export type BackupRead = { ok: true; backup: Backup } | { ok: false; reason: 'too-big' | 'invalid' | 'unreadable' };

/** Ce qu'il faut d'un fichier : sa taille si elle est connue, et son texte. Le `File` d'expo-file-system convient. */
type Readable = { readonly size?: number | null; text(): Promise<string> };

/** Texte du fichier → sauvegarde Tribukit, ou null si ce n'en est pas une. */
export function parseBackup(text: string): Backup | null {
  try {
    const parsed: unknown = JSON.parse(text);
    return isBackup(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function readBackupFile(file: Readable): Promise<BackupRead> {
  let text: string;
  try {
    if ((file.size ?? 0) > MAX_BACKUP_BYTES) return { ok: false, reason: 'too-big' };
    text = await file.text();
  } catch {
    return { ok: false, reason: 'unreadable' };
  }
  // certaines applis ne donnent pas la taille du fichier : on la vérifie aussi après lecture
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, reason: 'too-big' };
  const backup = parseBackup(text);
  return backup ? { ok: true, backup } : { ok: false, reason: 'invalid' };
}

/**
 * Adresse reçue par l'appli → écran à ouvrir. Un fichier ouvert depuis une autre appli arrive sous la forme
 * `content://…` (filtre d'intention dans app.json) : il part vers l'écran de chargement.
 * Pour tout le reste, null : le routage normal s'applique.
 */
export function familyFileRoute(url: string): string | null {
  return /^content:\/\//i.test(url) ? `/charger?uri=${encodeURIComponent(url)}` : null;
}
