import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { Stack } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Accelerometer } from 'expo-sensors';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Gradient, IconName, Row, Screen, Section, Segmented, T, formatTime } from '@/components/ui';
import { drawOrder, markSeen, reshuffle } from '@/data/deck';
import { GUESS_THEMES, GuessCard } from '@/data/games';
import { useConfirmLeave } from '@/hooks/useConfirmLeave';
import { useCountdown } from '@/hooks/useCountdown';
import { useSfx } from '@/hooks/useSfx';
import { L, useT } from '@/i18n';
import { useStoredState } from '@/storage/useStoredState';
import { GradientName, colors, fonts, radius, shadow, space } from '@/theme';

type Mode = 'front' | 'mime';
type Phase = 'setup' | 'countdown' | 'play' | 'result';
type Answer = { card: string; ok: boolean };

const MODES: { key: Mode; title: L; desc: L; icon: IconName }[] = [
  {
    key: 'front',
    title: { fr: 'Sur le front', es: 'En la frente' },
    desc: {
      fr: 'Téléphone sur le front, écran vers les autres. Penchez la tête vers le bas si vous avez trouvé, vers le haut pour passer.',
      es: 'Móvil en la frente, con la pantalla hacia los demás. Inclina la cabeza hacia abajo si aciertas y hacia arriba para pasar.',
    },
    icon: 'phone-landscape',
  },
  {
    key: 'mime',
    title: { fr: 'Mimes', es: 'Mímica' },
    desc: {
      fr: 'Celui qui mime lit la carte, les autres devinent. Idéal pour les petits.',
      es: 'Quien hace la mímica lee la carta y los demás adivinan. Ideal para los peques.',
    },
    icon: 'body',
  },
];

/**
 * Cartes retrouvées par leur identifiant : le mot français, quelle que soit la langue affichée.
 * Le paquet, les cartes vues ('devine.seen') et les réponses ne contiennent que ces identifiants.
 */
const CARD_OF = new Map<string, GuessCard>(GUESS_THEMES.flatMap((th) => th.cards.map((c) => [c.word.fr, c] as const)));
/** Identifiants des cartes des thèmes choisis (sans doublon). */
const poolOf = (themeIds: string[]) => [
  ...new Set(GUESS_THEMES.filter((th) => themeIds.includes(th.id)).flatMap((th) => th.cards.map((c) => c.word.fr))),
];

// options d'en-tête stables (constantes) : setOptions n'est appelé qu'au changement de phase
const HEADER_SHOWN = { headerShown: true } as const;
const HEADER_HIDDEN = { headerShown: false } as const;

