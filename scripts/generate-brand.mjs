// Génère l'identité Tribukit à partir d'une seule source :
//  - assets/brand/*.svg + *.png : symbole, icône, logos avec le nom (horizontal / vertical, clair / sombre),
//    nom seul, monochrome, visuels Play Store ;
//  - assets/*.png : icônes de l'appli (adaptative Android, à thème, notification), écran de démarrage, favicon.
// Le nom est dessiné en contours (police Nunito Black de l'appli) : aucun fichier ne dépend d'une police installée.
// Usage : node scripts/generate-brand.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { Resvg } from '@resvg/resvg-js';
import opentype from 'opentype.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'assets');
const BRAND = path.join(ASSETS, 'brand');
fs.mkdirSync(BRAND, { recursive: true });

// ---------- couleurs ----------
const CREAM = '#FFF3E6';
const PLUM = '#2E1F2B';
const NIGHT = '#1F1626';
const BRAND_A = '#FFA25A';
const BRAND_B = '#FF6A88';

const LIGHT = {
  inside: '#E9C6B3', insideOp: 1, glow: '#FFE7A0', glowOp: 0.7, moon: '#5B3F9E', spark: '#FFB547',
  glass: '#FFE3A3', sand: '#FF8F5A', bars: '#4B2E58', pad: '#8E6FE8', padDots: '#FFFFFF',
  cal: '#FFFFFF', calLine: '#F1D3C4', calHead: '#FF7A6B', rings: '#4B2E58', calDot: '#FFC9BF',
  box: 'url(#{p}box)', rim: '#D9466A', rimOp: 0.35, latch: '#FFFFFF',
};
const DARK = {
  ...LIGHT,
  inside: '#5A4560', glowOp: 0.22, moon: '#C4B5FF', bars: '#FFB547', rings: '#FFB547', calLine: '#FFFFFF',
};
// Monochrome : blanc = visible, noir = découpé (utilisé comme masque).
const MONO = {
  inside: '#FFFFFF', insideOp: 0.45, glow: '#000000', glowOp: 0, moon: '#FFFFFF', spark: '#FFFFFF',
  glass: '#FFFFFF', sand: '#000000', bars: '#FFFFFF', pad: '#FFFFFF', padDots: '#000000',
  cal: '#FFFFFF', calLine: '#FFFFFF', calHead: '#000000', rings: '#FFFFFF', calDot: '#000000',
  box: '#FFFFFF', rim: '#000000', rimOp: 0, latch: '#000000',
};

// ---------- le symbole : la boîte à outils ouverte (repère 0..100) ----------
const SPARK = 'M0 -3.2 L0.85 -0.85 L3.2 0 L0.85 0.85 L0 3.2 L-0.85 0.85 L-3.2 0 L-0.85 -0.85 Z';

