import { Ionicons } from '@expo/vector-icons';
import { File } from 'expo-file-system';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Avatar, Button, Card, EmptyState, IconBadge, Row, Screen, T } from '@/components/ui';
import { readMembers, useAgenda } from '@/data/agenda';
import { formatBackupDate, useFamilyBackup } from '@/hooks/useFamilyBackup';
import { useLang, useT } from '@/i18n';
import { BackupRead, readBackupFile } from '@/storage/backupFile';
import { colors, space } from '@/theme';

/**
 * Fichier « Partager famille » ouvert depuis une autre appli (WhatsApp, e-mail, Drive…) avec « Ouvrir avec Tribukit ».
 * `+native-intent` y envoie l'adresse du fichier. On montre ce qu'il contient, puis on remplace les données si
 * l'utilisateur confirme. L'écran est hors des gardes du layout racine : il marche aussi sur un téléphone sans enfant.
 */
export default function Charger() {
  const t = useT();
  const lang = useLang();
  const { uri } = useLocalSearchParams<{ uri?: string }>();
  const { members } = useAgenda();
  const { busy, restore, readError } = useFamilyBackup();
  // résultat rangé avec son adresse : un nouveau fichier reçu pendant que l'écran est ouvert repart de zéro
  const [result, setResult] = useState<{ uri: string; read: BackupRead } | null>(null);
  const read = result && result.uri === uri ? result.read : null;

  useEffect(() => {
    if (!uri) return;
    let alive = true;
    const open = async (): Promise<BackupRead> => {
      try {
        return await readBackupFile(new File(uri));
      } catch {
        return { ok: false, reason: 'unreadable' };
      }
    };
    void open().then((r) => {
      if (alive) setResult({ uri, read: r });
    });
    return () => {
      alive = false;
    };
  }, [uri]);

  const kids = useMemo(() => (read?.ok ? readMembers(read.backup.data['agenda.members']) : []), [read]);

  const leave = () => {
    if (router.canGoBack()) router.back();
    else router.replace(members.length > 0 ? '/' : '/bienvenue');
  };

  const confirm = async () => {
    if (!read?.ok || !(await restore(read.backup))) return;
    // les écrans ouverts montraient les anciennes données : on repart de l'accueil
    if (router.canDismiss()) router.dismissAll();
    router.replace('/');
  };

  if (!uri || (read && !read.ok)) {
    const [title, hint] = readError(read && !read.ok ? read.reason : 'unreadable');
    return (
      <Screen contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <EmptyState
          icon="alert-circle-outline"
          title={title}
          hint={
            read && !read.ok && read.reason !== 'unreadable'
              ? hint
              : t({
                  fr: 'Enregistrez le fichier sur le téléphone, puis utilisez « Charger famille » dans les réglages de Tribukit.',
                  es: 'Guarda el archivo en el teléfono y luego usa «Cargar familia» en los ajustes de Tribukit.',
                })
          }
        />
        <Button title={t({ fr: 'Retour', es: 'Volver' })} icon="arrow-back" variant="secondary" onPress={leave} />
      </Screen>
    );
  }

  if (!read) {
    return (
      <Screen contentStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </Screen>
    );
  }

  return (
    <Screen
      contentStyle={{ gap: space.md }}
      footer={
        <View style={{ gap: space.sm }}>
          <Button
            title={t({ fr: 'Charger famille', es: 'Cargar familia' })}
            icon="download-outline"
            size="lg"
            disabled={busy !== null}
            onPress={() => void confirm()}
          />
          <Button title={t({ fr: 'Annuler', es: 'Cancelar' })} variant="secondary" disabled={busy !== null} onPress={leave} />
        </View>
      }
    >
      <View style={{ alignItems: 'center', gap: space.sm, paddingTop: space.md }}>
        <IconBadge icon="people" gradient="brand" size={88} />
        <T variant="title" center>
          {t({ fr: 'Charger cette famille ?', es: '¿Cargar esta familia?' })}
        </T>
        <T variant="caption" center>
          {t({
            fr: `Fichier « Partager famille » du ${formatBackupDate(read.backup.createdAt, lang)}.`,
            es: `Archivo «Compartir familia» del ${formatBackupDate(read.backup.createdAt, lang)}.`,
          })}
        </T>
      </View>

      {kids.length > 0 && (
        <Card style={{ gap: space.sm }}>
          <T variant="overline">{t({ fr: 'Enfants', es: 'Niños' })}</T>
          {kids.map((k) => (
            <Row key={k.id} gap={12}>
              <Avatar name={k.name} color={k.color} />
              <T variant="h3" style={{ flex: 1 }} numberOfLines={1}>
                {k.name}
              </T>
            </Row>
          ))}
        </Card>
      )}

      {members.length > 0 && (
        <Card>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <Ionicons name="information-circle-outline" size={22} color={colors.primaryText} />
            <T variant="caption" style={{ flex: 1 }}>
              {t({
                fr: 'L’agenda, les routines, les gommettes et les réglages de ce téléphone seront remplacés par ceux du fichier.',
                es: 'La agenda, las rutinas, las pegatinas y los ajustes de este teléfono se sustituirán por los del archivo.',
              })}
            </T>
          </Row>
        </Card>
      )}
    </Screen>
  );
}
