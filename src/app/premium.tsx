import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, StyleSheet, View } from 'react-native';
import { Button, Card, Row, Screen, T } from '@/components/ui';
import { BILLING_READY, DISPLAY_PRICE, PERKS } from '@/premium/features';
import { usePremium } from '@/premium/usePremium';
import { colors, space } from '@/theme';

const SYMBOL = require('../../assets/brand/tribukit-symbole.png');

/** Écran « Tribukit Famille » : ce que l'on débloque, achat et restauration. */
export default function Premium() {
  const p = usePremium();
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);

  const run = async (kind: 'buy' | 'restore') => {
    setBusy(kind);
    try {
      const r = kind === 'buy' ? await p.purchase() : await p.restore();
      if (r.ok) Alert.alert('Merci !', 'Tribukit Famille est débloqué. Bonne découverte à toute la tribu.');
      else if (r.reason === 'not-owned') Alert.alert('Aucun achat trouvé', 'Aucun achat de Tribukit Famille sur ce compte Google.');
      else if (r.reason !== 'cancelled') Alert.alert('Pas encore disponible', r.message ?? 'L’achat n’a pas pu aboutir. Réessayez plus tard.');
    } finally {
      setBusy(null);
    }
  };

  if (!p.loaded) return null;

  return (
    <Screen
      footer={
        p.premium ? (
          <Button title="C’est parti" icon="checkmark" onPress={() => router.back()} />
        ) : (
          <View style={{ gap: space.sm }}>
            <Button
              title={BILLING_READY ? `Débloquer pour ${DISPLAY_PRICE}` : 'Achat bientôt disponible'}
              icon="sparkles"
              size="lg"
              disabled={!BILLING_READY || busy !== null}
              onPress={() => run('buy')}
            />
            {!BILLING_READY && (
              <Button title="Débloquer en mode test" icon="construct-outline" variant="secondary" onPress={p.unlockForTesting} />
            )}
          </View>
        )
      }
    >
      <View style={styles.hero}>
        <Image source={SYMBOL} style={styles.symbol} resizeMode="contain" accessibilityIgnoresInvertColors />
        <T variant="title" center>
          Tribukit Famille
        </T>
        <T variant="body" center>
          {p.premium
            ? p.testMode
              ? 'Tout est débloqué sur ce téléphone (mode test).'
              : 'Merci ! Tout est débloqué pour votre tribu.'
            : `Tous les outils, pour toujours, en un seul achat de ${DISPLAY_PRICE}.`}
        </T>
      </View>

      <Card style={{ gap: space.md }}>
        {PERKS.map((perk) => (
          <Row key={perk.title} gap={12} style={{ alignItems: 'flex-start' }}>
            <View style={styles.perkIcon}>
              <Ionicons name={perk.icon} size={18} color={colors.primaryText} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <T variant="h3">{perk.title}</T>
              <T variant="caption">{perk.desc}</T>
            </View>
            {p.premium && <Ionicons name="checkmark-circle" size={22} color={colors.success} />}
          </Row>
        ))}
      </Card>

      <T variant="caption" center>
        Toujours gratuits : l’agenda et ses rappels, le sablier, les dés, le petit bac, Devine qui, deux routines, deux tableaux de
        gommettes, la veilleuse avec deux berceuses, et la sauvegarde.
      </T>

      {!p.premium && (
        <Row gap={8} style={{ justifyContent: 'center' }}>
          {busy === 'restore' && <ActivityIndicator color={colors.primary} />}
          <Button
            title="Restaurer un achat"
            variant="ghost"
            size="sm"
            disabled={!BILLING_READY || busy !== null}
            onPress={() => run('restore')}
          />
        </Row>
      )}
      {p.premium && p.testMode && (
        <Button title="Revenir à la version gratuite (test)" variant="ghost" size="sm" onPress={p.lockForTesting} />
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
