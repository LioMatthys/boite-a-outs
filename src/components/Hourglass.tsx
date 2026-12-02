import { memo, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/**
 * Sablier dessiné en SVG. progress : 0 (plein en haut) → 1 (tout en bas).
 * Repère interne : 100 x 160 (le goulot est en 50, 80).
 * Pendant l'écoulement : creux en entonnoir en haut, grains qui tombent autour du filet
 * et petits rebonds sur le tas (vues animées par-dessus le dessin).
 */

/**
 * Grains autour du filet : écart au départ et dérive en tombant (unités du dessin),
 * nombre de chutes par tour d'horloge (leur vitesse) et décalage dans le tour.
 */
const FALLING = [
  { dx: -0.6, drift: -2.6, n: 6, phase: 0 },
  { dx: 0.8, drift: 2.2, n: 5, phase: 0.37 },
  { dx: -0.3, drift: -1.2, n: 7, phase: 0.71 },
  { dx: 0.4, drift: 3.4, n: 5, phase: 0.18 },
  { dx: -0.9, drift: -3.6, n: 6, phase: 0.53 },
  { dx: 0.2, drift: 1.1, n: 7, phase: 0.86 },
  { dx: -0.5, drift: 0.4, n: 6, phase: 0.29 },
];
/** Petits rebonds sur le tas, à l'arrivée du filet. */
const SPLASH = [
  { dx: -5.5, up: 3.2, n: 6, phase: 0 },
  { dx: 4.6, up: 2.6, n: 7, phase: 0.4 },
  { dx: -2.8, up: 4, n: 5, phase: 0.65 },
  { dx: 6.2, up: 2.2, n: 6, phase: 0.2 },
];

/** Durée d'un tour d'horloge (ms). Chaque grain y fait un nombre entier de cycles : le tour suivant se raccorde sans saut. */
const CLOCK_MS = 4000;

/**
 * Horloge 0 → 1 qui tourne en boucle sur le pilote natif : une seule animation, lancée une fois, que le
 * téléphone répète tout seul. Les grains en déduisent leur position. Rien ne repasse par le JavaScript
 * entre deux chutes : des boucles relancées depuis le JS à chaque chute finissaient par se figer.
 */
function useClock() {
  const clock = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(clock, { toValue: 1, duration: CLOCK_MS, easing: Easing.linear, useNativeDriver: true }),
    );
    anim.start();
    return () => anim.stop();
  }, [clock]);
  return clock;
}

/** Avancement 0 → 1 d'un grain : `n` cycles par tour d'horloge, décalés de `phase`. */
const cycle = (clock: Animated.Value, n: number, phase: number) =>
  Animated.modulo(Animated.add(Animated.multiply(clock, n), phase), 1);

/** Hauteur de chute la plus longue : du goulot (80) au fond du verre (148). */
const MAX_FALL = 68;
/** La gravité accélère le grain (t²), en quelques points pour l'interpolation native. */
const GRAVITY_IN = [0, 0.25, 0.5, 0.75, 1];

/**
 * Grains qui tombent du goulot, toujours jusqu'au fond du verre : le cadre parent, haut comme la chute
 * réelle, les coupe en arrivant sur le tas.
 * Mémoïsé, avec des props simples : l'avancée du sablier ne redessine pas les grains.
 */
const FallingGrains = memo(function FallingGrains({ k, color }: { k: number; color: string }) {
  const clock = useClock();
  const styles = useMemo(() => {
    const d = Math.max(2.4, 1.8 * k);
    return FALLING.map((g) => {
      const t = cycle(clock, g.n, g.phase);
      return {
        position: 'absolute' as const,
        left: (50 + g.dx) * k - d / 2,
        top: 0,
        width: d,
        height: d,
        borderRadius: d / 2,
        backgroundColor: color,
        opacity: t.interpolate({ inputRange: [0, 0.06, 0.9, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: t.interpolate({ inputRange: GRAVITY_IN, outputRange: GRAVITY_IN.map((x) => x * x * MAX_FALL * k) }) },
          { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, g.drift * k] }) },
        ],
      };
    });
  }, [clock, k, color]);
  return (
    <>
      {styles.map((s, i) => (
        <Animated.View key={i} style={s} />
      ))}
    </>
  );
});

/** Marge au-dessus du sommet du tas, dans le cadre des rebonds (unités du dessin). */
const SPLASH_ROOM = 8;

