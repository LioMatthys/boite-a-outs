/**
 * Design system « Coucher de soleil »
 * Dégradé de marque orange → rosé, neutres chauds, typo arrondie (Nunito).
 * Chaque outil a sa variante de dégradé pour qu'on s'y repère d'un coup d'œil,
 * toutes issues de la même famille de teintes.
 */

type Gradient = readonly [string, string, ...string[]];

export const gradients = {
  brand: ['#FFA25A', '#FF6A88'],
  brandSoft: ['#FFE3CF', '#FFD3DE'],
  agenda: ['#FFB067', '#FF7A6B'],
  sablier: ['#FFCB66', '#FF8F5A'],
  petitBac: ['#FF955C', '#FF5F7E'],
  timesUp: ['#FF6A88', '#DF5AB6'],
  devine: ['#B57CF0', '#FF7AA8'],
  des: ['#8E7CF2', '#D46BD6'],
  veilleuse: ['#5B3F9E', '#C2648F'],
  routines: ['#FF9966', '#FF5E62'],
  gommettes: ['#FF8FC0', '#EE5C93'],
  histoires: ['#7B8CF5', '#B07CF0'],
  voiture: ['#FFC65C', '#FF8A4C'],
  /** calendrier de l'Avent : sapin de cases vertes, boules rouges, étoile dorée, tronc */
  avent: ['#FF6B6B', '#D93A4E'],
  sapin: ['#3CBF8C', '#1E8A62'],
  noel: ['#FFD978', '#F5A524'],
  tronc: ['#A86F4C', '#7A4B32'],
  night: ['#130E28', '#2A1A47', '#5A2E5E'],
  /** réveil jour/nuit : le « feu vert » du matin */
  morning: ['#FFE08A', '#8EDB8A', '#3CBF8C'],
  success: ['#3CCB95', '#1FA97A'],
  danger: ['#FF7A7A', '#EF4E6A'],
} as const satisfies Record<string, Gradient>;

export type GradientName = keyof typeof gradients;

export const colors = {
  bg: '#FFF8F4',
  surface: '#FFFFFF',
  surfaceAlt: '#FFF1EA',
  surfacePressed: '#FFE6DA',
  text: '#2E1F2B',
  textSoft: '#5C4A57',
  muted: '#7E6B77', // texte secondaire lisible sur blanc (contraste ≥ 4,5:1)
  border: '#F6E2D9',
  primary: '#FF7A6B',
  primaryText: '#C93D5B', // liens / texte d'accent sur fond clair (contraste AA ≥ 4,5:1)
  success: '#1FA97A',
  danger: '#EF4E6A',
  warning: '#F5A524',
  white: '#FFFFFF',
  overlay: 'rgba(46,31,43,0.45)',
  /** couleurs attribuées aux membres / joueurs / cases de roue */
  people: ['#FF8A5C', '#FF6A88', '#B57CF0', '#4FB3E8', '#2FBF9B', '#F5B83D', '#DF5AB6', '#7C8CF8'],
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