/** Symbole en couleurs `c`. `p` préfixe les identifiants (plusieurs symboles par fichier). */
function symbol(c, p, { halos = false } = {}) {
  const box = c.box.replace('{p}', p);
  const defs = `
    <linearGradient id="${p}box" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BRAND_A}"/><stop offset="1" stop-color="${BRAND_B}"/></linearGradient>
    <mask id="${p}lune" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
      <rect width="100" height="100" fill="#fff"/><circle cx="79" cy="22.5" r="8" fill="#000"/>
    </mask>
    <filter id="${p}halo" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.6"/></filter>
    <g id="${p}sablier" transform="translate(24 45) rotate(-14) scale(1.2)">
      <path d="M-5.6 -11 L5.6 -11 L0 -0.6 Z M0 0.6 L5.6 11 L-5.6 11 Z" fill="${c.glass}" stroke="${c.glass}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-2.8 -6 L2.8 -6 L0 -1.6 Z" fill="${c.sand}"/>
      <path d="M0 4.6 L4.2 10.4 L-4.2 10.4 Z" fill="${c.sand}"/>
      <rect x="-8" y="-15" width="16" height="3.6" rx="1.8" fill="${c.bars}"/>
      <rect x="-8" y="11.4" width="16" height="3.6" rx="1.8" fill="${c.bars}"/>
    </g>
    <g id="${p}manette" transform="translate(69 52) rotate(16) scale(1.15)">
      <path d="M-9 -6.5 L9 -6.5 Q12.5 -6.5 13.2 -3 L14.6 4.6 Q15.4 9 11.6 9 Q9.4 9 8 6 L6.6 3.5 L-6.6 3.5 L-8 6 Q-9.4 9 -11.6 9 Q-15.4 9 -14.6 4.6 L-13.2 -3 Q-12.5 -6.5 -9 -6.5 Z" fill="${c.pad}"/>
      <path d="M-8.4 -2.1 h4.8 v1.9 h-4.8 Z M-6.95 -3.55 h1.9 v4.8 h-1.9 Z" fill="${c.padDots}"/>
      <circle cx="5.2" cy="-2.6" r="1.35" fill="${c.padDots}"/>
      <circle cx="8" cy="-0.1" r="1.35" fill="${c.padDots}"/>
    </g>
    <g id="${p}agenda" transform="translate(45 45) rotate(-4) scale(1.15)">
      <rect x="-10" y="-11" width="20" height="26" rx="3.5" fill="${c.cal}" stroke="${c.calLine}" stroke-width="0.7"/>
      <path d="M-10 -7.5 A3.5 3.5 0 0 1 -6.5 -11 L6.5 -11 A3.5 3.5 0 0 1 10 -7.5 L10 -4 L-10 -4 Z" fill="${c.calHead}"/>
      <rect x="-6.3" y="-14" width="2.6" height="6" rx="1.3" fill="${c.rings}"/>
      <rect x="3.7" y="-14" width="2.6" height="6" rx="1.3" fill="${c.rings}"/>
      <circle cx="-5" cy="1" r="1.6" fill="${c.calDot}"/><circle cx="0" cy="1" r="1.6" fill="${c.calDot}"/><circle cx="5" cy="1" r="1.6" fill="${c.calDot}"/>
      <circle cx="-5" cy="7" r="1.6" fill="${c.calDot}"/><circle cx="0" cy="7" r="2.1" fill="${c.calHead}"/><circle cx="5" cy="7" r="1.6" fill="${c.calDot}"/>
    </g>
    <g id="${p}boite">
      <rect x="11" y="62" width="78" height="26" rx="6" fill="${box}"/>
      <rect x="11" y="62" width="78" height="6.5" rx="3" fill="${c.rim}" opacity="${c.rimOp}"/>
      <rect x="43.5" y="65" width="13" height="8.5" rx="2.4" fill="${c.latch}"/>
    </g>`;
  // halo noir dilaté sous un objet : sépare les objets qui se chevauchent dans la version monochrome
  const halo = (id) => (halos ? `<use href="#${p}${id}" filter="url(#${p}halo)"/>` : '');
  const body = `
    <rect x="16" y="56" width="68" height="10" rx="3" fill="${c.inside}" opacity="${c.insideOp}"/>
    <circle cx="74" cy="27" r="14" fill="${c.glow}" opacity="${c.glowOp}"/>
    <circle cx="74" cy="27" r="9.5" fill="${c.moon}" mask="url(#${p}lune)"/>
    <path d="${SPARK}" transform="translate(55 16)" fill="${c.spark}"/>
    <path d="${SPARK}" transform="translate(37 17) scale(.75)" fill="${c.spark}"/>
    <use href="#${p}sablier"/>
    ${halo('manette')}<use href="#${p}manette"/>
    ${halo('agenda')}<use href="#${p}agenda"/>
    ${halo('boite')}<use href="#${p}boite"/>`;
  return { defs, body };
}

/** Silhouette d'une seule couleur (masque du symbole monochrome). */
function monoSymbol(p, color) {
  const s = symbol(MONO, `${p}m`, { halos: true });
  return {
    defs: `${s.defs}<mask id="${p}mono" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">${s.body}</mask>`,
    body: `<rect width="100" height="100" fill="${color}" mask="url(#${p}mono)"/>`,
  };
}

/** Place un symbole (repère 0..100) mis à l'échelle `scale` autour de son centre, dans un carré de `size`. */
const place = (body, size, scale = 1, dx = 0, dy = 0) =>
  `<g transform="translate(${dx + size / 2} ${dy + size / 2}) scale(${(size / 100) * scale}) translate(-50 -50)">${body}</g>`;

// ---------- le nom, en contours ----------
const FONTS = path.join(ROOT, 'node_modules/@expo-google-fonts/nunito');
function loadFont(file) {
  const b = fs.readFileSync(path.join(FONTS, file));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
}
const BLACK = loadFont('900Black/Nunito_900Black.ttf');
const EXTRABOLD = loadFont('800ExtraBold/Nunito_800ExtraBold.ttf');

// Mise en page lettre à lettre (avec crénage) : le moteur de mise en forme d'opentype.js
// ne gère pas toutes les tables de Nunito.
function layout(font, text, x, baseline, size) {
  const glyphs = [...text].map((ch) => font.charToGlyph(ch));
  const scale = size / font.unitsPerEm;
  const path = new opentype.Path();
  let cursor = x;
  glyphs.forEach((g, i) => {
    path.extend(g.getPath(cursor, baseline, size));
    cursor += g.advanceWidth * scale;
    if (i < glyphs.length - 1) cursor += font.getKerningValue(g, glyphs[i + 1]) * scale;
  });
  return { path, advance: cursor - x };
}
const advance = (font, text, size) => layout(font, text, 0, 0, size).advance;

