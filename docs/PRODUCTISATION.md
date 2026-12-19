# Tribukit : plan de productisation

*État au 1er décembre 2026.*

Tribukit est une appli Android qui regroupe les petits outils de la vie de famille : agenda, routines, gommettes, sablier, jeux, veilleuse.

Ce document fixe :

- ce qui reste gratuit et ce que l'on fait payer ;
- ce qui est déjà prêt ;
- les étapes restantes jusqu'à la publication sur le Play Store, en distinguant celles qui demandent une action du propriétaire du compte.

---

## 1. Le modèle : gratuit + « Tribukit Famille »

**Principe.** Les outils du quotidien restent gratuits, pour que l'appli devienne une habitude et récolte de bonnes notes. Un **achat unique** débloque le reste : contenus en plus et usage sans limite.

**Pourquoi pas d'abonnement.** Sans compte famille, les données restent sur le téléphone, sans serveur ni coût récurrent. Le compte famille (étape G) ajoute un serveur, mais il ne stocke que quelques documents par famille : son coût par famille doit rester très faible (à chiffrer au prototype). Un achat unique reste donc tenable, et les parents rejettent volontiers les abonnements pour ce type d'outil.

**Pourquoi pas de publicité.** Les enfants utilisent l'appli. La publicité y serait malvenue et imposerait les contraintes Google sur les annonces pour les familles.

| Outil | Gratuit | Tribukit Famille |
| --- | --- | --- |
| Agenda de la famille + rappels | ✅ complet | — |
| Sablier | ✅ complet | — |
| Dés & tirage, Petit bac, Devine qui | ✅ complets | — |
| Routines | 2 enfants, 2 routines chacun (matin, soir) ; sans doute 1 par la suite, la deuxième restera visible, grisée | pour chaque enfant, sans limite |
| Gommettes | 2 tableaux (2 enfants) | un par enfant, sans limite |
| Veilleuse | lumière + 2 berceuses + minuterie | toutes les berceuses + feu vert du réveil |
| Trois manches, Histoires du soir, En voiture | — | ✅ |
| Compte famille : les deux parents connectés, données synchronisées, un seul achat pour la famille (étape G) | — | ✅ |
| Sauvegarde / restauration en fichier | ✅ | — |

### Prix proposé

- **4,99 €**, en achat unique « non consommable » (produit `tribukit_famille`).
- **2,99 €** comme prix de lancement pendant les premières semaines.

### Où régler le partage

Le partage gratuit / payant est défini à un seul endroit : [src/premium/features.ts](../src/premium/features.ts). Il contient les limites, la liste des jeux réservés, les textes et le prix affiché. Changer une limite ne demande aucune autre modification.

### Points à valider avec les premiers utilisateurs

- Le seuil de 2 tableaux de gommettes : est-il frustrant ou motivant ?
- Le taux de conversion, mesurable dans la Play Console.
- L'accueil du prix.

---

## 2. Ce qui est fait

