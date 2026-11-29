import { memo } from 'react';
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/**
 * Sablier dessiné en SVG. progress : 0 (plein en haut) → 1 (tout en bas).
 * Repère interne : 100 x 160.
 */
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
  const glass =
    'M16 13 H84 C84 44 58 66 52 80 C58 94 84 116 84 147 H16 C16 116 42 94 48 80 C42 66 16 44 16 13 Z';

  return (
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
        {p < 1 && <Rect x={0} y={topLevel} width={100} height={80 - topLevel} fill={sand} />}
        {running && p < 1 && <Rect x={49} y={78} width={2} height={bottomLevel - 78} fill={sand} />}
        <Path d={`M0 148 L0 ${bottomLevel + 8} Q50 ${bottomLevel - 8} 100 ${bottomLevel + 8} L100 148 Z`} fill={sand} />
        {/* reflet */}
        <Rect x={22} y={14} width={8} height={130} fill="url(#shine)" />
      </G>
      <Path d={glass} fill="none" stroke="rgba(226,85,111,0.35)" strokeWidth={2} />
      <Rect x={6} y={3} width={88} height={11} rx={5.5} fill="url(#wood)" />
      <Rect x={6} y={146} width={88} height={11} rx={5.5} fill="url(#wood)" />
    </Svg>
  );
}

export const Hourglass = memo(HourglassBase);
