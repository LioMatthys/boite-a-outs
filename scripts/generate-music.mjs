// Génère les berceuses arrangées (stéréo, MP3) par synthèse — aucune licence tierce,
// toutes les mélodies sont du domaine public.
// Usage : node scripts/generate-music.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Mp3Encoder } from '@breezystack/lamejs';

const SR = 44100;
const KBPS = 192; // débit élevé : évite les artefacts MP3 (grésillement)
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');
fs.mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
let seed = 20261128;
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const human = (ms) => ((rnd() * 2 - 1) * ms) / 1000;

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midiOf(n) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n);
  if (!m) throw new Error('note invalide ' + n);
  return 12 * (Number(m[3]) + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// accords : [fondamentale, tierce, quinte, (septième/sixte)]
const CHORDS = {
  C: [0, 4, 7], Dm: [2, 5, 9], Em: [4, 7, 11], F: [5, 9, 0], G: [7, 11, 2], Am: [9, 0, 4],
  G7: [7, 11, 2, 5], D7: [2, 6, 9, 0], Dm7: [2, 5, 9, 0], Em7: [4, 7, 11, 2],
  Cmaj7: [0, 4, 7, 11], Fmaj7: [5, 9, 0, 4], Am7: [9, 0, 4, 7], G6: [7, 11, 2, 4],
  Cadd9: [0, 4, 7, 2],
};

/** Tierce diatonique en dessous (gamme de do majeur, avant transposition). */
const SCALE = [0, 2, 4, 5, 7, 9, 11];
function thirdBelow(m) {
  const pc = m % 12;
  const deg = SCALE.indexOf(pc);
  if (deg < 0) return null;
  let nd = deg - 2;
  let oct = Math.floor(m / 12);
  if (nd < 0) {
    nd += 7;
    oct -= 1;
  }
  return oct * 12 + SCALE[nd];
}

// ---------------------------------------------------------------------------
// Instruments (mono → placés dans le mix stéréo)
// ---------------------------------------------------------------------------
/**
 * Corde pincée par modèle physique (Karplus-Strong étendu), pour la guitare du thème : un « bruit » de pincement
 * circule dans une ligne à retard filtrée, comme une vraie corde. Les aigus s'éteignent
 * naturellement plus vite que la fondamentale : son chaud, sans tenue ni vibrato.
 *  - t60   : temps (s) pour que la note s'éteigne
 *  - soft  : douceur du pincement (petit = doigt / pulpe, grand = ongle)
 *  - pick  : position du pincement le long de la corde (timbre)
 */
function pluck(f, { t60, soft, pick, len }) {
  const n = Math.ceil((len ?? Math.min(t60 * 1.3, 7)) * SR);
  const out = new Float32Array(n);
  // longueur de la corde : partie entière + retard fractionnaire (passe-tout) pour un accord juste
  const P = SR / f;
  let Ni = Math.floor(P - 0.5);
  let d = P - Ni - 0.5;
  if (d < 0.1) {
    Ni -= 1;
    d += 1;
  }
  const C = (1 - d) / (1 + d);
  // excitation : bruit adouci (pulpe du doigt), filtré en peigne selon la position du pincement
  const ex = new Float32Array(Ni);
  let l1 = 0;
  let l2 = 0;
  for (let i = 0; i < Ni; i++) {
    l1 += soft * (rnd() * 2 - 1 - l1);
    l2 += soft * (l1 - l2);
    ex[i] = l2;
  }
  const pd = Math.max(1, Math.round(pick * Ni));
  const buf = new Float32Array(Ni);
  let mean = 0;
  for (let i = 0; i < Ni; i++) {
    buf[i] = ex[i] - ex[(i - pd + Ni) % Ni];
    mean += buf[i];
  }
  mean /= Ni;
  let peak = 1e-9;
  for (let i = 0; i < Ni; i++) {
    buf[i] -= mean;
    peak = Math.max(peak, Math.abs(buf[i]));
  }
  for (let i = 0; i < Ni; i++) buf[i] /= peak;
  // boucle de la corde
  const rho = 10 ** (-3 / (t60 * f));
  let idx = 0;
  let prev = 0;
  let apx = 0;
  let apy = 0;
  for (let i = 0; i < n; i++) {
    const y = buf[idx];
    out[i] = y;
    const lp = 0.5 * (y + prev) * rho;
    prev = y;
    const ap = C * lp + apx - C * apy;
    apx = lp;
    apy = ap;
    buf[idx] = ap;
    if (++idx >= Ni) idx = 0;
  }
  // attaque arrondie (6 ms) et fin douce
  const atk = Math.floor(0.006 * SR);
  for (let i = 0; i < atk && i < n; i++) out[i] *= i / atk;
  const fade = Math.min(n, Math.floor(0.08 * SR));
  for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade;
  return out;
}

/** Son pincé à partiels qui décroissent (harpe et basse d'accompagnement). */
function struck(f, { partials, tau, attack = 0.004, len }) {
  const n = Math.ceil((len ?? tau * 5) * SR);
  const out = new Float32Array(n);
  const atk = Math.max(1, attack * SR);
  for (const [ratio, amp, speed] of partials) {
    const fr = f * ratio;
    // les aigus font grésiller les haut-parleurs de téléphone : pente douce + coupure à 3,5 kHz
    if (fr > 3500) continue;
    const w = (2 * Math.PI * fr) / SR;
    const k = Math.exp(-speed / (tau * SR));
    let env = amp * Math.min(1, (700 / fr) ** 0.6);
    const ph = rnd() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      out[i] += env * Math.sin(w * i + ph) * Math.min(1, i / atk);
      env *= k;
    }
  }
  // fin douce pour éviter les clics
  const fade = Math.min(n, Math.floor(0.05 * SR));
  for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade;
  return out;
}

