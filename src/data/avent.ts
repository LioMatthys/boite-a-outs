/**
 * Calendrier de l'Avent : une case par jour du 1er au 24 décembre, et la case de Noël le 25.
 * Chaque case cache un objet de Noël. Une case ne s'ouvre pas avant son jour ; une case oubliée
 * s'ouvre encore les jours suivants. Le calendrier n'existe que du 1er au 25 décembre : il disparaît le 26.
 */
import type { L, Lang } from '@/i18n';

export type AdventGift = { emoji: string; name: L; line: L };

/**
 * Cadeau de chaque jour : le premier pour le 1er décembre, le dernier pour le 25.
 * Mêmes objets dans les deux langues ; les phrases espagnoles parlent des fêtes d'Espagne
 * (les Rois mages, le chocolat avec des churros, le chant « Campana sobre campana »).
 */
export const ADVENT_GIFTS: AdventGift[] = [
  {
    emoji: '✉️',
    name: { fr: 'La lettre au Père Noël', es: 'La carta a Papá Noel' },
    line: {
      fr: 'C’est le moment de lui écrire tout ce dont on rêve !',
      es: '¡Es hora de escribirle todo lo que sueñas! Y a los Reyes Magos también.',
    },
  },
  {
    emoji: '❄️',
    name: { fr: 'Le flocon de neige', es: 'El copo de nieve' },
    line: { fr: 'Il n’existe pas deux flocons pareils dans le monde entier.', es: 'No hay dos copos iguales en todo el mundo.' },
  },
  {
    emoji: '🧣',
    name: { fr: 'L’écharpe', es: 'La bufanda' },
    line: { fr: 'Bien enroulée autour du cou, pour sortir dans le froid.', es: 'Bien enrollada al cuello, para salir cuando hace frío.' },
  },
  {
    emoji: '🧤',
    name: { fr: 'Les moufles', es: 'Las manoplas' },
    line: {
      fr: 'Pour faire des boules de neige sans geler ses doigts.',
      es: 'Para hacer bolas de nieve sin que se te congelen los dedos.',
    },
  },
  {
    emoji: '⛄',
    name: { fr: 'Le bonhomme de neige', es: 'El muñeco de nieve' },
    line: { fr: 'Une carotte pour le nez, deux cailloux pour les yeux.', es: 'Una zanahoria de nariz y dos piedras de ojos.' },
  },
  {
    emoji: '🍊',
    name: { fr: 'La clémentine', es: 'La mandarina' },
    line: {
      fr: 'Autrefois, on en trouvait dans ses souliers : un vrai trésor !',
      es: 'Dulce, jugosa y fácil de pelar: ¡la fruta del invierno!',
    },
  },
  {
    emoji: '☕',
    name: { fr: 'Le chocolat chaud', es: 'El chocolate caliente' },
    line: { fr: 'Bien chaud, au retour d’une balade dans le froid.', es: '¡Con churros, después de un paseo con frío!' },
  },
  {
    emoji: '🕯️',
    name: { fr: 'La bougie', es: 'La vela' },
    line: { fr: 'Sa petite flamme éclaire les longues soirées d’hiver.', es: 'Su llamita ilumina las largas noches de invierno.' },
  },
  {
    emoji: '🔔',
    name: { fr: 'La cloche', es: 'La campana' },
    line: { fr: 'Ding, dong ! Les cloches annoncent que Noël approche.', es: '¡Din, don! Las campanas anuncian que llega la Navidad.' },
  },
  {
    emoji: '✨',
    name: { fr: 'Les guirlandes lumineuses', es: 'Las luces de Navidad' },
    line: { fr: 'Elles clignotent dans le sapin et aux fenêtres.', es: 'Parpadean en el árbol y en las ventanas.' },
  },
  {
    emoji: '⭐',
    name: { fr: 'L’étoile', es: 'La estrella' },
    line: {
      fr: 'Tout en haut du sapin, elle brille plus fort que les autres.',
      es: 'En lo más alto del árbol, brilla más que ninguna.',
    },
  },
  {
    emoji: '🎶',
    name: { fr: 'Les chants de Noël', es: 'Los villancicos' },
    line: { fr: '« Vive le vent, vive le vent… » Qui connaît la suite ?', es: '«Campana sobre campana…» ¿Quién sabe cómo sigue?' },
  },
  {
    emoji: '🧝',
    name: { fr: 'Le lutin', es: 'El elfo' },
    line: { fr: 'Au pôle Nord, les lutins fabriquent les jouets.', es: 'En el Polo Norte, los elfos fabrican los juguetes.' },
  },
  {
    emoji: '🧸',
    name: { fr: 'L’ours en peluche', es: 'El osito de peluche' },
    line: { fr: 'Un lutin vient de le terminer : il est tout doux.', es: 'Un elfo acaba de terminarlo: ¡es suavecito!' },
  },
  {
    emoji: '🎀',
    name: { fr: 'Le ruban', es: 'El lazo' },
    line: { fr: 'Un joli nœud pour fermer les paquets.', es: 'Para que los paquetes queden preciosos.' },
  },
  {
    emoji: '🦌',
    name: { fr: 'Le renne', es: 'El reno' },
    line: { fr: 'Il s’entraîne à voler pour tirer le traîneau.', es: 'Practica para volar y tirar del trineo.' },
  },
  {
    emoji: '🛷',
    name: { fr: 'Le traîneau', es: 'El trineo' },
    line: { fr: 'Le Père Noël y chargera tous les cadeaux.', es: 'Papá Noel cargará en él todos los regalos.' },
  },
  {
    emoji: '🧦',
    name: { fr: 'La chaussette', es: 'El calcetín' },
    line: {
      fr: 'On l’accroche à la cheminée pour que le Père Noël la remplisse.',
      es: 'Se cuelga en la chimenea para que Papá Noel lo llene.',
    },
  },
  {
    emoji: '🍪',
    name: { fr: 'Les biscuits', es: 'Las galletas' },
    line: { fr: 'Des sablés en forme d’étoile, de sapin et de bonhomme.', es: 'Con forma de estrella, de árbol y de muñeco.' },
  },
  {
    emoji: '🥛',
    name: { fr: 'Le verre de lait', es: 'El vaso de leche' },
    line: {
      fr: 'Avec quelques biscuits, pour le Père Noël qui aura bien soif.',
      es: 'Con unas galletas, para Papá Noel, que tendrá mucha sed.',
    },
  },
  {
    emoji: '🪵',
    name: { fr: 'La bûche de Noël', es: 'El tronco de Navidad' },
    line: { fr: 'Ce n’est pas du bois : c’est un gâteau roulé !', es: '¡No es de madera: es un bizcocho enrollado!' },
  },
  {
    emoji: '🤶',
    name: { fr: 'La Mère Noël', es: 'Mamá Noel' },
    line: {
      fr: 'Elle vérifie que tous les cadeaux sont bien emballés.',
      es: 'Comprueba que todos los regalos estén bien envueltos.',
    },
  },
  {
    emoji: '🎅',
    name: { fr: 'Le Père Noël', es: 'Papá Noel' },
    line: { fr: 'Ho ho ho ! Il prépare sa grande tournée.', es: '¡Jo, jo, jo! Está preparando su gran viaje.' },
  },
  {
    emoji: '🎄',
    name: { fr: 'Le sapin de Noël', es: 'El árbol de Navidad' },
    line: {
      fr: 'Cette nuit, le Père Noël dépose les cadeaux à son pied.',
      es: 'Es Nochebuena: esta noche, Papá Noel deja los regalos a sus pies.',
    },
  },
  {
    emoji: '🎁',
    name: { fr: 'Les cadeaux', es: 'Los regalos' },
    line: { fr: 'Joyeux Noël ! Les cadeaux sont arrivés.', es: '¡Feliz Navidad! Ya han llegado los regalos.' },
  },
];

