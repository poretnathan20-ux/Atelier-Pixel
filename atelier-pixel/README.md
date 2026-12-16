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

## Mise en ligne sur Render, bloquée si un test échoue

Dans Render, service **atelier-pixel** (Static Site) → **Settings** → **Build & Deploy** :

| Réglage | Valeur |
| --- | --- |
| Root Directory | `atelier-pixel` (le dossier du dépôt qui contient `package.json`) |
| Build Command | `npm test` |
| Publish Directory | `.` |

Version de Node : le fichier `.node-version` (22) est lu par Render.

À chaque push sur GitHub, Render lance `npm test` avant de publier :

- tous les tests passent → **Deploy live**, le nouveau site est en ligne ;
- un test échoue → **Build failed**, rien n'est publié et **l'ancienne version reste en ligne**.
  Le détail (nom du test, valeur attendue / obtenue) est dans l'onglet **Logs** du déploiement.

## Les tests

| Fichier | Ce qu'il vérifie |
| --- | --- |
| `tests/validators.test.js` | Les règles des formulaires : nom, e-mail, sujet, date, message, consentement, mot de passe, identifiants, export JSON |
| `tests/pages.test.js` | Les pages HTML : titre et `lang="fr"`, aucun lien vers un fichier absent, pas d'id en double, ordre des scripts, menu complet, présence de tous les éléments utilisés par `script.js`, pas d'erreur de syntaxe JS |

## Cas pour tester le blocage

Faire une seule modification, pousser sur GitHub, regarder le déploiement Render échouer, puis annuler la modification.

| Cas | Modification | Test en échec |
| --- | --- | --- |
| Règle cassée | `validators.js` : `>= 8` → `>= 6` dans `motDePasse` | `motDePasse : minimum 8 caractères` |
| E-mail trop permissif | `validators.js` : `{2,}` → `{1,}` dans `REGEX_EMAIL` | `email : refuse des adresses invalides` |
| Lien cassé | `contact.html` : `href="style.css"` → `href="styles.css"` | `contact.html : aucun lien ni fichier local cassé` |
| Élément supprimé | `connexion.html` : `id="err-mdp"` → `id="erreur-mdp"` | `connexion.html : contient tous les éléments utilisés par script.js` |
| Scripts inversés | `index.html` : mettre `script.js` avant `validators.js` | `index.html : validators.js est chargé avant script.js` |
| Erreur de syntaxe | `script.js` : supprimer une `}` | `validators.js et script.js : pas d'erreur de syntaxe` |
| Cas qui passe | Changer un texte de `index.html` | aucun : le site est publié |