const INSTR = {
  /** guitare classique, cordes nylon (corde pincée physique) : thème principal */
  guitar: (f) => pluck(f, { t60: 2.6, soft: 0.22, pick: 0.2 }),
  // accompagnement : attaques arrondies, harmoniques aiguës discrètes
  harpLead: (f) =>
    struck(f, { partials: [[1, 1, 1], [2, 0.2, 1.9], [3, 0.04, 2.8]], tau: 1.4, attack: 0.018 }),
  harp: (f) =>
    struck(f, { partials: [[1, 1, 1], [2, 0.2, 1.9], [3, 0.04, 2.8]], tau: 1.0, attack: 0.018 }),
  bass: (f, dur) =>
    struck(f, {
      partials: [[1, 1, 1], [2, 0.3, 1.4], [3, 0.08, 1.8]],
      tau: 2.4,
      attack: 0.025,
      len: Math.min(dur + 0.8, 10),
    }),
  /** flûte douce : enveloppe tenue + vibrato */
  flute: (f, dur) => {
    const rel = 0.3;
    const n = Math.ceil((dur + rel) * SR);
    const out = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const vib = t > 0.25 ? 1 + 0.003 * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, (t - 0.25) * 3) : 1;
      ph += (2 * Math.PI * f * vib) / SR;
      const env = Math.min(1, t / 0.09) * (t > dur ? Math.max(0, 1 - (t - dur) / rel) : 1) * (0.85 + 0.15 * Math.exp(-t * 3));
      out[i] = env * (Math.sin(ph) + 0.12 * Math.sin(2 * ph) + 0.04 * Math.sin(3 * ph));
    }
    return out;
  },
  /** nappe : 3 sinus légèrement désaccordés, attaque et relâche lentes */
  padVoice: (f, dur, cents) => {
    const rel = 1.6;
    const atk = 1.1;
    const n = Math.ceil((dur + rel) * SR);
    const out = new Float32Array(n);
    const ff = f * 2 ** (cents / 1200);
    const w = (2 * Math.PI * ff) / SR;
    const ph = rnd() * 6.28;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const env = Math.min(1, t / atk) * (t > dur ? Math.max(0, 1 - (t - dur) / rel) : 1);
      out[i] = env * (Math.sin(w * i + ph) + 0.08 * Math.sin(2 * w * i + ph));
    }
    return out;
  },
};

