import { useEffect, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { colors, fonts, personColor } from '@/theme';

function slice(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1} Z`;
}

/** Roue de la chance. Appeler spin() via ref interne : bouton fourni par le parent. */
export function useWheel(items: string[], onResult: (item: string, index: number) => void) {
  const rot = useState(() => new Animated.Value(0))[0];
  const current = useRef(0);
  const [spinning, setSpinning] = useState(false);

  // roue démontée en plein tour (changement d'onglet) : on arrête l'animation, sans résultat
  useEffect(() => () => rot.stopAnimation(), [rot]);

  const spin = () => {
    if (spinning || items.length < 2) return;
    const n = items.length;
    const winner = Math.floor(Math.random() * n);
    const seg = 360 / n;
    // la flèche est en haut (-90°). Le centre du segment i est à (i+0.5)*seg - 90.
    // Rotation finale R telle que centre + R ≡ -90 (mod 360) → R ≡ -(i+0.5)*seg
    const jitter = (Math.random() - 0.5) * seg * 0.6;
    const base = -(winner + 0.5) * seg + jitter;
    const turns = 5 + Math.floor(Math.random() * 3);
    let target = Math.ceil(current.current / 360) * 360 + turns * 360 + (((base % 360) + 360) % 360);
    if (target <= current.current) target += 360;
    current.current = target;
    setSpinning(true);
    Animated.timing(rot, {
      toValue: target,
      duration: 4200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      setSpinning(false);
      // `items` est celui du lancer : la liste n'est pas modifiable pendant le tour
      if (finished) onResult(items[winner], winner);
    });
  };

  const view = (size: number) => <WheelView items={items} size={size} rot={rot} />;
  return { spin, spinning, view };
}

function WheelView({ items, size, rot }: { items: string[]; size: number; rot: Animated.Value }) {
  const r = size / 2;
  const n = Math.max(1, items.length);
  const seg = (2 * Math.PI) / n;
  const rotate = rot.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ zIndex: 2, marginBottom: -14, boxShadow: '0px 4px 8px rgba(46,31,43,0.25)', borderRadius: 20 }}>
        <Ionicons name="caret-down" size={36} color={colors.text} />
      </View>
      <Animated.View style={{ transform: [{ rotate }], borderRadius: size / 2, boxShadow: '0px 12px 30px rgba(194,84,106,0.25)' }}>
        <Svg width={size} height={size}>
          {items.map((it, i) => {
            const a0 = i * seg - Math.PI / 2;
            const a1 = a0 + seg;
            const mid = (a0 + a1) / 2;
            const tx = r + r * 0.62 * Math.cos(mid);
            const ty = r + r * 0.62 * Math.sin(mid);
            const label = it.length > 12 ? it.slice(0, 11) + '…' : it;
            return (
              <G key={i}>
                <Path
                  d={n === 1 ? `M${r},0 A${r},${r} 0 1 1 ${r - 0.01},0 Z` : slice(r, r, r - 2, a0, a1)}
                  fill={personColor(i)}
                  stroke="#fff"
                  strokeWidth={3}
                />
                <SvgText
                  x={tx}
                  y={ty}
                  fill="#fff"
                  fontSize={n > 8 ? 12 : 15}
                  fontFamily={fonts.extrabold}
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  transform={`rotate(${(mid * 180) / Math.PI}, ${tx}, ${ty})`}
                >
                  {label}
                </SvgText>
              </G>
            );
          })}
          <Circle cx={r} cy={r} r={size * 0.09} fill={colors.white} />
          <Circle cx={r} cy={r} r={size * 0.04} fill={colors.primary} />
        </Svg>
      </Animated.View>
    </View>
  );
}
