import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type ViewStyle,
} from 'react-native';
import Svg, { G, Path, Polygon } from 'react-native-svg';
import { MARK_G, NAME, STAR, STUDIO } from '@/brand/grabuge';
import {
  BITS,
  FADE_MS,
  HOLD,
  LETTER_MOTION,
  MARK,
  MARK_MOTION,
  NAME_Y,
  RINGS,
  RING_BASE,
  SHADOW,
  SHAKE,
  SPARKS,
  SPARK_BAR,
  SPARK_MOTION,
  SPARK_REACH,
  SPARK_WIDTH,
  STUDIO_MOTION,
  STUDIO_Y,
  THEME,
  markCenter,
  sample,
  type Motion,
  type Track,
} from '@/brand/grabugeIntro';
import { useT } from '@/i18n';

/**
 * Intro Grabuge Studio à l'ouverture de l'appli (minutage et géométrie : src/brand/grabugeIntro.ts).
 * Montée par le layout racine au-dessus de tout, dès le démarrage : l'appli se charge dessous,
 * puis l'intro s'efface en fondu. Un toucher la passe. Avec les animations réduites
 * (réglage d'accessibilité), le logo s'affiche directement une seconde.
 */

// ---------- une intro par lancement de l'appli ----------
let phase: 'pending' | 'playing' | 'done' = 'pending';
const listeners = new Set<() => void>();
const setPhase = (next: typeof phase) => {
  phase = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
/** Vrai tant que l'intro n'a pas fini : le layout racine la monte. */
export const studioIntroPending = () => phase !== 'done';
/** Faux pendant l'intro : de quoi retenir une fenêtre (demande d'avis) qui surgirait par-dessus. */
export const useStudioIntroOver = () => useSyncExternalStore(subscribe, () => phase !== 'playing');

// ---------- échantillonnage : tout suit une seule valeur animée, en pilote natif ----------
type AnimatedStyle = Animated.WithAnimatedValue<ViewStyle>;

function useTimeline(time: Animated.Value) {
  return useMemo(() => {
    const num = (track: Track) => {
      const { input, output } = sample(track);
      return time.interpolate({ inputRange: input, outputRange: output, extrapolate: 'clamp' });
    };
    const deg = (track: Track) => {
      const { input, output } = sample(track);
      return time.interpolate({ inputRange: input, outputRange: output.map((v) => `${v}deg`), extrapolate: 'clamp' });
    };
    const motion = (m: Motion): AnimatedStyle => ({
      ...(m.opacity && { opacity: num(m.opacity) }),
      transform: [
        ...(m.x ? [{ translateX: num(m.x) }] : []),
        ...(m.y ? [{ translateY: num(m.y) }] : []),
        ...(m.rotate ? [{ rotate: deg(m.rotate) }] : []),
        ...(m.scale ? [{ scale: num(m.scale) }] : []),
      ],
    });
    return {
      shake: motion(SHAKE),
      rings: RINGS.map((r) => ({ outer: motion(r.outer), inner: motion(r.inner) })),
      spark: {
        opacity: num(SPARK_MOTION.opacity),
        head: { transform: [{ translateX: num(SPARK_MOTION.head) }] },
        tail: { transform: [{ translateX: num(SPARK_MOTION.tail) }] },
        bar: { transform: [{ translateX: num(SPARK_MOTION.barX) }, { scaleX: num(SPARK_MOTION.barScale) }] },
      },
      bits: BITS.map((b) => motion(b.motion)),
      back: motion(MARK_MOTION.back),
      front: motion(MARK_MOTION.front),
      g: motion(MARK_MOTION.g),
      letters: LETTER_MOTION.map(motion),
      studio: motion(STUDIO_MOTION),
    };
  }, [time]);
}

/** Vue de taille w × h centrée sur (x, y) : rotations et échelles se font autour de ce point. */
const box = (x: number, y: number, w: number, h: number): ViewStyle => ({
  position: 'absolute',
  left: x - w / 2,
  top: y - h / 2,
  width: w,
  height: h,
});
/** Marge autour des lettres : jambages, ombre et approche négative débordent de la boîte. */
const PAD = 24;

export function StudioIntro({ ready, onShown, onDone }: {
  /** l'appli est chargée dessous : l'intro peut s'effacer une fois finie */
  ready: boolean;
  /** première image affichée : l'écran de démarrage peut se retirer */
  onShown: () => void;
  onDone: () => void;
}) {
  const t = useT();
  // centré sur sa propre taille (plein écran, barres système comprises) une fois mesurée
  const win = useWindowDimensions();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const { width, height } = size ?? win;
  const time = useState(() => new Animated.Value(0))[0];
  const fade = useState(() => new Animated.Value(1))[0];
  const anim = useTimeline(time);
  // animation finie, ou passée d'un toucher
  const [played, setPlayed] = useState(false);
  const fading = played && ready;

  const onDoneRef = useRef(onDone);
  useLayoutEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    setPhase('playing');
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = (reduce: boolean) => {
      if (!alive) return;
      if (reduce) {
        time.setValue(HOLD);
        timer = setTimeout(() => setPlayed(true), 1000);
        return;
      }
      Animated.timing(time, {
        toValue: HOLD,
        duration: HOLD * 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && alive) setPlayed(true);
      });
    };
    AccessibilityInfo.isReduceMotionEnabled().then(run, () => run(false));
    return () => {
      alive = false;
      clearTimeout(timer);
      time.stopAnimation();
    };
  }, [time]);

  useEffect(() => {
    if (!fading) return;
    Animated.timing(fade, { toValue: 0, duration: FADE_MS, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => {
      setPhase('done');
      onDoneRef.current();
    });
  }, [fading, fade]);

  const skip = () => {
    if (played) return;
    time.stopAnimation();
    time.setValue(HOLD);
    setPlayed(true);
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setSize((prev) => (prev && prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    onShown();
  };

  const c = markCenter(width, height);
  const reach = 2 * SPARK_REACH;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { backgroundColor: THEME.bg, opacity: fade }]}
      onLayout={onLayout}
      // fondu d'un bloc (l'étoile violette ne laisse pas voir la crème dessous)
      needsOffscreenAlphaCompositing={fading}
      renderToHardwareTextureAndroid={fading}
    >
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={skip}
        accessibilityRole="button"
        accessibilityLabel="Grabuge Studio"
        accessibilityHint={t({ fr: 'Touchez pour passer', es: 'Toca para saltar' })}
      >
        <Animated.View style={[StyleSheet.absoluteFill, anim.shake]}>
          {/* anneaux de choc : disque de couleur, recouvert d'un disque couleur du fond */}
          {RINGS.map((ring, i) => (
            <Fragment key={`ring${i}`}>
              <Animated.View style={[box(c.x, c.y, RING_BASE, RING_BASE), styles.round, { backgroundColor: ring.color }, anim.rings[i].outer]} />
              <Animated.View style={[box(c.x, c.y, RING_BASE, RING_BASE), styles.round, { backgroundColor: THEME.bg }, anim.rings[i].inner]} />
            </Fragment>
          ))}

          {/* étincelles : calque tourné vers sa direction, bouts ronds et barre le long de l'axe */}
          {SPARKS.map((spark, i) => (
            <Animated.View
              key={`spark${i}`}
              style={[box(c.x, c.y, reach, reach), { opacity: anim.spark.opacity, transform: [{ rotate: `${spark.angle}rad` }] }]}
            >
              <Animated.View style={[styles.sparkEnd, { backgroundColor: spark.color }, anim.spark.head]} />
              <Animated.View style={[styles.sparkEnd, { backgroundColor: spark.color }, anim.spark.tail]} />
              <Animated.View style={[styles.sparkBar, { backgroundColor: spark.color }, anim.spark.bar]} />
            </Animated.View>
          ))}

          {BITS.map((bit, i) => (
            <Animated.View key={`bit${i}`} style={[box(c.x, c.y, 2 * bit.size, 2 * bit.size), anim.bits[i]]}>
              {bit.shape === 'dot' ? (
                <View style={[box(bit.size, bit.size, 2 * bit.radius, 2 * bit.radius), { borderRadius: bit.radius, backgroundColor: bit.color }]} />
              ) : (
                <Svg width={2 * bit.size} height={2 * bit.size} viewBox={`${-bit.size} ${-bit.size} ${2 * bit.size} ${2 * bit.size}`}>
                  <Polygon points={bit.points} fill={bit.color} />
                </Svg>
              )}
            </Animated.View>
          ))}

          {/* le symbole : étoile arrière, étoile avant, « g » */}
          <Animated.View style={[box(c.x + MARK.back.x, c.y + MARK.back.y, MARK.layer, MARK.layer), anim.back]}>
            <Svg width={MARK.layer} height={MARK.layer} viewBox="-100 -100 200 200">
              <Polygon points={STAR} fill={THEME.back} />
            </Svg>
          </Animated.View>
          <Animated.View style={[box(c.x + MARK.front.x, c.y + MARK.front.y, MARK.layer, MARK.layer), anim.front]}>
            <Svg width={MARK.layer} height={MARK.layer} viewBox="-100 -100 200 200">
              <Polygon points={STAR} fill={THEME.front} />
            </Svg>
          </Animated.View>
          <Animated.View style={[box(c.x + MARK.g.x, c.y + MARK.g.y, MARK.layer, MARK.layer), anim.g]}>
            <Svg width={MARK.layer} height={MARK.layer} viewBox="-100 -100 200 200">
              <Path d={MARK_G} fill={THEME.g} />
            </Svg>
          </Animated.View>

          {/* « grabuge » lettre par lettre, avec son ombre crème */}
          {NAME.letters.map((letter, i) => {
            const w = letter.w + 2 * PAD;
            const h = NAME.lineHeight + 2 * PAD;
            return (
              <Animated.View
                key={`letter${i}`}
                needsOffscreenAlphaCompositing
                style={[box(c.x - NAME.width / 2 + letter.x + letter.w / 2, c.y + NAME_Y, w, h), anim.letters[i]]}
              >
                <Svg width={w} height={h} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`}>
                  <G transform={`translate(${SHADOW}, ${SHADOW})`}>
                    <Path d={letter.d} fill={THEME.shadow} />
                  </G>
                  <Path d={letter.d} fill={THEME.ink} />
                </Svg>
              </Animated.View>
            );
          })}

          <Animated.View style={[box(c.x, c.y + STUDIO_Y, STUDIO.width + 2 * PAD, STUDIO.lineHeight + 2 * PAD), anim.studio]}>
            <Svg
              width={STUDIO.width + 2 * PAD}
              height={STUDIO.lineHeight + 2 * PAD}
              viewBox={`${-STUDIO.width / 2 - PAD} ${-STUDIO.lineHeight / 2 - PAD} ${STUDIO.width + 2 * PAD} ${STUDIO.lineHeight + 2 * PAD}`}
            >
              <Path d={STUDIO.d} fill={THEME.soft} />
            </Svg>
          </Animated.View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  round: { borderRadius: RING_BASE / 2 },
  sparkEnd: {
    ...box(SPARK_REACH, SPARK_REACH, SPARK_WIDTH, SPARK_WIDTH),
    borderRadius: SPARK_WIDTH / 2,
  },
  sparkBar: box(SPARK_REACH, SPARK_REACH, SPARK_BAR, SPARK_WIDTH),
});