// ---------------------------------------------------------------------------
// Mix stéréo + réverbération (Freeverb simplifié)
// ---------------------------------------------------------------------------
class Mix {
  constructor(seconds) {
    this.L = new Float32Array(Math.ceil(seconds * SR));
    this.R = new Float32Array(this.L.length);
  }
  add(startSec, buf, gain, pan = 0.5) {
    const s = Math.round(startSec * SR);
    const gl = Math.cos((pan * Math.PI) / 2) * gain;
    const gr = Math.sin((pan * Math.PI) / 2) * gain;
    for (let i = 0; i < buf.length; i++) {
      const j = s + i;
      if (j < 0) continue;
      if (j >= this.L.length) break;
      this.L[j] += buf[i] * gl;
      this.R[j] += buf[i] * gr;
    }
  }
}

function reverb(L, R, { room = 0.84, damp = 0.55, wet = 0.42 } = {}) {
  const combT = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
  const apT = [556, 441, 341, 225];
  const make = (spread) => ({
    combs: combT.map((t) => ({ buf: new Float32Array(t + spread), i: 0, store: 0 })),
    aps: apT.map((t) => ({ buf: new Float32Array(t + spread), i: 0 })),
  });
  const cl = make(0);
  const cr = make(23);
  const run = (ch, input) => {
    let out = 0;
    for (const c of ch.combs) {
      const y = c.buf[c.i];
      c.store = y * (1 - damp) + c.store * damp;
      c.buf[c.i] = input + c.store * room;
      if (++c.i >= c.buf.length) c.i = 0;
      out += y;
    }
    for (const a of ch.aps) {
      const b = a.buf[a.i];
      a.buf[a.i] = out + b * 0.5;
      if (++a.i >= a.buf.length) a.i = 0;
      out = b - out;
    }
    return out;
  };
  for (let i = 0; i < L.length; i++) {
    const inp = (L[i] + R[i]) * 0.015;
    const rl = run(cl, inp);
    const rr = run(cr, inp);
    L[i] += (rl * 0.9 + rr * 0.1) * wet * 3;
    R[i] += (rr * 0.9 + rl * 0.1) * wet * 3;
  }
}

function master(mix, name) {
  const { L, R } = mix;
  // passe-haut (2 pôles, ~170 Hz) : retire les graves que le haut-parleur d'un téléphone
  // ne peut pas rendre et qui le font vibrer / grésiller
  for (const ch of [L, R]) {
    const a = Math.exp((-2 * Math.PI * 170) / SR);
    let x1 = 0, y1 = 0, x2 = 0, y2 = 0;
    for (let i = 0; i < ch.length; i++) {
      const x = ch[i];
      y1 = a * (y1 + x - x1);
      x1 = x;
      y2 = a * (y2 + y1 - x2);
      x2 = y1;
      ch[i] = y2;
    }
  }
  // passe-bas 4 pôles (~3,8 kHz) : retire les aigus qui font grésiller les petits haut-parleurs
  for (const ch of [L, R]) {
    const a = 1 - Math.exp((-2 * Math.PI * 3800) / SR);
    let y1 = 0;
    let y2 = 0;
    let y3 = 0;
    let y4 = 0;
    for (let i = 0; i < ch.length; i++) {
      y1 += a * (ch[i] - y1);
      y2 += a * (y1 - y2);
      y3 += a * (y2 - y3);
      y4 += a * (y3 - y4);
      ch[i] = y4;
    }
  }
  reverb(L, R);
  // fondu d'entrée / sortie
  const fi = Math.floor(0.03 * SR);
  const fo = Math.floor(2.5 * SR);
  for (let i = 0; i < fi; i++) {
    L[i] *= i / fi;
    R[i] *= i / fi;
  }
  for (let i = 0; i < fo; i++) {
    const g = i / fo;
    L[L.length - 1 - i] *= g;
    R[R.length - 1 - i] *= g;
  }
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  // normalisation propre, sans saturation (qui durcissait les attaques)
  const g = 0.7 / peak; // marge pour les amplis de téléphone qui saturent près du maximum
  const li = new Int16Array(L.length);
  const ri = new Int16Array(R.length);
  for (let i = 0; i < L.length; i++) {
    li[i] = Math.round(L[i] * g * 32767);
    ri[i] = Math.round(R[i] * g * 32767);
  }
  const enc = new Mp3Encoder(2, SR, KBPS);
  const chunks = [];
  for (let i = 0; i < li.length; i += 1152) chunks.push(enc.encodeBuffer(li.subarray(i, i + 1152), ri.subarray(i, i + 1152)));
  chunks.push(enc.flush());
  const data = Buffer.concat(chunks.map((c) => Buffer.from(c.buffer, c.byteOffset, c.length)));
  fs.writeFileSync(path.join(OUT, name), data);
  console.log(`${name.padEnd(28)} ${(L.length / SR).toFixed(0)} s  ${(data.length / 1024).toFixed(0)} Ko`);
}

