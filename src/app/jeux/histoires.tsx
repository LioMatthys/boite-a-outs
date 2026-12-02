import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Gradient, Screen, T } from '@/components/ui';
import { STORY_PARTS, StoryPart, drawCard, drawStory } from '@/data/histoires';
import { Lang, useLang, useT } from '@/i18n';
import { PremiumGate } from '@/premium/PremiumGate';
import { colors, fonts, radius, shadow, space } from '@/theme';

export default function Histoires() {
  const t = useT();
  const lang = useLang();
  return (
    <PremiumGate feature="game" title={t({ fr: 'Histoires du soir', es: 'Cuentos' })}>
      {/* langue changée : on retire des cartes dans la nouvelle langue */}
      <HistoiresGame key={lang} lang={lang} />
    </PremiumGate>
  );
}

function HistoiresGame({ lang }: { lang: Lang }) {
  const t = useT();
  const [story, setStory] = useState(() => drawStory(lang));

  const redraw = (part?: StoryPart) => {
    Haptics.selectionAsync().catch(() => {});
    setStory((s) => (part ? { ...s, [part]: drawCard(part, lang, s[part]) } : drawStory(lang)));
  };

  return (
    <Screen
      contentStyle={{ gap: space.md }}
      footer={
        <View style={{ gap: space.sm }}>
          <Button
            title={t({ fr: 'Nouvelle histoire', es: 'Nuevo cuento' })}
            icon="shuffle"
            size="lg"
            gradient="histoires"
            onPress={() => redraw()}
          />
          <Button
            title={t({ fr: 'Lancer la veilleuse', es: 'Encender la luz quitamiedos' })}
            icon="moon"
            variant="secondary"
            onPress={() => router.push('/veilleuse')}
          />
        </View>
      }
    >
      <T variant="caption" center>
        {t({
          fr: 'Il était une fois… Chacun ajoute une phrase à son tour. Touchez une carte pour la changer.',
          es: 'Érase una vez… Cada uno añade una frase por turnos. Toca una carta para cambiarla.',
        })}
      </T>
      {STORY_PARTS.map((p) => (
        <Pressable
          key={p.key}
          onPress={() => redraw(p.key)}
          style={({ pressed }) => [styles.press, shadow.raised, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
        >
          <Gradient name={p.gradient} style={styles.card}>
            <View style={styles.bubble} />
            <View style={styles.icon}>
              <Ionicons name={p.icon} size={22} color={colors.white} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.label}>{t(p.label)}</Text>
              <Flip key={story[p.key]}>
                <Text style={styles.text}>{story[p.key]}</Text>
              </Flip>
            </View>
            <Ionicons name="refresh" size={18} color="rgba(255,255,255,0.75)" />
          </Gradient>
        </Pressable>
      ))}
    </Screen>
  );
}

/** Nouvelle carte : petit retournement vertical. */
function Flip({ children }: { children: ReactNode }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const anim = Animated.timing(v, { toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [v]);
  return (
    <Animated.View
      style={{
        opacity: v,
        transform: [{ perspective: 600 }, { rotateX: v.interpolate({ inputRange: [0, 1], outputRange: ['80deg', '0deg'] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  press: { borderRadius: radius.lg },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: space.md,
    minHeight: 96,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  bubble: {
    position: 'absolute',
    width: 120,
    height: 120,
    top: -40,
    right: -30,
    borderRadius: 999,
    backgroundColor: colors.white,
    opacity: 0.12,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fonts.extrabold,
    fontSize: 12,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.85)',
  },
  text: { fontFamily: fonts.black, fontSize: 20, lineHeight: 25, color: colors.white },
});
