// Génère src/brand/grabuge.ts : les tracés de l'intro Grabuge Studio jouée à l'ouverture de l'appli.
// Source : le kit de marque Grabuge Studio, identité « Éclat » (animation 05 Animations/grabuge-explosion-rose.html).
//  - l'étoile du symbole (points repris tels quels de l'animation) ;
//  - le « g » blanc de l'étoile, le nom « grabuge » lettre par lettre et « STUDIO », en contours
//    (Bricolage Grotesque ExtraBold et Medium, copiées dans assets/grabuge/, licence SIL OFL) :
//    l'appli n'embarque pas la police, et chaque lettre peut tomber séparément.
// Mesures = mise en page mobile de l'animation : nom en 64 px (interligne 0,9, approche -0,03 em),
// « studio » en 16 px (capitales, approche 0,42 em), symbole dessiné dans un carré de 210.
// Usage : node scripts/generate-grabuge.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'brand', 'grabuge.ts');

function loadFont(file) {
  const b = fs.readFileSync(path.join(ROOT, 'assets', 'grabuge', file));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
}
const EXTRABOLD = loadFont('bricolage-grotesque-800.woff');
const MEDIUM = loadFont('bricolage-grotesque-500.woff');

// Sérialisation maison (comme generate-brand.mjs) : l'arrondi de Path.toPathData() produit parfois « NaN ».
function pathData(p) {
  const n = (v) => (Math.round(v * 100) / 100).toString();
  return p.commands
    .map((c) => {
      switch (c.type) {
        case 'M': case 'L': return `${c.type}${n(c.x)} ${n(c.y)}`;
        case 'Q': return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
        case 'C': return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
        default: return 'Z';
      }
    })
    .join('');
}
const round = (v) => Math.round(v * 100) / 100;

/**
 * Position de la ligne de base dans une boîte de hauteur `lineHeight`, comme le navigateur :
 * hauteur du texte = ascendante + descendante (tables typo, USE_TYPO_METRICS), interligne réparti dessus et dessous.
 */
function baselineInBox(font, size, lineHeight) {
  const os2 = font.tables.os2;
  const ascent = (os2.sTypoAscender / font.unitsPerEm) * size;
  const descent = (-os2.sTypoDescender / font.unitsPerEm) * size;
  return (lineHeight - ascent - descent) / 2 + ascent;
}

// ---------- l'étoile, centrée sur son point d'ancrage (100, 100) ----------
const STAR_KIT =
  '96.3,12.3 116.8,49.7 149.5,24.4 140.3,56.8 178.3,53.2 151.7,87.0 195.2,111.9 152.0,118.3 171.6,166.0 130.2,149.0 114.8,185.3 95.2,155.8 82.6,185.7 68.2,154.9 34.6,166.1 47.2,122.0 14.0,111.4 45.2,98.0 18.8,58.6 52.8,62.6 50.7,25.2 86.8,39.6';
const star = STAR_KIT.split(' ')
  .map((pt) => pt.split(',').map((v) => round(Number(v) - 100)).join(','))
  .join(' ');

// ---------- le « g » de l'étoile : 92 unités, centré en x = 100, ligne de base y = 122, ancré en (100, 96) ----------
const gGlyph = EXTRABOLD.charToGlyph('g');
const gSize = 92;
const markG = pathData(gGlyph.getPath((-gGlyph.advanceWidth / EXTRABOLD.unitsPerEm) * gSize / 2, 122 - 96, gSize));

// ---------- « grabuge » : une boîte par lettre (chasse + approche), tracé centré sur sa boîte ----------
const NAME_SIZE = 64;
const NAME_LINE = round(NAME_SIZE * 0.9);
const nameBaseline = baselineInBox(EXTRABOLD, NAME_SIZE, NAME_LINE) - NAME_LINE / 2;
let cursor = 0;
const letters = [...'grabuge'].map((ch) => {
  const g = EXTRABOLD.charToGlyph(ch);
  const w = (g.advanceWidth / EXTRABOLD.unitsPerEm) * NAME_SIZE - 0.03 * NAME_SIZE;
  const letter = { d: pathData(g.getPath(-w / 2, nameBaseline, NAME_SIZE)), x: round(cursor), w: round(w) };
  cursor += w;
  return letter;
});
const nameWidth = round(cursor);

// ---------- « STUDIO » : un seul tracé centré sur sa boîte (l'approche suit aussi la dernière lettre) ----------
const STUDIO_SIZE = 16;
const STUDIO_LINE = round(STUDIO_SIZE * 1.2); // interligne « normal » = ascendante + descendante
const studioGlyphs = [...'STUDIO'].map((ch) => MEDIUM.charToGlyph(ch));
const studioAdvances = studioGlyphs.map((g) => (g.advanceWidth / MEDIUM.unitsPerEm) * STUDIO_SIZE + 0.42 * STUDIO_SIZE);
const studioWidth = studioAdvances.reduce((a, b) => a + b, 0);
const studioPath = new opentype.Path();
let x = -studioWidth / 2;
studioGlyphs.forEach((g, i) => {
  studioPath.extend(g.getPath(x, baselineInBox(MEDIUM, STUDIO_SIZE, STUDIO_LINE) - STUDIO_LINE / 2, STUDIO_SIZE));
  x += studioAdvances[i];
});

const out = `// Généré par scripts/generate-grabuge.mjs : ne pas modifier à la main.
// Tracés de l'intro Grabuge Studio (identité « Éclat ») ; le minutage est dans grabugeIntro.ts.

/** Étoile du symbole, points relatifs à son centre de rotation (repère du symbole : carré de 210). */
export const STAR = '${star}';

/** « g » blanc de l'étoile, relatif à son point d'ancrage (100, 96) du symbole. */
export const MARK_G = '${markG}';

/**
 * « grabuge » en Bricolage Grotesque ExtraBold ${NAME_SIZE} px, lettre par lettre :
 * \`x\` = bord gauche de la boîte de la lettre, \`w\` = sa largeur ; le tracé est centré sur la boîte.
 */
export const NAME = {
  lineHeight: ${NAME_LINE},
  width: ${nameWidth},
  letters: [
${letters.map((l) => `    { x: ${l.x}, w: ${l.w}, d: '${l.d}' },`).join('\n')}
  ],
};

/** « STUDIO » en Bricolage Grotesque Medium ${STUDIO_SIZE} px, capitales espacées ; tracé centré sur sa boîte. */
export const STUDIO = {
  lineHeight: ${STUDIO_LINE},
  width: ${round(studioWidth)},
  d: '${pathData(studioPath)}',
};
`;
fs.writeFileSync(OUT, out);
console.log(`${path.relative(ROOT, OUT)} : ${(out.length / 1024).toFixed(1)} Ko, nom ${nameWidth} px, studio ${round(studioWidth)} px`);