export default function DevineQui() {
  useKeepAwake();
  const t = useT();
  /** Mot d'une carte dans la langue affichée. */
  const wordOf = (id: string) => {
    const c = CARD_OF.get(id);
    return c ? t(c.word) : id;
  };
  const [themeIds, setThemeIds] = useStoredState<string[]>('devine.themes', ['animaux']);
  const [mode, setMode] = useStoredState<Mode>('devine.mode', 'front');
  const [duration, setDuration] = useStoredState('devine.duration', 60);
  // cartes déjà montrées : on les voit toutes avant de remélanger, d'une partie à l'autre
  const [seen, setSeen] = useStoredState<string[]>('devine.seen', []);
  const [phase, setPhase] = useState<Phase>('setup');
  const [cards, setCards] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>([]);
  const { width, height } = useWindowDimensions();
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [count, setCount] = useState(3);
  const [flash, setFlash] = useState<'ok' | 'pass' | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tick = useSfx('tick');
  const buzz = useSfx('buzz');
  const insets = useSafeAreaInsets();
  const inGame = phase === 'countdown' || phase === 'play';

  useConfirmLeave(inGame);
  useEffect(
    () => () => {
      if (flashTimer.current) clearTimeout(flashTimer.current);
    },
    [],
  );

  const timer = useCountdown(duration, () => {
    buzz();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    setPhase('result');
  });

  // orientation : paysage pendant le jeu « sur le front »
  useEffect(() => {
    const landscape = mode === 'front' && (phase === 'countdown' || phase === 'play');
    ScreenOrientation.lockAsync(
      landscape ? ScreenOrientation.OrientationLock.LANDSCAPE : ScreenOrientation.OrientationLock.PORTRAIT_UP,
    ).catch(() => {});
  }, [mode, phase]);
  useEffect(
    () => () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
    },
    [],
  );

  // 3, 2, 1, Go !
  const startTimer = timer.start;
  useEffect(() => {
    if (phase !== 'countdown') return;
    const id = setTimeout(
      () => {
        if (count <= 0) {
          setPhase('play');
          startTimer(duration);
        } else {
          Haptics.impactAsync(count === 1 ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          setCount(count - 1);
        }
      },
      count === 0 ? 700 : 900,
    );
    return () => clearTimeout(id);
  }, [phase, count, duration, startTimer]);

  const answer = (ok: boolean) => {
    if (phase !== 'play' || cards.length === 0) return;
    if (ok) tick();
    Haptics.impactAsync(ok ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setFlash(ok ? 'ok' : 'pass');
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 450);
    const [card, ...rest] = cards;
    setAnswers((a) => [...a, { card, ok }]);
    // paquet terminé : on remélange tout et la partie continue jusqu'à la fin du chrono
    setCards(rest.length > 0 ? rest : reshuffle(pool, card));
  };

  // carte affichée = carte vue
  const shown = phase === 'play' ? cards[0] : undefined;
  useEffect(() => {
    if (!shown) return;
    setSeen((s) => markSeen(Array.isArray(s) ? s : [], shown, pool));
  }, [shown, pool, setSeen]);
  const answerRef = useRef(answer);
  useEffect(() => {
    answerRef.current = answer;
  });

  // inclinaison : vers le bas = trouvé, vers le haut = passer
  useEffect(() => {
    if (mode !== 'front' || phase !== 'play') return;
    Accelerometer.setUpdateInterval(80);
    let armed = true;
    const sub = Accelerometer.addListener(({ z }) => {
      if (armed && z < -0.7) {
        armed = false;
        answerRef.current(true);
      } else if (armed && z > 0.7) {
        armed = false;
        answerRef.current(false);
      } else if (!armed && Math.abs(z) < 0.35) {
        armed = true; // retour en position neutre
      }
    });
    return () => sub.remove();
  }, [mode, phase]);

  const start = () => {
    const words = poolOf(themeIds);
    setPool(words);
    setCards(drawOrder(words, Array.isArray(seen) ? seen : []));
    setAnswers([]);
    setCount(mode === 'front' ? 3 : 0);
    timer.reset(duration);
    setPhase('countdown');
  };

  let body: ReactNode;
  // ---------- réglages ----------
  if (phase === 'setup') {
    body = (
      <Screen
        footer={
          <Button
            title={t({ fr: 'Jouer', es: 'Jugar' })}
            icon="play"
            size="lg"
            gradient="devine"
            onPress={start}
            disabled={themeIds.length === 0}
          />
        }
      >
        <Section title={t({ fr: 'Mode de jeu', es: 'Modo de juego' })}>
          {MODES.map((m) => {
            const on = mode === m.key;
            return (
              <Pressable key={m.key} onPress={() => setMode(m.key)}>
                <Card style={[on && styles.modeOn]}>
                  <Row gap={14} style={{ alignItems: 'flex-start' }}>
                    {on ? (
                      <Gradient name="devine" style={styles.modeIcon}>
                        <Ionicons name={m.icon} size={22} color={colors.white} />
                      </Gradient>
                    ) : (
                      <View style={[styles.modeIcon, { backgroundColor: colors.surfaceAlt }]}>
                        <Ionicons name={m.icon} size={22} color={colors.muted} />
                      </View>
                    )}
                    <View style={{ flex: 1 }}>
                      <Row between>
                        <T variant="h3">{t(m.title)}</T>
                        <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={20} color={on ? colors.primaryText : colors.muted} />
                      </Row>
                      <T variant="caption">{t(m.desc)}</T>
                    </View>
                  </Row>
                </Card>
              </Pressable>
            );
          })}
        </Section>

        <Section title={t({ fr: 'Thèmes', es: 'Temas' })}>
          <View style={styles.grid}>
            {GUESS_THEMES.map((th) => {
              const on = themeIds.includes(th.id);
              const toggle = () => setThemeIds(on ? themeIds.filter((x) => x !== th.id) : [...themeIds, th.id]);
              return (
                <Pressable key={th.id} onPress={toggle} style={({ pressed }) => [styles.themeCell, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
                  <View style={[styles.theme, on ? styles.themeOn : shadow.card]}>
                    <Text style={{ fontSize: 28 }}>{th.emoji}</Text>
                    <T variant="h3" center>
                      {t(th.label)}
                    </T>
                    <T variant="caption">
                      {th.cards.length} {t({ fr: 'cartes', es: 'cartas' })}
                    </T>
                    {on && (
                      <View style={styles.check}>
                        <Ionicons name="checkmark" size={14} color={colors.white} />
                      </View>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section title={t({ fr: 'Durée', es: 'Duración' })}>
          <Segmented
            value={String(duration)}
            onChange={(v) => setDuration(Number(v))}
            options={[45, 60, 90].map((n) => ({ key: String(n), label: `${n} s` }))}
          />
        </Section>
      </Screen>
    );
  } else if (phase === 'result') {
    // ---------- résultat ----------
    const score = answers.filter((a) => a.ok).length;
    body = (
      <Screen
        footer={
          <Row>
            <Button
              title={t({ fr: 'Réglages', es: 'Ajustes' })}
              icon="options"
              variant="secondary"
              size="lg"
              onPress={() => setPhase('setup')}
            />
            <Button title={t({ fr: 'Rejouer', es: 'Otra partida' })} icon="refresh" size="lg" gradient="devine" onPress={start} style={{ flex: 1 }} />
          </Row>
        }
      >
        <Gradient name="devine" style={[styles.scoreCard, shadow.raised]}>
          <Text style={styles.scoreNum}>{score}</Text>
          <Text style={styles.scoreLabel}>
            {score > 1 ? t({ fr: 'cartes trouvées', es: 'cartas acertadas' }) : t({ fr: 'carte trouvée', es: 'carta acertada' })} 🎉
          </Text>
        </Gradient>
        <Card>
          {answers.length === 0 && <T variant="caption">{t({ fr: 'Aucune carte jouée.', es: 'No se ha jugado ninguna carta.' })}</T>}
          {answers.map((a, i) => (
            <Row key={i} gap={10}>
              <Ionicons name={a.ok ? 'checkmark-circle' : 'close-circle'} size={20} color={a.ok ? colors.success : colors.muted} />
              <Text style={styles.resultEmoji}>{CARD_OF.get(a.card)?.emoji ?? ''}</Text>
              <T variant="h3" color={a.ok ? colors.text : colors.muted} style={{ flex: 1 }}>
                {wordOf(a.card)}
              </T>
            </Row>
          ))}
        </Card>
      </Screen>
    );
  } else {
    // ---------- jeu (plein écran, en-tête masqué : on respecte les zones sûres) ----------
    const bg: GradientName = flash === 'ok' ? 'success' : flash === 'pass' ? 'sablier' : 'devine';
    // paysage (sur le front) : l'écran est bas, le dessin et le mot se partagent la hauteur
    const short = Math.min(width, height);
    const emojiSize = Math.round(Math.min(150, short * (width > height ? 0.24 : 0.32)));
    const wordSize = width > height ? 48 : 52;
    body = (
      <Gradient
        name={bg}
        style={[
          styles.play,
          {
            paddingTop: space.lg + insets.top,
            paddingBottom: space.lg + insets.bottom,
            paddingLeft: space.lg + insets.left,
            paddingRight: space.lg + insets.right,
          },
        ]}
      >
        {phase === 'countdown' ? (
          <Text style={styles.big}>{count > 0 ? count : t({ fr: 'Go !', es: '¡Ya!' })}</Text>
        ) : (
          <>
            <View style={[styles.timerPill, { top: 18 + insets.top }]}>
              <Ionicons name="time-outline" size={18} color={colors.white} />
              <Text style={styles.timer}>{formatTime(timer.remainingSec)}</Text>
            </View>
            {/* dessin au-dessus du mot : les petits qui ne lisent pas encore jouent aussi */}
            {!flash && cards[0] && CARD_OF.get(cards[0]) ? (
              <Text style={{ fontSize: emojiSize, lineHeight: Math.round(emojiSize * 1.2) }} accessible={false}>
                {CARD_OF.get(cards[0])?.emoji}
              </Text>
            ) : null}
            <Text style={[styles.card, { fontSize: wordSize }]} adjustsFontSizeToFit numberOfLines={2}>
              {flash === 'ok'
                ? t({ fr: 'Trouvé !', es: '¡Acertada!' })
                : flash === 'pass'
                  ? t({ fr: 'Je passe', es: 'Paso' })
                  : cards[0] && wordOf(cards[0])}
            </Text>
            <View style={[styles.zones, { bottom: insets.bottom, left: insets.left, right: insets.right }]}>
              <Pressable style={styles.zone} accessibilityRole="button" onPress={() => answer(false)}>
                <Ionicons name="play-skip-forward" size={22} color="rgba(255,255,255,0.85)" />
                <Text style={styles.zoneText}>{t({ fr: 'Passer', es: 'Pasar' })}</Text>
              </Pressable>
              <Pressable style={styles.zone} accessibilityRole="button" onPress={() => answer(true)}>
                <Ionicons name="checkmark-circle" size={22} color="rgba(255,255,255,0.85)" />
                <Text style={styles.zoneText}>{t({ fr: 'Trouvé', es: 'Acertada' })}</Text>
              </Pressable>
            </View>
            <Pressable
              style={[styles.stop, { top: 16 + insets.top, right: 24 + insets.right }]}
              accessibilityRole="button"
              accessibilityLabel={t({ fr: 'Arrêter', es: 'Parar' })}
              onPress={() => {
                timer.pause();
                setPhase('result');
              }}
            >
              <Ionicons name="close" size={22} color={colors.white} />
            </Pressable>
          </>
        )}
      </Gradient>
    );
  }

  return (
    <>
      <Stack.Screen options={inGame ? HEADER_HIDDEN : HEADER_SHOWN} />
      {body}
    </>
  );
}

const styles = StyleSheet.create({
  modeOn: { borderWidth: 1.5, borderColor: '#E3C2F5' },
  modeIcon: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  themeCell: { width: '31%', flexGrow: 1 },
  theme: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 2,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  themeOn: { borderColor: '#C99AF3', backgroundColor: '#FBF4FF' },
  check: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#B57CF0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreCard: { borderRadius: radius.xl, alignItems: 'center', paddingVertical: space.lg },
  scoreNum: { fontFamily: fonts.black, fontSize: 72, color: colors.white, lineHeight: 80 },
  scoreLabel: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.white },
  play: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  big: { fontFamily: fonts.black, fontSize: 130, color: colors.white },
  timerPill: {
    position: 'absolute',
    top: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  timer: { fontFamily: fonts.black, fontSize: 22, color: colors.white, fontVariant: ['tabular-nums'] },
  card: { fontFamily: fonts.black, fontSize: 56, color: colors.white, textAlign: 'center', paddingHorizontal: 40 },
  resultEmoji: { fontSize: 20, width: 28, textAlign: 'center' },
  zones: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row' },
  zone: { flex: 1, padding: 18, alignItems: 'center', gap: 2 },
  zoneText: { fontFamily: fonts.extrabold, fontSize: 16, color: 'rgba(255,255,255,0.85)' },
  stop: {
    position: 'absolute',
    top: 16,
    right: 24,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
