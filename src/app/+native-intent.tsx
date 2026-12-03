import { familyFileRoute } from '@/storage/backupFile';

/**
 * Adresses qui ouvrent l'appli. « Ouvrir avec Tribukit » sur un fichier reçu (WhatsApp, e-mail…) donne une adresse
 * `content://…`, qui n'est pas un écran : on la redirige vers l'écran de chargement de la famille.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    return familyFileRoute(path) ?? path;
  } catch {
    // ne jamais planter ici : l'appli ne démarrerait pas
    return '/';
  }
}
