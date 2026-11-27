/* Démonstration : l'attaque s'arrête à la première couche entièrement durcie. */
(function () {
  /* Chaque réglage : [faille constatée, correction appliquée] */
  var COUCHES = [
    ['Postes', [['Un mot de passe volé suffit', 'Double authentification activée'],
      ['Utilisateurs administrateurs de leur poste', 'Droits administrateur retirés'],
      ['Les macros piégées s\'exécutent', 'Macros inconnues bloquées']]],
    ['Réseau', [['Tous les flux sont autorisés', 'Flux fermés par défaut'],
      ['Un poste atteint tous les serveurs', 'Réseaux cloisonnés'],
      ['Administration exposée sur Internet', 'Administration réservée au VPN']]],
    ['Serveurs', [['Connexion root SSH ouverte', 'Connexion root SSH désactivée'],
      ['Correctifs en retard', 'Correctifs appliqués'],
      ['Services inutiles actifs', 'Services inutiles arrêtés']]],
    ['Conteneurs', [['Conteneurs en mode privilégié', 'Mode privilégié interdit'],
      ['Applications lancées en root', 'Exécution sans compte root'],
      ['Images obsolètes et vulnérables', 'Images mises à jour']]],
    ['Données', [['Comptes avec tous les droits sur la base', 'Accès limités au strict nécessaire'],
      ['Données lisibles en clair', 'Chiffrement activé'],
      ['Sauvegarde effaçable par l\'attaquant', 'Sauvegarde isolée et testée']]]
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
      b.className = 'reglage';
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
  function lister() {
    ['ouvertes', 'securise'].forEach(function (id) {
      var durci = id === 'securise';
      var choix = document.querySelectorAll('.reglage[aria-pressed=' + durci + ']');
      $(id).textContent = '';
      choix.forEach(function (b) {
        b.textContent = durci ? b.dataset.correction : b.dataset.faille;
        var li = document.createElement('li');
        var couche = document.createElement('b');
        couche.textContent = b.dataset.couche + ' : ';
        li.append(couche, b.textContent);
        $(id).appendChild(li);
      });
      if (!choix.length) {
        var vide = document.createElement('li');
        vide.textContent = durci ? 'Rien pour le moment. Cliquez sur une faille.' : 'Aucune faille ouverte dans cet exemple.';
        $(id).appendChild(vide);
      }
      $('nb-' + id).textContent = choix.length;
    });
  }
  function actualiser() {
    lister();
    minuteries.forEach(clearTimeout);
    minuteries = [];
    blocs.forEach(function (b) {
      b.className = 'couche' + (sure(b) ? ' sure' : '');
      b.querySelector('.etat').textContent = sure(b) ? 'Couche durcie' : '';
    });
    var n = document.querySelectorAll('.reglage[aria-pressed=true]').length;
    $('score').textContent = n;
    $('jauge').style.transform = 'scaleX(' + n / 15 + ')';
    dire('Lancez l\'attaque pour voir jusqu\'où elle va.');
  }
  function attaquer() {
    actualiser();
    var arret = blocs.findIndex(sure);
    var chemin = arret < 0 ? blocs : blocs.slice(0, arret + 1);
    dire('Attaque en cours : un courriel piégé vise un poste.', 'ko');
    chemin.forEach(function (bloc, i) {
      var etape = function () {
        var stop = i === arret;
        bloc.className = 'couche ' + (stop ? 'bloque' : 'touchee');
        bloc.querySelector('.etat').textContent = stop ? 'Attaque stoppée' : 'Compromise';
        if (stop) {
          dire(i === 0 ? 'Stoppée dès le poste. Rien n\'est touché.'
            : i === 4 ? 'Stoppée devant les données. Mais ' + i + ' couches sont compromises : durcissez plus tôt.'
              : 'Stoppée à la couche ' + COUCHES[i][0].toLowerCase() + '. Les données sont préservées.', i === 4 ? 'ko' : 'ok');
        } else if (arret < 0 && i === blocs.length - 1) {
          dire('Vos données sont atteintes. L\'activité s\'arrête.', 'ko');
        }
      };
      if (calme) etape();
      else minuteries.push(setTimeout(etape, 500 + i * 800));
    });
  }
  function regler(valeur) {
    document.querySelectorAll('.reglage').forEach(function (b) { b.setAttribute('aria-pressed', valeur); });
    actualiser();
  }
  $('attaquer').addEventListener('click', attaquer);
  $('tout').addEventListener('click', function () { regler(true); });
  $('raz').addEventListener('click', function () { regler(false); });
  lister();
})();
