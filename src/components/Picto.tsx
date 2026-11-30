import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ReactElement } from 'react';
import Svg, { Path } from 'react-native-svg';
import type { IconName } from './ui';

/**
 * Pictos maison, en plus des icônes Ionicons : là où Ionicons n'a rien de lisible pour un enfant
 * (son « brush » est un pinceau, pas une brosse à dents).
 * Préfixe « tk- » : aucun risque de collision avec un nom Ionicons.
 */
const BOOTS_COAT =
  // manteau à capuche (ouverture du visage, fermeture éclair et poches découpées)
  'M4.6 5.4 C4.6 0.2 11.4 0.2 11.4 5.4 L13.8 6.3 Q15 6.8 15.1 8 L15.5 16.8 L13.2 17.2 L12.4 10.4 L12.4 20.4 Q12.4 21 11.8 21 L4.2 21 Q3.6 21 3.6 20.4 L3.6 10.4 L2.8 17.2 L0.5 16.8 L0.9 8 Q1 6.8 2.2 6.3 Z ' +
  'M5.9 4.9 A2.1 2 0 1 1 10.1 4.9 A2.1 2 0 1 1 5.9 4.9 Z ' +
  'M7.65 7.4 H8.35 V21 H7.65 Z ' +
  'M4.9 15.4 L6.7 14.8 V15.5 L4.9 16.1 Z M11.1 15.4 L9.3 14.8 V15.5 L11.1 16.1 Z ' +
  // botte de pluie : revers, tige et pied, semelle
  'M16.9 9.4 H21.3 A0.8 0.8 0 0 1 22.1 10.2 V10.4 A0.8 0.8 0 0 1 21.3 11.2 H16.9 A0.8 0.8 0 0 1 16.1 10.4 V10.2 A0.8 0.8 0 0 1 16.9 9.4 Z ' +
  'M16.6 11.9 H21.6 V17 C23 17.2 23.9 18.2 23.9 19.9 V20.9 H16.6 Z ' +
  'M16.6 21.6 H23.9 V22.3 A0.8 0.8 0 0 1 23.1 23.1 H17.4 A0.8 0.8 0 0 1 16.6 22.3 Z';

type Render = (size: number, color: string) => ReactElement;

const CUSTOM = {
  'tk-brosse-a-dents': (size, color) => <MaterialCommunityIcons name="toothbrush-paste" size={size} color={color} />,
  'tk-cartable': (size, color) => <MaterialCommunityIcons name="bag-personal" size={size} color={color} />,
  'tk-bottes-manteau': (size, color) => (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={BOOTS_COAT} fill={color} fillRule="evenodd" />
    </Svg>
  ),
} satisfies Record<`tk-${string}`, Render>;

export type CustomPicto = keyof typeof CUSTOM;
/** Icône Ionicons ou picto maison. */
export type PictoName = IconName | CustomPicto;

const isCustom = (name: string): name is CustomPicto => name in CUSTOM;

export function Picto({ name, size, color }: { name: PictoName; size: number; color: string }) {
  if (isCustom(name)) return CUSTOM[name](size, color);
  return <Ionicons name={name} size={size} color={color} />;
}
