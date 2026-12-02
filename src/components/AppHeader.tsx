import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useT } from '@/i18n';
import { GradientName, colors, fonts } from '@/theme';
import { Gradient } from './ui';

/** En-tête en dégradé, coins arrondis, propre à chaque outil. */
export function AppHeader({
  title,
  gradient = 'brand',
  back = true,
}: {
  title: string;
  gradient?: GradientName;
  back?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const t = useT();
  return (
    <View style={{ backgroundColor: colors.bg }}>
      <Gradient name={gradient} style={[styles.wrap, { paddingTop: insets.top + 10 }]}>
        {/* bulles décoratives */}
        <View style={[styles.bubble, { width: 160, height: 160, top: -60, right: -40 }]} />
        <View style={[styles.bubble, { width: 90, height: 90, bottom: -40, right: 90, opacity: 0.08 }]} />
        <View style={styles.row}>
          {back && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t({ fr: 'Retour', es: 'Atrás' })}
              hitSlop={10}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              style={({ pressed }) => [styles.back, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Ionicons name="chevron-back" size={22} color={colors.white} />
            </Pressable>
          )}
          <Text style={[styles.title, { flex: 1 }]} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
        </View>
      </Gradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingBottom: 18,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: fonts.black, fontSize: 24, color: colors.white, letterSpacing: -0.3 },
  bubble: { position: 'absolute', borderRadius: 999, backgroundColor: colors.white, opacity: 0.12 },
});
