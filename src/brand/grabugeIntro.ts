/**
 * Intro Grabuge Studio, jouée à l'ouverture de l'appli : une graine éclate en étoile, avec anneaux,
 * étincelles et débris, puis « grabuge » tombe lettre par lettre et « studio » glisse dessous.
 *
 * Reprise de l'animation du kit de marque (identité « Éclat », 05 Animations/grabuge-explosion-rose.html),
 * fond rose, dans sa mise en page mobile : symbole de 170 px au-dessus du nom.
 * Mêmes formules, mêmes courbes, même tirage des débris (graine 42) : chaque lancement est identique.
 *
 * Ce module ne contient que la géométrie et le minutage, en fonctions du temps t (secondes) :
 * src/components/StudioIntro.tsx les échantillonne sur une seule valeur animée, en pilote natif.
 * Coordonnées en dp, relatives au centre du symbole.
 */
import { NAME, STUDIO } from './grabuge';

/** Couleurs Grabuge Studio, thème « rose » de l'animation. */
export const THEME = {
  bg: '#FF5FA2',
  ink: '#15121F',
  soft: '#15121F',
  shadow: '#FBF7F0',
  back: '#FBF7F0',
  front: '#6B2BFF',
  g: '#FBF7F0',
  bits: ['#6B2BFF', '#15121F', '#FBF7F0'],
  rings: ['#6B2BFF', '#FBF7F0'],
} as const;

/** L'instant où la graine éclate (s). */
export const BOOM = 0.45;
/** Tout est en place : « studio » vient de finir de glisser. */
export const SETTLED = BOOM + 1.7;
/** Fin de l'animation : le logo reste un instant à l'écran avant le fondu vers l'appli. */
export const HOLD = 2.6;
/** Fondu vers l'appli (ms). */
export const FADE_MS = 300;

// ---------- courbes (identiques à la page d'origine) ----------
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const backOut = (x: number, s = 2.2) => {
  const c = s + 1;
  return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
};
const spring = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(11 * x));

/**
 * Une propriété animée : `at(t)` sur la fenêtre [from, to], constante avant et après.
 * `cuts` : instants où la valeur saute (la valeur juste avant est échantillonnée aussi).
 */
export type Track = { from: number; to: number; at: (t: number) => number; cuts?: number[] };
export type Motion = Partial<Record<'opacity' | 'x' | 'y' | 'rotate' | 'scale' | 'scaleX', Track>>;

const EPS = 0.0005;

/** Échantillons pour `Animated.Value.interpolate` : 60 par seconde, plus les bords et les sauts. */
export function sample(track: Track, fps = 60): { input: number[]; output: number[] } {
  const { from, to, at, cuts = [] } = track;
  const times = new Set<number>([from, from + EPS, to - EPS, to]);
  const n = Math.max(1, Math.ceil((to - from) * fps));
  for (let i = 1; i < n; i++) times.add(from + ((to - from) * i) / n);
  for (const c of cuts) {
    times.add(c - EPS);
    times.add(c);
  }
  const input = [...times].filter((x) => x >= from && x <= to).sort((a, b) => a - b);
  // « || 0 » : pas de -0 dans les valeurs
  return { input, output: input.map((x) => Math.round(at(x) * 1000) / 1000 || 0) };
}

// ---------- mise en page (mobile) ----------
/** Côté du symbole, et rapport à son repère de 210. */
export const MARK_SIZE = 170;
const K = MARK_SIZE / 210;
const GAP = 12;
const STUDIO_GAP = 14;
/** Hauteur totale symbole + nom + « studio » : sert à centrer l'ensemble à l'écran. */
export const CONTENT_HEIGHT = MARK_SIZE + GAP + NAME.lineHeight + STUDIO_GAP + STUDIO.lineHeight;
/** Centre du symbole à l'écran. */
export const markCenter = (width: number, height: number) => ({
  x: width / 2,
  y: (height - CONTENT_HEIGHT) / 2 + MARK_SIZE / 2,
});

// ---------- le symbole ----------
/** Étoile rose (ici crème) derrière, violette devant, « g » : centre de rotation et taille de chaque calque. */
export const MARK = {
  /** les deux étoiles sont dessinées dans un carré de 200 (repère du symbole) autour de leur centre */
  layer: 200 * K,
  back: { x: 5 * K, y: 4 * K },
  front: { x: -5 * K, y: -5 * K },
  g: { x: -5 * K, y: -9 * K },
};

