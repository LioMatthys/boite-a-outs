import { memo, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/**
 * Sablier dessiné en SVG. progress : 0 (plein en haut) → 1 (tout en bas).
 * Repère interne : 100 x 160 (le goulot est en 50, 80).
 * Pendant l'écoulement : creux en entonnoir en haut, grains qui tombent autour du filet
 * et petits rebonds sur le tas (vues animées par-dessus le dessin, pilote natif).
 */

/** Grains autour du filet : écart au départ, dérive en tombant (unités du dessin), durée et décalage (ms). */
const FALLING = [
  { dx: -0.6, drift: -2.6, dur: 640, delay: 0 },
  { dx: 0.8, drift: 2.2, dur: 720, delay: 170 },
  { dx: -0.3, drift: -1.2, dur: 560, delay: 330 },
  { dx: 0.4, drift: 3.4, dur: 800, delay: 90 },
  { dx: -0.9, drift: -3.6, dur: 760, delay: 420 },
  { dx: 0.2, drift: 1.1, dur: 600, delay: 260 },
  { dx: -0.5, drift: 0.4, dur: 680, delay: 510 },
];
/** Petits rebonds sur le tas, à l'arrivée du filet. */
const SPLASH = [
  { dx: -5.5, up: 3.2, dur: 520, delay: 0 },
  { dx: 4.6, up: 2.6, dur: 480, delay: 160 },
  { dx: -2.8, up: 4, dur: 560, delay: 300 },
  { dx: 6.2, up: 2.2, dur: 500, delay: 420 },
];

function useLoop(dur: number, delay: number, easing: (t: number) => number) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: dur, easing, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v, dur, delay, easing]);
  return v;
}

const fallEasing = Easing.in(Easing.quad); // la gravité accélère le grain

function FallingGrain({ k, fall, color, g }: { k: number; fall: number; color: string; g: (typeof FALLING)[number] }) {
  const v = useLoop(g.dur, g.delay, fallEasing);
  const d = Math.max(2.4, 1.8 * k);
  const style = useMemo(
    () => ({
      position: 'absolute' as const,
      left: (50 + g.dx) * k - d / 2,
      top: 80 * k,
      width: d,
      height: d,
      borderRadius: d / 2,
      backgroundColor: color,
      opacity: v.interpolate({ inputRange: [0, 0.08, 0.85, 1], outputRange: [0, 1, 1, 0] }),
      transform: [
        { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, fall * k] }) },
        { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, g.drift * k] }) },
      ],
    }),
    [v, k, d, fall, color, g],
  );
  return <Animated.View style={style} />;
}

function SplashGrain({ k, apex, color, g }: { k: number; apex: number; color: string; g: (typeof SPLASH)[number] }) {
  const v = useLoop(g.dur, g.delay, Easing.linear);
  const d = Math.max(2.2, 1.6 * k);
  const style = useMemo(
    () => ({
      position: 'absolute' as const,
      left: 50 * k - d / 2,
      top: apex * k - d,
      width: d,
      height: d,
      borderRadius: d / 2,
      backgroundColor: color,
      opacity: v.interpolate({ inputRange: [0, 0.1, 0.75, 1], outputRange: [0, 1, 1, 0] }),
      transform: [
        { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, g.dx * k] }) },
        // petit arc : monte puis retombe un peu plus bas, sur la pente du tas
        { translateY: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, -g.up * k, 1.6 * k] }) },
      ],
    }),
    [v, k, d, apex, color, g],
  );
  return <Animated.View style={style} />;
}

function HourglassBase({
  progress,
  size = 220,
  sand = '#FFB65C',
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
  // hauteur de chute arrondie : les animations ne sont recalculées qu'au fil du remplissage
  const fall = Math.max(4, Math.round(bottomLevel - 80));
  const apex = 80 + fall;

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
        <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} pointerEvents="none">
          {FALLING.map((g, i) => (
            <FallingGrain key={`f${i}`} k={k} fall={fall} color={sand} g={g} />
          ))}
          {SPLASH.map((g, i) => (
            <SplashGrain key={`s${i}`} k={k} apex={apex} color={sand} g={g} />
          ))}
        </View>
      )}
    </View>
  );
}

export const Hourglass = memo(HourglassBase);
