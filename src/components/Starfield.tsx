import { memo, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

type Star = { x: number; y: number; size: number; delay: number; duration: number };

/** Ciel « aléatoire » mais déterministe (PRNG à graine fixe) → rendu pur. */
function makeStars(count: number): Star[] {
  let seed = 42;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => ({
    x: rnd() * 100,
    y: rnd() * 100,
    size: 2 + rnd() * 4,
    delay: rnd() * 3000,
    duration: 1500 + rnd() * 2500,
  }));
}

type TwinkleProps = Star & { color: string };

/** Une étoile qui scintille. Mémoïsée (props primitives) : un changement de `glow` ne la re-rend pas. */
const Twinkle = memo(function Twinkle({ x, y, size, delay, duration, color }: TwinkleProps) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [delay, duration, v]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        borderRadius: size,
        backgroundColor: color,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.9] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.2] }) }],
      }}
    />
  );
});

const STAR_COLOR = '#FFFDE7';

/** Ciel étoilé animé + halo lumineux central (la « veilleuse »). */
function StarfieldBase({ color, glow, count = 40 }: { color: string; glow: number; count?: number }) {
  const stars = useMemo(() => makeStars(count), [count]);
  const pulse = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {stars.map((s, i) => (
        <Twinkle key={i} x={s.x} y={s.y} size={s.size} delay={s.delay} duration={s.duration} color={STAR_COLOR} />
      ))}
      <View style={styles.center}>
        {[320, 230, 150].map((size, i) => (
          <Animated.View
            key={size}
            style={{
              position: 'absolute',
              width: size,
              height: size,
              borderRadius: size,
              backgroundColor: color,
              opacity: Animated.multiply(
                pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }),
                glow * [0.12, 0.22, 0.9][i],
              ),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.05] }) }],
            }}
          />
        ))}
      </View>
    </View>
  );
}

export const Starfield = memo(StarfieldBase);

const styles = StyleSheet.create({
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
