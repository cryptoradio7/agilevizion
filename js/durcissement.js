/* Démonstration : chaque faille corrigée passe du rouge au vert. */
(function () {
  /* Chaque réglage : [faille constatée, durcissement appliqué, type de solution] */
  var COUCHES = [
    ['Réseau', [['Tous les flux sont autorisés', 'Flux fermés par défaut', 'filtre'],
      ['Un poste atteint tous les serveurs', 'Réseaux cloisonnés', 'filtre'],
      ['Administration exposée sur Internet', 'Administration réservée au VPN', 'acces']]],
    ['Serveurs', [['Connexion root SSH ouverte', 'Connexion root SSH désactivée', 'coupe'],
      ['Correctifs en retard', 'Correctifs appliqués', 'maj'],
      ['Services inutiles actifs', 'Services inutiles arrêtés', 'coupe']]],
    ['Conteneurs', [['Conteneurs en mode privilégié', 'Mode privilégié interdit', 'acces'],
      ['Applications lancées en root', 'Exécution sans compte root', 'acces'],
      ['Images obsolètes et vulnérables', 'Images mises à jour', 'maj']]],
    ['Données', [['Comptes avec tous les droits sur la base', 'Accès limités au strict nécessaire', 'acces'],
      ['Données lisibles en clair', 'Chiffrement activé', 'chiffre'],
      ['Sauvegarde effaçable par l\'attaquant', 'Sauvegarde isolée et testée', 'copie']]],
    ['Postes', [['Un mot de passe volé suffit', 'Double authentification activée', 'acces'],
      ['Utilisateurs administrateurs de leur poste', 'Droits administrateur retirés', 'acces'],
      ['Les macros piégées s\'exécutent', 'Macros inconnues bloquées', 'coupe']]]
  ];
  var $ = function (id) { return document.getElementById(id); };
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var minuteries = [];

  var blocs = COUCHES.map(function (c) {
    var bloc = document.createElement('div');
    bloc.className = 'couche';
    var titre = document.createElement('h3');
    titre.textContent = c[0];
    var etat = document.createElement('p');
    etat.className = 'etat';
    bloc.append(titre, etat);
    c[1].forEach(function (reglage) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'reglage t-' + reglage[2];
      b.textContent = reglage[0];
      b.dataset.couche = c[0];
      b.dataset.faille = reglage[0];
      b.dataset.correction = reglage[1];
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
        actualiser();
      });
      bloc.appendChild(b);
    });
    $('couches').appendChild(bloc);
    return bloc;
  });

  function sure(bloc) { return !bloc.querySelector('.reglage[aria-pressed=false]'); }
  function dire(texte, classe) { $('verdict').textContent = texte; $('verdict').className = 'verdict ' + (classe || ''); }
  function libeller() {
    document.querySelectorAll('.reglage').forEach(function (b) {
      var sur = b.getAttribute('aria-pressed') === 'true';
      b.textContent = sur ? b.dataset.correction : b.dataset.faille;
      b.setAttribute('aria-label', (sur ? 'Durcissement : ' : 'Faille : ') + b.textContent);
    });
  }
  function actualiser() {
    libeller();
    blocs.forEach(function (bloc) {
      var reste = bloc.querySelectorAll('.reglage[aria-pressed=false]').length;
      bloc.className = 'couche' + (sure(bloc) ? ' sure' : '');
      bloc.querySelector('.etat').textContent = sure(bloc) ? 'Couche sécurisée'
        : reste + (reste > 1 ? ' failles' : ' faille');
    });
    var n = document.querySelectorAll('.reglage[aria-pressed=true]').length;
    $('score').textContent = n;
    $('jauge').style.transform = 'scaleX(' + n / 15 + ')';
    var ouvertes = 15 - n;
    dire(ouvertes ? ouvertes + (ouvertes > 1 ? ' failles ouvertes.' : ' faille ouverte.') + ' Cliquez sur une faille pour la corriger.'
      : 'Les 15 failles de cet exemple sont corrigées.', ouvertes ? '' : 'ok');
  }
  function arreter() {
    minuteries.forEach(clearTimeout);
    minuteries = [];
  }
  function regler(b, valeur) {
    b.setAttribute('aria-pressed', valeur);
    actualiser();
  }
  $('tout').addEventListener('click', function () {
    arreter();
    document.querySelectorAll('.reglage[aria-pressed=false]').forEach(function (b, i) {
      if (calme) regler(b, true);
      else minuteries.push(setTimeout(function () { regler(b, true); }, i * 280));
    });
  });
  $('raz').addEventListener('click', function () {
    arreter();
    document.querySelectorAll('.reglage').forEach(function (b) { regler(b, false); });
  });
  $('valider-route').addEventListener('click', function () {
    $('route-ok').textContent = 'Feuille de route validée : place aux mesures.';
    $('valider-route').disabled = true;
    $('mesures').scrollIntoView({ behavior: calme ? 'auto' : 'smooth' });
  });
  /* Les trois mesures de la feuille de route : un appui marque la mesure appliquée. */
  document.querySelectorAll('.mesures button').forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    });
  });
  actualiser();
})();
