import Constants from 'expo-constants';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';
import { FamilyEditor } from '@/components/FamilyEditor';
import { Button, Card, IconBadge, Row, Screen, Section, T } from '@/components/ui';
import { MONTHS, toKey, useAgenda } from '@/data/agenda';
import { ensureNotificationPermission, hasReminders } from '@/data/reminders';
import { openPremium } from '@/premium/PremiumGate';
import { usePremium } from '@/premium/usePremium';
import { Backup, exportAll, importAll, isBackup, useStoredState } from '@/storage/useStoredState';
import { colors } from '@/theme';

/** Taille maximale d'un fichier de sauvegarde accepté (largement au-dessus d'un usage normal). */
const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'date inconnue';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export default function Reglages() {
  const { members, setMembers } = useAgenda();
  const premium = usePremium();
  const [lastBackup, setLastBackup] = useStoredState<string | null>('reglages.lastBackup', null);
  const [busy, setBusy] = useState<'save' | 'restore' | null>(null);

  const save = async () => {
    setBusy('save');
    try {
      const backup = await exportAll();
      const file = new File(Paths.cache, `tribukit-sauvegarde-${toKey(new Date())}.json`);
      file.create({ overwrite: true });
      await file.write(JSON.stringify(backup, null, 2));
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Partage indisponible', 'Impossible d’ouvrir le menu de partage sur cet appareil.');
        return;
      }
      await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Enregistrer la sauvegarde' });
      setLastBackup(backup.createdAt);
    } catch {
      Alert.alert('Oups', 'La sauvegarde n’a pas pu être créée.');
    } finally {
      setBusy(null);
    }
  };

  const applyRestore = async (backup: Backup) => {
    setBusy('restore');
    try {
      const data = await importAll(backup);
      // sur un nouveau téléphone, les rappels ne partiront qu'avec l'autorisation des notifications
      if (hasReminders(data['agenda.events']) && !(await ensureNotificationPermission())) {
        Alert.alert(
          'Données restaurées',
          'Les rappels de l’agenda ne pourront pas sonner : autorisez les notifications de Tribukit dans les réglages du téléphone.',
        );
      } else {
        Alert.alert('C’est fait', 'Vos données ont été restaurées.');
      }
    } catch {
      Alert.alert('Oups', 'La restauration a échoué. Vos données actuelles n’ont pas été modifiées.');
    } finally {
      setBusy(null);
    }
  };

  const restore = async () => {
    setBusy('restore');
    let backup: Backup | null = null;
    try {
      const picked = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', '*/*'] });
      if (picked.canceled) return;
      if ((picked.result.size ?? 0) > MAX_BACKUP_BYTES) {
        Alert.alert('Fichier trop gros', 'Ce fichier n’est pas une sauvegarde de Tribukit.');
        return;
      }
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(await picked.result.text());
      } catch {
        parsed = null;
      }
      if (!isBackup(parsed)) {
        Alert.alert('Fichier non reconnu', 'Choisissez un fichier de sauvegarde créé par Tribukit.');
        return;
      }
      backup = parsed;
    } catch {
      Alert.alert('Oups', 'Impossible de lire ce fichier.');
    } finally {
      setBusy(null);
    }
    if (!backup) return;
    const chosen = backup;
    Alert.alert(
      'Restaurer cette sauvegarde ?',
      `Sauvegarde du ${formatDate(chosen.createdAt)}. Les données actuelles de l’app seront remplacées.`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Restaurer', style: 'destructive', onPress: () => void applyRestore(chosen) },
      ],
    );
  };

  return (
    <Screen>
      <Section title="Tribukit Famille">
        <Card>
          <Row gap={12}>
            <IconBadge icon="sparkles" gradient="brand" size={44} />
            <T variant="h3" style={{ flex: 1 }}>
              {premium.premium ? 'Tout est débloqué' : 'Version gratuite'}
            </T>
          </Row>
          <T variant="caption">
            {premium.premium
              ? premium.testMode
                ? 'Débloqué en mode test sur ce téléphone.'
                : 'Merci de soutenir Tribukit !'
              : 'Tous les jeux, toute la veilleuse, routines et gommettes sans limite, en un seul achat.'}
          </T>
          <Button
            title={premium.premium ? 'Voir Tribukit Famille' : 'Découvrir Tribukit Famille'}
            icon="sparkles"
            variant={premium.premium ? 'secondary' : 'primary'}
            onPress={openPremium}
          />
        </Card>
      </Section>

      <Section title="Sauvegarde">
        <Card>
          <Row gap={12}>
            <IconBadge icon="cloud-upload" gradient="brand" size={44} />
            <T variant="h3" style={{ flex: 1 }}>
              Sauvegarder
            </T>
            {busy === 'save' && <ActivityIndicator color={colors.primary} />}
          </Row>
          <T variant="caption">
            Agenda, famille, routines, gommettes et réglages dans un fichier à garder (Drive, e-mail…).
            {lastBackup ? ` Dernière sauvegarde : ${formatDate(lastBackup)}.` : ''}
          </T>
          <Button title="Créer une sauvegarde" icon="share-outline" disabled={busy !== null} onPress={save} />
        </Card>
        <Card>
          <Row gap={12}>
            <IconBadge icon="cloud-download" gradient="devine" size={44} />
            <T variant="h3" style={{ flex: 1 }}>
              Restaurer
            </T>
            {busy === 'restore' && <ActivityIndicator color={colors.primary} />}
          </Row>
          <T variant="caption">Sur un nouveau téléphone : choisissez le fichier de sauvegarde.</T>
          <Button title="Choisir un fichier" icon="folder-open-outline" variant="secondary" disabled={busy !== null} onPress={restore} />
        </Card>
      </Section>

      <Section title="Famille">
        <FamilyEditor members={members} onChange={setMembers} />
      </Section>

      <Section title="À propos">
        <Card>
          <T variant="h3">Tribukit {Constants.expoConfig?.version ?? ''}</T>
          <T variant="caption">
            Les petits outils de la famille. Aucune donnée ne quitte votre téléphone : pas de compte, pas de publicité, pas de suivi.
          </T>
        </Card>
      </Section>
    </Screen>
  );
}
