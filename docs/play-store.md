# Google Play : première version de test

Le pas-à-pas dans la Play Console, de la création du compte jusqu'à la demande d'accès à la production, avec les réponses à donner et les textes à coller.

## Le cadre

| | |
| --- | --- |
| **Compte** | Personnel. Un compte personnel créé après le 13 novembre 2023 doit faire un **test fermé avec au moins 12 testeurs, inscrits sans interruption pendant 14 jours**, avant de pouvoir demander l'accès à la production. Un test ouvert ou interne ne compte pas. |
| **Appli** | `com.tribukit.app`, version 1.0.0. Le `versionCode` est géré par EAS et s'incrémente à chaque build de production. Envoyer le dernier AAB : le 2 déclarait des permissions inutiles, le 3 n'ouvre pas encore les fichiers reçus par WhatsApp. |
| **Fichier à envoyer** | L'AAB du build de production EAS. Le premier envoi se fait à la main dans la console : Google n'accepte pas de dépôt automatique (`eas submit`) tant que l'appli n'a pas reçu un premier fichier. |
| **Politique de confidentialité** | https://liomatthys.github.io/boite-a-outs/ (français et espagnol sur la même page). Source : branche `gh-pages`, voir [politique-confidentialite.md](politique-confidentialite.md). |
| **Contact public** | matthys.lio@gmail.com |

> ⚠️ **L'APK de test déjà installé ne sera pas remplacé par la version du Play Store.** Google re-signe l'appli avec sa propre clé, donc Android refuse la mise à jour. Avant d'installer depuis le Play Store : « Partager famille » pour garder un fichier, désinstaller l'APK, installer depuis le Play Store, puis « Charger famille ».

## 1. Créer le compte développeur