/** Petits rebonds au sommet du tas : le cadre parent suit le sommet. Mémoïsé comme les chutes. */
const SplashGrains = memo(function SplashGrains({ k, color }: { k: number; color: string }) {
  const clock = useClock();
  const styles = useMemo(() => {
    const d = Math.max(2.2, 1.6 * k);
    return SPLASH.map((g) => {
      const t = cycle(clock, g.n, g.phase);
      // rebond sur les 70 premiers % du cycle, puis une pause (grain invisible)
      return {
        position: 'absolute' as const,
        left: 50 * k - d / 2,
        top: SPLASH_ROOM * k - d,
        width: d,
        height: d,
        borderRadius: d / 2,
        backgroundColor: color,
        opacity: t.interpolate({ inputRange: [0, 0.07, 0.52, 0.7, 1], outputRange: [0, 1, 1, 0, 0] }),
        transform: [
          { translateX: t.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0, g.dx * k, g.dx * k] }) },
          // petit arc : monte puis retombe un peu plus bas, sur la pente
          {
            translateY: t.interpolate({
              inputRange: [0, 0.28, 0.7, 1],
              outputRange: [0, -g.up * k, 1.6 * k, 1.6 * k],
            }),
          },
        ],
      };
    });
  }, [clock, k, color]);
  return (
    <>
      {styles.map((s, i) => (
        <Animated.View key={i} style={s} />
      ))}
    </>
  );
});

/** Sable orange : couleur par défaut, aussi la première proposée sur l'écran Sablier. */
export const SAND_DEFAULT = '#FFB65C';

function HourglassBase({
  progress,
  size = 220,
  sand = SAND_DEFAULT,
  running = false,
}: {
  progress: number;
  size?: number;
  sand?: string;
  running?: boolean;
}) {
  const p = Math.min(1, Math.max(0, progress));
  const topLevel = 30 + 48 * p;
  const bottomLevel = 148 - 52 * p;
  const flowing = running && p < 1;
  const glass =
    'M16 13 H84 C84 44 58 66 52 80 C58 94 84 116 84 147 H16 C16 116 42 94 48 80 C42 66 16 44 16 13 Z';
  // creux en entonnoir au-dessus du goulot pendant l'écoulement
  const dip = flowing ? Math.min(7, 80 - topLevel) : 0;
  const topSand = `M0 ${topLevel} H34 Q50 ${topLevel + dip * 2} 66 ${topLevel} H100 V80 H0 Z`;
  const k = size / 160; // pixels par unité du dessin

  return (
    <View style={{ width: size * 0.625, height: size }}>
      <Svg width={size * 0.625} height={size} viewBox="0 0 100 160">
        <Defs>
          <ClipPath id="glass">
            <Path d={glass} />
          </ClipPath>
          <LinearGradient id="wood" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#FF9A6B" />
            <Stop offset="1" stopColor="#FF6A88" />
          </LinearGradient>
          <LinearGradient id="shine" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Path d={glass} fill="rgba(255,255,255,0.75)" />
        <G clipPath="url(#glass)">
          {p < 1 && <Path d={topSand} fill={sand} />}
          {flowing && <Rect x={49.2} y={78} width={1.6} height={bottomLevel - 78} fill={sand} />}
          <Path d={`M0 148 L0 ${bottomLevel + 8} Q50 ${bottomLevel - 8} 100 ${bottomLevel + 8} L100 148 Z`} fill={sand} />
          {/* reflet */}
          <Rect x={22} y={14} width={8} height={130} fill="url(#shine)" />
        </G>
        <Path d={glass} fill="none" stroke="rgba(226,85,111,0.35)" strokeWidth={2} />
        <Rect x={6} y={3} width={88} height={11} rx={5.5} fill="url(#wood)" />
        <Rect x={6} y={146} width={88} height={11} rx={5.5} fill="url(#wood)" />
      </Svg>
      {flowing && (
        <>
          {/* du goulot au sommet du tas : les grains disparaissent en touchant le sable */}
          <View
            pointerEvents="none"
            style={{ position: 'absolute', left: 0, right: 0, top: 80 * k, height: (bottomLevel - 80) * k, overflow: 'hidden' }}
          >
            <FallingGrains k={k} color={sand} />
          </View>
          <View
            pointerEvents="none"
            style={{ position: 'absolute', left: 0, right: 0, top: (bottomLevel - SPLASH_ROOM) * k, height: (SPLASH_ROOM + 4) * k }}
          >
            <SplashGrains k={k} color={sand} />
          </View>
        </>
      )}
    </View>
  );
}

export const Hourglass = memo(HourglassBase);
