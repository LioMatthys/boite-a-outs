import * as Application from 'expo-application';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import * as StoreReview from 'expo-store-review';
import * as Updates from 'expo-updates';
import { ActivityIndicator, Platform } from 'react-native';
import { confirmParent, showMessage } from '@/components/Dialog';
import { FamilyEditor } from '@/components/FamilyEditor';
import { Button, Card, IconBadge, Row, Screen, Section, Segmented, T, ToggleRow } from '@/components/ui';
import { useAgenda } from '@/data/agenda';
import { useRoutinePause } from '@/data/routines';
import { formatBackupDate, useFamilyBackup } from '@/hooks/useFamilyBackup';
import { LangSetting, useLang, useLangSetting, useT } from '@/i18n';
import { CLOSED_TEST_BUILD } from '@/premium/features';
import { openPremium } from '@/premium/PremiumGate';
import { usePremium } from '@/premium/usePremium';
import { colors } from '@/theme';

// Publiée depuis la branche gh-pages (docs/politique-confidentialite.md). Google exige ce lien dans l'appli.
const PRIVACY_URL = 'https://tribukit.com/confidentialite/';
/** Adresse de contact publique (fiche Play Store et politique de confidentialité). */
const CONTACT_EMAIL = 'matthys.lio@gmail.com';
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.tribukit.app';

/** Version de l'app et du téléphone, ajoutée au message d'avis pour comprendre un bug sans aller-retour. */
function deviceInfo() {
  const version = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '?';
  const build = Application.nativeBuildVersion ?? '?';
  const c = Platform.constants as { Release?: string; Model?: string; Manufacturer?: string };
  const system =
    Platform.OS === 'android' ? `Android ${c.Release ?? '?'} (API ${Platform.Version})` : `${Platform.OS} ${Platform.Version}`;
  const model = [c.Manufacturer, c.Model].filter(Boolean).join(' ');
  const ota = otaId();
  const app = `Tribukit ${version} (${build})${ota ? ` · OTA ${ota}` : ''}${CLOSED_TEST_BUILD ? ' · test fermé' : ''}`;
  return { app, system, model };
}

/**
 * Mise à jour OTA qui tourne : identifiant court, ou null avec le code d'origine du build.
 * Seulement dans les APK preview : ailleurs expo-updates est éteint (app.config.ts).
 */
const otaId = () => (Updates.isEnabled && !Updates.isEmbeddedLaunch && Updates.updateId ? Updates.updateId.slice(0, 8) : null);

const pad = (n: number) => String(n).padStart(2, '0');

/** APK preview : quelle mise à jour OTA tourne, et si une nouvelle attend le prochain lancement. */
function OtaInfo() {
  return Updates.isEnabled ? <OtaDetails /> : null;
}