1. Sur https://play.google.com/console/signup, choisir **« Pour moi »** (compte personnel).
2. Payer les frais d'inscription, uniques.
3. Faire vérifier son identité (pièce d'identité), puis l'accès à un téléphone Android avec l'appli Play Console. La vérification peut prendre quelques jours.
4. Adresse e-mail de contact affichée sur le Play Store : matthys.lio@gmail.com.

## 2. Créer l'appli

**Accueil › Créer une appli** :

| Champ | Réponse |
| --- | --- |
| Nom de l'appli | Tribukit |
| Langue par défaut | Français (France) – fr-FR |
| Appli ou jeu | Appli |
| Gratuite ou payante | **Gratuite**. Tribukit Famille sera un achat intégré, qui reste possible dans une appli gratuite. Une appli gratuite ne peut plus devenir payante ensuite. |
| Déclarations | Cocher les règles du programme pour les développeurs et les lois américaines sur l'exportation. |

## 3. Contenu de l'appli (les déclarations)

Menu **Règles et programmes › Contenu de l'appli**. Chaque ligne est un formulaire à remplir.

| Formulaire | Réponse |
| --- | --- |
| Règles de confidentialité | https://liomatthys.github.io/boite-a-outs/ |
| Accès à l'appli | **Toutes les fonctionnalités sont disponibles sans accès spécial.** Il n'y a pas de connexion. Les fonctions payantes se débloquent avec « Débloquer en mode test » sur l'écran Tribukit Famille, tant que la facturation n'est pas branchée. |
| Annonces | **Non**, l'appli ne contient pas d'annonces. |
| Classification du contenu | Questionnaire IARC, voir ci-dessous. |
| Public cible et contenu | Voir ci-dessous. |
| Sécurité des données | Voir ci-dessous. |
| Identifiant publicitaire | **Non**. L'AAB ne déclare pas la permission `AD_ID` : c'est vérifié dans le fichier. |
| Applis gouvernementales | Non. |
| Fonctionnalités financières | Aucune. |
| Santé | Aucune fonctionnalité de santé. |
| Applis d'actualités | Non. |
| Autorisations de services de premier plan | **Lecture multimédia**, voir ci-dessous. |

### Classification du contenu (IARC)

- E-mail : matthys.lio@gmail.com. Catégorie : **« Utilitaire, productivité, communication ou autre »**. L'appli contient des jeux, mais ce n'est pas un jeu vidéo.
- Répondre **Non** partout :
  - violence, peur, sexualité, langage grossier, drogues ;
  - jeux d'argent, y compris simulés. Les dés et la roue servent à départager les joueurs, sans mise ;
  - échanges entre utilisateurs, partage de position.
- Achats numériques : **Non** pour l'instant. Refaire le questionnaire quand Tribukit Famille sera en vente.
- Classification attendue : PEGI 3 / tout public.

### Public cible

L'appli sert aux parents (agenda, réglages, partage de la famille), mais les enfants l'utilisent avec eux : routines, gommettes, jeux à partir de 4 ans. Le plus honnête est de le déclarer :

- tranches d'âge : **6-8 ans, 9-12 ans et 18 ans et plus** ;
- conséquence : les règles « Familles » de Google s'appliquent. Tribukit les respecte déjà : ni publicité, ni SDK tiers, ni donnée collectée, ni identifiant publicitaire, et une politique de confidentialité publiée.

Ne cocher que « 18 ans et plus » est possible. La console demande alors si la fiche « pourrait attirer des enfants » ; avec des gommettes et des animaux qui dansent, l'examen risque de le penser.

### Sécurité des données

- « Votre appli collecte-t-elle ou partage-t-elle des types de données utilisateur obligatoires ? » → **Non**.
- Pourquoi c'est exact :
  - tout reste sur le téléphone ;
  - le fichier « Partager famille » est envoyé par l'utilisateur lui-même, avec l'appli de son choix : le développeur ne le reçoit pas ;
  - il n'y a aucun SDK d'analyse ou de plantages.
- À refaire au moment du compte famille (étape G de [PRODUCTISATION.md](PRODUCTISATION.md)), puisque des données quitteront le téléphone.

### Service de premier plan : lecture multimédia

La veilleuse continue de jouer écran éteint. Google demande une description et le lien d'une **vidéo** qui montre la fonction.

- **Vidéo :**
  1. Filmer l'écran du téléphone : ouvrir la veilleuse, lancer une berceuse, verrouiller l'écran (la musique continue), déverrouiller, arrêter.
  2. La mettre sur YouTube en « non répertoriée ».
  3. Coller le lien dans le formulaire.
- **Description à coller :**

  > La veilleuse de Tribukit joue des berceuses pour aider l'enfant à s'endormir. Le parent lance la lecture lui-même et choisit une minuterie. La lecture doit continuer quand l'écran s'éteint ou se verrouille, jusqu'à la fin de la minuterie ou jusqu'à ce que le parent l'arrête. Sans service de premier plan, Android couperait la musique dès la mise en veille.

## 4. Fiche Play Store

Menu **Développer sa présence › Fiche Play Store principale**. Ensuite, **Gérer les traductions › Ajouter une traduction › Espagnol (Espagne) – es-ES**, et coller les textes espagnols plutôt que la traduction automatique.

| Élément | Contenu |
| --- | --- |
| Nom (30 caractères max.) | Tribukit |
| Description courte (80 max.) | Voir les textes ci-dessous. |
| Description complète (4 000 max.) | Voir les textes ci-dessous. |
| Icône 512 × 512 | `assets/brand/play-store-icone-512.png` |
| Bannière 1 024 × 500 | `assets/brand/play-store-banniere-1024x500.png` |
| Captures d'écran téléphone | De 2 à 8, au format portrait. Les prendre sur le téléphone : accueil, routine en cours, gommettes, sablier, un jeu, veilleuse. Refaire la série en espagnol (Réglages › Langue › Español) pour la fiche es-ES. |
| Catégorie | Parentalité |
| Coordonnées | E-mail matthys.lio@gmail.com. Site web : facultatif, l'adresse de la politique peut servir. |

### Description courte

**fr-FR** (78 caractères)

```text
Agenda, routines, gommettes, sablier, jeux et veilleuse pour toute la famille.
```

**es-ES** (80 caractères)

```text
Agenda, rutinas, pegatinas, reloj de arena, juegos y luz quitamiedos en familia.
```

### Description complète

**fr-FR**

```text
Tribukit rassemble dans une seule appli les petits outils du quotidien des familles : agenda, routines, gommettes, sablier, jeux et veilleuse.

AGENDA
Les activités de chaque enfant, semaine par semaine : piscine, anniversaires, rendez-vous… Un événement peut revenir chaque semaine, avec un rappel la veille, le matin, 1 h ou 15 min avant.

ROUTINES
Le matin, le soir, avant l'école : chaque étape a son picto, le temps s'écoule sur un anneau ou un sablier, et une gommette récompense l'enfant à la fin.

GOMMETTES
Des tableaux de gommettes pour encourager les progrès. Des confettis à chaque gommette, et une danse des animaux en musique quand le tableau est rempli.

SABLIER
Un minuteur visuel que les enfants comprennent : on voit le sable couler. Une notification prévient à la fin, même appli fermée.

JEUX
• Dés & tirage : dés, « qui commence ? » et roue de la chance
• Devine qui : téléphone sur le front ou mimes, dès 4 ans
• Petit bac, Trois manches et Histoires à inventer ensemble
• En voiture : bingo de la route, devinettes, plaques…
• Calendrier de l'Avent : une case à ouvrir chaque jour jusqu'à Noël

VEILLEUSE
Une lumière douce et des berceuses pour s'endormir, avec une minuterie. La musique continue écran éteint.

VOS DONNÉES RESTENT CHEZ VOUS
Pas de compte, pas de publicité, aucune donnée collectée : tout reste sur votre téléphone. Pour avoir la même famille sur le téléphone de l'autre parent, utilisez « Partager famille », puis « Charger famille ».

Disponible en français et en espagnol.
```

**es-ES**

```text
Tribukit reúne en una sola aplicación las pequeñas herramientas del día a día en familia: agenda, rutinas, pegatinas, reloj de arena, juegos y luz quitamiedos.

AGENDA
Las actividades de cada niño, semana a semana: piscina, cumpleaños, citas… Un evento puede repetirse cada semana, con un recordatorio la víspera, por la mañana, 1 h o 15 min antes.

RUTINAS
Por la mañana, por la noche, antes del cole: cada paso tiene su pictograma, el tiempo corre en un anillo o un reloj de arena, y una pegatina premia al niño al terminar.

PEGATINAS
Tableros de pegatinas para animar sus progresos. Confeti con cada pegatina y un baile de animales con música cuando el tablero está completo.

RELOJ DE ARENA
Un temporizador visual que los niños entienden: se ve caer la arena. Una notificación avisa al final, incluso con la aplicación cerrada.

JUEGOS
• Dados y sorteo: dados, «¿quién empieza?» y ruleta de la suerte
• Adivina: móvil en la frente o mímica, desde 4 años
• Stop, Tres rondas y Cuentos para inventar juntos
• En el coche: bingo de carretera, adivinanzas, matrículas…
• Calendario de Adviento: una casilla que abrir cada día hasta Navidad

LUZ QUITAMIEDOS
Una luz suave y nanas para dormirse, con temporizador. La música sigue sonando con la pantalla apagada.

TUS DATOS SE QUEDAN EN CASA
Sin cuenta, sin publicidad y sin recoger ningún dato: todo se queda en tu teléfono. Para tener la misma familia en el teléfono del otro progenitor, usa «Compartir familia» y luego «Cargar familia».

Disponible en español y en francés.
```

Quand Tribukit Famille sera en vente, ajouter une phrase qui indique que certaines fonctions sont payantes.

## 5. Test interne : vérifier le fichier

Le test interne est disponible en quelques minutes, sans attendre l'examen complet. Il sert à vérifier que l'AAB s'installe et fonctionne depuis le Play Store.

1. **Tests › Test interne › Testeurs** : créer une liste d'adresses avec la tienne et celle de l'autre parent.
2. **Créer une release** :
   - **Signature d'application Play** : accepter la clé gérée par Google. La clé EAS devient la clé d'importation.
   - Importer l'AAB téléchargé depuis EAS.
   - Nom de la release : `1.0.0 (` + `versionCode` + `)`, par exemple `1.0.0 (4)`.
   - Notes de version : voir ci-dessous.
3. **Enregistrer › Vérifier la release › Déployer.**
4. Ouvrir le lien d'inscription des testeurs, accepter, puis installer Tribukit depuis le Play Store. Voir l'avertissement en haut de page sur l'APK de test.

### Notes de version

```text
<fr-FR>
Première version de test : agenda, routines, gommettes, sablier, jeux, calendrier de l'Avent et veilleuse, en français et en espagnol. Un souci ou une idée ? Écrivez à matthys.lio@gmail.com.
</fr-FR>
<es-ES>
Primera versión de prueba: agenda, rutinas, pegatinas, reloj de arena, juegos, calendario de Adviento y luz quitamiedos, en español y en francés. ¿Algún problema o idea? Escribe a matthys.lio@gmail.com.
</es-ES>
```

## 6. Test fermé : 12 testeurs pendant 14 jours

1. **Tests › Test fermé** : ouvrir la piste « Alpha », créée par défaut.
2. **Pays et régions** : France et Espagne, plus les pays où vivent des testeurs (Belgique, Suisse…). Le Play Store d'un testeur doit être dans l'un de ces pays.
3. **Testeurs** :
   - une liste d'adresses Google d'au moins 12 personnes, idéalement 15 à 20, car certains oublieront de s'inscrire ;
   - adresse de commentaires : matthys.lio@gmail.com.
4. **Créer une release** : « Ajouter depuis la bibliothèque », puis choisir l'AAB déjà importé pour le test interne, avec les mêmes notes de version. Envoyer pour examen. Pour un nouveau compte, l'examen prend de quelques heures à quelques jours.
5. Une fois la release approuvée, envoyer le **lien d'inscription** aux testeurs. Chacun l'ouvre avec son compte Google, touche « Devenir testeur », puis installe l'appli depuis le Play Store.
6. Les 14 jours comptent à partir du moment où 12 testeurs sont inscrits. Personne ne doit se désinscrire avant la demande d'accès à la production.

Pour que la demande soit acceptée, Google veut voir un vrai test :
- les testeurs ouvrent l'appli plusieurs fois ;
- ils envoient leurs retours ;
- une mise à jour pendant le test (corrections) est un bon signe.

Pour une nouvelle version : `npx eas-cli@latest build -p android --profile production`, puis importer le nouvel AAB dans la piste.

## 7. Demander l'accès à la production

Après les 14 jours, **Tableau de bord › Demander l'accès à la production**. Le questionnaire demande :
- comment les testeurs ont été recrutés ;
- ce qu'ils ont remonté ;
- ce qui a changé ;
- en quoi l'appli est prête.

Si Google refuse, il faut refaire une période de test.

La production elle-même attend la facturation (étape D de [PRODUCTISATION.md](PRODUCTISATION.md)). Il faut alors refaire :
- la classification IARC (achats numériques) ;
- la description (fonctions payantes) ;
- la politique de confidentialité (paiement via RevenueCat).
