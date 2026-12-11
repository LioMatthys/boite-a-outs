# Marque Tribukit

Couleurs, typographie et logos de Tribukit, pour l'appli, le site et les visuels (Play Store, réseaux, presse).
Planche complète : [assets/brand/palette.png](../assets/brand/palette.png).

## Source unique

Toutes les couleurs viennent de [src/brand/palette.ts](../src/brand/palette.ts). Rien d'autre ne définit une couleur de marque :

| Usage | Fichier | Comment |
|---|---|---|
| Appli | `src/theme.ts` | importe la palette (`colors`, `gradients`) |
| Site | `site/assets/tribukit.css` | généré, variables `--tk-…` |
| Logos, icônes, bannières, planche | `assets/brand/`, `assets/`, `site/assets/` | générés |

Pour changer une couleur : modifier `palette.ts`, lancer `npm run brand`, puis vérifier la planche et l'appli. Ne jamais retoucher un fichier généré à la main.

## Couleurs

**Marque** : un coucher de soleil, du soleil au rose.

- `soleil` #FFA25A, `corail` #FF7A6B, `rose` #FF6A88 : le dégradé de marque, les halos et les décors.
- `framboise` #C93D5B : l'accent lisible (liens, focus, texte mis en avant).
- `prune` #2E1F2B : le texte et le nom « Tribu ».
- `aubergine`, `nuit`, `lavande` : le soir et la veilleuse.
- `miel`, `creme` : les étoiles et le fond de l'icône.

**Dégradés** (toujours à 135°, du haut gauche vers le bas droit) :

- `marque` (soleil → rose) : logo, en-têtes, grandes surfaces décoratives.
- `marqueDouce` : fonds et halos pâles.
- `action` (#E85D4A → #D6457E) : boutons principaux avec texte blanc.
- `nuit` : veilleuse et écrans du soir.

**Neutres** : `clair` (appli et site) et `sombre` (site, quand le téléphone est en thème sombre). L'appli n'a pas de thème sombre pour l'instant.

**États** : `succes` et `danger` pour les pastilles et icônes ; `texteSucces` et `texteDanger` pour le texte.

**Personnes** : 8 couleurs pour les enfants, les joueurs et les cases de la roue, attribuées dans cet ordre.

**Outils** : un dégradé par outil, pour l'en-tête de son écran et sa tuile d'accueil.

## Contraste (WCAG AA)

Texte courant : 4,5:1 minimum. Grand texte (24 px, ou 19 px en gras) : 3:1.

- **Texte blanc** : sur `nuit`, `framboise`, `aubergine`, `prune`, `texteSucces` et `texteDanger`, à toutes les tailles. Sur le dégradé `action` (3,5:1 à 4,2:1), seulement en grand texte : les boutons en gras de 19 px et plus. **Jamais** sur `soleil`, `corail`, `rose`, `miel` ni sur le dégradé `marque` (2:1 à 2,7:1).
- **Texte sur fond clair** : `texte`, `texteDoux`, `texteDiscret` (4,9:1, le minimum pour du texte) ou `accent`. Pas de vert `succes` en texte (3:1) : utiliser `texteSucces`.
- **Thème sombre** : les textes de `sombre` dépassent tous 7:1 sur son fond.

`npm run brand` affiche un avertissement si une couleur de texte de la palette passe sous 4,5:1.

À reprendre dans l'appli : plusieurs boutons posent encore du texte blanc sur le dégradé `marque`. Ils devraient passer sur `gradients.action`.

## Typographie

Une seule famille, **Nunito** (licence SIL OFL, fournie avec la police dans `site/assets/fonts/OFL.txt`) :

| Graisse | Usage |
|---|---|
| Black 900 | logo, grands titres de l'appli |
| ExtraBold 800 | boutons, titres de cartes, pastilles |
| Bold 700 | titres du site, intertitres |
| SemiBold 600 | texte courant |

Le site héberge la police lui-même (`site/assets/fonts/`), sans appel à Google Fonts.

## Logo

- **Symbole** : la boîte à outils ouverte (sablier, calendrier, manette, lune).
- **Nom** : « Tribu » en prune, « kit » en dégradé de marque, Nunito Black.
- **Variantes** : horizontal (sites, en-têtes), vertical (écran de démarrage, affiches), symbole seul (petites tailles), icône (symbole sur carré crème arrondi), monochrome prune ou blanc (impression, tampon, fond photo).
- Les variantes `-sombre` sont pour les fonds sombres : le nom passe en clair.
- Laisser autour du logo une marge d'au moins la hauteur du « T ». Ne pas le déformer, le recolorer, l'ombrer ni le poser sur une photo chargée (prendre alors la version monochrome blanche).

## Fichiers générés

`npm run brand` (script [scripts/generate-brand.mjs](../scripts/generate-brand.mjs)) écrit :

- `assets/brand/` : logos et variantes en SVG + PNG, icône Play Store 512 px, bannières Play Store FR et ES (1024 × 500), planche `palette.svg` / `palette.png`.
- `assets/` : icône de l'appli, icône adaptative Android (fond, premier plan, monochrome), icône de notification, écran de démarrage, favicon.
- `site/assets/` : le kit du site, publié sur la branche `gh-pages` :
  - `tribukit.css` : polices et variables `--tk-…`, thèmes clair et sombre, dont un dégradé par outil (`--tk-outil-agenda`, `--tk-outil-veilleuse`…) et les couleurs des enfants (`--tk-personne-1` à `-8`) ;
  - `fonts/` : Nunito 600 à 900 et sa licence ;
  - `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` (180 px, carré opaque), `icone-512.png` ;
  - `tribukit-logo-horizontal(-sombre).svg`, `tribukit-symbole.svg` ;
  - `partage-fr.png`, `partage-es.png` : images de partage (Open Graph, 1200 × 630).

## Utiliser le kit sur une page du site

```html
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/tribukit.css">
<meta property="og:image" content="https://<domaine>/assets/partage-fr.png">
```

```css
body { background: var(--tk-fond); color: var(--tk-texte); font: 600 16px/1.5 var(--tk-police); }
.bouton { background: var(--tk-degrade-action); color: #fff; font-weight: 800; }
a { color: var(--tk-accent); }
```

Adapter les chemins à l'emplacement de la page (la page testeurs utilise `../assets/`). La page d'accueil du site, `site/index.html`, sert d'exemple complet : textes en français et en espagnol, pastilles d'outils, maquette de téléphone. L'URL de `og:image` doit être absolue.