// ---------------------------------------------------------------------------
// Harmonie → voix d'accompagnement
// ---------------------------------------------------------------------------
function voicing(name, T) {
  const pcs = CHORDS[name];
  if (!pcs) throw new Error('accord inconnu ' + name);
  const root = (pcs[0] + T + 120) % 12;
  let bass = 48 + root; // C3..B3
  const rel = pcs.map((p) => (p - pcs[0] + 12) % 12);
  const r = bass + 12;
  const arp = [r, r + rel[2], r + 12 + rel[1], rel[3] != null ? r + 12 + rel[3] : r + 12 + rel[2]];
  const pad = rel.slice(0, 3).map((x) => 60 + ((root + x) % 12)); // octave 4, position serrée
  const top = rel.map((x) => 84 + ((root + x) % 12));
  return { bass, arp, pad, top };
}

/** Joue un accord pendant `beats` temps à partir de `t` (secondes). */
function accompany(mix, chord, t, beats, spb, T, { arpPattern, arpStep, energy = 1 }) {
  const v = voicing(chord, T);
  const dur = beats * spb;
  // nappe stéréo
  v.pad.forEach((m) => {
    [-4, 0, 4].forEach((c, k) => mix.add(t, INSTR.padVoice(hz(m), dur, c), 0.045 * energy, [0.2, 0.5, 0.8][k]));
  });
  // basse
  mix.add(t + human(4), INSTR.bass(hz(v.bass), dur), 0.18, 0.5);
  // arpège de harpe
  const steps = Math.round(beats / arpStep);
  for (let s = 0; s < steps; s++) {
    const m = v.arp[arpPattern[s % arpPattern.length]];
    const accent = s === 0 ? 1 : 0.8;
    mix.add(t + s * arpStep * spb + human(6), INSTR.harp(hz(m)), 0.2 * accent * energy * (0.9 + rnd() * 0.2), 0.32);
  }
  return v;
}

