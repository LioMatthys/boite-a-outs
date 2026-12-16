import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { confirmParent, showMessage } from '@/components/Dialog';
import { Button, Card, Row, Screen, T } from '@/components/ui';
import { useT } from '@/i18n';
import { CLOSED_TEST_BUILD, FREE_LIMITS, PERKS, TEST_UNLOCK } from '@/premium/features';
import { usePremium, useStorePrice } from '@/premium/usePremium';
import { colors, space } from '@/theme';

const SYMBOL = require('../../assets/brand/tribukit-symbole.png');

/** Écran « Tribukit Famille » : ce que l'on débloque, achat et restauration. */
export default function Premium() {
  const p = usePremium();
  const t = useT();
  const { price, available } = useStorePrice();
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);

  const run = async (kind: 'buy' | 'restore') => {
    // l'achat ouvre Google Play : un enfant ne doit pas pouvoir le lancer seul
    if (kind === 'buy' && !(await confirmParent())) return;
    setBusy(kind);
    try {
      const r = kind === 'buy' ? await p.purchase() : await p.restore();
      if (r.ok)
        void showMessage({
          title: t({ fr: 'Merci !', es: '¡Gracias!' }),
          message: t({
            fr: 'Tribukit Famille est débloqué. Bonne découverte à toute la tribu.',
            es: 'Tribukit Familia ya está desbloqueado. ¡Que lo disfrute toda la tribu!',
          }),
          icon: 'heart',
        });
      else if (r.reason === 'not-owned')
        void showMessage({
          title: t({ fr: 'Aucun achat trouvé', es: 'No hay ninguna compra' }),
          message: t({
            fr: 'Aucun achat de Tribukit Famille sur ce compte Google.',
            es: 'No hay ninguna compra de Tribukit Familia en esta cuenta de Google.',
          }),
          icon: 'search',
        });
      else if (r.reason === 'pending')
        void showMessage({ title: t({ fr: 'Paiement en attente', es: 'Pago pendiente' }), message: r.message, icon: 'time-outline' });
      else if (r.reason !== 'cancelled')
        void showMessage({
          title:
            kind === 'buy'
              ? t({ fr: 'Achat impossible', es: 'No se ha podido comprar' })
              : t({ fr: 'Restauration impossible', es: 'No se ha podido restaurar' }),
          message:
            r.message ??
            t({
              fr: 'L’achat n’a pas pu aboutir. Réessayez plus tard.',
              es: 'No se ha podido completar la compra. Inténtalo más tarde.',
            }),
          icon: r.reason === 'unavailable' ? 'cloud-offline-outline' : 'alert-circle-outline',
        });
    } finally {
      setBusy(null);
    }
  };

  if (!p.loaded) return null;

  return (
    <Screen
      footer={
        p.premium ? (
          <Button title={t({ fr: 'C’est parti', es: 'Vamos allá' })} icon="checkmark" onPress={() => router.back()} />
        ) : (
          <View style={{ gap: space.sm }}>
            <Button
              title={
                available === false
                  ? t({ fr: 'Achat bientôt disponible', es: 'Compra disponible pronto' })
                  : t({ fr: `Débloquer pour ${price}`, es: `Desbloquear por ${price}` })
              }
              icon="sparkles"
              size="lg"
              disabled={available !== true || busy !== null}
              onPress={() => run('buy')}
            />
            {TEST_UNLOCK && (
              <Button
                title={t({ fr: 'Débloquer en mode test', es: 'Desbloquear en modo de prueba' })}
                icon="construct-outline"
                variant="secondary"
                onPress={p.unlockForTesting}
              />
            )}
          </View>
        )
      }
    >
      <View style={styles.hero}>
        <Image source={SYMBOL} style={styles.symbol} resizeMode="contain" accessibilityIgnoresInvertColors />
        <T variant="title" center>
          {t({ fr: 'Tribukit Famille', es: 'Tribukit Familia' })}
        </T>
        <T variant="body" center>
          {p.premium
            ? p.testMode
              ? t({
                  fr: 'Tout est débloqué sur ce téléphone (mode test).',
                  es: 'Todo está desbloqueado en este teléfono (modo de prueba).',
                })
              : t({ fr: 'Merci ! Tout est débloqué pour votre tribu.', es: '¡Gracias! Todo está desbloqueado para tu tribu.' })
            : t({
                fr: `Tous les outils, pour toujours, en un seul achat de ${price}.`,
                es: `Todas las herramientas, para siempre, con una sola compra de ${price}.`,
              })}
        </T>
      </View>

      {CLOSED_TEST_BUILD && (
        // testeurs du test fermé : l'achat n'existe pas encore, le mode test le remplace
        <Card>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <Ionicons name="construct-outline" size={20} color={colors.primaryText} />
            <T variant="caption" style={{ flex: 1 }}>
              {p.premium
                ? t({
                    fr: `Version de test. Dites-nous dans Réglages › Donner mon avis si Tribukit Famille vaut ${price} pour vous.`,
                    es: `Versión de prueba. Cuéntanos en Ajustes › Dar mi opinión si Tribukit Familia vale ${price} para ti.`,
                  })
                : t({
                    fr: 'Version de test : l’achat n’est pas encore ouvert. Touchez « Débloquer en mode test » pour tout essayer gratuitement.',
                    es: 'Versión de prueba: la compra aún no está abierta. Toca «Desbloquear en modo de prueba» para probarlo todo gratis.',
                  })}
            </T>
          </Row>
        </Card>
      )}

      <Card style={{ gap: space.md }}>
        {PERKS.map((perk) => (
          <Row key={perk.icon} gap={12} style={{ alignItems: 'flex-start' }}>
            <View style={styles.perkIcon}>
              <Ionicons name={perk.icon} size={18} color={colors.primaryText} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <T variant="h3">{t(perk.title)}</T>
              <T variant="caption">{t(perk.desc)}</T>
            </View>
            {p.premium && <Ionicons name="checkmark-circle" size={22} color={colors.success} />}
          </Row>
        ))}
      </Card>

      <T variant="caption" center>
        {t({
          fr: `Toujours gratuits : l’agenda et ses rappels, le sablier, les dés, le petit bac, Devine qui, les routines (${FREE_LIMITS.routinesPerChild} par enfant) et les gommettes pour ${FREE_LIMITS.children} enfants, la veilleuse avec ${FREE_LIMITS.songs} berceuses, et la sauvegarde.`,
          es: `Siempre gratis: la agenda y sus recordatorios, el reloj de arena, los dados, el Stop, Adivina, las rutinas (${FREE_LIMITS.routinesPerChild} por niño) y las pegatinas para ${FREE_LIMITS.children} niños, la luz quitamiedos con ${FREE_LIMITS.songs} nanas y la copia de seguridad.`,
        })}
      </T>

      {!p.premium && (
        <Row gap={8} style={{ justifyContent: 'center' }}>
          {busy === 'restore' && <ActivityIndicator color={colors.primary} />}
          <Button
            title={t({ fr: 'Restaurer un achat', es: 'Restaurar una compra' })}
            variant="ghost"
            size="sm"
            disabled={busy !== null}
            onPress={() => run('restore')}
          />
        </Row>
      )}
      {p.premium && p.testMode && (
        <Button
          title={t({ fr: 'Revenir à la version gratuite (test)', es: 'Volver a la versión gratuita (prueba)' })}
          variant="ghost"
          size="sm"
          onPress={p.lockForTesting}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: space.sm, paddingTop: space.sm },
  symbol: { width: 150, height: 150 },
  perkIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
