import { describe, expect, it } from '@jest/globals';
import { Animated } from 'react-native';
import { NAME } from '../grabuge';
import {
  BITS,
  BOOM,
  HOLD,
  LETTER_MOTION,
  MARK_MOTION,
  RINGS,
  SETTLED,
  SHAKE,
  SPARK_MOTION,
  STUDIO_MOTION,
  sample,
  type Motion,
  type Track,
} from '../grabugeIntro';

/** Valeur à l'instant t telle que l'appli l'affiche : interpolation linéaire des échantillons, bornée. */
function at(track: Track, t: number) {
  const { input, output } = sample(track);
  if (t <= input[0]) return output[0];
  if (t >= input[input.length - 1]) return output[output.length - 1];
  const k = input.findIndex((x) => x >= t);
  const [a, b] = [input[k - 1], input[k]];
  return output[k - 1] + ((output[k] - output[k - 1]) * (t - a)) / (b - a);
}

describe('sample', () => {
  it('couvre la fenêtre, dans l’ordre, avec la valeur juste avant chaque saut', () => {
    const track: Track = { from: 1, to: 2, cuts: [1.5], at: (t) => (t < 1.5 ? 0 : 1) };
    const { input, output } = sample(track);
    expect(input[0]).toBe(1);
    expect(input[input.length - 1]).toBe(2);
    expect(input.every((x, i) => i === 0 || x > input[i - 1])).toBe(true);
    const k = input.indexOf(1.5);
    expect(output[k - 1]).toBe(0);
    expect(output[k]).toBe(1);
  });
});

const motions: Motion[] = [
  ...Object.values(MARK_MOTION),
  SHAKE,
  ...RINGS.flatMap((r) => [r.outer, r.inner]),
  ...BITS.map((b) => b.motion),
  ...LETTER_MOTION,
  STUDIO_MOTION,
];
const tracks: Track[] = [...motions.flatMap((m) => Object.values(m)), ...Object.values(SPARK_MOTION)];

describe('intro Grabuge Studio', () => {
  it('chaque piste donne une interpolation valide (comme dans StudioIntro)', () => {
    const time = new Animated.Value(0);
    expect(tracks.length).toBeGreaterThan(200);
    for (const track of tracks) {
      const { input, output } = sample(track);
      expect(output.every(Number.isFinite)).toBe(true);
      // en mode dev, React Native vérifie les plages dès la création
      expect(() => time.interpolate({ inputRange: input, outputRange: output, extrapolate: 'clamp' })).not.toThrow();
      expect(() =>
        time.interpolate({ inputRange: input, outputRange: output.map((v) => `${v}deg`), extrapolate: 'clamp' }),
      ).not.toThrow();
    }
  });

  it('avant l’explosion : seulement la petite graine', () => {
    const t = BOOM / 2;
    expect(at(MARK_MOTION.back.scale!, t)).toBeGreaterThan(0.08);
    expect(at(MARK_MOTION.back.scale!, t)).toBeLessThan(0.2);
    expect(at(MARK_MOTION.front.scale!, t)).toBe(0);
    expect(at(MARK_MOTION.g.scale!, t)).toBe(0);
    LETTER_MOTION.forEach((m) => expect(at(m.opacity!, t)).toBe(0));
    expect(at(STUDIO_MOTION.opacity!, t)).toBe(0);
  });

  it('à la fin : le logo posé, sans débris', () => {
    for (const t of [SETTLED, HOLD]) {
      for (const key of ['back', 'front', 'g'] as const) {
        expect(at(MARK_MOTION[key].scale!, t)).toBeCloseTo(1, 2);
      }
      expect(at(MARK_MOTION.back.rotate!, t)).toBeCloseTo(0, 2);
      expect(at(MARK_MOTION.front.rotate!, t)).toBeCloseTo(0, 2);
      LETTER_MOTION.forEach((m) => {
        expect(at(m.opacity!, t)).toBe(1);
        expect(at(m.y!, t)).toBeCloseTo(0, 2);
        expect(at(m.rotate!, t)).toBeCloseTo(0, 2);
      });
      expect(at(STUDIO_MOTION.opacity!, t)).toBe(1);
      expect(at(STUDIO_MOTION.x!, t)).toBe(0);
      BITS.forEach((b) => expect(at(b.motion.opacity!, t)).toBe(0));
      RINGS.forEach((r) => expect(at(r.outer.opacity!, t)).toBe(0));
      expect(at(SPARK_MOTION.opacity, t)).toBe(0);
    }
  });

  it('une lettre par lettre du nom', () => {
    expect(LETTER_MOTION).toHaveLength(NAME.letters.length);
    expect(NAME.letters).toHaveLength('grabuge'.length);
  });

  it('les mêmes débris que la page du kit de marque (tirage graine 42)', () => {
    // valeurs calculées avec le code de grabuge-explosion-rose.html
    const shapes = BITS.map((b) => ({ star: '*', shard: '^', dot: 'o' })[b.shape]).join('');
    expect(shapes).toBe('o****o*o^^^^oooo*^oo^^*^^^^*^^oo^o');
    expect(BITS[0].size).toBeCloseTo(9.1597, 4);
    expect(BITS[33].size).toBeCloseTo(7.5556, 4);
    // débris 0 : distance 262.769, départ BOOM + 0.05855 s
    expect(BITS[0].motion.x!.from).toBeCloseTo(BOOM + 0.05855, 5);
    const end = BITS[0].motion.x!.to;
    const x = at(BITS[0].motion.x!, end);
    const y = at(BITS[0].motion.y!, end) - 160;
    expect(Math.hypot(x, y)).toBeCloseTo(262.769, 1);
  });
});
