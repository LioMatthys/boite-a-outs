import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Picto } from '@/components/Picto';
import { Button, Gradient, Screen } from '@/components/ui';
import { totalMinutes, useRoutines } from '@/data/routines';
import { useT } from '@/i18n';
import { LockBadge, openPremium } from '@/premium/PremiumGate';
import { canAddRoutine } from '@/premium/features';
import { usePremium } from '@/premium/usePremium';
import { colors, fonts, radius, shadow, space } from '@/theme';

/** Pictos d'étapes affichés sur une carte ; au-delà, « +N ». */
const MAX_STEP_ICONS = 5;

export default function Routines() {
  const t = useT();
  const { routines } = useRoutines();
  const { premium, loaded: premiumLoaded } = usePremium();
  // version gratuite : au-delà de la limite, le bouton mène à Tribukit Famille
  const locked = premiumLoaded && !canAddRoutine(routines.length, premium);
  const newTitle = t({ fr: 'Nouvelle routine', es: 'Nueva rutina' });

  return (
    <Screen contentStyle={{ gap: space.md }}>
      {routines.map((r) => {
        const min = totalMinutes(r);
        const more = r.steps.length - MAX_STEP_ICONS;
        return (
          <Pressable
            key={r.id}
            accessibilityRole="button"
            accessibilityLabel={t({ fr: `Lancer ${r.title}`, es: `Empezar ${r.title}` })}
            onPress={() => router.push({ pathname: '/routines/run', params: { id: r.id } })}
            style={({ pressed }) => [styles.press, shadow.raised, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
          >
            <Gradient name={r.gradient} style={styles.card}>
              <View style={[styles.bubble, { width: 160, height: 160, top: -50, right: -40 }]} />
              <View style={styles.head}>
                <View style={styles.icon}>
                  <Ionicons name={r.icon} size={26} color={colors.white} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title} numberOfLines={1}>
                    {r.title}
                  </Text>
                  <Text style={styles.meta}>
                    {r.steps.length}{' '}
                    {r.steps.length > 1 ? t({ fr: 'étapes', es: 'pasos' }) : t({ fr: 'étape', es: 'paso' })}
                    {min > 0 ? ` · ${min} min` : ''}
                  </Text>
                </View>
                <Pressable
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={t({ fr: `Modifier ${r.title}`, es: `Editar ${r.title}` })}
                  onPress={() => router.push({ pathname: '/routines/edit', params: { id: r.id } })}
                  style={styles.edit}
                >
                  <Ionicons name="pencil" size={18} color={colors.white} />
                </Pressable>
              </View>
              <View style={styles.steps}>
                {r.steps.slice(0, MAX_STEP_ICONS).map((s) => (
                  <View key={s.id} style={styles.step}>
                    <Picto name={s.icon} size={18} color={colors.white} />
                  </View>
                ))}
                {more > 0 && (
                  <View style={styles.step}>
                    <Text style={styles.more}>+{more}</Text>
                  </View>
                )}
                <View style={{ flex: 1 }} />
                <View style={styles.play}>
                  <Ionicons name="play" size={20} color={colors.text} style={{ marginLeft: 2 }} />
                </View>
              </View>
            </Gradient>
          </Pressable>
        );
      })}

      {locked ? (
        <View>
          <Button title={newTitle} icon="add" variant="soft" onPress={openPremium} />
          <LockBadge style={styles.lock} />
        </View>
      ) : (
        <Button title={newTitle} icon="add" variant="soft" onPress={() => router.push('/routines/edit')} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  press: { borderRadius: radius.xl },
  card: { borderRadius: radius.xl, padding: space.md, gap: space.md, overflow: 'hidden' },
  bubble: { position: 'absolute', borderRadius: 999, backgroundColor: colors.white, opacity: 0.12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: fonts.black, fontSize: 22, color: colors.white },
  meta: { fontFamily: fonts.bold, fontSize: 14, color: 'rgba(255,255,255,0.9)' },
  edit: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  steps: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  step: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  more: { fontFamily: fonts.extrabold, fontSize: 13, color: colors.white },
  play: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lock: { position: 'absolute', top: -6, right: 10 },
});
