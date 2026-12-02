import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dancersFor } from '@/data/gommettes';
import { useT } from '@/i18n';
import { useStoredState } from '@/storage/useStoredState';
import { colors, fonts, radius } from '@/theme';
import { Confetti } from './Confetti';
import { Gradient } from './ui';

const MUSIC = require('../../assets/sounds/danse-des-animaux.mp3');
/** tempo de la musique (128 BPM) : les animaux dansent en rythme */
const BEAT_MS = 60000 / 128;

// une « mesure » de danse = 2 temps ; chaque pas est échantillonné pour l'interpolation native
const N = 16;
const IN = Array.from({ length: N + 1 }, (_, k) => k / N);
const at = (f: (t: number) => number) => IN.map(f);
const TAU = Math.PI * 2;
const hop = (t: number) => Math.abs(Math.sin(TAU * t)); // un saut par temps

type Move = { tx: number[]; ty: number[]; rot: string[]; sx: number[]; sy: number[] };
const deg = (f: (t: number) => number) => at((t) => f(t)).map((v) => `${v}deg`);
const MOVES: Move[] = [
  // saute sur place, s'écrase un peu en retombant
  {
    tx: at(() => 0),
    ty: at((t) => -0.2 * hop(t)),
    rot: deg(() => 0),
    sx: at((t) => 1 + 0.08 * (1 - hop(t)) ** 6),
    sy: at((t) => 1 - 0.1 * (1 - hop(t)) ** 6),
  },
  // se balance de gauche à droite
  {
    tx: at((t) => 0.08 * Math.sin(TAU * t)),
    ty: at((t) => -0.07 * hop(t)),
    rot: deg((t) => 15 * Math.sin(TAU * t)),
    sx: at(() => 1),
    sy: at(() => 1),
  },
  // fait demi-tour en sautillant
  {
    tx: at(() => 0),
    ty: at((t) => -0.12 * hop(t)),
    rot: deg(() => 0),
    // regarde à droite puis à gauche, en se retournant d'un coup à chaque temps
    sx: at((t) => Math.max(-1, Math.min(1, 3 * Math.cos(TAU * t)))),
    sy: at(() => 1),
  },
  // se trémousse, deux fois plus vite
  {
    tx: at(() => 0),
    ty: at((t) => -0.1 * hop(t)),
    rot: deg((t) => 10 * Math.sin(2 * TAU * t)),
    sx: at(() => 1),
    sy: at(() => 1),
  },
];

function sizeFor(count: number) {
  if (count <= 1) return 150;
  if (count === 2) return 118;
  if (count <= 4) return 96;
  if (count <= 6) return 80;
  if (count <= 9) return 68;
  if (count <= 12) return 58;
  return 48;
}

function Dancer({ emoji, move, beat, size }: { emoji: string; move: Move; beat: Animated.Value; size: number }) {
  const px = (r: number[]) => r.map((v) => v * size);
  return (
    <View style={{ width: size, height: size * 1.25, alignItems: 'center', justifyContent: 'flex-end' }}>
      {/* ombre au sol : rétrécit quand l'animal saute */}
      <Animated.View
        style={[
          styles.shadow,
          {
            width: size * 0.6,
            height: size * 0.1,
            borderRadius: size,
            transform: [{ scaleX: beat.interpolate({ inputRange: IN, outputRange: move.ty.map((v) => 1 + v * 2) }) }],
          },
        ]}
      />
      <Animated.View
        style={{
          position: 'absolute',
          bottom: size * 0.05,
          transform: [
            { translateX: beat.interpolate({ inputRange: IN, outputRange: px(move.tx) }) },
            { translateY: beat.interpolate({ inputRange: IN, outputRange: px(move.ty) }) },
            { rotate: beat.interpolate({ inputRange: IN, outputRange: move.rot }) },
            { scaleX: beat.interpolate({ inputRange: IN, outputRange: move.sx }) },
            { scaleY: beat.interpolate({ inputRange: IN, outputRange: move.sy }) },
          ],
        }}
      >
        <Text style={{ fontSize: size * 0.78, lineHeight: size }}>{emoji}</Text>
      </Animated.View>
    </View>
  );
}

/** Notes de musique qui s'envolent (quand le son est actif). */
function Note({ left, delay, glyph }: { left: number; delay: number; glyph: string }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: 2600, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v, delay]);
  return (
    <Animated.Text
      style={[
        styles.note,
        {
          left,
          opacity: v.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 0.9, 0.9, 0] }),
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -200] }) },
            { translateX: v.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [0, 12, -12, 0] }) },
            { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-10deg', '15deg'] }) },
          ],
        },
      ]}
    >
      {glyph}
    </Animated.Text>
  );
}

let burstId = 0;

/**
 * La fête du tableau rempli : des animaux dansent en musique, un de plus à chaque série de gommettes.
 * Plein écran ; la musique se coupe et se remet d'un toucher (choix mémorisé).
 */