/** Jour de Noël : la dernière case, l'étoile en haut du sapin. */
export const CHRISTMAS = 25;

/**
 * Les cases 1 à 24 forment un sapin à deux étages de branches, rangée par rangée de haut en bas
 * (1, 2, 3, 4 puis 2, 3, 4, 5 cases), mélangées comme sur un vrai calendrier. L'étoile (25) est posée dessus.
 */
export const TREE = [
  [13],
  [4, 21],
  [9, 1, 17],
  [6, 24, 11, 19],
  [2, 15],
  [8, 22, 5],
  [14, 20, 3, 10],
  [23, 16, 7, 18, 12],
];

/** Jour du calendrier (1 à 25) pour une date, ou null hors de la période : avant le 1er décembre et dès le 26. */
export function adventDay(date: Date): number | null {
  return date.getMonth() === 11 && date.getDate() <= CHRISTMAS ? date.getDate() : null;
}

/** Cases ouvertes, avec leur année : l'année suivante, le calendrier repart de zéro. */
export type AdventState = { year: number; days: number[] };
export const ADVENT_EMPTY: AdventState = { year: 0, days: [] };

const isDoor = (d: unknown): d is number => Number.isInteger(d) && (d as number) >= 1 && (d as number) <= CHRISTMAS;

/** Cases déjà ouvertes cette année. Lecture prudente : une valeur abîmée ou d'une autre année ne compte pas. */
export function openedDays(state: unknown, year: number): number[] {
  if (!state || typeof state !== 'object') return [];
  const s = state as Partial<AdventState>;
  if (s.year !== year || !Array.isArray(s.days)) return [];
  return s.days.filter(isDoor);
}

/** Une case s'ouvre à partir de son jour ; les jours passés restent ouvrables. */
export const canOpenDoor = (door: number, today: number) => isDoor(door) && door <= today;

/** Ouvre une case : nouvel état de l'année (inchangé si c'est trop tôt ou si elle était déjà ouverte). */
export function openDoor(state: unknown, year: number, door: number, today: number): AdventState {
  const days = openedDays(state, year);
  if (!canOpenDoor(door, today) || days.includes(door)) return { year, days };
  return { year, days: [...days, door] };
}

/**
 * Phrase du haut de l'écran : la case du jour à ouvrir, puis le compte à rebours.
 * Les « dodos » des petits Français deviennent des « noches » en espagnol.
 */
export function adventHeadline(today: number, opened: number[], lang: Lang): string {
  const say = (text: L) => text[lang];
  if (!opened.includes(today)) {
    return today === CHRISTMAS
      ? say({ fr: 'Joyeux Noël ! On ouvre l’étoile du sapin.', es: '¡Feliz Navidad! Se abre la estrella del árbol.' })
      : say({ fr: `Aujourd’hui, on ouvre la case ${today} !`, es: `¡Hoy se abre la casilla ${today}!` });
  }
  const left = CHRISTMAS - today;
  if (left === 0) return say({ fr: 'Joyeux Noël !', es: '¡Feliz Navidad!' });
  return left === 1
    ? say({ fr: 'Plus qu’un dodo avant Noël !', es: '¡Solo falta una noche para Navidad!' })
    : say({ fr: `Plus que ${left} dodos avant Noël !`, es: `¡Faltan ${left} noches para Navidad!` });
}

/** Cases des jours passés pas encore ouvertes. */
export const missedDoors = (today: number, opened: number[]) =>
  Array.from({ length: today - 1 }, (_, i) => i + 1).filter((d) => !opened.includes(d));
