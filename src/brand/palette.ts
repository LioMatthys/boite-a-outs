/**
 * Palette Tribukit « Coucher de soleil » : la source unique des couleurs de la marque.
 *
 * Elle alimente :
 *  - l'appli : src/theme.ts en tire ses couleurs et ses dégradés ;
 *  - le site : `npm run brand` en génère site/assets/tribukit.css (variables CSS, thèmes clair et sombre) ;
 *  - les visuels : logos, icônes, images Play Store et réseaux sociaux, planche assets/brand/palette.png.
 *
 * Règles d'usage (contrastes, dégradés, logo, typo) : docs/marque.md.
 * Contrastes WCAG : 4,5:1 pour un texte courant, 3:1 pour un grand texte gras (≥ 19 px) ou une icône.
 *
 * Ce fichier ne contient que des valeurs, sans import : les scripts Node le lisent tel quel.
 */

/** Les couleurs de la marque, nommées pour en parler sans code hexadécimal. */
export const marque = {
  /** orange du lever de soleil : début du dégradé de marque */
  soleil: '#FFA25A',
  /** couleur principale de l'appli : boutons pleins, puces, icône de notification */
  corail: '#FF7A6B',
  /** rose du coucher de soleil : fin du dégradé de marque */
  rose: '#FF6A88',
  /** liens et texte d'accent sur fond clair (4,9:1 sur blanc) */
  framboise: '#C93D5B',
  /** texte principal, « Tribu » du logo */
  prune: '#2E1F2B',
  /** traits du symbole : barres du sablier, anneaux de l'agenda */
  aubergine: '#4B2E58',
  /** lune du symbole, veilleuse */
  nuit: '#5B3F9E',
  /** manette du symbole, jeux */
  lavande: '#8E6FE8',
  /** étincelles du symbole, étoiles, sable */
  miel: '#FFB547',
  /** fond de l'icône, de l'écran de démarrage et des visuels */
  creme: '#FFF3E6',
} as const;

/** Les dégradés de la marque, toujours en diagonale (haut gauche → bas droite). */
export const degrades = {
  /** le dégradé de marque : « kit » du logo, en-têtes, boîte du symbole. Jamais de texte blanc dessus (2:1). */
  marque: [marque.soleil, marque.rose],
  /** halos et fonds doux derrière la marque */
  marqueDouce: ['#FFE3CF', '#FFD3DE'],
  /** boutons à texte blanc : 3,5:1 à 4,2:1, réservé au grand texte gras (≥ 19 px) */
  action: ['#E85D4A', '#D6457E'],
  /** veilleuse et visuels de nuit : texte blanc sans réserve */
  nuit: ['#130E28', '#2A1A47', '#5A2E5E'],
} as const;

/** Un dégradé par outil de l'appli, tous dans la même famille de teintes (repère d'un coup d'œil). */
export const outils = {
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
  /** calendrier de l'Avent : boules rouges, sapin de cases vertes, étoile dorée, tronc */
  avent: ['#FF6B6B', '#D93A4E'],
  sapin: ['#3CBF8C', '#1E8A62'],
  noel: ['#FFD978', '#F5A524'],
  tronc: ['#A86F4C', '#7A4B32'],
  /** réveil jour/nuit : le « feu vert » du matin */
  morning: ['#FFE08A', '#8EDB8A', '#3CBF8C'],
  success: ['#3CCB95', '#1FA97A'],
  danger: ['#FF7A7A', '#EF4E6A'],
} as const;

/** Neutres chauds du thème clair (celui de l'appli). */
export const clair = {
  fond: '#FFF8F4',
  surface: '#FFFFFF',
  surfaceDouce: '#FFF1EA',
  surfaceAppuyee: '#FFE6DA',
  bordure: '#F6E2D9',
  /** 15,9:1 sur le fond */
  texte: marque.prune,
  /** 7,8:1 sur le fond */
  texteDoux: '#5C4A57',
  /** texte secondaire : 4,7:1 sur le fond, le minimum lisible */
  texteDiscret: '#7E6B77',
  accent: marque.framboise,
  /** voile derrière une fenêtre */
  voile: 'rgba(46,31,43,0.45)',
} as const;

/** Neutres du thème sombre (le site suit le réglage du téléphone ; l'appli reste claire pour l'instant). */
export const sombre = {
  fond: '#17111A',
  surface: '#231A24',
  surfaceDouce: '#2E2231',
  surfaceAppuyee: '#3A2B3C',
  bordure: '#3A2C3A',
  texte: '#F8EEF1',
  texteDoux: '#DCCBD3',
  texteDiscret: '#B5A2AD',
  /** 8,6:1 sur le fond */
  accent: '#FF8FA6',
  succes: '#3FBF8F',
  danger: '#FF8A9C',
  /** halos derrière la marque */
  halo: ['#3B2030', '#2C1D3B'],
} as const;

/** Couleurs d'état : une teinte vive pour les pastilles et les fonds, une teinte foncée pour le texte. */
export const etats = {
  succes: '#1FA97A',
  /** 5,2:1 sur blanc */
  texteSucces: '#137C59',
  danger: '#EF4E6A',
  /** 5,6:1 sur blanc */
  texteDanger: '#C42B47',
  attention: '#F5A524',
} as const;

/** Couleurs attribuées aux enfants, aux joueurs et aux cases de la roue, dans cet ordre. */
export const personnes = ['#FF8A5C', '#FF6A88', '#B57CF0', '#4FB3E8', '#2FBF9B', '#F5B83D', '#DF5AB6', '#7C8CF8'] as const;