| Domaine | Fait |
| --- | --- |
| **Marque** | Nom Tribukit. Jeu de logos complet dans `assets/brand/`, généré par `npm run brand` : symbole, logo avec et sans le nom, horizontal et vertical, clair et sombre, monochrome, icône Play 512 px, bannière 1024 × 500. Icônes de l'appli : adaptative, à thème, notification, démarrage. Palette unique (`src/brand/palette.ts`) partagée par l'appli, le site et les visuels ; planche `assets/brand/palette.png` ; kit du site (`site/assets/` : variables CSS, Nunito, favicons, images de partage) ; règles dans [marque.md](marque.md). |
| **Configuration** | `app.json` passé à Tribukit (identifiant `com.tribukit.app`, schéma `tribukit://`). |
| **Payant** | Module `src/premium/` : règles, état d'achat, écran « Tribukit Famille » (`/premium`), cadenas sur les jeux, routines, gommettes, berceuses et feu vert. Facturation Google Play branchée avec `expo-iap` (étape D) ; le produit reste à créer dans la Play Console. |
| **Fiabilité des données** | Une écriture au démarrage ne peut plus effacer des données. Une sauvegarde est vérifiée clé par clé avant import. L'import est sûr : on écrit d'abord, on nettoie ensuite. Un écran de secours propose de réessayer ou de repartir de zéro. L'achat n'est pas transmis par une sauvegarde. |
| **Rappels** | Resynchronisés à chaque retour dans l'appli. Masqués sur l'écran de verrouillage. Toucher un rappel ouvre l'agenda. L'autorisation des notifications est redemandée après une restauration. |
| **Veilleuse** | Réglages en pleine page. La minuterie s'arrête aussi écran verrouillé. Le mode audio et la luminosité sont rétablis en sortant. |
| **Jeux** | Une partie en cours n'est plus perdue par le bouton retour (confirmation). Le jeu « Time's Up » est renommé « Trois manches », car le nom est une marque déposée. Divers blocages corrigés : en-tête qui disparaissait, tirage de lettre, noms en double, roue modifiable en tournant. |
| **Écrans** | Le clavier ne cache plus les champs. La date du jour se met à jour après minuit. Une confirmation est demandée avant de retirer un membre de la famille. Notification du sablier : précise, et n'efface plus les rappels de l'agenda. Abréviations de mois corrigées. |
| **Accessibilité** | Libellés pour TalkBack sur les boutons à icône, les crans, les pastilles de couleur et les dés. Zones tactiles agrandies. Contraste du texte secondaire conforme AA. |
| **Qualité** | Tests unitaires (`npm test`) sur : dates et récurrence, rappels, stockage, sauvegarde, règles gratuit/payant, contenus. Vérification des types et lint au vert. |
| **Expérience (30 nov.)** | Accueil sur un seul écran, sans défiler. Routines : on choisit l'enfant puis « Commencer », chrono en pause, pictos brosse à dents / bottes et manteau / cartable. Gommettes : confettis, et « danse des animaux » en musique quand le tableau est rempli (un animal de plus à chaque série, son coupable). Sablier : grains de sable animés, durées en tags qui défilent, tout sur un écran. Devine qui : 350 cartes illustrées sur 8 thèmes, toutes vues avant de remélanger. « Quitter la partie » : fenêtre au style de l'appli, et le bouton Quitter fonctionne. |
| **Décembre** | Routines : la gommette est collée d'office à la fin, et on choisit entre l'anneau et le sablier pendant la routine. Sablier : les grains tombent en continu. Calendrier de l'Avent en forme de sapin, du 1er au 25 décembre (gratuit). |
| **Espagnol** | Toute l'appli en espagnol d'Espagne, contenus des jeux adaptés compris. Choix dans Réglages › Langue : français (par défaut), espagnol ou automatique (langue du téléphone). |
| **Partage et routines (3 déc.)** | Le fichier « Partager famille » reçu par WhatsApp, e-mail ou Drive s'ouvre directement dans Tribukit (« Ouvrir avec Tribukit ») : un écran montre les enfants du fichier, puis demande avant de remplacer les données. Routines : le bouton pause peut être masqué (Réglages › Routines), et le choix cercle / sablier se fait sur deux grosses pastilles. |
| **Google Play (2 déc.)** | Build de production sans les permissions inutiles, avec le partage du 3 déc., le lien vers la politique dans Réglages › À propos et 20 gommettes sans doublon dans un tableau (`versionCode` 6, premier envoi à la Play Console). Politique de confidentialité en français et en espagnol en ligne sur GitHub Pages. Pas-à-pas de la Play Console et textes de la fiche dans [play-store.md](play-store.md). |
| **Avant le test fermé (version 1.1.0, 11 déc.)** | Achat de Tribukit Famille par Google Play (`expo-iap`, étape D), prix lu sur le store. Barrière parentale (une multiplication) avant l'achat et avant toute sortie de l'appli. Carte « Premier pas » sur l'accueil : lancer la routine du matin (ou du soir) avec les enfants, jusqu'à la première routine finie. Demande d'avis Google Play dans l'appli après la 3e routine finie ou un tableau de gommettes rempli, au plus une fois tous les 60 jours. Réglages › À propos : « Donner mon avis ou signaler un bug » (e-mail avec la version de l'appli et du téléphone) et « Noter Tribukit ». |
| **Routines par enfant (16 déc.)** | Chaque enfant a ses propres routines : on le choisit par son avatar en haut de l'écran, et on peut y ajouter un enfant. Au départ, il reprend les routines déjà réglées par la famille ; les changer pour un enfant ne touche pas les autres. La roue du tirage suit les enfants ajoutés ou retirés, même si elle a été modifiée. Version gratuite : 2 routines pour chacun des 2 premiers enfants, comme les gommettes ; au-delà, grisées ou sous cadenas. |
| **Test fermé ouvert (17 déc.)** | Build `closed-test` 1.1.0 (10), avec les routines par enfant, publié dans Tests fermés › Alpha (France, Espagne) le 16 déc. Parcours testeur vérifié sur un vrai téléphone : page testeurs, mise à jour depuis le Play Store, « Version de test » et déblocage de Tribukit Famille. Reste à réunir 12 testeurs pendant 14 jours. |
| **Bienvenue** | Au premier lancement, on saisit les prénoms des enfants (au moins un) avant d'ouvrir l'appli, ou on charge le fichier « Partager famille » de l'autre parent. La famille ne compte que les enfants : plus de membre « Toute la famille ». Sauvegarde renommée « Partager famille » / « Charger famille ». |

---

## 3. Ce qui reste, dans l'ordre

Les étapes marquées 🧑 demandent une action du propriétaire du compte.

### A. 🧑 Build de test sur le téléphone

```bash
npx eas-cli@latest login
npx eas-cli@latest init                                         # relie le projet à ton compte Expo (ajoute projectId à app.json)
npx eas-cli@latest build -p android --profile preview          # APK installable directement
npx eas-cli@latest build -p android --profile development      # build de développement (pour itérer avec expo start)
```

Lors du premier build, EAS propose de générer la clé de signature Android. Il faut répondre oui : EAS la conserve.

### B. 🧑 Tests manuels sur l'appareil

Checklist :

- **Veilleuse :**
  - minuterie de 15 min écran éteint : la musique s'arrête et le volume baisse avant ;
  - lecture sur l'écran de verrouillage ;
  - feu vert du réveil (en mode test) ;
  - luminosité rétablie en sortant.
- **Agenda :**
  - un rappel « 15 min avant » arrive, avec quelques minutes d'écart au plus ;
  - le toucher ouvre l'agenda.
- **Sablier :** la notification de fin arrive, appli fermée.
- **Sauvegarde :** l'envoyer par e-mail, puis la restaurer après une désinstallation.
- **Bouton retour :** pendant Trois manches, Petit bac et Devine qui.
- **Payant :** mode test, puis cadenas, puis « Revenir à la version gratuite ».
- **Affichage :** police agrandie (réglages Android) et petit écran.

### C. 🧑 Play Console

Le pas-à-pas complet est dans [play-store.md](play-store.md) : réponses aux formulaires, textes de la fiche en français et en espagnol, notes de version. En bref :

1. Créer le compte développeur **personnel**. Il impose un **test fermé avec au moins 12 testeurs, inscrits pendant 14 jours**, avant la production.
2. Créer l'appli « Tribukit » : gratuite, français par défaut.
3. Remplir les déclarations :
   - politique de confidentialité : https://tribukit.com/confidentialite/, en ligne (voir [politique-confidentialite.md](politique-confidentialite.md)) ;
   - aucune donnée collectée, pas de publicité ;
   - public cible avec enfants, donc les règles « Familles » ;
   - service de premier plan « lecture multimédia », avec une vidéo de la veilleuse.
4. Remplir la fiche Play Store en français et en espagnol. L'icône et la bannière sont dans `assets/brand/` ; les captures se font sur le téléphone.
5. Lancer le test interne avec l'AAB de production, puis le test fermé.
6. Après les 14 jours, demander l'accès à la production.

### D. Facturation (développeur + 🧑 pour la Play Console)

**Décision (décembre 2026) : `expo-iap`, sans service tiers.** L'achat passe par Google Play seul et se vérifie sur le téléphone : pas de serveur, aucune donnée reçue, la promesse de confidentialité reste entière. RevenueCat ne sert qu'au compte famille (G) : il saura alors reprendre les achats existants (`syncPurchases`), sans rien demander aux familles.

Fait dans le code (version 1.1.0) :
- [src/premium/billing.ts](../src/premium/billing.ts) : connexion à Google Play, achat, restauration, prix lu sur le store. Un achat payé est confirmé tout de suite (sinon Google le rembourse sous 3 jours). Un paiement en attente débloque l'app quand Google le valide.
- `usePremiumSync()`, monté dans le layout racine : au lancement, le déblocage stocké est recalé sur Google Play (achat remboursé → reverrouillé ; store injoignable → rien ne change).
- `BILLING_READY = true`. Le bouton « mode test » ne reste qu'en développement (`__DEV__`), dans les APK preview (canal EAS Update `preview`, lu à l'exécution) et dans l'AAB du test fermé (profil EAS `closed-test`, drapeau `extra.closedTest`), en attendant que l'achat existe ([play-store.md](play-store.md), section 8 bis). Un déblocage de test est retiré au lancement d'un build de production.
- Barrière parentale (une multiplication) avant l'achat et avant toute sortie de l'app.
- Dans Expo Go, Google Play n'existe pas : l'écran affiche « Achat bientôt disponible » et garde le mode test.