/** Graine qui gonfle puis éclate, et étoile arrière qui jaillit en ressort. */
const backSeed = (t: number) => 0.08 + 0.12 * easeOut(seg(t, 0, BOOM)) - 0.05 * seg(t, BOOM - 0.12, BOOM);
export const MARK_MOTION: Record<'back' | 'front' | 'g', Motion> = {
  back: {
    scale: {
      from: 0,
      to: BOOM + 0.7,
      cuts: [BOOM],
      at: (t) => (t < BOOM ? backSeed(t) : spring(seg(t, BOOM, BOOM + 0.7))),
    },
    rotate: { from: BOOM, to: BOOM + 0.7, at: (t) => (1 - easeOut(seg(t, BOOM, BOOM + 0.7))) * -40 },
  },
  front: {
    scale: { from: BOOM + 0.07, to: BOOM + 0.8, at: (t) => spring(seg(t, BOOM + 0.07, BOOM + 0.8)) },
    rotate: { from: BOOM + 0.07, to: BOOM + 0.8, at: (t) => (1 - easeOut(seg(t, BOOM + 0.07, BOOM + 0.8))) * 30 },
  },
  g: {
    scale: {
      from: BOOM + 0.3,
      to: BOOM + 0.75,
      at: (t) => {
        const p = seg(t, BOOM + 0.3, BOOM + 0.75);
        return p ? backOut(p) : 0;
      },
    },
  },
};

/** Secousse de tout l'écran à l'impact, quelques pixels, vite amortie. */
const shake = (t: number) => Math.max(0, 1 - (t - BOOM) / 0.4) * (t > BOOM ? 1 : 0);
export const SHAKE: Motion = {
  x: { from: BOOM, to: BOOM + 0.4, at: (t) => Math.sin(t * 90) * 6 * shake(t) },
  y: { from: BOOM, to: BOOM + 0.4, at: (t) => Math.cos(t * 77) * 5 * shake(t) },
};

// ---------- l'explosion ----------
/**
 * Anneaux de choc : rayon 40 → 340, trait 18 → 0, en s'effaçant.
 * Un trait qui s'affine pendant que le cercle grandit ne s'obtient pas en agrandissant une vue :
 * chaque anneau est un disque de sa couleur, recouvert d'un disque opaque de la couleur du fond.
 * Ils sont donc dessinés sous tout le reste.
 */
export const RING_BASE = 700;
export const RINGS = [0, 0.08].map((delay, i) => {
  const from = BOOM + delay;
  const to = from + 0.7;
  const p = (t: number) => seg(t, from, to);
  const radius = (t: number) => 40 + 300 * easeOut(p(t));
  const stroke = (t: number) => 18 * (1 - p(t));
  const live = (t: number) => p(t) > 0 && p(t) < 1;
  return {
    color: THEME.rings[i],
    outer: {
      opacity: { from, to, at: (t: number) => (live(t) ? 1 - p(t) : 0) },
      scale: { from, to, at: (t: number) => (2 * (radius(t) + stroke(t) / 2)) / RING_BASE },
    } satisfies Motion,
    inner: {
      opacity: { from, to, at: (t: number) => (live(t) ? 1 : 0) },
      scale: { from, to, at: (t: number) => (2 * Math.max(0, radius(t) - stroke(t) / 2)) / RING_BASE },
    } satisfies Motion,
  };
});

/**
 * Étincelles : 12 traits de 7 px à bouts ronds qui filent et disparaissent.
 * Un trait = deux bouts ronds (tête, queue) et une barre entre les deux ; tous partagent le même minutage.
 */
export const SPARK_WIDTH = 7;
export const SPARK_BAR = 10;
/** Rayon maximal atteint par une étincelle (taille du calque qui tourne). */
export const SPARK_REACH = 360;
export const SPARKS = Array.from({ length: 12 }, (_, i) => ({
  angle: (i / 12) * Math.PI * 2 + 0.13,
  color: THEME.rings[i % 2],
}));
const sparkP = (t: number) => seg(t, BOOM, BOOM + 0.45);
const sparkHead = (t: number) => 60 + 220 * easeOut(sparkP(t));
const sparkTail = (t: number) => sparkHead(t) + 70 * (1 - sparkP(t));
const SPARK_WINDOW = { from: BOOM, to: BOOM + 0.45 };
export const SPARK_MOTION = {
  opacity: { ...SPARK_WINDOW, at: (t: number) => (sparkP(t) > 0 && sparkP(t) < 1 ? 1 : 0) },
  head: { ...SPARK_WINDOW, at: sparkHead },
  tail: { ...SPARK_WINDOW, at: sparkTail },
  barX: { ...SPARK_WINDOW, at: (t: number) => (sparkHead(t) + sparkTail(t)) / 2 },
  barScale: { ...SPARK_WINDOW, at: (t: number) => (sparkTail(t) - sparkHead(t)) / SPARK_BAR },
} satisfies Record<string, Track>;

