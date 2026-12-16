<p align="center"><img src="assets/brand/tribukit-logo-vertical.png" alt="Tribukit" width="220"></p>

# Tribukit

Les petits outils de la famille : une appli Android (Expo / React Native) pour simplifier la vie des parents.

| Outil | Ce qu'il fait | Gratuit |
| --- | --- | --- |
| 📅 **Agenda** | Semaine de la famille, événements par membre (couleurs), récurrence hebdo, rappels (15 min, 1 h, le matin, la veille) | ✅ |
| ✅ **Routines** | Chaque enfant a les siennes : matin / soir en pictos, une étape à la fois avec chrono, gommette gagnée à la fin | 2 enfants, 2 routines chacun |
| ⭐ **Gommettes** | Un tableau par enfant, objectif et récompense au choix | 2 tableaux |
| ⏳ **Sablier** | Sablier animé, durées rapides, notification de fin même app fermée | ✅ |
| ✏️ **Petit bac** | Tirage de lettre, catégories éditables, chrono, scores | ✅ |
| ⏱️ **Trois manches** | Équipes, 3 manches (décrire / un mot / mime), mots perso | Famille |
| 🤔 **Devine qui** | Téléphone sur le front (inclinaison) ou mimes, 5 thèmes | ✅ |
| 🎲 **Dés & tirage** | Dés, « qui commence » (doigts sur l'écran), roue de la chance | ✅ |
| 📖 **Histoires du soir** | Héros + lieu + objet magique + rebondissement à tirer, puis à raconter ensemble | Famille |
| 🚗 **En voiture** | Bingo de la route, devinettes, plaques d'immatriculation | Famille |
| 🌙 **Veilleuse** | Berceuses enchaînées ou répétées, lumière étoilée, arrêt progressif, feu vert du réveil | 2 berceuses |

« Famille » désigne **Tribukit Famille**, un achat unique qui débloque tout (voir [docs/PRODUCTISATION.md](docs/PRODUCTISATION.md)). Le partage gratuit / payant se règle dans [src/premium/features.ts](src/premium/features.ts).

Il n'y a pas de base de données : tout est stocké localement sur le téléphone (AsyncStorage). Dans Réglages, **Sauvegarde** exporte tout dans un fichier JSON (à garder sur Drive, par e-mail…) ; ce fichier se restaure sur un autre téléphone.

## Démarrer

```bash
npm install
npx expo start          # puis scanner le QR code avec Expo Go
```

Expo Go suffit pour tout tester, **sauf** la veilleuse en arrière-plan ou écran verrouillé. Celle-ci demande un build de développement :

```bash
npx eas-cli@latest login
npx eas-cli@latest init                                      # une fois : relie le projet au compte Expo
npx eas-cli@latest build -p android --profile development   # installer l'APK obtenu
npx expo start --dev-client
```

Pour obtenir un APK à partager, sans serveur de dev :

```bash
npx eas-cli@latest build -p android --profile preview
```

## Vérifications

```bash
npm test               # tests unitaires (jest-expo)
npm run typecheck
npx eslint .           # (`npm run lint` / `expo lint` peut échouer sur un chemin avec accents)
npx expo-doctor
```

## Organisation

```
src/app/          écrans (Expo Router, un fichier = un écran) ; premium.tsx = écran Tribukit Famille
src/components/   UI partagée (design system, en-tête, sablier SVG, dés, roue, anneau de chrono, ciel étoilé)
src/hooks/        useCountdown (chrono), useSfx (effets sonores), useConfirmLeave (quitter une partie)
src/premium/      gratuit / payant : règles, état d'achat, facturation (à brancher), cadenas
src/storage/      useStoredState (état persistant partagé par clé) + validation des sauvegardes
src/data/         agenda (+ rappels), routines, gommettes, contenus des jeux, liste des sons
assets/brand/     logos Tribukit (SVG + PNG) et visuels Play Store
assets/sounds/    sons générés (voir ci-dessous)
docs/             plan de productisation, politique de confidentialité
```

## Design

- **Design system** : [src/theme.ts](src/theme.ts). Dégradé de marque orange → rosé, une variante de dégradé par outil (repère visuel), neutres chauds, police Nunito, ombres teintées.
- **Composants partagés** : [src/components/ui.tsx](src/components/ui.tsx) (`T`, `Button`, `Card`, `Chip`, `Segmented`, `Stepper`…), et l'en-tête en dégradé dans `AppHeader.tsx`.

## Logo, sons et icônes

Tout est **généré par des scripts**, sans licence tierce :

- `npm run brand` (`scripts/generate-brand.mjs`) produit, à partir d'une seule source :
  - dans `assets/brand/` : le symbole (boîte à outils ouverte), le logo avec le nom (horizontal / vertical, clair / sombre), le nom seul, la version monochrome, l'icône Play Store 512 px et la bannière 1024 × 500 ;
  - dans `assets/` : l'icône de l'appli, l'icône adaptative et à thème Android, l'icône de notification, l'écran de démarrage et le favicon.

  Le nom est dessiné en contours avec la police Nunito Black de l'appli.
- `node scripts/generate-music.mjs` produit les berceuses arrangées, en MP3 stéréo :
  - thème principal à la guitare nylon, par modèle physique de corde pincée (Karplus-Strong) ;
  - en fond : arpèges de harpe, basse douce, nappe, contre-chant de flûte et réverbération ;
  - graves et aigus extrêmes filtrés pour les haut-parleurs de téléphone ;
  - Frère Jacques en canon à 3 voix, et « Rêverie », une ambiance pentatonique ;
  - « La danse des animaux » (fête des gommettes) : un air original et entraînant, en boucle sans coupure.

  Les mélodies des berceuses sont du domaine public.
- `node scripts/generate-sounds.js` produit les effets sonores (fin de chrono, bonne réponse).
