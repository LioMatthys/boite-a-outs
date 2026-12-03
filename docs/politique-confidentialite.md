# Politique de confidentialité

Le texte publié, en français et en espagnol, est en ligne à l'adresse **https://liomatthys.github.io/boite-a-outs/**. C'est l'adresse à donner dans la Play Console et sur la fiche du Play Store.

## Où se trouve le texte

C'est le fichier `index.html` de la branche `gh-pages`, publiée par GitHub Pages. Cette branche contient seulement la page et le logo. Elle ne partage rien avec le code de l'appli.

## Modifier la page

```bash
git worktree add ../tribukit-pages gh-pages     # copie de travail de la branche, à côté du projet
# modifier ../tribukit-pages/index.html : les deux langues et la date de mise à jour
git -C ../tribukit-pages commit -am "Politique de confidentialité : …"
git -C ../tribukit-pages push
git worktree remove ../tribukit-pages
```

La page en ligne est à jour une à deux minutes après le push.

## Ce qu'il faudra reprendre

- **Facturation (étape D) :** quand Tribukit Famille sera en vente, réécrire le paragraphe « Achats » : Google Play et RevenueCat.
- **Compte famille (étape G) :** les données synchronisées et la suppression du compte.
- **Nouvelle autorisation Android :** l'ajouter au tableau des autorisations.