/** Tirage pseudo-aléatoire de la page d'origine : mêmes débris à chaque lancement. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export type BitShape = 'star' | 'shard' | 'dot';
export type Bit = {
  shape: BitShape;
  /** demi-côté du calque ; rayon de l'étoile, hauteur de l'éclat */
  size: number;
  /** points du polygone (étoile, éclat) autour de (0, 0), ou rayon du point */
  points: string;
  radius: number;
  color: string;
  motion: Motion;
};

/** 34 débris (étoiles, éclats, points) projetés en cercle, avec un peu de gravité. */
export const BITS: Bit[] = (() => {
  const r = rng(42);
  return Array.from({ length: 34 }, (_, i) => {
    // même ordre de tirage que la page d'origine
    const a = (i / 34) * Math.PI * 2 + (r() - 0.5) * 0.35;
    const shape: BitShape = r() < 0.35 ? 'star' : r() < 0.5 ? 'shard' : 'dot';
    const size = 6 + r() * 12;
    const dist = 180 + r() * 220;
    const spin = (r() - 0.5) * 900;
    const delay = r() * 0.06;
    const life = 0.9 + r() * 0.5;

    let points = '';
    if (shape === 'shard') points = `0,${-size} ${size * 0.45},${size * 0.6} ${-size * 0.45},${size * 0.6}`;
    if (shape === 'star') {
      const pts: string[] = [];
      for (let k = 0; k < 10; k++) {
        const rr = k % 2 ? size * 0.45 : size;
        const aa = (k * Math.PI) / 5 - Math.PI / 2;
        pts.push(`${(rr * Math.cos(aa)).toFixed(1)},${(rr * Math.sin(aa)).toFixed(1)}`);
      }
      points = pts.join(' ');
    }

    const from = BOOM + delay;
    const to = from + life;
    const p = (t: number) => clamp((t - from) / life);
    const d = (t: number) => dist * easeOut(p(t));
    return {
      shape,
      size,
      points,
      radius: size / 2.4,
      color: THEME.bits[i % THEME.bits.length],
      motion: {
        x: { from, to, at: (t) => Math.cos(a) * d(t) },
        y: { from, to, at: (t) => Math.sin(a) * d(t) + 160 * p(t) * p(t) },
        rotate: { from, to, at: (t) => spin * p(t) },
        scale: { from, to, at: (t) => 1 - 0.5 * p(t) },
        opacity: {
          from,
          to,
          at: (t) => {
            const q = p(t);
            if (t <= from || q >= 1) return 0;
            return q < 0.7 ? 1 : 1 - (q - 0.7) / 0.3;
          },
        },
      },
    };
  });
})();

// ---------- le nom ----------
/** Décalage de l'ombre crème sous les lettres. */
export const SHADOW = 6;
/** Centre de la ligne du nom et de celle de « studio », sous le centre du symbole. */
export const NAME_Y = MARK_SIZE / 2 + GAP + NAME.lineHeight / 2;
export const STUDIO_Y = MARK_SIZE / 2 + GAP + NAME.lineHeight + STUDIO_GAP + STUDIO.lineHeight / 2;

/** Chaque lettre tombe de 60 px avec un rebond, en se redressant (penchée à gauche, à droite, en alternance). */
export const LETTER_MOTION: Motion[] = NAME.letters.map((_, i) => {
  const from = BOOM + 0.45 + i * 0.06;
  const to = from + 0.5;
  const p = (t: number) => seg(t, from, to);
  return {
    opacity: { from, to, at: (t) => (p(t) > 0 ? Math.min(1, p(t) * 3) : 0) },
    y: { from, to, at: (t) => (1 - backOut(p(t), 2.6)) * -60 },
    rotate: { from, to, at: (t) => (1 - easeOut(p(t))) * (i % 2 ? 8 : -8) },
  };
});

const studioP = (t: number) => easeOut(seg(t, BOOM + 1.2, BOOM + 1.7));
export const STUDIO_MOTION: Motion = {
  opacity: { from: BOOM + 1.2, to: BOOM + 1.7, at: studioP },
  x: { from: BOOM + 1.2, to: BOOM + 1.7, at: (t) => -20 * (1 - studioP(t)) },
};
