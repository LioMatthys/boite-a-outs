/**
 * Design system « Coucher de soleil » de l'appli.
 * Dégradé de marque orange → rosé, neutres chauds, typo arrondie (Nunito).
 * Chaque outil a sa variante de dégradé pour qu'on s'y repère d'un coup d'œil,
 * toutes issues de la même famille de teintes.
 *
 * Les couleurs viennent de la palette de marque (src/brand/palette.ts), partagée avec le site et les visuels :
 * on les change là-bas, jamais ici.
 */
import { clair, degrades, etats, marque, outils, personnes } from '@/brand/palette';

type Gradient = readonly [string, string, ...string[]];

export const gradients = {
  brand: degrades.marque,
  brandSoft: degrades.marqueDouce,
  /** boutons à texte blanc (contraste suffisant pour un grand texte gras) */
  action: degrades.action,
  night: degrades.nuit,
  ...outils,
} as const satisfies Record<string, Gradient>;

export type GradientName = keyof typeof gradients;

export const colors = {
  bg: clair.fond,
  surface: clair.surface,
  surfaceAlt: clair.surfaceDouce,
  surfacePressed: clair.surfaceAppuyee,
  text: clair.texte,
  textSoft: clair.texteDoux,
  muted: clair.texteDiscret, // texte secondaire lisible sur blanc (contraste ≥ 4,5:1)
  border: clair.bordure,
  primary: marque.corail,
  primaryText: clair.accent, // liens / texte d'accent sur fond clair (contraste AA ≥ 4,5:1)
  success: etats.succes,
  danger: etats.danger,
  warning: etats.attention,
  white: '#FFFFFF',
  overlay: clair.voile,
  /** couleurs attribuées aux membres / joueurs / cases de roue */
  people: [...personnes] as string[],
};

export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
};

export const type = {
  display: { fontFamily: fonts.black, fontSize: 34, lineHeight: 40, letterSpacing: -0.6, color: colors.text },
  title: { fontFamily: fonts.extrabold, fontSize: 24, lineHeight: 30, letterSpacing: -0.3, color: colors.text },
  h2: { fontFamily: fonts.extrabold, fontSize: 19, lineHeight: 25, color: colors.text },
  h3: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.text },
  body: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: colors.textSoft },
  label: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18, color: colors.text },
  caption: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.muted },
  overline: {
    fontFamily: fonts.extrabold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.2,
    textTransform: 'uppercase' as const,
    color: colors.muted,
  },
};
export type TypeVariant = keyof typeof type;

export const radius = { sm: 12, md: 16, lg: 22, xl: 28, pill: 999 };
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

/** Ombres douces teintées (boxShadow, nouvelle architecture RN). */
export const shadow = {
  card: { boxShadow: '0px 6px 18px rgba(194, 84, 106, 0.08)' },
  raised: { boxShadow: '0px 10px 24px rgba(255, 106, 136, 0.28)' },
  float: { boxShadow: '0px 14px 32px rgba(46, 31, 43, 0.18)' },
};

export function personColor(i: number) {
  return colors.people[((i % colors.people.length) + colors.people.length) % colors.people.length];
}
