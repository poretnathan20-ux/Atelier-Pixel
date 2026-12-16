/* Tests des pages HTML (Node uniquement, lus depuis le disque).
   Ils bloquent le déploiement si une page est cassée : lien vers un fichier absent,
   élément manquant dont script.js a besoin, script chargé dans le mauvais ordre... */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RACINE = path.join(__dirname, '..');
const PAGES = ['index.html', 'contact.html', 'connexion.html', 'tests.html'];
const lire = (f) => fs.readFileSync(path.join(RACINE, f), 'utf8');
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

/* ---------- chaque page ---------- */
for (const page of PAGES) {
  test(`${page} : existe, en français, avec un titre`, () => {
    assert.ok(fs.existsSync(path.join(RACINE, page)), `${page} est introuvable`);
    const html = lire(page);
    assert.match(html, /^<!DOCTYPE html>/i, `${page} doit commencer par <!DOCTYPE html>`);
    assert.match(html, /<html lang="fr"/, `${page} doit avoir lang="fr"`);
    assert.match(html, /<title>[^<]+<\/title>/, `${page} doit avoir un <title> non vide`);
    assert.match(html, /<meta name="viewport"/, `${page} doit avoir la balise viewport (mobile)`);
  });

  test(`${page} : aucun lien ni fichier local cassé`, () => {
    const html = lire(page);
    const cibles = [...html.matchAll(/\s(?:href|src)="([^"#?]+)[^"]*"/g)]
      .map((m) => m[1])
      .filter((c) => !/^(https?:|mailto:|tel:|data:)/.test(c));
    for (const c of cibles) {
      assert.ok(fs.existsSync(path.join(RACINE, c)), `${page} pointe vers "${c}" qui n'existe pas`);
    }
  });

  test(`${page} : pas d'id en double`, () => {
    const tous = [...lire(page).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    const doublons = tous.filter((id, i) => tous.indexOf(id) !== i);
    assert.deepEqual(doublons, [], `ids en double dans ${page} : ${doublons.join(', ')}`);
  });
}

/* ---------- pages qui utilisent script.js ---------- */
for (const page of ['index.html', 'contact.html', 'connexion.html']) {
  test(`${page} : validators.js est chargé avant script.js`, () => {
    const html = lire(page);
    const v = html.indexOf('src="validators.js"');
    const s = html.indexOf('src="script.js"');
    assert.ok(v !== -1, `${page} ne charge pas validators.js`);
    assert.ok(s !== -1, `${page} ne charge pas script.js`);
    assert.ok(v < s, `${page} : validators.js doit être chargé avant script.js`);
  });

  test(`${page} : la navigation mène aux trois pages`, () => {
    const html = lire(page);
    for (const lien of ['index.html', 'contact.html', 'connexion.html']) {
      assert.ok(html.includes(`href="${lien}"`), `${page} : lien vers ${lien} absent du menu`);
    }
    assert.ok(ids(html).has('nav-connexion'), `${page} : id="nav-connexion" manquant`);
  });
}

/* ---------- les éléments dont script.js a besoin existent ---------- */
test('contact.html : contient tous les éléments utilisés par script.js', () => {
  const present = ids(lire('contact.html'));
  const requis = ['contact-form', 'recap', 'recap-liste', 'message', 'compteur', 'json',
    'copier', 'copier-json', 'nouveau'];
  for (const champ of ['nom', 'email', 'sujet', 'date', 'message', 'rgpd']) {
    requis.push(champ, 'err-' + champ);
  }
  const manquants = requis.filter((id) => !present.has(id));
  assert.deepEqual(manquants, [], `contact.html : id manquants -> ${manquants.join(', ')}`);
});

test('connexion.html : contient tous les éléments utilisés par script.js', () => {
  const present = ids(lire('connexion.html'));
  const requis = ['login-form', 'espace', 'espace-nom', 'login-msg', 'mdp', 'voir-mdp',
    'deconnexion', 'email', 'err-email', 'err-mdp'];
  const manquants = requis.filter((id) => !present.has(id));
  assert.deepEqual(manquants, [], `connexion.html : id manquants -> ${manquants.join(', ')}`);
});

test('contact.html : chaque champ validé a un attribut name identique à son id', () => {
  const html = lire('contact.html');
  for (const champ of ['nom', 'email', 'sujet', 'date', 'message', 'rgpd']) {
    assert.match(html, new RegExp(`id="${champ}" name="${champ}"`), `contact.html : le champ ${champ} doit avoir name="${champ}"`);
  }
});

/* ---------- les fichiers JavaScript se chargent sans erreur de syntaxe ---------- */
test('validators.js et script.js : pas d\'erreur de syntaxe', () => {
  const vm = require('node:vm');
  for (const f of ['validators.js', 'script.js']) {
    assert.doesNotThrow(() => new vm.Script(lire(f), { filename: f }), `${f} contient une erreur de syntaxe`);
  }
});
