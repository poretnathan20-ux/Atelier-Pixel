# Atelier Pixel

Petit site de démonstration en trois pages (accueil, contact, connexion), sans base de données, avec tests unitaires.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html`, `contact.html`, `connexion.html` | Les trois pages |
| `style.css` | Design blanc et sobre |
| `validators.js` | Règles de validation (fonctions pures, testées) |
| `script.js` | Branche les règles sur les formulaires |
| `tests/validators.test.js` | Tests unitaires |
| `tests.html` | Les mêmes tests dans le navigateur, avec le détail obtenu / attendu |

## Lancer les tests

```
npm test
```

(équivalent de `node --test`, Node 18 ou plus récent). Le code de sortie est non nul si un test échoue.

## Faire échouer un test volontairement

Dans `validators.js`, changer la longueur minimale du mot de passe :

```js
return texte(v).length >= 8 ? '' : '...';   // remplacer 8 par 6
```

Puis `npm test` : le test `motDePasse : minimum 8 caractères` passe en échec et affiche la valeur attendue et la valeur obtenue. Remettre `8` pour revenir au vert.

## Envoyer sur GitHub

```
git init
git add .
git commit -m "Site Atelier Pixel avec tests unitaires"
git branch -M main
git remote add origin https://github.com/<votre-compte>/atelier-pixel.git
git push -u origin main
```

À chaque push, GitHub Actions lance les tests (onglet **Actions** du dépôt) : une coche verte si tout est bon, une croix rouge avec le détail de l'erreur sinon.

## Mise en ligne

Site statique : GitHub Pages ou Render (Static Site, sans commande de build, racine du dépôt comme dossier publié).