export function AnimalDance({
  name,
  series,
  goal,
  reward,
  onClose,
}: {
  name?: string;
  series: number;
  goal: number;
  reward?: string;
  onClose: () => void;
}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [musicOff, setMusicOff, prefLoaded] = useStoredState('gommettes.musicOff', false);
  const player = useAudioPlayer(MUSIC);
  const beat = useState(() => new Animated.Value(0))[0];
  const [bursts, setBursts] = useState<number[]>(() => [burstId++]);
  const animals = dancersFor(series);
  const size = sizeFor(animals.length);

  // pas de danse en boucle, calés sur le tempo
  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(beat, { toValue: 1, duration: BEAT_MS * 2, easing: Easing.linear, useNativeDriver: true }),
    );
    anim.start();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    return () => anim.stop();
  }, [beat]);

  // musique en boucle, sauf si coupée
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- réglage du lecteur natif (expo-audio)
    player.loop = true;
  }, [player]);
  useEffect(() => {
    if (!prefLoaded) return;
    try {
      if (musicOff) player.pause();
      else player.play();
    } catch {
      // lecteur indisponible : la fête continue sans musique
    }
  }, [player, musicOff, prefLoaded]);

  // nouvelles pluies de confettis pendant la fête
  useEffect(() => {
    const id = setInterval(() => setBursts((b) => [...b, burstId++]), 3200);
    return () => clearInterval(id);
  }, []);

  const notes = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        left: ((i + 0.5) / 6) * width - 10,
        delay: i * 430,
        glyph: i % 2 ? '♫' : '♪',
      })),
    [width],
  );

  const caption =
    series <= 1
      ? t({ fr: 'Un premier danseur fête ça avec toi !', es: '¡Un primer bailarín lo celebra contigo!' })
      : animals.length < series
        ? t({
            fr: `${series} tableaux remplis : toute la troupe danse !`,
            es: `${series} tablas completas: ¡baila toda la pandilla!`,
          })
        : t({
            fr: `${series} tableaux remplis : un nouveau danseur rejoint la fête !`,
            es: `${series} tablas completas: ¡un nuevo bailarín se une a la fiesta!`,
          });

  return (
    <Modal
      visible
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
      onRequestClose={onClose}
    >
      <Gradient name="des" style={[styles.screen, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }]}>
        {/* lumières de fête qui pulsent sur le temps */}
        {[
          { top: -60, left: -80, s: 280 },
          { top: 260, left: width - 140, s: 240 },
        ].map((b, i) => (
          <Animated.View
            key={i}
            style={[
              styles.blob,
              {
                top: b.top,
                left: b.left,
                width: b.s,
                height: b.s,
                borderRadius: b.s / 2,
                transform: [{ scale: beat.interpolate({ inputRange: IN, outputRange: at((t) => 1 + 0.1 * hop(t + i * 0.25)) }) }],
              },
            ]}
          />
        ))}

        <View style={styles.top}>
          <Pressable
            onPress={() => setMusicOff(!musicOff)}
            accessibilityRole="button"
            accessibilityLabel={
              musicOff
                ? t({ fr: 'Remettre la musique', es: 'Poner la música' })
                : t({ fr: 'Couper la musique', es: 'Quitar la música' })
            }
            hitSlop={10}
            style={({ pressed }) => [styles.round, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons name={musicOff ? 'volume-mute' : 'volume-high'} size={22} color={colors.white} />
          </Pressable>
        </View>

        <View style={styles.head}>
          <Text style={styles.title} numberOfLines={2} adjustsFontSizeToFit>
            {name ? t({ fr: `Bravo ${name} !`, es: `¡Bravo, ${name}!` }) : t({ fr: 'Bravo !', es: '¡Bravo!' })}
          </Text>
          <Text style={styles.sub}>
            {t({ fr: `${goal} gommettes : c’est gagné !`, es: `${goal} pegatinas: ¡lo has conseguido!` })}
          </Text>
          {reward ? (
            <View style={styles.reward}>
              <Ionicons name="gift" size={18} color={colors.primaryText} />
              <Text style={styles.rewardText} numberOfLines={2}>
                {reward}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.floor}>
          {!musicOff && notes.map((n, i) => <Note key={i} {...n} />)}
          <View style={styles.dancers}>
            {animals.map((a, i) => (
              <Dancer key={a} emoji={a} move={MOVES[i % MOVES.length]} beat={beat} size={size} />
            ))}
          </View>
          <Text style={styles.caption}>{caption}</Text>
        </View>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          style={({ pressed }) => [styles.close, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}
        >
          <Text style={styles.closeText}>{t({ fr: 'Super !', es: '¡Genial!' })}</Text>
        </Pressable>

        {bursts.map((id) => (
          <Confetti key={id} onDone={() => setBursts((b) => b.filter((x) => x !== id))} />
        ))}
      </Gradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 24, overflow: 'hidden' },
  blob: { position: 'absolute', backgroundColor: colors.white, opacity: 0.1 },
  top: { flexDirection: 'row', justifyContent: 'flex-end' },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  head: { alignItems: 'center', gap: 6 },
  title: { fontFamily: fonts.black, fontSize: 38, lineHeight: 44, color: colors.white, textAlign: 'center' },
  sub: { fontFamily: fonts.extrabold, fontSize: 18, color: 'rgba(255,255,255,0.95)', textAlign: 'center' },
  reward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 6,
    maxWidth: '100%',
  },
  rewardText: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.primaryText, flexShrink: 1 },
  floor: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 },
  dancers: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 4, rowGap: 6 },
  shadow: { backgroundColor: 'rgba(46,31,43,0.22)' },
  caption: { fontFamily: fonts.bold, fontSize: 15, color: colors.white, textAlign: 'center' },
  note: { position: 'absolute', bottom: 0, fontSize: 30, color: 'rgba(255,255,255,0.9)' },
  close: {
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingVertical: 16,
    alignItems: 'center',
  },
  closeText: { fontFamily: fonts.black, fontSize: 18, color: colors.primaryText },
});