function OtaDetails() {
  const t = useT();
  const { isUpdatePending } = Updates.useUpdates();
  const id = otaId();
  const d = Updates.createdAt;
  const when = d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}` : '';
  return (
    <>
      <T variant="caption">
        {id
          ? t({ fr: `Mise à jour de test ${id} du ${when}`, es: `Actualización de prueba ${id} del ${when}` })
          : t({ fr: 'Code d’origine de l’APK', es: 'Código original del APK' })}
      </T>
      {isUpdatePending && (
        <T variant="caption" color={colors.primaryText}>
          {t({
            fr: 'Nouvelle mise à jour téléchargée : fermez puis rouvrez l’appli.',
            es: 'Nueva actualización descargada: cierra y vuelve a abrir la app.',
          })}
        </T>
      )}
    </>
  );
}

/** Sortie de l'app (navigateur, e-mail, Google Play) : derrière la barrière parentale. */
async function openOutside(url: string, onFail?: () => void) {
  if (!(await confirmParent())) return;
  Linking.openURL(url).catch(() => onFail?.());
}

export default function Reglages() {
  const { members, setMembers } = useAgenda();
  const premium = usePremium();
  const t = useT();
  const lang = useLang();
  const [langSetting, setLangSetting] = useLangSetting();
  const { busy, lastBackup, share, load } = useFamilyBackup();
  const [pauseButton, setPauseButton] = useRoutinePause();

  const langOptions: { key: LangSetting; label: string }[] = [
    { key: 'auto', label: t({ fr: 'Automatique', es: 'Automático' }) },
    // chaque langue garde son propre nom, pour qu'on la reconnaisse même sans la parler
    { key: 'fr', label: 'Français' },
    { key: 'es', label: 'Español' },
  ];

  return (
    <Screen>
      <Section title={t({ fr: 'Langue', es: 'Idioma' })}>
        <Card>
          <Segmented options={langOptions} value={langSetting} onChange={setLangSetting} />
          <T variant="caption">
            {t({
              fr: 'Automatique : la langue du téléphone, si Tribukit la parle (sinon le français).',
              es: 'Automático: el idioma del teléfono, si Tribukit lo habla (si no, el francés).',
            })}
          </T>
        </Card>
      </Section>

      <Section title={t({ fr: 'Tribukit Famille', es: 'Tribukit Familia' })}>
        <Card>
          <Row gap={12}>
            <IconBadge icon="sparkles" gradient="brand" size={44} />
            <T variant="h3" style={{ flex: 1 }}>
              {premium.premium
                ? t({ fr: 'Tout est débloqué', es: 'Todo está desbloqueado' })
                : t({ fr: 'Version gratuite', es: 'Versión gratuita' })}
            </T>
          </Row>
          <T variant="caption">
            {premium.premium
              ? premium.testMode
                ? t({ fr: 'Débloqué en mode test sur ce téléphone.', es: 'Desbloqueado en modo de prueba en este teléfono.' })
                : t({ fr: 'Merci de soutenir Tribukit !', es: '¡Gracias por apoyar Tribukit!' })
              : t({
                  fr: 'Tous les jeux, toute la veilleuse, routines et gommettes sans limite, en un seul achat.',
                  es: 'Todos los juegos, toda la luz quitamiedos, rutinas y pegatinas sin límite, en una sola compra.',
                })}
          </T>
          <Button
            title={
              premium.premium
                ? t({ fr: 'Voir Tribukit Famille', es: 'Ver Tribukit Familia' })
                : t({ fr: 'Découvrir Tribukit Famille', es: 'Descubrir Tribukit Familia' })
            }
            icon="sparkles"
            variant={premium.premium ? 'secondary' : 'primary'}
            onPress={openPremium}
          />
        </Card>
      </Section>

      <Section title={t({ fr: 'Sauvegarde', es: 'Copia de seguridad' })}>
        <Card>
          <Row gap={12}>
            <IconBadge icon="cloud-upload" gradient="brand" size={44} />
            <T variant="h3" style={{ flex: 1 }}>
              {t({ fr: 'Sauvegarder', es: 'Guardar' })}
            </T>
            {busy === 'save' && <ActivityIndicator color={colors.primary} />}
          </Row>
          <T variant="caption">
            {t({
              fr: 'Agenda, enfants, routines, gommettes et réglages dans un fichier à garder (Drive, e-mail…) ou à envoyer à l’autre parent : il le touche dans WhatsApp et choisit « Ouvrir avec Tribukit ».',
              es: 'Agenda, niños, rutinas, pegatinas y ajustes en un archivo que puedes guardar (Drive, correo…) o enviar al otro progenitor: lo toca en WhatsApp y elige «Abrir con Tribukit».',
            })}
            {lastBackup
              ? t({
                  fr: ` Dernier partage : ${formatBackupDate(lastBackup, lang)}.`,
                  es: ` Última vez: ${formatBackupDate(lastBackup, lang)}.`,
                })
              : ''}
          </T>
          <Button
            title={t({ fr: 'Partager famille', es: 'Compartir familia' })}
            icon="share-outline"
            disabled={busy !== null}
            onPress={share}
          />
        </Card>
        <Card>
          <Row gap={12}>
            <IconBadge icon="cloud-download" gradient="devine" size={44} />
            <T variant="h3" style={{ flex: 1 }}>
              {t({ fr: 'Restaurer', es: 'Restaurar' })}
            </T>
            {busy === 'restore' && <ActivityIndicator color={colors.primary} />}
          </Row>
          <T variant="caption">
            {t({
              fr: 'Ouvrez le fichier « Partager famille » reçu (WhatsApp, e-mail…) avec Tribukit, ou choisissez-le ici.',
              es: 'Abre con Tribukit el archivo «Compartir familia» que has recibido (WhatsApp, correo…), o elígelo aquí.',
            })}
          </T>
          <Button
            title={t({ fr: 'Charger famille', es: 'Cargar familia' })}
            icon="folder-open-outline"
            variant="secondary"
            disabled={busy !== null}
            onPress={() => void load()}
          />
        </Card>
      </Section>

      <Section title={t({ fr: 'Famille', es: 'Familia' })}>
        <FamilyEditor members={members} onChange={setMembers} />
      </Section>

      <Section title={t({ fr: 'Routines', es: 'Rutinas' })}>
        <Card>
          <ToggleRow
            icon="pause-circle-outline"
            label={t({ fr: 'Bouton pause', es: 'Botón de pausa' })}
            hint={t({
              fr: 'Pendant une routine, l’enfant peut mettre le chrono en pause.',
              es: 'Durante una rutina, el niño puede pausar el crono.',
            })}
            value={pauseButton}
            onChange={setPauseButton}
          />
        </Card>
      </Section>

      <Section title={t({ fr: 'À propos', es: 'Acerca de' })}>
        <Card>
          <T variant="h3">Tribukit {Constants.expoConfig?.version ?? ''}</T>
          <OtaInfo />
          {CLOSED_TEST_BUILD && (
            <T variant="caption">
              {t({
                fr: 'Version de test : Tribukit Famille se débloque gratuitement depuis son écran.',
                es: 'Versión de prueba: Tribukit Familia se desbloquea gratis desde su pantalla.',
              })}
            </T>
          )}
          <T variant="caption">
            {t({
              fr: 'Les petits outils de la famille. Aucune donnée ne quitte votre téléphone : pas de compte, pas de publicité, pas de suivi.',
              es: 'Las pequeñas herramientas de la familia. Ningún dato sale de tu teléfono: sin cuenta, sin publicidad, sin seguimiento.',
            })}
          </T>
          <Button
            title={t({ fr: 'Donner mon avis ou signaler un bug', es: 'Dar mi opinión o avisar de un error' })}
            icon="chatbubble-ellipses-outline"
            variant="secondary"
            onPress={() => {
              const d = deviceInfo();
              const subject = t({ fr: 'Mon avis sur Tribukit', es: 'Mi opinión sobre Tribukit' });
              const body = t({
                fr: `\n\n\n---\nPour nous aider (vous pouvez l’effacer) :\n${d.app}\n${d.system}\n${d.model}\nLangue : ${lang}`,
                es: `\n\n\n---\nPara ayudarnos (puedes borrarlo):\n${d.app}\n${d.system}\n${d.model}\nIdioma: ${lang}`,
              });
              void openOutside(
                `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
                () =>
                  void showMessage({
                    title: t({ fr: 'Pas d’application e-mail', es: 'No hay app de correo' }),
                    message: t({ fr: `Écrivez-nous à ${CONTACT_EMAIL}.`, es: `Escríbenos a ${CONTACT_EMAIL}.` }),
                    icon: 'mail-outline',
                  }),
              );
            }}
          />
          <Button
            title={t({ fr: 'Noter Tribukit sur Google Play', es: 'Valorar Tribukit en Google Play' })}
            icon="star-outline"
            variant="ghost"
            onPress={() => void openOutside(StoreReview.storeUrl() ?? PLAY_URL)}
          />
          <Button
            title={t({ fr: 'Politique de confidentialité', es: 'Política de privacidad' })}
            icon="shield-checkmark-outline"
            variant="ghost"
            onPress={() => void openOutside(PRIVACY_URL)}
          />
        </Card>
      </Section>
    </Screen>
  );
}