// Sérialisation maison : l'arrondi de Path.toPathData() d'opentype.js produit parfois « NaN ».
function pathData(path) {
  const n = (v) => (Math.round(v * 100) / 100).toString();
  return path.commands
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

/** « Tribu » + « kit » (en dégradé) à partir de (x, ligne de base), taille `size`. */
function wordmark(x, baseline, size, tribuColor, p) {
  const tribu = layout(BLACK, 'Tribu', x, baseline, size);
  const kit = layout(BLACK, 'kit', x + tribu.advance, baseline, size);
  const a = tribu.path.getBoundingBox();
  const b = kit.path.getBoundingBox();
  return {
    defs: `<linearGradient id="${p}kit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BRAND_A}"/><stop offset="1" stop-color="${BRAND_B}"/></linearGradient>`,
    body: `<path d="${pathData(tribu.path)}" fill="${tribuColor}"/><path d="${pathData(kit.path)}" fill="url(#${p}kit)"/>`,
    box: { x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1), x2: Math.max(a.x2, b.x2), y2: Math.max(a.y2, b.y2) },
  };
}
function textPath(font, text, x, baseline, size, color) {
  return `<path d="${pathData(layout(font, text, x, baseline, size).path)}" fill="${color}"/>`;
}

// Emprise réelle du symbole dans son repère 0..100 (pour cadrer les logos au plus juste).
const SYM = { x1: 9, y1: 11, x2: 89, y2: 88 };

// ---------- assemblage ----------
const svgDoc = (vb, w, h, defs, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">\n  <title>${title}</title>\n  <defs>${defs}\n  </defs>${body}\n</svg>\n`;
const r2 = (n) => Math.round(n * 100) / 100;
function framed(content, box, pad, title) {
  const x = box.x1 - pad, y = box.y1 - pad, w = box.x2 - box.x1 + 2 * pad, h = box.y2 - box.y1 + 2 * pad;
  return svgDoc(`${r2(x)} ${r2(y)} ${r2(w)} ${r2(h)}`, r2(w * 4), r2(h * 4), content.defs, content.body, title);
}
const union = (a, b) => ({ x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1), x2: Math.max(a.x2, b.x2), y2: Math.max(a.y2, b.y2) });

function logoHorizontal(dark) {
  const s = symbol(dark ? DARK : LIGHT, 'h');
  const w = wordmark(98, 66, 46, dark ? '#FFFFFF' : PLUM, 'h');
  return framed({ defs: s.defs + w.defs, body: s.body + w.body }, union(SYM, w.box), 6, 'Tribukit');
}
function logoVertical(dark) {
  const s = symbol(dark ? DARK : LIGHT, 'v');
  const size = 30;
  const width = advance(BLACK, 'Tribukit', size);
  const w = wordmark(50 - width / 2, 118, size, dark ? '#FFFFFF' : PLUM, 'v');
  return framed({ defs: s.defs + w.defs, body: s.body + w.body }, union(SYM, w.box), 6, 'Tribukit');
}
function nameOnly(dark) {
  const w = wordmark(0, 0, 100, dark ? '#FFFFFF' : PLUM, 'n');
  return framed(w, w.box, 8, 'Tribukit');
}
function symbolOnly(dark) {
  return framed(symbol(dark ? DARK : LIGHT, 's'), SYM, 4, 'Tribukit');
}
function monochrome(color) {
  return framed(monoSymbol('m', color), SYM, 4, 'Tribukit');
}
/** Icône : carré crème (arrondi ou non) + symbole. */
function icon({ rounded = true, scale = 0.84 } = {}) {
  const s = symbol(LIGHT, 'i');
  const bg = `<rect width="100" height="100" ${rounded ? 'rx="22"' : ''} fill="${CREAM}"/>`;
  return svgDoc('0 0 100 100', 1024, 1024, s.defs, bg + place(s.body, 100, scale), 'Tribukit');
}
/** Bannière Play Store 1024 × 500, avec le slogan dans la langue de la fiche. */
function featureGraphic(slogan) {
  const s = symbol(LIGHT, 'f');
  const size = 92;
  // Centrage sur le plus large du nom et du slogan ; le slogan rétrécit s'il sortirait des marges.
  let sloganSize = 34;
  while (sloganSize > 24 && 230 + 26 + advance(EXTRABOLD, slogan, sloganSize) > 1024 - 2 * 60) sloganSize -= 1;
  const total = 230 + 24 + Math.max(advance(BLACK, 'Tribukit', size), 2 + advance(EXTRABOLD, slogan, sloganSize));
  const x0 = (1024 - total) / 2;
  const w = wordmark(x0 + 230 + 24, 262, size, PLUM, 'f');
  const tagline = textPath(EXTRABOLD, slogan, x0 + 230 + 26, 322, sloganSize, '#5C4A57');
  const blobs = `<circle cx="80" cy="40" r="170" fill="${BRAND_A}" opacity="0.12"/><circle cx="980" cy="470" r="210" fill="${BRAND_B}" opacity="0.10"/>`;
  const body = `<rect width="1024" height="500" fill="${CREAM}"/>${blobs}${place(s.body, 230, 1, x0, 135)}${w.body}${tagline}`;
  return svgDoc('0 0 1024 500', 1024, 500, s.defs + w.defs, body, 'Tribukit');
}

