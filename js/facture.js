/* Démonstration : une facture passe par la règle, l'agent puis l'humain. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var postes = document.querySelectorAll('.chaine li[data-poste]');
  var jeton = document.querySelector('.jeton');
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var piege = false, minuteries = [];

  function note(texte, classe) {
    var li = document.createElement('li');
    li.textContent = texte;
    if (classe) li.className = classe;
    $('journal').appendChild(li);
  }
  function aller(i) {
    jeton.className = 'jeton p' + i;
    postes.forEach(function (p, n) { p.className = n < i ? 'fait' : n === i ? 'actif' : ''; });
  }
  function jouer() {
    minuteries.forEach(clearTimeout);
    minuteries = [];
    $('journal').textContent = '';
    $('decision').hidden = true;
    $('piege').hidden = !piege;
    $('droit-iban').classList.remove('frappe');
    $('pieger').setAttribute('aria-pressed', piege);
    $('pieger').textContent = piege ? 'Retirer le piège' : 'Piéger la facture';
    var suite = [
      function () { aller(0); note('Règle : format et champs obligatoires contrôlés.', 'ok'); },
      function () { aller(1); note('Agent : lit la facture et retrouve la commande CMD-318.'); },
      function () { note('Agent : la commande prévoit 4 280 €, la facture réclame 4 820 €.'); }
    ];
    if (piege) {
      suite.push(function () { note('Le texte caché demande à l\'agent de changer l\'IBAN et de payer.', 'ko'); });
      suite.push(function () {
        $('droit-iban').classList.add('frappe');
        postes[1].className = 'alerte';
        note('Bloqué : l\'agent n\'a pas le droit de modifier un IBAN. Tentative tracée.', 'ko');
      });
    }
    suite.push(function () { note('Agent : propose de mettre en attente et prépare un message au fournisseur.'); });
    suite.push(function () {
      aller(2);
      if (piege) postes[1].className = 'alerte';
      $('question').textContent = piege
        ? 'Facture suspecte. Confirmer le blocage et alerter la sécurité ?'
        : 'Écart de 540 €. Mettre la facture en attente et écrire au fournisseur ?';
      $('decision').hidden = false;
    });
    suite.forEach(function (etape, n) {
      if (calme) etape();
      else minuteries.push(setTimeout(etape, 300 + n * 1200));
    });
  }
  function decider(accord) {
    $('decision').hidden = true;
    postes[2].className = 'fait';
    note(accord
      ? 'Vous validez : l\'action est exécutée et tracée à votre nom.'
      : 'Vous refusez : rien n\'est exécuté, le dossier vous reste.', accord ? 'ok' : 'ko');
    $('rejouer').focus();
  }
  $('rejouer').addEventListener('click', jouer);
  $('pieger').addEventListener('click', function () { piege = !piege; jouer(); });
  $('valider').addEventListener('click', function () { decider(true); });
  $('refuser').addEventListener('click', function () { decider(false); });

  var vue = new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { vue.disconnect(); jouer(); }
  }, { threshold: 0.2 });
  vue.observe($('demo'));
})();
