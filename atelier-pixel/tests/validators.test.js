/* Tests unitaires de validators.js.
   Node :        node --test
   Navigateur :  ouvrir tests.html (même fichier, via un petit lanceur) */
(function (root) {
  'use strict';
  var enNode = typeof module !== 'undefined' && module.exports;
  var V = enNode ? require('../validators.js') : root.Validators;
  var test = enNode ? require('node:test') : root.__test;
  var assert = enNode ? require('node:assert/strict') : root.__assert;

  var COMPTE = { email: 'demo@exemple.fr', mdp: 'motdepasse123' };

  /* ---------- nom ---------- */
  test('nom : accepte 2 caractères ou plus', function () {
    assert.equal(V.nom('Al'), '', `V.nom('Al') devrait être accepté`);
    assert.equal(V.nom('Nathan'), '', `V.nom('Nathan') devrait être accepté`);
  });
  test('nom : refuse vide, 1 caractère ou espaces seuls', function () {
    assert.notEqual(V.nom(''), '', `V.nom('') devrait être refusé`);
    assert.notEqual(V.nom('A'), '', `V.nom('A') devrait être refusé`);
    assert.notEqual(V.nom('   '), '', `V.nom('   ') devrait être refusé`);
    assert.notEqual(V.nom(undefined), '', `V.nom(undefined) devrait être refusé`);
  });

  /* ---------- email ---------- */
  test('email : accepte des adresses valides', function () {
    assert.equal(V.email('nom@exemple.fr'), '', `V.email('nom@exemple.fr') devrait être accepté`);
    assert.equal(V.email('  prenom.nom+test@sous.domaine.com  '), '', `V.email('  prenom.nom+test@sous.domaine.com  ') devrait être accepté`);
  });
  test('email : refuse des adresses invalides', function () {
    ['', 'nom', 'nom@', '@exemple.fr', 'nom@exemple', 'nom@exemple.f', 'no m@exemple.fr', 'a@@b.fr']
      .forEach(function (v) { assert.notEqual(V.email(v), '', 'devrait refuser : ' + JSON.stringify(v)); });
  });

  test('email : accepte les majuscules, refuse les virgules et les espaces au milieu', function () {
    assert.equal(V.email('NOM@EXEMPLE.FR'), '', `V.email('NOM@EXEMPLE.FR') devrait être accepté`);
    assert.notEqual(V.email('nom@exemple,fr'), '', `V.email('nom@exemple,fr') devrait être refusé`);
    assert.notEqual(V.email('nom@exe mple.fr'), '', `V.email('nom@exe mple.fr') devrait être refusé`);
    assert.notEqual(V.email(null), '', `V.email(null) devrait être refusé`);
  });
  test('chaque règle renvoie un message d’erreur lisible (texte non vide)', function () {
    [V.nom(''), V.email(''), V.sujet(''), V.message(''), V.consentement(false), V.motDePasse(''),
      V.date('2000-01-01', '2026-12-15')].forEach(function (m) {
      assert.equal(typeof m, 'string');
      assert.ok(m.length > 10, 'message trop court : ' + JSON.stringify(m));
    });
  });

  /* ---------- sujet ---------- */
  test('sujet : refuse la valeur vide, accepte un choix', function () {
    assert.notEqual(V.sujet(''), '', `V.sujet('') devrait être refusé`);
    assert.equal(V.sujet('Refonte'), '', `V.sujet('Refonte') devrait être accepté`);
  });

  /* ---------- date ---------- */
  test('date : un champ vide est accepté (optionnel)', function () {
    assert.equal(V.date('', '2026-12-15'), '', `V.date('', '2026-12-15') devrait être accepté`);
  });
  test('date : refuse le passé, accepte aujourd’hui et le futur', function () {
    assert.notEqual(V.date('2026-12-14', '2026-12-15'), '', `V.date('2026-12-14', '2026-12-15') devrait être refusé`);
    assert.equal(V.date('2026-12-15', '2026-12-15'), '', `V.date('2026-12-15', '2026-12-15') devrait être accepté`);
    assert.equal(V.date('2027-01-01', '2026-12-15'), '', `V.date('2027-01-01', '2026-12-15') devrait être accepté`);
  });
  test('dateIso : formate avec des zéros (AAAA-MM-JJ)', function () {
    assert.equal(V.dateIso(new Date(2026, 0, 5)), '2026-01-05');
    assert.equal(V.dateIso(new Date(2026, 11, 15)), '2026-12-15');
  });

  /* ---------- message ---------- */
  test('message : limite à 20 caractères utiles', function () {
    assert.notEqual(V.message('x'.repeat(19)), '', `V.message('x'.repeat(19)) devrait être refusé`);
    assert.equal(V.message('x'.repeat(20)), '', `V.message('x'.repeat(20)) devrait être accepté`);
  });
  test('message : les espaces autour ne comptent pas', function () {
    assert.notEqual(V.message('   ' + 'x'.repeat(10) + '   '), '', `V.message('   ' + 'x'.repeat(10) + '   ') devrait être refusé`);
  });

  /* ---------- consentement ---------- */
  test('consentement : exige la case cochée', function () {
    assert.notEqual(V.consentement(false), '', `V.consentement(false) devrait être refusé`);
    assert.equal(V.consentement(true), '', `V.consentement(true) devrait être accepté`);
  });

  /* ---------- mot de passe ---------- */
  test('motDePasse : minimum 8 caractères, espaces comptés', function () {
    assert.notEqual(V.motDePasse('1234567'), '', `V.motDePasse('1234567') devrait être refusé`);
    assert.equal(V.motDePasse('12345678'), '', `V.motDePasse('12345678') devrait être accepté`);
    assert.equal(V.motDePasse('a b c d e'), '', `V.motDePasse('a b c d e') devrait être accepté`);
    assert.notEqual(V.motDePasse(''), '', `V.motDePasse('') devrait être refusé`);
  });

  /* ---------- identifiants ---------- */
  test('identifiants : accepte le bon compte', function () {
    assert.equal(V.identifiants('demo@exemple.fr', 'motdepasse123', COMPTE), true);
  });
  test('identifiants : e-mail insensible à la casse et aux espaces', function () {
    assert.equal(V.identifiants('  DEMO@Exemple.FR ', 'motdepasse123', COMPTE), true);
  });
  test('identifiants : mot de passe sensible à la casse', function () {
    assert.equal(V.identifiants('demo@exemple.fr', 'MotDePasse123', COMPTE), false);
  });
  test('identifiants : refuse un mauvais e-mail ou un mot de passe vide', function () {
    assert.equal(V.identifiants('autre@exemple.fr', 'motdepasse123', COMPTE), false);
    assert.equal(V.identifiants('demo@exemple.fr', '', COMPTE), false);
  });
  test('identifiants : les espaces autour du mot de passe comptent', function () {
    assert.equal(V.identifiants('demo@exemple.fr', ' motdepasse123', COMPTE), false);
    assert.equal(V.identifiants('demo@exemple.fr', 'motdepasse123 ', COMPTE), false);
  });
  test('identifiants : des champs absents ne plantent pas et sont refusés', function () {
    assert.equal(V.identifiants(undefined, undefined, COMPTE), false);
    assert.equal(V.identifiants(null, null, COMPTE), false);
  });

  /* ---------- export JSON ---------- */
  var MAINTENANT = new Date('2026-12-15T14:46:00.000Z');
  var SAISIE = { nom: '  Ada Lovelace ', email: ' ADA@Exemple.fr ', sujet: 'Refonte', date: '2027-01-11', message: '  Bonjour, je souhaite refaire mon site.  ', consentement: true };

  test('construireDemande : nettoie les valeurs et ajoute la date de création', function () {
    var d = V.construireDemande(SAISIE, MAINTENANT);
    assert.equal(d.nom, 'Ada Lovelace');
    assert.equal(d.email, 'ada@exemple.fr');
    assert.equal(d.sujet, 'Refonte');
    assert.equal(d.dateDebut, '2027-01-11');
    assert.equal(d.message, 'Bonjour, je souhaite refaire mon site.');
    assert.equal(d.consentement, true);
    assert.equal(d.creeLe, '2026-12-15T14:46:00.000Z');
  });
  test('construireDemande : une date vide devient null', function () {
    var d = V.construireDemande({ nom: 'Ada', email: 'a@b.fr', sujet: 'Autre', date: '', message: 'x', consentement: true }, MAINTENANT);
    assert.equal(d.dateDebut, null);
  });
  test('construireDemande : le consentement est toujours un booléen', function () {
    var d = V.construireDemande({ consentement: 'on' }, MAINTENANT);
    assert.equal(d.consentement, false);
  });
  test('versJson : produit un JSON valide qui redonne le même objet', function () {
    var d = V.construireDemande(SAISIE, MAINTENANT);
    var json = V.versJson(d);
    var relu = JSON.parse(json);
    assert.equal(relu.nom, d.nom);
    assert.equal(relu.dateDebut, d.dateDebut);
    assert.equal(relu.creeLe, d.creeLe);
    assert.ok(json.indexOf('\n') !== -1, 'JSON indenté sur plusieurs lignes');
  });
  test('versJson : échappe les guillemets et les retours à la ligne du message', function () {
    var d = V.construireDemande({ nom: 'A', email: 'a@b.fr', sujet: 'Autre', message: 'Il a dit "oui"\nligne 2', consentement: true }, MAINTENANT);
    assert.equal(JSON.parse(V.versJson(d)).message, 'Il a dit "oui"\nligne 2');
  });

  /* ---------- récapitulatif ---------- */
  test('recapTexte : une ligne par champ, terminée par un retour à la ligne', function () {
    var t = V.recapTexte([['Nom', 'Ada'], ['Sujet', 'Refonte']]);
    assert.equal(t, 'Nom : Ada\nSujet : Refonte\n');
  });
})(typeof window !== 'undefined' ? window : this);
