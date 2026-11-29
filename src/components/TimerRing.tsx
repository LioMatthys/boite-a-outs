import { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { GradientName, colors, gradients } from '@/theme';

/** Anneau de progression en dégradé (chronos des jeux). progress : 0 → 1 (écoulé). */
export function TimerRing({
  progress,
  size = 160,
  stroke = 12,
  gradient = 'brand',
  danger,
  children,
}: {
  progress: number;
  size?: number;
  stroke?: number;
  gradient?: GradientName;
  danger?: boolean;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const left = Math.max(0, Math.min(1, 1 - progress));
  const [a, b] = danger ? gradients.danger : gradients[gradient];
  const id = `ring-${gradient}-${danger ? 'd' : 'n'}`;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={a} />
            <Stop offset="1" stopColor={b} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surfaceAlt} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - left)}
        />
      </Svg>
      {children}
    </View>
  );
}
