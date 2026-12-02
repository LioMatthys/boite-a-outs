import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, IconBadge, Screen, T } from '@/components/ui';
import { useT } from '@/i18n';
import { colors, space } from '@/theme';
import { FEATURE_PITCH, PremiumFeature } from './features';
import { usePremium } from './usePremium';

export const openPremium = () => router.push('/premium');

/** Petit cadenas posé sur une tuile ou un élément verrouillé. */
export function LockBadge({ size = 22, style }: { size?: number; style?: object }) {
  const t = useT();
  return (
    <View
      style={[styles.badge, { width: size, height: size, borderRadius: size / 2 }, style]}
      accessibilityLabel={t({ fr: 'Réservé à Tribukit Famille', es: 'Solo con Tribukit Familia' })}
    >
      <Ionicons name="lock-closed" size={size * 0.55} color={colors.white} />
    </View>
  );
}

/** Encart « réservé à Tribukit Famille » avec un bouton vers l'écran d'achat. */
export function LockedCard({ feature, title }: { feature: PremiumFeature; title?: string }) {
  const t = useT();
  return (
    <Card style={{ alignItems: 'center', gap: space.sm }}>
      <IconBadge icon="lock-closed" gradient="brand" size={52} />
      {title && (
        <T variant="h2" center>
          {title}
        </T>
      )}
      <T variant="body" center>
        {t(FEATURE_PITCH[feature])}
      </T>
      <Button title={t({ fr: 'Découvrir Tribukit Famille', es: 'Descubrir Tribukit Familia' })} icon="sparkles" onPress={openPremium} />
    </Card>
  );
}

/** Affiche `children` si Tribukit Famille est débloqué, sinon un écran d'invitation. */
export function PremiumGate({ feature, title, children }: { feature: PremiumFeature; title: string; children: ReactNode }) {
  const { premium, loaded } = usePremium();
  if (!loaded) return null;
  if (premium) return <>{children}</>;
  return (
    <Screen contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <LockedCard feature={feature} title={title} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: { backgroundColor: 'rgba(46,31,43,0.72)', alignItems: 'center', justifyContent: 'center' },
});