// ---------------------------------------------------------------------------
// Berceuse « chanson » : intro → passage 1 (sobre) → passage 2 (enrichi) → accord final
// ---------------------------------------------------------------------------
function song({ file, bpm, meter, pickup = 0, transpose: T = 0, melody, chords, arp }) {
  const spb = 60 / bpm;
  const bars = chords.length;
  const passBeats = bars * meter;
  const total = melody.reduce((a, [, d]) => a + d, 0);
  if (Math.abs(total - (pickup + passBeats)) > 1e-6) throw new Error(`${file}: mélodie ${total} ≠ ${pickup + passBeats}`);

  const introBars = 2;
  const outroBeats = meter * 2;
  const seconds = (introBars * meter + 2 * passBeats + outroBeats) * spb + 6;
  const mix = new Mix(seconds);
  const first = (Array.isArray(chords[0]) ? chords[0][0][0] : chords[0]);

  // intro
  for (let b = 0; b < introBars; b++)
    accompany(mix, first, b * meter * spb, meter, spb, T, { arpPattern: arp.slow, arpStep: 1, energy: 0.8 });

  for (let pass = 0; pass < 2; pass++) {
    const start = (introBars * meter + pass * passBeats) * spb; // temps fort de la mesure 1
    // accords
    chords.forEach((c, bi) => {
      const parts = Array.isArray(c) ? c : [[c, meter]];
      let off = 0;
      parts.forEach(([name, beats]) => {
        const v = accompany(mix, name, start + (bi * meter + off) * spb, beats, spb, T, {
          arpPattern: pass === 0 ? arp.slow : arp.fast,
          arpStep: pass === 0 ? 1 : 0.5,
          energy: pass === 0 ? 0.85 : 1,
        });
        off += beats;
      });
    });
    // mélodie (+ contre-chant au 2e passage)
    let beat = -pickup;
    for (const [n, d] of melody) {
      if (n !== '-') {
        const m0 = midiOf(n);
        const t = start + beat * spb;
        const strong = Math.abs(beat % meter) < 1e-6 ? 1.12 : 1;
        mix.add(t + human(8), INSTR.guitar(hz(m0 + T)), 0.6 * strong * (0.92 + rnd() * 0.16), 0.56);
        if (pass === 1) {
          const tb = thirdBelow(m0);
          if (tb != null) mix.add(t + human(10), INSTR.flute(hz(tb + T), d * spb * 0.95), 0.16, 0.3);
        }
      }
      beat += d;
    }
  }

  // accord final : arpège roulé + dernière note du thème à la guitare
  const tEnd = (introBars * meter + 2 * passBeats) * spb;
  const v = voicing('C', T);
  v.pad.forEach((m) => [-4, 0, 4].forEach((c, k) => mix.add(tEnd, INSTR.padVoice(hz(m), outroBeats * spb, c), 0.05, [0.2, 0.5, 0.8][k])));
  mix.add(tEnd, INSTR.bass(hz(v.bass), outroBeats * spb), 0.2, 0.5);
  [...v.arp, v.arp[2] + 12].forEach((m, i) => mix.add(tEnd + i * 0.14, INSTR.harp(hz(m)), 0.22, 0.3 + i * 0.1));
  mix.add(tEnd + 0.7, INSTR.guitar(hz(v.top[0] - 12)), 0.45, 0.56);

  master(mix, file);
}

// ---------------------------------------------------------------------------
// Partitions (écrites en do majeur, transposées au rendu)
// ---------------------------------------------------------------------------
const ARP3 = { slow: [0, 1, 2], fast: [0, 1, 2, 3, 2, 1] };
const ARP4 = { slow: [0, 1, 2, 1], fast: [0, 1, 2, 1, 3, 1, 2, 1] };

// Berceuse de Brahms (Wiegenlied, 1868)
song({
  file: 'berceuse-brahms.mp3',
  bpm: 66,
  meter: 3,
  pickup: 1,
  transpose: -2,
  arp: ARP3,
  melody: [
    ['E5', 0.5], ['E5', 0.5],
    ['G5', 2], ['E5', 0.5], ['E5', 0.5],
    ['G5', 2], ['E5', 0.5], ['G5', 0.5],
    ['C6', 1], ['B5', 1.5], ['A5', 0.5],
    ['A5', 1], ['G5', 1], ['D5', 0.5], ['E5', 0.5],
    ['F5', 1], ['D5', 1], ['D5', 0.5], ['E5', 0.5],
    ['F5', 2], ['D5', 0.5], ['F5', 0.5],
    ['B5', 0.5], ['A5', 0.5], ['G5', 1], ['B5', 1],
    ['C6', 2], ['C5', 0.5], ['C5', 0.5],
    ['C6', 2], ['A5', 0.5], ['F5', 0.5],
    ['G5', 2], ['E5', 0.5], ['C5', 0.5],
    ['F5', 1], ['G5', 1], ['A5', 1],
    ['G5', 2], ['C5', 0.5], ['C5', 0.5],
    ['C6', 2], ['A5', 0.5], ['F5', 0.5],
    ['G5', 2], ['E5', 0.5], ['C5', 0.5],
    ['F5', 1.5], ['E5', 0.5], ['D5', 1],
    ['C5', 2], ['-', 1],
  ],
  chords: ['C', 'C', 'F', 'G7', 'G7', 'G7', 'G7', 'C', 'F', 'C', 'Dm7', 'C', 'F', 'C', 'G7', 'C'],
});

