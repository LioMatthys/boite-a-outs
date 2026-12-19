# Google Play : première version de test

Le pas-à-pas dans la Play Console, de la création du compte jusqu'à la demande d'accès à la production, avec les réponses à donner et les textes à coller.

## Le cadre

| | |
| --- | --- |
| **Compte** | Personnel. Un compte personnel créé après le 13 novembre 2023 doit faire un **test fermé avec au moins 12 testeurs, inscrits sans interruption pendant 14 jours**, avant de pouvoir demander l'accès à la production. Un test ouvert ou interne ne compte pas. |
| **Appli** | `com.tribukit.app`, version 1.0.0. Le `versionCode` est géré par EAS et s'incrémente à chaque build de production. Le premier AAB envoyé est le **6** : le 2 déclarait des permissions inutiles, le 3 n'ouvrait pas les fichiers reçus par WhatsApp, le 4 a été annulé (pas de lien vers la politique dans l'appli), le 5 n'avait pas les 20 gommettes visibles sur les captures. |
| **Fichier à envoyer** | L'AAB du build de production EAS. Le premier envoi se fait à la main dans la console : Google n'accepte pas de dépôt automatique (`eas submit`) tant que l'appli n'a pas reçu un premier fichier. |
| **Politique de confidentialité** | https://tribukit.com/confidentialite/ (français et espagnol sur la même page). Source : branche `gh-pages`, voir [politique-confidentialite.md](politique-confidentialite.md). Jusqu'au versionCode 8, l'appli et la console donnaient l'ancienne adresse https://liomatthys.github.io/boite-a-outs/, qui ouvre maintenant l'accueil du site. |
| **Contact public** | matthys.lio@gmail.com |
| **Testeurs** | Groupe Google `testeurs-tribukit@googlegroups.com`, que chacun rejoint seul sur https://groups.google.com/g/testeurs-tribukit |

> ⚠️ **L'APK de test déjà installé ne sera pas remplacé par la version du Play Store.** Google re-signe l'appli avec sa propre clé, donc Android refuse la mise à jour. Avant d'installer depuis le Play Store : « Partager famille » pour garder un fichier, désinstaller l'APK, installer depuis le Play Store, puis « Charger famille ».

## 1. Créer le compte développeur

1. Sur https://play.google.com/console/signup, choisir **« Pour moi »** (compte personnel).
2. Payer les frais d'inscription, uniques.
3. Faire vérifier son identité (pièce d'identité), puis l'accès à un téléphone Android avec l'appli Play Console. La vérification peut prendre quelques jours.
4. Adresse e-mail de contact affichée sur le Play Store : matthys.lio@gmail.com.
5. **Statut de professionnel** (bandeau bleu en haut de la console, obligatoire pour l'Union européenne) : **non professionnel** tant que rien n'est vendu. À revoir quand Tribukit Famille sera en vente : un professionnel voit son adresse et son téléphone affichés sur le Play Store.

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

Le plus simple : **Tableau de bord › Afficher les tâches**, qui mène à chaque formulaire. On les retrouve aussi dans **Règles et programmes › Contenu de l'appli**. Chaque ligne est un formulaire à remplir.

| Formulaire | Réponse |
| --- | --- |
| Règles de confidentialité | https://tribukit.com/confidentialite/ |
| Accès à l'appli | **Toutes les fonctionnalités sont disponibles sans accès spécial.** Texte : « Il n'y a ni connexion ni compte. Certaines fonctions sont réservées à Tribukit Famille, un achat unique via Google Play. » Ne pas parler du « mode test » : il n'existe que dans les APK preview, pas dans l'AAB examiné par Google. |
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

- E-mail : matthys.lio@gmail.com. Catégorie : **« Tous les autres types d'applications »**. L'appli contient des jeux, mais ce n'est pas un jeu vidéo : la catégorie suit l'usage principal, et elle est cohérente avec « Appli » et la catégorie Parentalité de la fiche.
- Répondre **Non** partout :
  - violence, peur, sexualité, langage grossier, drogues ;
  - jeux d'argent, y compris simulés. Les dés et la roue servent à départager les joueurs, sans mise ;
  - échanges entre utilisateurs, partage de position.
- Achats numériques : **Oui** à partir de la version 1.1.0, qui vend Tribukit Famille (section 8). Avec la 1.0.0, la réponse était Non : refaire le questionnaire avant de publier la 1.1.0.
- Classification attendue : PEGI 3 / tout public.

### Public cible

L'appli sert aux parents (agenda, réglages, partage de la famille), mais les enfants l'utilisent avec eux : routines, gommettes, jeux à partir de 4 ans. Le plus honnête est de le déclarer :

- tranches d'âge : **de 6-8 ans jusqu'à 18 ans et plus**, soit toutes sauf « 5 ans et moins ». La console exige des tranches consécutives, donc on ne peut pas sauter 13-15 et 16-17 ;
- conséquence : les règles « Familles » de Google s'appliquent. Tribukit les respecte déjà : ni publicité, ni SDK tiers, ni donnée collectée, ni identifiant publicitaire, et une politique de confidentialité publiée.

Ne cocher que « 18 ans et plus » est possible. La console demande alors si la fiche « pourrait attirer des enfants » ; avec des gommettes et des animaux qui dansent, l'examen risque de le penser.

Programme « Approuvé par les enseignants » : **ne pas inclure** pour l'instant. Il vise les applis d'abord faites pour les enfants, et ses experts jugent aussi les achats intégrés. À reconsidérer une fois l'appli en production et Tribukit Famille en vente : l'inscription reste possible plus tard, depuis le même formulaire.

### Sécurité des données

- « Votre appli collecte-t-elle ou partage-t-elle des types de données utilisateur obligatoires ? » → **Non**.
- Pourquoi c'est exact :
  - tout reste sur le téléphone ;
  - le fichier « Partager famille » est envoyé par l'utilisateur lui-même, avec l'appli de son choix : le développeur ne le reçoit pas ;
  - il n'y a aucun SDK d'analyse ou de plantages, ni de mises à jour à distance (`expo-updates`) ou de jeton de notification push.
- « Informer les utilisateurs de l'engagement à respecter les règles pour les contenus familiaux ? » → **Oui**.
- Badges supplémentaires (examen de sécurité indépendant) : rien à cocher.
- Tribukit Famille (1.1.0) ne change pas la réponse : l'achat est traité par Google Play, et l'appli n'envoie rien, ni à un serveur ni à un service tiers. Le bouton « Donner mon avis » ouvre l'appli d'e-mail du téléphone : c'est l'utilisateur qui envoie le message, s'il le veut.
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

Menu **Développer sa présence › Fiche Play Store principale**. Le menu « Sélectionnez une langue à modifier », en haut de la fiche, décide à quelle langue vont les textes et les images importés :

1. Avec **Par défaut : Français (France) – fr-FR** sélectionné, remplir la fiche française.
2. Dans le même menu, **Gérer les langues**, puis ajouter **Espagnol (Espagne) – es-ES**. Pas « Acheter des traductions », qui est un service payant. Refuser l'import par IA : on a nos textes.
3. Sélectionner **es-ES** dans le menu, coller les textes espagnols, puis remplacer la bannière et les captures par les versions espagnoles. Un élément laissé vide reprend celui de la fiche française.

Chaque utilisateur ne voit que la fiche de sa langue.

| Élément | Contenu |
| --- | --- |
| Nom (30 caractères max.) | Tribukit |
| Description courte (80 max.) | Voir les textes ci-dessous. |
| Description complète (4 000 max.) | Voir les textes ci-dessous. |
| Icône 512 × 512 | `assets/brand/play-store-icone-512.png` |
| Bannière 1 024 × 500 | `assets/brand/play-store-banniere-1024x500.png` pour fr-FR, `assets/brand/play-store-banniere-es-1024x500.png` pour es-ES (le slogan est traduit). PNG sans transparence, généré par `npm run brand`. |
| Captures d'écran téléphone | De 2 à 8, au format portrait. Les prendre sur le téléphone : accueil, routine en cours, gommettes, sablier, un jeu, veilleuse. Refaire la série en espagnol (Réglages › Langue › Español) pour la fiche es-ES. Prendre un enfant fictif (pas de vrai prénom sur une fiche publique), et ni confettis ni bouton d'outils d'Expo Go. Une capture brute de téléphone récent (1080 × 2400) est refusée, car Google limite le grand côté à deux fois le petit : il faut la cadrer en 1080 × 1920, en PNG sans transparence. |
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
   - un **groupe Google** plutôt qu'une liste d'adresses : les testeurs s'y ajoutent eux-mêmes, sans toucher à la console. Les groupes gratuits n'ont pas d'API : impossible d'inscrire quelqu'un depuis une page web, il faut passer par la page du groupe. Créer le groupe sur https://groups.google.com, puis mettre son adresse `…@googlegroups.com` dans l'onglet Testeurs. Réglages :
     - « Tout le monde peut rejoindre » ;
     - conversations visibles par **tous les internautes**. Avec « Propriétaires » ou « Membres », la page affiche « Vous ne pouvez pas voir les contenus de ce groupe » juste après l'inscription, et ne se met pas à jour seule : les testeurs croient que ça n'a pas marché ;
     - publication réservée aux propriétaires, pour que personne ne reçoive de mails du groupe ;
     - membres visibles par les propriétaires seulement, pour que les adresses restent privées ;
   - publier dans le groupe **un seul message**, un mode d'emploi : rejoindre le groupe, lien « Devenir testeur », attendre 5 minutes, lien d'installation. La page du groupe sert alors de page d'accueil, et le message envoyé aux testeurs se résume à son lien ;
   - au moins 12 personnes, idéalement 15 à 20, car certains oublieront de s'inscrire. Être dans le groupe ne suffit pas : chacun doit aussi ouvrir le lien d'inscription et toucher « Devenir testeur » ;
   - adresse de commentaires : matthys.lio@gmail.com.
4. **Créer une release** : depuis le test interne, **Promouvoir la release › Test fermé**, ou « Ajouter depuis la bibliothèque » dans la piste. On reprend l'AAB déjà importé, avec les mêmes notes de version. Envoyer pour examen. Pour un nouveau compte, l'examen prend de quelques heures à quelques jours.
5. Une fois la release approuvée, envoyer le lien du groupe aux testeurs. Chacun, avec le même compte Google partout :
   - rejoint le groupe ;
   - ouvre le **lien d'inscription** https://play.google.com/apps/testing/com.tribukit.app et touche « Devenir testeur » ;
   - **attend environ 5 minutes**, puis installe depuis https://play.google.com/store/apps/details?id=com.tribukit.app.

   Sans « Devenir testeur », ou trop tôt après, la fiche « Tribukit (accès anticipé) » s'affiche, mais « Installer » donne « Une erreur s'est produite de notre côté ».
6. Les 14 jours comptent à partir du moment où 12 testeurs sont inscrits. Personne ne doit se désinscrire avant la demande d'accès à la production.
7. **Un testeur interne ne reçoit pas le test fermé**, même s'il est dans le groupe : Google ne lui donne que la version du test interne. Pour passer au test fermé, il quitte le test interne depuis son lien d'inscription, puis suit le parcours des testeurs. La mise à jour se fait depuis le Play Store, sans désinstaller : les données restent.

Pour que la demande soit acceptée, Google veut voir un vrai test :
- les testeurs ouvrent l'appli plusieurs fois ;
- ils envoient leurs retours ;
- une mise à jour pendant le test (corrections) est un bon signe.

Pour une nouvelle version : `npx eas-cli@latest build -p android --profile production`, puis importer le nouvel AAB dans la piste.

## 6 bis. Page d'inscription des testeurs

https://tribukit.com/testeurs/ (source `site/testeurs/index.html`) guide le testeur en trois étapes :
1. **Rejoindre le groupe** `testeurs-tribukit@googlegroups.com`.
   - La page du groupe s'ouvre dans un nouvel onglet. Le testeur touche « Rejoindre le groupe », confirme, puis touche Retour.
   - Sur Android, Retour ferme l'onglet et ramène sur la page, qui passe alors à l'étape 2. Sur ordinateur, revenir sur l'onglet suffit.
   - Rien ne permet de vérifier l'adhésion : les groupes gratuits n'ont pas d'API. L'étape 2 rappelle donc que, si Google Play dit que l'appli n'est pas disponible, il faut d'abord rejoindre le groupe.
2. **Devenir testeur** sur Google Play, par le lien d'inscription.
3. **Attendre 5 minutes** avec le compte à rebours, puis installer.

La page n'envoie rien et n'a besoin d'aucun service :
- elle garde la progression dans le navigateur, pour la retrouver au retour de Google Groups ou de Google Play ;
- elle s'ouvre en français, et le bouton ES la passe en espagnol, un choix mémorisé.

Le groupe garde les réglages de la section 6 : « Tout le monde peut rejoindre », conversations visibles par tous les internautes. Il doit rester coché dans test fermé › Testeurs.

Pour publier une modification, copier le fichier dans `testeurs/index.html` sur la branche gh-pages (voir [politique-confidentialite.md](politique-confidentialite.md)).

Prévisualiser en local : servir le dossier `site/`, par exemple avec `npx http-server site -p 8080`, puis ouvrir http://localhost:8080/testeurs/?demo. `?demo` réduit l'attente à 20 secondes ; avec `?demo=2`, `3` ou `4`, la page s'ouvre directement sur une étape.

### Essai abandonné : l'inscription automatique par un groupe Workspace

Une première version évitait la page Google Groups :
- le testeur se connectait avec Google ;
- un script Apps Script, `site/testeurs/inscription.gs`, l'ajoutait au groupe Workspace `testeurs@tribukit.com` par l'API Admin.

La Play Console refuse ce groupe avec « Au moins un de ces groupes Google n'existe pas ou vous n'y avez pas accès », même quand le compte de la console en est propriétaire. Un compte développeur n'accepte qu'un groupe `@googlegroups.com`, ou un groupe Workspace sur **son propre domaine**, et le nôtre est un Gmail personnel. Cette solution ne marcherait qu'avec un compte développeur d'organisation sur le Workspace.

Tout a été supprimé le 13 décembre 2026 : le groupe Workspace, le script, son projet Google Cloud et le client OAuth « Page testeur ». Le projet Google Cloud « Tribukit » est gardé, vide : il pourra porter le compte de service dont RevenueCat aura besoin à l'étape G. Le domaine tribukit.com reste déclaré dans le Workspace, sa validation étant liée au TXT de la zone DNS.

Le script et la mise en place détaillée sont dans l'historique git, avant le commit qui a retiré `inscription.gs`.

### tribukit.com

Le site entier y est publié (voir [politique-confidentialite.md](politique-confidentialite.md)).
- Zone DNS OVH : quatre enregistrements A sur le domaine nu, `185.199.108.153`, `185.199.109.153`, `185.199.110.153` et `185.199.111.153`, et `www` en CNAME vers `liomatthys.github.io.`. Les MX et les TXT (SPF, validation Google) ne bougent pas.
- Sur GitHub, Settings › Pages › Custom domain : `tribukit.com` (le fichier `CNAME` de la branche), puis « Enforce HTTPS » une fois le certificat émis.
- L'ancienne adresse redirige vers tribukit.com en gardant le chemin : https://liomatthys.github.io/boite-a-outs/testeurs/ mène à la page testeurs, et la racine à l'accueil.

## 7. Demander l'accès à la production

Après les 14 jours, **Tableau de bord › Demander l'accès à la production**. Le questionnaire demande :
- comment les testeurs ont été recrutés ;
- ce qu'ils ont remonté ;
- ce qui a changé ;
- en quoi l'appli est prête.

Si Google refuse, il faut refaire une période de test.

Avant la production, avec Tribukit Famille en vente (section 8), il faut aussi :
- la classification IARC refaite (achats numériques : Oui) ;
- la description de la fiche avec les fonctions payantes ;
- la politique de confidentialité à jour (paragraphe « Achats » : Google Play seul) ;
- le statut de professionnel (étape 1), obligatoire pour vendre dans l'Union européenne.

## 8. Tribukit Famille : le produit intégré (version 1.1.0)

L'appli vend Tribukit Famille avec `expo-iap` (étape D de [PRODUCTISATION.md](PRODUCTISATION.md)) : achat unique `tribukit_famille`, vérifié sur le téléphone, sans serveur.

1. **Construire et envoyer la 1.1.0.** `npx eas-cli@latest build -p android --profile production`, puis une release sur le test interne (section 5). Ce build déclare la permission `BILLING` : la Play Console n'accepte de créer un produit qu'après l'envoi d'un tel build.
2. **Profil de paiement.** **Paramètres › Profil de paiement** : obligatoire pour vendre. Il porte le nom affiché aux acheteurs et le compte bancaire qui reçoit les ventes.
3. **Créer le produit.** **Monétiser avec Play › Produits › Produits intégrés › Créer un produit** :
   - ID produit : `tribukit_famille`. Il ne pourra plus changer, et l'appli le cherche sous ce nom (`PRODUCT_ID` dans `src/premium/features.ts`) ;
   - nom : « Tribukit Famille » ; en espagnol : « Tribukit Familia » ;
   - description : « Tous les jeux, toute la veilleuse, routines et tableaux de gommettes sans limite. Un seul paiement. » / « Todos los juegos, toda la luz quitamiedos, rutinas y tablas de pegatinas sin límite. Un solo pago. » ;
   - prix : 4,99 € ; vérifier le prix proposé pour l'Espagne ;
   - **Activer**. Le produit peut mettre quelques heures à apparaître dans l'appli : jusque-là, le bouton affiche « Achat bientôt disponible ».
4. **Testeurs de licence.** **Paramètres › Test de licence** : ajouter les adresses Gmail qui testeront l'achat, avec la réponse « RESPOND_NORMALLY ». Ils paient avec des cartes de test, sans débit. Les autres testeurs du test fermé paieraient pour de vrai : les ajouter aussi, ou leur dire de ne pas acheter.
5. **Vérifier sur un téléphone** (installé depuis le Play Store, compte testeur de licence) :
   - le prix affiché est celui de la console ;
   - barrière parentale : une mauvaise réponse ne lance rien ;
   - carte « toujours approuvée » : tout se débloque ; trois jours plus tard, l'achat n'a pas été remboursé (il a bien été confirmé) ;
   - carte « approuvée après un délai » : « Paiement en attente », puis déblocage tout seul quelques minutes plus tard ;
   - annuler dans la fenêtre de Google : rien ne change ;
   - désinstaller, réinstaller, « Restaurer un achat » : tout revient ;
   - **Gestion des commandes** : rembourser l'achat en cochant la révocation, puis relancer l'appli : tout est reverrouillé.
6. **Promouvoir** la release vers le test fermé une fois ces vérifications faites.

La demande d'avis (après la 3e routine finie ou un tableau rempli) ne s'affiche que pour une appli installée depuis le Play Store, et Google limite lui-même sa fréquence : il est normal qu'elle n'apparaisse pas à chaque essai.

### Notes de version 1.1.0

```text
<fr-FR>
Nouveau : Tribukit Famille, en un seul achat (tous les jeux, toute la veilleuse, routines et gommettes sans limite). Une carte « Premier pas » sur l'accueil pour lancer la première routine. Et dans Réglages, « Donner mon avis » : vos retours nous aident beaucoup !
</fr-FR>
<es-ES>
Novedad: Tribukit Familia, con un solo pago (todos los juegos, toda la luz quitamiedos, rutinas y pegatinas sin límite). Una tarjeta «Primer paso» en el inicio para empezar la primera rutina. Y en Ajustes, «Dar mi opinión»: ¡tus comentarios nos ayudan mucho!
</es-ES>
```

## 8 bis. Build de test fermé : essayer Tribukit Famille avant l'achat

Le produit `tribukit_famille` attend un profil de paiement, qui attend lui-même la société Grabuge Studio. D'ici là, le build de production affiche « Achat bientôt disponible » : les testeurs ne peuvent pas essayer les fonctions payantes. Le profil EAS `closed-test` construit un AAB qui garde le bouton « Débloquer en mode test » :

- `eas.json` pose `TRIBUKIT_CLOSED_TEST=1`. `app.config.ts` le range dans `extra.closedTest`, que lit `CLOSED_TEST_BUILD` (`src/premium/features.ts`) ;
- l'écran Tribukit Famille explique que l'achat n'est pas encore ouvert, puis demande aux testeurs qui ont tout débloqué si ça vaut le prix. Réglages › À propos affiche « Version de test ». Les messages « Donner mon avis » portent la mention « test fermé » ;
- pas d'OTA, comme en production : la Sécurité des données ne change pas.

1. `npx eas-cli@latest build -p android --profile closed-test`. Le `versionCode` suit le même compteur que la production.
2. **Tests fermés › Alpha › Créer une version** : importer l'AAB, ou « Ajouter depuis la bibliothèque » s'il a déjà été importé. Pas dans Tests internes : les testeurs du groupe ne le recevraient pas. Avant de continuer, vérifier que la ligne `versionCode (1.1.0)` apparaît sous « App bundles ». Nom : `1.1.0 (` + `versionCode` + `) test`. Notes de version : ci-dessous.
3. **Enregistrer › Publier.** La release part à l'examen.

> ⚠️ **Ne jamais promouvoir ce build en production** : tout y serait gratuit, pour tout le monde. La production repart d'un nouveau build du profil `production`, avec un `versionCode` plus grand, une fois l'achat vérifié (section 8). Les testeurs qui reçoivent ensuite ce build retrouvent la version gratuite : leur déblocage de test est retiré au lancement (`usePremiumSync`).

### Notes de version du test fermé

```text
<fr-FR>
Version de test : Tribukit Famille n'est pas encore en vente. Sur son écran, « Débloquer en mode test » ouvre tout gratuitement : jeux, veilleuse, routines et gommettes sans limite. Dites-nous si ça vaut 4,99 € : Réglages › Donner mon avis. Nouveau : chaque enfant a maintenant ses propres routines.
</fr-FR>
<es-ES>
Versión de prueba: Tribukit Familia aún no está a la venta. En su pantalla, «Desbloquear en modo de prueba» lo abre todo gratis: juegos, luz quitamiedos, rutinas y pegatinas sin límite. Cuéntanos si vale 4,99 €: Ajustes › Dar mi opinión. Novedad: ahora cada niño tiene sus propias rutinas.
</es-ES>
```
