# Politique de confidentialité

Le texte publié, en français et en espagnol, est en ligne à l'adresse **https://tribukit.com/confidentialite/**. C'est l'adresse à donner dans la Play Console et sur la fiche du Play Store.

Jusqu'au versionCode 8, l'appli (Réglages › À propos) et la console donnaient l'ancienne adresse https://liomatthys.github.io/boite-a-outs/. Elle redirige vers tribukit.com en gardant le chemin, donc vers l'accueil du site, dont le pied de page mène à la politique.

## Où se trouve le texte

C'est le fichier `confidentialite/index.html` de la branche `gh-pages`, publiée par GitHub Pages sur le domaine tribukit.com (fichier `CNAME`). Cette branche contient seulement le site, sans rien partager avec le code de l'appli :

- l'accueil (`index.html`, source dans `site/index.html`) ;
- la page d'inscription des testeurs (`testeurs/`, source dans `site/testeurs/`) ;
- cette politique, dont la seule source est la branche ;
- le kit de la marque (`assets/`, copie de `site/assets/` générée par `npm run brand`).

## Modifier le site

```bash
git worktree add ../tribukit-pages gh-pages     # copie de travail de la branche, à côté du projet
# politique : modifier ../tribukit-pages/confidentialite/index.html, les deux langues et la date de mise à jour
# accueil ou testeurs : copier site/index.html ou site/testeurs/index.html, et site/assets/ s'il a changé
git -C ../tribukit-pages add -A
git -C ../tribukit-pages commit -m "Politique de confidentialité : …"
git -C ../tribukit-pages push
git worktree remove ../tribukit-pages
```

Le site en ligne est à jour une à deux minutes après le push.

## Ce qu'il faudra reprendre

- **Compte famille (étape G) :** les données synchronisées, la suppression du compte, et RevenueCat dans le paragraphe « Achats » s'il traite les achats.
- **Nouvelle autorisation Android :** l'ajouter au tableau des autorisations.