// Au clair de la lune (XVIIIe siècle)
{
  const A = [
    ['C5', 1], ['C5', 1], ['C5', 1], ['D5', 1],
    ['E5', 2], ['D5', 2],
    ['C5', 1], ['E5', 1], ['D5', 1], ['D5', 1],
    ['C5', 4],
  ];
  const B = [
    ['D5', 1], ['D5', 1], ['D5', 1], ['D5', 1],
    ['A4', 2], ['A4', 2],
    ['D5', 1], ['C5', 1], ['B4', 1], ['A4', 1],
    ['G4', 4],
  ];
  const cA = ['C', [['C', 2], ['G7', 2]], [['C', 2], ['G7', 2]], 'C'];
  const cB = ['G', 'D7', [['G', 2], ['D7', 2]], 'G7'];
  song({
    file: 'au-clair-de-la-lune.mp3',
    bpm: 76,
    meter: 4,
    transpose: 5,
    arp: ARP4,
    melody: [...A, ...A, ...B, ...A],
    chords: [...cA, ...cA, ...cB, ...cA],
  });
}

// Ah ! vous dirai-je, maman (1761)
{
  const A = [
    ['C5', 1], ['C5', 1], ['G5', 1], ['G5', 1],
    ['A5', 1], ['A5', 1], ['G5', 2],
    ['F5', 1], ['F5', 1], ['E5', 1], ['E5', 1],
    ['D5', 1], ['D5', 1], ['C5', 2],
  ];
  const B = [
    ['G5', 1], ['G5', 1], ['F5', 1], ['F5', 1],
    ['E5', 1], ['E5', 1], ['D5', 2],
  ];
  const cA = ['C', [['F', 2], ['C', 2]], [['F', 2], ['C', 2]], [['G7', 2], ['C', 2]]];
  const cB = [[['C', 2], ['Dm', 2]], [['C', 2], ['G', 2]]];
  song({
    file: 'ah-vous-dirai-je.mp3',
    bpm: 72,
    meter: 4,
    transpose: 2,
    arp: ARP4,
    melody: [...A, ...B, ...B, ...A],
    chords: [...cA, ...cB, ...cB, ...cA],
  });
}