// ---------- écriture ----------
function png(svg, file, width, { opaque = false } = {}) {
  const img = new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { loadSystemFonts: false } }).render();
  fs.writeFileSync(file, opaque ? rgbPng(img.pixels, img.width, img.height) : img.asPng());
  console.log(path.relative(ROOT, file));
}

// PNG RVB sans canal alpha : Google Play refuse la transparence pour l'image de présentation.
const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function pngChunk(type, data) {
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  let c = 0xffffffff;
  for (const b of td) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  const head = Buffer.alloc(4);
  head.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE((c ^ 0xffffffff) >>> 0);
  return Buffer.concat([head, td, crc]);
}
function rgbPng(rgba, w, h) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const s = (y * w + x) * 4;
      const d = y * (w * 3 + 1) + 1 + x * 3;
      raw[d] = rgba[s];
      raw[d + 1] = rgba[s + 1];
      raw[d + 2] = rgba[s + 2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // 8 bits par canal
  ihdr[9] = 2; // RVB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}
function brand(name, svg, width = 1024) {
  fs.writeFileSync(path.join(BRAND, `${name}.svg`), svg);
  console.log(`assets/brand/${name}.svg`);
  png(svg, path.join(BRAND, `${name}.png`), width);
}

// Jeu de logos
brand('tribukit-symbole', symbolOnly(false));
brand('tribukit-symbole-sombre', symbolOnly(true));
brand('tribukit-icone', icon());
brand('tribukit-logo-horizontal', logoHorizontal(false), 1600);
brand('tribukit-logo-horizontal-sombre', logoHorizontal(true), 1600);
brand('tribukit-logo-vertical', logoVertical(false));
brand('tribukit-logo-vertical-sombre', logoVertical(true));
brand('tribukit-nom', nameOnly(false), 1600);
brand('tribukit-nom-sombre', nameOnly(true), 1600);
brand('tribukit-monochrome', monochrome(PLUM));
brand('tribukit-monochrome-blanc', monochrome('#FFFFFF'));
// Play Store
png(icon({ rounded: false }), path.join(BRAND, 'play-store-icone-512.png'), 512);
for (const [suffix, slogan] of [
  ['', 'Les petits outils de la famille'],
  ['-es', 'Las pequeñas herramientas de la familia'],
]) {
  const banner = featureGraphic(slogan);
  fs.writeFileSync(path.join(BRAND, `play-store-banniere${suffix}.svg`), banner);
  png(banner, path.join(BRAND, `play-store-banniere${suffix}-1024x500.png`), 1024, { opaque: true });
}

// Icônes de l'appli
const square = (body, defs = '') => svgDoc('0 0 100 100', 100, 100, defs, body, 'Tribukit');
const color = symbol(LIGHT, 'a');
const mono = monoSymbol('a', '#FFFFFF');
png(icon({ rounded: false }), path.join(ASSETS, 'icon.png'), 1024);
// Adaptative : le symbole tient dans le cercle sûr (66 dp sur 108)
png(square(`<rect width="100" height="100" fill="${CREAM}"/>`), path.join(ASSETS, 'android-icon-background.png'), 512);
png(square(place(color.body, 100, 0.6), color.defs), path.join(ASSETS, 'android-icon-foreground.png'), 512);
png(square(place(mono.body, 100, 0.6), mono.defs), path.join(ASSETS, 'android-icon-monochrome.png'), 432);
png(square(place(mono.body, 100, 1.08), mono.defs), path.join(ASSETS, 'notification-icon.png'), 96);
// Écran de démarrage : logo vertical sur fond crème
png(logoVertical(false), path.join(ASSETS, 'splash-icon.png'), 1024);
png(icon(), path.join(ASSETS, 'favicon.png'), 48);
