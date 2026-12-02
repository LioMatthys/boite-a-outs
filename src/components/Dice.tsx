import { View } from 'react-native';
import { useT } from '@/i18n';
import { colors } from '@/theme';

const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

export function Die({ value, size = 80, pip = colors.text }: { value: number; size?: number; pip?: string }) {
  const t = useT();
  const inset = size * 0.1;
  const cell = (size - inset * 2) / 3;
  const dot = size * 0.17;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t({ fr: `Dé : ${value}`, es: `Dado: ${value}` })}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.24,
        backgroundColor: colors.surface,
        boxShadow: '0px 8px 18px rgba(142, 124, 242, 0.28), inset 0px -4px 0px rgba(142, 124, 242, 0.12)',
      }}
    >
      {PIPS[value]?.map(([r, c], i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            width: dot,
            height: dot,
            borderRadius: dot,
            backgroundColor: value === 1 ? '#FF6A88' : pip,
            top: inset + r * cell + (cell - dot) / 2,
            left: inset + c * cell + (cell - dot) / 2,
          }}
        />
      ))}
    </View>
  );
}