// ---------------------------------------------------------------------------
// Frère Jacques : vrai canon à 3 voix
// ---------------------------------------------------------------------------
{
  const T = -3;
  const bpm = 80;
  const spb = 60 / bpm;
  const phrase = [
    ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1],
    ['E5', 1], ['F5', 1], ['G5', 2], ['E5', 1], ['F5', 1], ['G5', 2],
    ['G5', 0.5], ['A5', 0.5], ['G5', 0.5], ['F5', 0.5], ['E5', 1], ['C5', 1],
    ['G5', 0.5], ['A5', 0.5], ['G5', 0.5], ['F5', 0.5], ['E5', 1], ['C5', 1],
    ['C5', 1], ['G4', 1], ['C5', 2], ['C5', 1], ['G4', 1], ['C5', 2],
  ]; // 8 mesures
  const reps = 2;
  const introBars = 2;
  const voices = [
    { at: 0, instr: 'guitar', oct: 0, gain: 0.6, pan: 0.55 },
    { at: 2, instr: 'harp', oct: -12, gain: 0.4, pan: 0.25 },
    { at: 4, instr: 'harpLead', oct: 12, gain: 0.22, pan: 0.82 },
  ];
  const totalBars = introBars + 4 + 8 * reps;
  const mix = new Mix((totalBars * 4 + 8) * spb + 6);
  // accompagnement : pédale de do, alternance I / V
  for (let b = 0; b < totalBars; b++) {
    const chord = b >= introBars && b % 2 === 1 ? 'Cadd9' : 'C';
    accompany(mix, chord, b * 4 * spb, 4, spb, T, {
      arpPattern: b < introBars + 4 ? ARP4.slow : ARP4.fast,
      arpStep: b < introBars + 4 ? 1 : 0.5,
      energy: b < introBars ? 0.7 : 0.8,
    });
  }
  voices.forEach((v) => {
    let beat = (introBars + v.at) * 4;
    for (let r = 0; r < reps; r++)
      for (const [n, d] of phrase) {
        const m = midiOf(n) + T + v.oct;
        mix.add(beat * spb + human(8), INSTR[v.instr](hz(m), d * spb), v.gain * (0.92 + rnd() * 0.16), v.pan);
        beat += d;
      }
  });
  const tEnd = totalBars * 4 * spb;
  const fv = voicing('C', T);
  fv.pad.forEach((m) => [-4, 0, 4].forEach((c, k) => mix.add(tEnd, INSTR.padVoice(hz(m), 8 * spb, c), 0.05, [0.2, 0.5, 0.8][k])));
  mix.add(tEnd, INSTR.bass(hz(fv.bass), 8 * spb), 0.2, 0.5);
  [...fv.arp, fv.arp[2] + 12].forEach((m, i) => mix.add(tEnd + i * 0.14, INSTR.harp(hz(m)), 0.22, 0.3 + i * 0.1));
  master(mix, 'frere-jacques.mp3');
}

// ---------------------------------------------------------------------------
// Rêverie : ambiance lente, nappes + arpèges de harpe, thème pentatonique à la guitare
// ---------------------------------------------------------------------------
{
  const T = -3;
  const bpm = 58;
  const spb = 60 / bpm;
  const prog = ['Cmaj7', 'Am7', 'Fmaj7', 'G6', 'Cmaj7', 'Em7', 'Fmaj7', 'G6'];
  const barsPer = 2;
  const totalBeats = prog.length * barsPer * 4;
  const mix = new Mix((totalBeats + 8) * spb + 8);
  const PENTA = [0, 2, 4, 7, 9];
  prog.forEach((c, i) => {
    const t = i * barsPer * 4 * spb;
    accompany(mix, c, t, barsPer * 4, spb, T, { arpPattern: [0, 1, 2, 3, 2, 1, 2, 1], arpStep: 1, energy: 0.75 });
    // thème : notes de guitare dans la gamme pentatonique, placement libre
    for (let b = 0; b < barsPer * 4; b++) {
      if (rnd() < 0.42) {
        const pc = PENTA[Math.floor(rnd() * PENTA.length)];
        const m = 72 + (rnd() < 0.3 ? 12 : 0) + pc + T;
        const off = rnd() < 0.5 ? 0 : 0.5;
        mix.add(t + (b + off) * spb + human(20), INSTR.guitar(hz(m)), 0.24 + rnd() * 0.1, 0.25 + rnd() * 0.5);
      }
    }
  });
  const tEnd = totalBeats * spb;
  const fv = voicing('Cmaj7', T);
  fv.pad.forEach((m) => [-4, 0, 4].forEach((c, k) => mix.add(tEnd, INSTR.padVoice(hz(m), 8 * spb, c), 0.05, [0.2, 0.5, 0.8][k])));
  mix.add(tEnd, INSTR.bass(hz(fv.bass), 8 * spb), 0.18, 0.5);
  master(mix, 'reverie.mp3');
}
