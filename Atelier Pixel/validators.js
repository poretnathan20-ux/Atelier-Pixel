/* Fonctions pures de validation : aucune dépendance au DOM, donc faciles à tester.
   Chaque règle renvoie '' si la valeur est valide, sinon le message d'erreur à afficher. */
(function (root) {
  'use strict';

  var REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function texte(v) { return v == null ? '' : String(v); }

  function nom(v) {
    return texte(v).trim().length >= 2 ? '' : 'Indiquez votre nom (2 caractères minimum).';
  }

  function email(v) {
    return REGEX_EMAIL.test(texte(v).trim()) ? '' : 'Saisissez une adresse e-mail valide, par exemple nom@exemple.fr.';
  }

  function sujet(v) {
    return texte(v) ? '' : 'Choisissez un sujet dans la liste.';
  }

  /* aujourdhui : date du jour au format AAAA-MM-JJ (voir dateIso) */
  function date(v, aujourdhui) {
    if (!v) return '';
    return v >= aujourdhui ? '' : 'La date doit être aujourd’hui ou plus tard.';
  }

  function message(v) {
    return texte(v).trim().length >= 20 ? '' : 'Décrivez votre projet en 20 caractères minimum.';
  }

  function consentement(coche) {
    return coche ? '' : 'Cochez la case pour envoyer votre demande.';
  }

  function motDePasse(v) {
    return texte(v).length >= 8 ? '' : 'Le mot de passe fait au moins 8 caractères.';
  }

  /* Date locale au format AAAA-MM-JJ, comparable à la valeur d'un <input type="date"> */
  function dateIso(d) {
    var mois = String(d.getMonth() + 1).padStart(2, '0');
    var jour = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mois + '-' + jour;
  }

  /* L'e-mail ne tient pas compte de la casse ni des espaces autour ; le mot de passe, si. */
  function identifiants(mail, mdp, compte) {
    return texte(mail).trim().toLowerCase() === compte.email && texte(mdp) === compte.mdp;
  }

  /* champs : [[libellé, valeur], ...] */
  function recapTexte(champs) {
    return champs.map(function (c) { return c[0] + ' : ' + c[1]; }).join('\n') + '\n';
  }

  /* Objet de données du formulaire de contact, prêt à être converti en JSON.
     valeurs : { nom, email, sujet, date, message, consentement } ; maintenant : un objet Date */
  function construireDemande(valeurs, maintenant) {
    return {
      nom: texte(valeurs.nom).trim(),
      email: texte(valeurs.email).trim().toLowerCase(),
      sujet: texte(valeurs.sujet),
      dateDebut: valeurs.date ? texte(valeurs.date) : null,
      message: texte(valeurs.message).trim(),
      consentement: valeurs.consentement === true,
      creeLe: maintenant.toISOString()
    };
  }

  function versJson(objet) {
    return JSON.stringify(objet, null, 2);
  }

  var API = {
    nom: nom, email: email, sujet: sujet, date: date, message: message,
    consentement: consentement, motDePasse: motDePasse,
    dateIso: dateIso, identifiants: identifiants, recapTexte: recapTexte,
    construireDemande: construireDemande, versJson: versJson
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Validators = API;
})(typeof window !== 'undefined' ? window : this);
