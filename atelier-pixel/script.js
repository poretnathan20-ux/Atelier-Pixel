/* Script commun aux trois pages : validation, connexion de démonstration, état de la navigation */
(function () {
  'use strict';

  /* ---------- Session (navigateur uniquement, perdue à la fermeture de l'onglet) ---------- */
  function lireSession() {
    try { return sessionStorage.getItem('utilisateur'); } catch (e) { return null; }
  }
  function ecrireSession(valeur) {
    try {
      if (valeur) sessionStorage.setItem('utilisateur', valeur);
      else sessionStorage.removeItem('utilisateur');
    } catch (e) { /* stockage indisponible : la session ne durera que sur cette page */ }
  }

  var lienConnexion = document.getElementById('nav-connexion');
  function majNavigation() {
    if (!lienConnexion) return;
    var u = lireSession();
    lienConnexion.textContent = u ? 'Mon espace' : 'Connexion';
  }
  majNavigation();

  /* ---------- Validation générique ---------- */
  function creerValidation(form, regles) {
    function valider(nom) {
      var el = form.elements[nom];
      var erreur = regles[nom](el.value, el);
      var champ = el.closest('.field');
      document.getElementById('err-' + nom).textContent = erreur;
      if (erreur) { champ.setAttribute('data-invalid', ''); el.setAttribute('aria-invalid', 'true'); }
      else { champ.removeAttribute('data-invalid'); el.removeAttribute('aria-invalid'); }
      return !erreur;
    }
    Object.keys(regles).forEach(function (nom) {
      var el = form.elements[nom];
      el.addEventListener('blur', function () { valider(nom); });
      el.addEventListener('input', function () {
        if (el.closest('.field').hasAttribute('data-invalid')) valider(nom);
      });
    });
    return function toutValider() {
      var premier = null;
      Object.keys(regles).forEach(function (nom) {
        if (!valider(nom) && !premier) premier = form.elements[nom];
      });
      if (premier) premier.focus();
      return !premier;
    };
  }

  var V = window.Validators;

  /* ---------- Page Contact ---------- */
  var formContact = document.getElementById('contact-form');
  if (formContact) {
    var recap = document.getElementById('recap');
    var liste = document.getElementById('recap-liste');
    var msg = document.getElementById('message');
    var compteur = document.getElementById('compteur');
    var texteRecap = '';
    var texteJson = '';

    var validerContact = creerValidation(formContact, {
      nom: function (v) { return V.nom(v); },
      email: function (v) { return V.email(v); },
      sujet: function (v) { return V.sujet(v); },
      date: function (v) { return V.date(v, V.dateIso(new Date())); },
      message: function (v) { return V.message(v); },
      rgpd: function (v, el) { return V.consentement(el.checked); }
    });

    msg.addEventListener('input', function () { compteur.textContent = msg.value.length; });

    formContact.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validerContact()) return;
      var f = formContact;
      var champs = [
        ['Nom', f.nom.value.trim()],
        ['E-mail', f.email.value.trim()],
        ['Sujet', f.sujet.value],
        ['Début souhaité', f.date.value ? new Date(f.date.value + 'T00:00:00').toLocaleDateString('fr-FR') : 'Non précisé'],
        ['Message', f.message.value.trim()]
      ];
      liste.innerHTML = '';
      champs.forEach(function (c) {
        var dt = document.createElement('dt'); dt.textContent = c[0];
        var dd = document.createElement('dd'); dd.textContent = c[1];
        liste.appendChild(dt); liste.appendChild(dd);
      });
      texteRecap = V.recapTexte(champs);
      texteJson = V.versJson(V.construireDemande({
        nom: f.nom.value, email: f.email.value, sujet: f.sujet.value,
        date: f.date.value, message: f.message.value, consentement: f.rgpd.checked
      }, new Date()));
      document.getElementById('json').textContent = texteJson;
      f.style.display = 'none';
      recap.classList.add('show');
      recap.focus();
    });

    function copier(bouton, contenu) {
      var libelle = bouton.getAttribute('data-libelle') || bouton.textContent;
      bouton.setAttribute('data-libelle', libelle);
      try {
        navigator.clipboard.writeText(contenu).then(function () {
          bouton.textContent = 'Copié';
          setTimeout(function () { bouton.textContent = libelle; }, 2000);
        }, function () { bouton.textContent = 'Copie impossible'; });
      } catch (err) { bouton.textContent = 'Copie impossible'; }
    }
    document.getElementById('copier').addEventListener('click', function () { copier(this, texteRecap); });
    document.getElementById('copier-json').addEventListener('click', function () { copier(this, texteJson); });

    document.getElementById('nouveau').addEventListener('click', function () {
      formContact.reset();
      compteur.textContent = '0';
      recap.classList.remove('show');
      formContact.style.display = '';
      formContact.nom.focus();
    });
  }

  /* ---------- Page Connexion ---------- */
  var formLogin = document.getElementById('login-form');
  if (formLogin) {
    /* Compte de démonstration. Une vraie connexion se vérifie toujours côté serveur. */
    var COMPTE = { email: 'demo@exemple.fr', mdp: 'motdepasse123' };

    var panneau = document.getElementById('espace');
    var accueilNom = document.getElementById('espace-nom');
    var messageLogin = document.getElementById('login-msg');
    var champMdp = document.getElementById('mdp');

    var validerLogin = creerValidation(formLogin, {
      email: function (v) { return V.email(v); },
      mdp: function (v) { return V.motDePasse(v); }
    });

    function afficher(connecte) {
      var u = lireSession();
      if (connecte && u) {
        accueilNom.textContent = u;
        formLogin.style.display = 'none';
        panneau.classList.add('show');
      } else {
        panneau.classList.remove('show');
        formLogin.style.display = '';
      }
      majNavigation();
    }
    afficher(true);

    document.getElementById('voir-mdp').addEventListener('click', function () {
      var cache = champMdp.type === 'password';
      champMdp.type = cache ? 'text' : 'password';
      this.textContent = cache ? 'Masquer' : 'Afficher';
      this.setAttribute('aria-pressed', String(cache));
    });

    formLogin.addEventListener('submit', function (e) {
      e.preventDefault();
      messageLogin.textContent = '';
      messageLogin.classList.remove('bad');
      if (!validerLogin()) return;
      if (V.identifiants(formLogin.email.value, formLogin.mdp.value, COMPTE)) {
        ecrireSession(COMPTE.email);
        formLogin.reset();
        afficher(true);
        panneau.focus();
      } else {
        messageLogin.textContent = 'E-mail ou mot de passe incorrect.';
        messageLogin.classList.add('bad');
        formLogin.mdp.value = '';
        formLogin.mdp.focus();
      }
    });

    document.getElementById('deconnexion').addEventListener('click', function () {
      ecrireSession(null);
      afficher(false);
      formLogin.email.focus();
    });
  }
})();
