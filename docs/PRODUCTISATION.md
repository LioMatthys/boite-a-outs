# Tribukit : plan de productisation

*État au 29 novembre 2026.*

Tribukit est une appli Android qui regroupe les petits outils de la vie de famille : agenda, routines, gommettes, sablier, jeux, veilleuse.

Ce document fixe :

- ce qui reste gratuit et ce que l'on fait payer ;
- ce qui est déjà prêt ;
- les étapes restantes jusqu'à la publication sur le Play Store, en distinguant celles qui demandent une action du propriétaire du compte.

---

## 1. Le modèle : gratuit + « Tribukit Famille »

**Principe.** Les outils du quotidien restent gratuits, pour que l'appli devienne une habitude et récolte de bonnes notes. Un **achat unique** débloque le reste : contenus en plus et usage sans limite.

**Pourquoi pas d'abonnement.** Les données restent sur le téléphone. Il n'y a donc pas de serveur ni de coût récurrent à couvrir, et les parents rejettent volontiers les abonnements pour ce type d'outil.

**Pourquoi pas de publicité.** Les enfants utilisent l'appli. La publicité y serait malvenue et imposerait les contraintes Google sur les annonces pour les familles.

| Outil | Gratuit | Tribukit Famille |
| --- | --- | --- |
| Agenda de la famille + rappels | ✅ complet | — |
| Sablier | ✅ complet | — |
| Dés & tirage, Petit bac, Devine qui | ✅ complets | — |
| Routines | 2 routines (matin, soir) | illimitées |
| Gommettes | 2 tableaux (2 enfants) | un par enfant, sans limite |
| Veilleuse | lumière + 2 berceuses + minuterie | toutes les berceuses + feu vert du réveil |
| Trois manches, Histoires du soir, En voiture | — | ✅ |
| Sauvegarde / restauration | ✅ | — |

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
| **Marque** | Nom Tribukit. Jeu de logos complet dans `assets/brand/`, généré par `npm run brand` : symbole, logo avec et sans le nom, horizontal et vertical, clair et sombre, monochrome, icône Play 512 px, bannière 1024 × 500. Icônes de l'appli : adaptative, à thème, notification, démarrage. |
| **Configuration** | `app.json` passé à Tribukit (identifiant `life.overture.tribukit`, schéma `tribukit://`). |
| **Payant** | Module `src/premium/` : règles, état d'achat, écran « Tribukit Famille » (`/premium`), cadenas sur les jeux, routines, gommettes, berceuses et feu vert. La facturation reste à brancher (étape D). D'ici là, un bouton « Débloquer en mode test » permet de tout essayer. |
| **Fiabilité des données** | Une écriture au démarrage ne peut plus effacer des données. Une sauvegarde est vérifiée clé par clé avant import. L'import est sûr : on écrit d'abord, on nettoie ensuite. Un écran de secours propose de réessayer ou de repartir de zéro. L'achat n'est pas transmis par une sauvegarde. |
| **Rappels** | Resynchronisés à chaque retour dans l'appli. Masqués sur l'écran de verrouillage. Toucher un rappel ouvre l'agenda. L'autorisation des notifications est redemandée après une restauration. |
| **Veilleuse** | Réglages en pleine page. La minuterie s'arrête aussi écran verrouillé. Le mode audio et la luminosité sont rétablis en sortant. |
| **Jeux** | Une partie en cours n'est plus perdue par le bouton retour (confirmation). Le jeu « Time's Up » est renommé « Trois manches », car le nom est une marque déposée. Divers blocages corrigés : en-tête qui disparaissait, tirage de lettre, noms en double, roue modifiable en tournant. |
| **Écrans** | Le clavier ne cache plus les champs. La date du jour se met à jour après minuit. Une confirmation est demandée avant de retirer un membre de la famille. Notification du sablier : précise, et n'efface plus les rappels de l'agenda. Abréviations de mois corrigées. |
| **Accessibilité** | Libellés pour TalkBack sur les boutons à icône, les crans, les pastilles de couleur et les dés. Zones tactiles agrandies. Contraste du texte secondaire conforme AA. |
| **Qualité** | Tests unitaires (`npm test`) sur : dates et récurrence, rappels, stockage, sauvegarde, règles gratuit/payant, contenus. Vérification des types et lint au vert. |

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

