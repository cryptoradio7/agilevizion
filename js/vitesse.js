// Vitesse de lecture : le lecteur multiplie le temps écoulé par data-vitesse.
(() => {
  const lecteur = document.getElementById('lecteur');
  const boutons = [...document.querySelectorAll('[data-vitesse-choix]')];
  boutons.forEach(bouton => bouton.addEventListener('click', () => {
    lecteur.dataset.vitesse = bouton.dataset.vitesseChoix;
    boutons.forEach(autre => autre.setAttribute('aria-pressed', autre === bouton));
  }));

  // Le lecteur écrit « Pause » ou « Reprendre » : l'icône et l'infobulle suivent.
  const pause = document.getElementById('pause');
  new MutationObserver(() => {
    const libelle = pause.textContent;
    pause.setAttribute('aria-label', libelle);
    pause.title = libelle;
    pause.classList.toggle('arrete', libelle !== 'Pause');
  }).observe(pause, { childList: true });
})();
