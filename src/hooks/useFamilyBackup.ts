/**
 * « Partager famille » / « Charger famille » : toutes les données de l'appli dans un fichier JSON,
 * envoyé par le menu de partage du téléphone, puis rechargé sur un autre téléphone (ou après une réinstallation).
 * Utilisé dans les réglages, sur l'écran de bienvenue et sur l'écran /charger (fichier ouvert depuis une autre appli).
 */
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { confirmDialog, showMessage } from '@/components/Dialog';
import { formatDay, toKey } from '@/data/agenda';
import { ensureNotificationPermission, hasReminders } from '@/data/reminders';
import { Lang, useLang, useT } from '@/i18n';
import { readBackupFile } from '@/storage/backupFile';
import { Backup, exportAll, importAll, useStoredState } from '@/storage/useStoredState';

const OOPS_ICON = 'alert-circle-outline';

export function formatBackupDate(iso: string, lang: Lang) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return lang === 'es' ? 'fecha desconocida' : 'date inconnue';
  return formatDay(d, lang, true);
}

export function useFamilyBackup() {
  const t = useT();
  const lang = useLang();
  const [lastBackup, setLastBackup] = useStoredState<string | null>('reglages.lastBackup', null);
  const [busy, setBusy] = useState<'save' | 'restore' | null>(null);

  const oops = t({ fr: 'Oups', es: 'Vaya' });

  const share = async () => {
    setBusy('save');
    try {
      const backup = await exportAll();
      const file = new File(Paths.cache, `tribukit-${t({ fr: 'famille', es: 'familia' })}-${toKey(new Date())}.json`);
      file.create({ overwrite: true });
      await file.write(JSON.stringify(backup, null, 2));
      if (!(await Sharing.isAvailableAsync())) {
        void showMessage({
          title: t({ fr: 'Partage indisponible', es: 'No se puede compartir' }),
          message: t({
            fr: 'Impossible d’ouvrir le menu de partage sur cet appareil.',
            es: 'No se puede abrir el menú para compartir en este dispositivo.',
          }),
          icon: 'share-outline',
        });
        return;
      }
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/json',
        dialogTitle: t({ fr: 'Partager la famille', es: 'Compartir la familia' }),
      });
      setLastBackup(backup.createdAt);
    } catch {
      void showMessage({ title: oops, message: t({ fr: 'Le fichier n’a pas pu être créé.', es: 'No se ha podido crear el archivo.' }), icon: OOPS_ICON });
    } finally {
      setBusy(null);
    }
  };

  /** Remplace les données par celles du fichier ; vrai si c'est fait. */
  const restore = async (backup: Backup): Promise<boolean> => {
    setBusy('restore');
    try {
      const data = await importAll(backup);
      // sur un nouveau téléphone, les rappels ne partiront qu'avec l'autorisation des notifications
      if (hasReminders(data['agenda.events']) && !(await ensureNotificationPermission())) {
        void showMessage({
          title: t({ fr: 'Famille chargée', es: 'Familia cargada' }),
          message: t({
            fr: 'Les rappels de l’agenda ne pourront pas sonner : autorisez les notifications de Tribukit dans les réglages du téléphone.',
            es: 'Los recordatorios de la agenda no podrán sonar: permite las notificaciones de Tribukit en los ajustes del teléfono.',
          }),
          icon: 'notifications-off-outline',
        });
      } else {
        void showMessage({
          title: t({ fr: 'C’est fait', es: 'Listo' }),
          message: t({ fr: 'Vos données ont été chargées.', es: 'Tus datos se han cargado.' }),
          icon: 'checkmark',
          gradient: 'success',
        });
      }
      return true;
    } catch {
      void showMessage({
        title: oops,
        message: t({
          fr: 'Le chargement a échoué. Vos données actuelles n’ont pas été modifiées.',
          es: 'La carga ha fallado. Tus datos actuales no se han modificado.',
        }),
        icon: OOPS_ICON,
      });
      return false;
    } finally {
      setBusy(null);
    }
  };

  /** Choisit un fichier, le vérifie, puis demande confirmation avant de remplacer les données. */
  const load = async ({ confirm = true }: { confirm?: boolean } = {}) => {
    setBusy('restore');
    let backup: Backup | null = null;
    try {
      const picked = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', '*/*'] });
      if (picked.canceled) return;
      const read = await readBackupFile(picked.result);
      if (read.ok) backup = read.backup;
      else {
        const [title, body] = readError(read.reason);
        void showMessage({ title, message: body, icon: 'document-outline' });
      }
    } catch {
      void showMessage({ title: oops, message: t({ fr: 'Impossible de lire ce fichier.', es: 'No se puede leer este archivo.' }), icon: OOPS_ICON });
    } finally {
      setBusy(null);
    }
    if (!backup) return;
    const chosen = backup;
    // rien à perdre (premier lancement) : pas de question
    if (!confirm) return void restore(chosen);
    if (
      await confirmDialog({
        title: t({ fr: 'Charger cette famille ?', es: '¿Cargar esta familia?' }),
        message: t({
          fr: `Fichier du ${formatBackupDate(chosen.createdAt, lang)}. Les données actuelles de l’app seront remplacées.`,
          es: `Archivo del ${formatBackupDate(chosen.createdAt, lang)}. Los datos actuales de la app se sustituirán.`,
        }),
        confirmLabel: t({ fr: 'Charger', es: 'Cargar' }),
        icon: 'people',
        destructive: true,
      })
    )
      void restore(chosen);
  };

  /** Titre et explication quand un fichier ne peut pas être chargé. */
  const readError = (reason: 'too-big' | 'invalid' | 'unreadable'): [string, string] => {
    if (reason === 'too-big') {
      return [
        t({ fr: 'Fichier trop gros', es: 'Archivo demasiado grande' }),
        t({ fr: 'Ce fichier n’a pas été créé par Tribukit.', es: 'Este archivo no lo ha creado Tribukit.' }),
      ];
    }
    if (reason === 'invalid') {
      return [
        t({ fr: 'Fichier non reconnu', es: 'Archivo no reconocido' }),
        t({
          fr: 'Choisissez un fichier créé avec « Partager famille » dans Tribukit.',
          es: 'Elige un archivo creado con «Compartir familia» en Tribukit.',
        }),
      ];
    }
    return [oops, t({ fr: 'Impossible de lire ce fichier.', es: 'No se puede leer este archivo.' })];
  };

  return { busy, lastBackup, share, load, restore, readError };
}