1. Créer le compte développeur. Les frais d'inscription sont uniques ; vérifier le montant actuel.
2. Créer l'appli « Tribukit », langue par défaut : français.
3. Remplir la fiche Play Store :
   - icône : `assets/brand/play-store-icone-512.png` ;
   - bannière : `assets/brand/play-store-banniere-1024x500.png` ;
   - captures d'écran, à faire sur le téléphone ;
   - description courte et longue.
4. Mettre en ligne la politique de confidentialité, dont le texte est prêt dans [politique-confidentialite.md](politique-confidentialite.md). Il suffit par exemple d'activer GitHub Pages sur le dépôt.
5. Remplir le formulaire « Sécurité des données » : **aucune donnée collectée ni partagée**. Tout reste sur l'appareil, sans compte ni analytics.
6. Faire la classification du contenu (questionnaire IARC).
7. Choisir le public cible : les parents. Si des enfants sont visés, les règles « Familles » de Google s'appliquent. C'est compatible, puisqu'il n'y a ni pub ni SDK tiers, mais c'est à déclarer honnêtement.
8. Déclarer le **service de premier plan « lecture multimédia »**, utilisé par la veilleuse pour jouer en arrière-plan. Google demande une courte vidéo qui montre l'usage.
9. Si le compte est un compte personnel récent, Google impose un **test fermé** avec un minimum de testeurs pendant 14 jours avant la production. Vérifier le nombre exact au moment de créer le compte.

### D. Facturation (développeur + 🧑 pour la Play Console)

1. 🧑 Dans la Play Console, créer le produit intégré `tribukit_famille`, non consommable, à 4,99 €.
2. Installer la bibliothèque recommandée par la doc Expo : `npx expo install expo-iap`. Il n'y a pas de serveur tiers ; RevenueCat est l'alternative si l'on veut des statistiques d'achat.
3. Implémenter `purchase()` et `restore()` dans [src/premium/billing.ts](../src/premium/billing.ts) et passer `BILLING_READY` à `true` : le bouton « mode test » disparaît alors.
4. Appeler `restore()` au lancement, pour retrouver un achat après une réinstallation.
5. 🧑 Ajouter des « testeurs de licence » dans la Play Console, pour acheter sans payer pendant les tests.
6. Construire un build de production : `npx eas-cli@latest build -p android --profile production`.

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

- Traduire l'appli en anglais et en espagnol. Le nom est déjà prévu pour.
- Ajouter du contenu pour Tribukit Famille : nouvelles berceuses, packs de mots, nouvelles histoires.
- Option : une alarme exacte pour des rappels à la minute près (permission `SCHEDULE_EXACT_ALARM`, que l'utilisateur doit accorder ; à justifier auprès de Google).

---

## 4. Risques et points ouverts

- **Nom « Tribukit » :** vérifier la disponibilité à l'INPI et à l'EUIPO (marque) et celle du nom de domaine avant de dépenser en communication.
- **Marques des jeux :**
  - « Time's Up » est retiré ;
  - « Petit bac » est un nom générique ;
  - « Devine qui » est une expression courante, mais le visuel ne doit pas évoquer le jeu de société d'Hasbro.
- **Rappels approximatifs :** Android peut décaler une notification de quelques minutes sans alarme exacte (voir F).
- **Points de revue non traités, mineurs :**
  - pas de son quand une étape de routine se termine appli en arrière-plan ;
  - le sablier s'arrête si l'on quitte l'écran, ce qui est voulu mais pas signalé ;
  - pas de confirmation en quittant un formulaire à moitié rempli dans certains cas limites ;
  - à vérifier : le thème sombre forcé à « clair » via `expo-system-ui`.
- **Licence :** le fichier `LICENSE` est celui du modèle Expo (MIT, « 650 Industries »). Il faut le remplacer par la licence choisie pour Tribukit (par exemple « tous droits réservés » si le code reste privé), et vérifier que le dépôt GitHub est bien privé.
- **Permissions Android :** vérifier dans la Play Console (onglet « App bundle explorer ») la liste réelle des permissions du premier build, et retirer celles qui ne servent pas (`blockedPermissions` dans `app.json`).
