/* eslint-disable */
// Génère les effets sonores des jeux et du sablier par synthèse (aucune licence tierce).
// Usage : node scripts/generate-sounds.js
const fs = require('fs');
const path = require('path');

const SR = 22050;
const OUT = path.join(__dirname, '..', 'assets', 'sounds');
fs.mkdirSync(OUT, { recursive: true });

// PRNG déterministe pour des fichiers reproductibles
let seed = 1234567;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

function writeWav(name, samples) {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.89 / peak : 1;
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(s * gain * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(1, 22); // mono
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT, name), Buffer.concat([h, data]));
  console.log(`${name}  ${(samples.length / SR).toFixed(1)}s  ${((44 + data.length) / 1024).toFixed(0)} Ko`);
}

const N = (sec) => Math.floor(sec * SR);

// Les berceuses arrangées sont dans scripts/generate-music.mjs

// ---------- effets ----------
{
  // ding : cloche
  const out = new Array(N(2)).fill(0).map((_, i) => {
    const x = i / SR;
    return [
      [880, 1, 2],
      [1760, 0.5, 3],
      [2637, 0.3, 4.5],
      [3520, 0.15, 6],
    ].reduce((a, [f, g, d]) => a + g * Math.exp(-x * d) * Math.sin(2 * Math.PI * f * x), 0);
  });
  writeWav('ding.wav', out);
}
{
  // buzz : fin de tour
  writeWav(
    'buzz.wav',
    new Array(N(0.6)).fill(0).map((_, i) => {
      const x = i / SR;
      const sq = Math.sign(Math.sin(2 * Math.PI * 140 * x)) + 0.5 * Math.sign(Math.sin(2 * Math.PI * 211 * x));
      return sq * Math.min(1, (0.6 - x) * 20) * 0.6;
    }),
  );
}
{
  // tick : petit clic positif (bonne réponse)
  writeWav(
    'tick.wav',
    new Array(N(0.25)).fill(0).map((_, i) => {
      const x = i / SR;
      const f = x < 0.08 ? 1318 : 1760;
      return Math.exp(-((x % 0.08) * 30)) * Math.sin(2 * Math.PI * f * x);
    }),
  );
}
