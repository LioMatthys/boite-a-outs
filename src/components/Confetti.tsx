import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';

/**
 * Explosion de confettis : les morceaux partent en gerbe vers le haut, freinés par l'air,
 * puis retombent en tournoyant. Une seule valeur animée (pilote natif) pour tous les morceaux.
 */
const COLORS = ['#FF6A88', '#FFA25A', '#F5B83D', '#4FB3E8', '#2FBF9B', '#B57CF0', '#FF8FC0', '#7C8CF8'];
const SHAPES = [
  { w: 8, h: 13, r: 2 },
  { w: 10, h: 10, r: 2 },
  { w: 9, h: 9, r: 5 },
  { w: 5, h: 17, r: 2 },
];
const DURATION = 2600; // ms
const SAMPLES = 24;
const DRAG = 3; // freinage de l'air (1/s)
const GRAVITY = 900; // px/s²

type Piece = {
  color: string;
  shape: (typeof SHAPES)[number];
  x: number[];
  y: number[];
  rotate: string[];
  flip: number[];
};

function makePiece(power: number): Piece {
  const angle = (-160 + Math.random() * 140) * (Math.PI / 180); // gerbe vers le haut
  const speed = (650 + Math.random() * 750) * power;
  const vx = Math.cos(angle) * speed;
  const vy = Math.sin(angle) * speed;
  const spin = (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 900);
  const flutter = 1.2 + Math.random() * 1.6; // retournements par seconde
  const phase = Math.random() * Math.PI * 2;
  const x: number[] = [];
  const y: number[] = [];
  const rotate: string[] = [];
  const flip: number[] = [];
  for (let k = 0; k <= SAMPLES; k++) {
    const t = ((k / SAMPLES) * DURATION) / 1000;
    const e = (1 - Math.exp(-DRAG * t)) / DRAG;
    const terminal = GRAVITY / DRAG;
    x.push(vx * e);
    y.push(terminal * t + (vy - terminal) * e);
    rotate.push(`${(spin * k) / SAMPLES}deg`);
    flip.push(Math.cos(phase + 2 * Math.PI * flutter * t));
  }
  return {
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
    x,
    y,
    rotate,
    flip,
  };
}

const INPUT = Array.from({ length: SAMPLES + 1 }, (_, k) => k / SAMPLES);

function ConfettiBase({
  origin,
  count = 46,
  power = 1,
  onDone,
}: {
  /** point de départ (coordonnées de l'écran) ; par défaut, un peu au-dessus du centre */
  origin?: { x: number; y: number };
  count?: number;
  power?: number;
  onDone?: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const t = useState(() => new Animated.Value(0))[0];
  const pieces = useMemo(() => Array.from({ length: count }, () => makePiece(power)), [count, power]);
  const onDoneRef = useRef(onDone);
  useLayoutEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    const anim = Animated.timing(t, { toValue: 1, duration: DURATION, easing: Easing.linear, useNativeDriver: true });
    anim.start(({ finished }) => {
      if (finished) onDoneRef.current?.();
    });
    return () => anim.stop();
  }, [t]);

  const ox = origin?.x ?? width / 2;
  const oy = origin?.y ?? height * 0.42;
  const opacity = t.interpolate({ inputRange: [0, 0.03, 0.72, 1], outputRange: [0, 1, 1, 0] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: ox - p.shape.w / 2,
            top: oy - p.shape.h / 2,
            width: p.shape.w,
            height: p.shape.h,
            borderRadius: p.shape.r,
            backgroundColor: p.color,
            opacity,
            transform: [
              { translateX: t.interpolate({ inputRange: INPUT, outputRange: p.x }) },
              { translateY: t.interpolate({ inputRange: INPUT, outputRange: p.y }) },
              { rotate: t.interpolate({ inputRange: INPUT, outputRange: p.rotate }) },
              { scaleY: t.interpolate({ inputRange: INPUT, outputRange: p.flip }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

export const Confetti = memo(ConfettiBase);