Reste à faire, 🧑 dans la Play Console (détail dans [play-store.md](play-store.md), section 8) :
1. Envoyer un build 1.1.0 (il déclare la permission BILLING) sur le test interne : Google n'autorise la création d'un produit qu'après.
2. Créer le produit intégré `tribukit_famille`, non consommable, à 4,99 €, et l'activer. Il peut mettre quelques heures à devenir disponible.
3. Ajouter des « testeurs de licence » pour acheter sans payer pendant les tests.
4. Vérifier sur un téléphone : achat, annulation, restauration après réinstallation, remboursement (reverrouillage au lancement suivant).

### E. Lancement

1. Test interne, puis test fermé avec des familles de l'entourage.
2. Production, en France d'abord.
3. Suivre dans la Play Console :
   - installations ;
   - désinstallations à 7 jours ;
   - note moyenne ;
   - revenus et conversion ;
   - plantages (onglet « Android vitals »).

### F. Après le lancement

- Traduire l'appli en anglais (l'espagnol est fait : il suffit d'ajouter `en` au type `Lang` de `src/i18n/`, et TypeScript signale chaque texte à compléter).
- Ajouter du contenu pour Tribukit Famille : nouvelles berceuses, packs de mots, nouvelles histoires.
- Option : une alarme exacte pour des rappels à la minute près (permission `SCHEDULE_EXACT_ALARM`, que l'utilisateur doit accorder ; à justifier auprès de Google).

### G. Compte famille : les deux parents connectés, données synchronisées (développeur + 🧑)

**Décision.** Le compte famille fait partie de **Tribukit Famille**. Les deux parents se connectent avec Google et partagent un même compte famille :

- l'agenda, les enfants, les routines et les tableaux de gommettes sont **synchronisés entre leurs téléphones**, en direct. Une modification faite hors ligne part au retour du réseau ;
- **un seul achat vaut pour toute la famille** : l'autre parent est débloqué en rejoignant le compte ;
- sur un nouveau téléphone, on retrouve tout en se reconnectant. Cela remplace la sauvegarde Drive prévue jusqu'ici.

Sans compte famille, rien ne change : l'appli s'utilise entièrement sans connexion, les données restent sur le téléphone, et la sauvegarde en fichier JSON reste disponible.

Cette étape peut sortir après le lancement (E), dans une mise à jour. Les achats faits avant (avec `expo-iap`, étape D) seront repris par RevenueCat avec `syncPurchases` au moment de brancher le compte famille.

**Ce qui change par rapport au plan précédent.**

- **Il faut un serveur.** Le dossier Drive caché de l'appli (`appDataFolder`) appartient à un seul compte Google : deux parents ne peuvent pas le partager. Le plan « sauvegarde sur Drive » est abandonné.
- **Google Play ne partage pas un achat intégré entre deux comptes.** La bibliothèque familiale de Google Play exclut les achats intégrés. C'est donc l'appli qui rattache l'achat au compte famille.
- **Des données quittent le téléphone** : prénoms des enfants, agenda, routines. La politique de confidentialité, le formulaire « Sécurité des données », la suppression de compte et le RGPD sont à reprendre (point 4).

**Choix techniques recommandés.**

| Besoin | Choix | Pourquoi |
| --- | --- | --- |
| Connexion | Firebase Authentication, avec « Se connecter avec Google » | Le même compte Google retrouve sa famille sur un nouveau téléphone |
| Données partagées | Cloud Firestore, hébergé dans l'UE | Synchronisation en direct, cache hors ligne, règles d'accès par famille, quotas gratuits au démarrage |
| Bibliothèque | React Native Firebase (`@react-native-firebase/app`, `/auth`, `/firestore`) | S'appuie sur les SDK natifs Android, donc une persistance hors ligne fiable. Demande un build de développement, déjà en place |
| Achat partagé | RevenueCat, avec l'identifiant de la famille comme identifiant d'utilisateur | Vérifie l'achat côté serveur et le rend valable sur tous les téléphones de la famille, sans écrire de serveur |

Sans RevenueCat, il faudrait garder `expo-iap` et écrire une Cloud Function qui vérifie l'achat auprès de l'API Google Play, puis marque la famille comme payante : plus de code à maintenir.

**Parcours.**

1. Le parent A a acheté Tribukit Famille. Dans Réglages › Compte famille, il choisit « Créer le compte famille » et se connecte avec Google. Ses données actuelles deviennent celles de la famille.
2. « Inviter l'autre parent » crée un code de 6 caractères, valable 48 h et à usage unique. Il part par le menu de partage Android (SMS, WhatsApp…), avec un lien `tribukit://rejoindre/<code>` qui ouvre l'appli si elle est installée.
3. Le parent B installe l'appli gratuite, choisit « Rejoindre une famille », se connecte avec Google et saisit le code. S'il a déjà des données, l'appli propose d'abord de les sauvegarder en fichier, puis les remplace par celles de la famille. Tribukit Famille est alors débloqué chez lui aussi.
4. Sur un nouveau téléphone, il suffit de se reconnecter avec Google.
5. « Quitter la famille » garde une copie sur le téléphone et arrête la synchronisation. « Supprimer mon compte » efface le compte, et les données de la famille quand le dernier membre part.

**Ce qui est synchronisé.**

- Synchronisé : les membres de la famille (enfants, couleurs), l'agenda, les routines, les tableaux de gommettes.
- Reste sur chaque téléphone : les réglages des jeux et les cartes déjà vues, la veilleuse, le sablier, l'affichage du chrono des routines, le son de la danse des animaux.
- Rappels de l'agenda : chaque téléphone programme ses propres notifications à partir de l'agenda partagé. `useReminderSync` refait déjà tout le calendrier à chaque changement, il n'y a rien à modifier.

**🧑 Points à décider.**

- **Nombre de comptes par famille** : 2 adultes au lancement. La limite porte sur les comptes, pas sur les appareils : chaque parent peut se connecter sur un téléphone et une tablette. Ouvrir plus tard à d'autres proches (grands-parents, nounou) ?
- **Prix** : l'achat couvre désormais les deux parents et un service en ligne. Garder 4,99 € ou passer à 6,99 € ?
- **Départ du parent qui a payé** : avec le réglage par défaut de RevenueCat, l'achat le suit s'il restaure ses achats ailleurs, et la famille repasse en gratuit. À confirmer, puis à expliquer dans l'aide.

**1. 🧑 Console Firebase et RevenueCat (2 à 3 h).**

1. Créer le projet Firebase « Tribukit ».
2. Ajouter l'appli Android `com.tribukit.app` avec les empreintes SHA-1 de chaque clé de signature : celle du build de développement EAS et celle de la signature Play (Play Console › Intégrité de l'appli). Télécharger `google-services.json`.
3. Authentication : activer le fournisseur Google. Firebase crée le client OAuth Web dont la connexion a besoin. Écran de consentement : nom, logo, e-mail d'assistance, lien vers la politique de confidentialité. Seuls l'e-mail et le nom sont demandés, des droits de base qui n'exigent pas de vérification de l'appli.
4. Firestore : créer la base dans une **région de l'UE**. Ce choix est définitif.
5. Accepter l'avenant sur le traitement des données (RGPD) dans les réglages du projet.
6. Côté RevenueCat : créer le compte (gratuit jusqu'à 2 500 $ de revenus mensuels suivis, puis 1 %), l'appli Android, l'accès `famille` relié au produit `tribukit_famille`, et le compte de service Google Play qui lui permet de vérifier les achats. Puis `npx expo install react-native-purchases` en remplacement d'`expo-iap`, et `syncPurchases` au premier lancement pour reprendre les achats existants.

**2. Prototype (2 à 3 jours) : lever les risques avant de construire.**

- Vérifier que React Native Firebase et la bibliothèque de connexion Google fonctionnent avec Expo SDK 58 et RN 0.88 : plugins dans `app.json`, `google-services.json`, nouveau build de développement. Pour la connexion Google, les bibliothèques et leurs limites sont celles déjà relevées : version gratuite de `@react-native-google-signin/google-signin` sur l'ancien SDK déprécié, version payante sur Credential Manager, ou `react-native-nitro-google-signin`. Il suffit cette fois d'un jeton d'identité, sans droit Drive.
- Sur deux téléphones, avec deux comptes Google :
  - connexion, création de la famille, invitation, adhésion ;
  - un événement créé sur l'un apparaît sur l'autre en quelques secondes ;
  - des modifications faites en mode avion partent au retour du réseau ;
  - achat de test (testeur de licence) sur le premier, `logIn(familleId)` sur les deux : Tribukit Famille est débloqué sur le second sans rien acheter.
- Compter les lectures et écritures d'une semaine d'usage type, et en déduire le coût par famille.

**3. Intégration (2 à 3 semaines).**

- **Données dans Firestore** :
  - `familles/{id}` : membres, créateur, date ;
  - une sous-collection par domaine (`evenements`, `personnes`, `routines`, `tableaux`), avec **un document par élément**. Deux parents qui modifient deux événements différents ne s'écrasent pas. Sur un même élément, la dernière modification gagne ;
  - `invitations/{code}` pour les invitations.
- **Synchronisation « local d'abord »** dans `src/cloud/sync.ts`. Les écrans continuent de lire `useStoredState` et ne changent pas.
  - Envoi : à chaque changement d'une clé synchronisée, comparer avec le dernier état reçu et n'écrire que les éléments ajoutés, modifiés ou supprimés.
  - Réception : l'écoute en direct de Firestore réécrit la clé locale sans la renvoyer, pour éviter les boucles.
  - Ajouter au store de `useStoredState` un abonnement à une clé utilisable hors de React.
  - Conserver l'ordre des listes avec un champ `ordre`.
  - Coller une gommette dans une transaction, pour que deux ajouts simultanés ne s'écrasent pas.
- **Règles de sécurité Firestore** :
  - seuls les membres lisent et écrivent les données de leur famille ;
  - une invitation se lit par son code, jamais en liste ;
  - pour rejoindre, on ne peut ajouter que soi-même, avec une invitation valide, et s'il reste une place.

  Les règles sont testées avec l'émulateur Firebase.
- **Achat** : `Purchases.logIn(familleId)` à la création ou à l'adhésion, `logOut()` en quittant la famille. Un achat fait avant la création du compte famille y est rattaché.
- **Réglages › Compte famille** : créer, inviter, rejoindre, membres connectés, dernière synchronisation, quitter, supprimer le compte. Le bouton Google suit les règles de présentation de Google.
- **Lien d'invitation** : route `rejoindre/[code]`. Le schéma `tribukit://` existe déjà.
- **Stockage local** : clés `cloud.*` (compte, famille, dernière synchronisation), parmi les clés privées : elles ne sont jamais exportées dans un fichier de sauvegarde.

**4. 🧑 Conformité.**

- **Politique de confidentialité** à réécrire :
  - quelles données partent sur le serveur : l'e-mail et le nom du compte, les prénoms des enfants, l'agenda, les routines, les gommettes ;
  - où : Firebase, dans l'UE ;
  - pourquoi : la synchronisation entre les membres de la famille ;
  - combien de temps elles sont gardées, et comment les supprimer ;
  - sans compte famille, rien ne sort du téléphone.
- **« Sécurité des données » (C.5)** : déclarer ces données, collectées pour le fonctionnement de l'appli, chiffrées pendant le transfert, non partagées, avec suppression possible.
- **Suppression de compte** : Google Play impose un chemin dans l'appli **et** une page web (ou un formulaire) pour demander la suppression. Elle doit aussi effacer les données liées au compte.
- **RGPD** :
  - tenir le registre des traitements ;
  - base légale : l'exécution du service ;
  - minimisation : les prénoms seulement, ni photo ni date de naissance ;
  - hébergement dans l'UE, avenant accepté (point 1.5).

  À faire relire si possible.
- Le message « tout reste sur le téléphone » devient « sans compte famille, tout reste sur le téléphone ».

**5. Tests.**

- Unitaires :
  - comparaison des listes (éléments ajoutés, modifiés, supprimés) ;
  - application d'un changement reçu sans le renvoyer ;
  - règles Firestore sur l'émulateur.
- Sur deux téléphones :
  - création, invitation, adhésion avec et sans données locales ;
  - modifications croisées, mode avion des deux côtés ;
  - achat partagé, départ de la famille, suppression de compte, réinstallation.

---

## 4. Risques et points ouverts

- **Nom « Tribukit » :** vérifier la disponibilité à l'INPI et à l'EUIPO (marque) et celle du nom de domaine avant de dépenser en communication.
- **Marques des jeux :**
  - « Time's Up » est retiré ;
  - « Petit bac » est un nom générique ;
  - « Devine qui » est une expression courante, mais le visuel ne doit pas évoquer le jeu de société d'Hasbro.
- **Rappels approximatifs :** Android peut décaler une notification de quelques minutes sans alarme exacte (voir F).
- **Compte famille (G) :**
  - un coût serveur récurrent, payé par un achat unique : poser une alerte de budget dans Google Cloud dès la création du projet ;
  - une dépendance à deux services, Firebase et RevenueCat ;
  - des données d'enfants hébergées hors du téléphone, ce qui demande un soin particulier pour le RGPD.
- **Points de revue non traités, mineurs :**
  - pas de son quand une étape de routine se termine appli en arrière-plan ;
  - le sablier s'arrête si l'on quitte l'écran, ce qui est voulu mais pas signalé ;
  - pas de confirmation en quittant un formulaire à moitié rempli dans certains cas limites ;
  - à vérifier : le thème sombre forcé à « clair » via `expo-system-ui`.
- **Licence :** le fichier `LICENSE` est celui du modèle Expo (MIT, « 650 Industries »). Il faut le remplacer par la licence choisie pour Tribukit (par exemple « tous droits réservés » si le code reste privé), et vérifier que le dépôt GitHub est bien privé.
- **Permissions Android :** le premier AAB déclarait des permissions que l'appli n'utilise pas. Elles sont bloquées dans `app.json` (`android.blockedPermissions`) depuis le `versionCode` 3 :
  - `ACTIVITY_RECOGNITION`, ajoutée par `expo-sensors` pour le podomètre ;
  - `WRITE_SETTINGS`, ajoutée par `expo-brightness` pour la luminosité système ;
  - le stockage externe et `SYSTEM_ALERT_WINDOW`, ajoutés par le modèle Expo.

  Après l'ajout d'un module natif, relire la liste dans la Play Console (onglet « App bundle explorer »).
