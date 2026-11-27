/* Page approche : étapes, niveau d'automatisation, architecture. */
(function () {
  var tous = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var $ = function (id) { return document.getElementById(id); };
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function choisir(attribut, panneau, apres) {
    var boutons = tous('[' + attribut + ']');
    function montrer(i) {
      boutons.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); if (b.parentNode.tagName === 'LI') b.parentNode.className = k < i ? 'passe' : ''; });
      var nom = boutons[i].getAttribute(attribut);
      tous('[' + panneau + ']').forEach(function (p) { p.hidden = p.getAttribute(panneau) !== nom; });
      if (apres) apres(i, boutons);
      return i;
    }
    var courant = 0;
    boutons.forEach(function (b, i) { b.addEventListener('click', function () { courant = montrer(i); }); });
    return { suivant: function () { courant = montrer((courant + 1) % boutons.length); return courant; } };
  }
  /* le bouton annonce toujours l'étape qui vient */
  var etapes = choisir('data-etape', 'data-panneau', function (i, boutons) {
    var prochain = boutons[i + 1];
    var nom = prochain ? prochain.querySelector('b').textContent + ' ' + prochain.querySelector('span').lastChild.textContent : '';
    $('suivant').textContent = prochain ? 'Suivant : ' + nom.charAt(0).toLowerCase() + nom.slice(1) : 'Revenir au début';
  });
  $('suivant').addEventListener('click', function () { etapes.suivant(); $('fil').scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); });
  choisir('data-niveau', 'data-detail');
  tous('[data-mode]').forEach(function (b) {
    b.addEventListener('click', function () {
      tous('[data-mode]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      $('schema').setAttribute('data-vue', b.getAttribute('data-mode'));
      tous('[data-si]').forEach(function (e) { e.hidden = e.getAttribute('data-si') !== b.getAttribute('data-mode'); });
    });
  });
})();
