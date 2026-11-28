// Vitesse de lecture : le lecteur multiplie le temps écoulé par data-vitesse.
(() => {
  const lecteur = document.getElementById('lecteur');
  const boutons = [...document.querySelectorAll('[data-vitesse-choix]')];
  boutons.forEach(bouton => bouton.addEventListener('click', () => {
    lecteur.dataset.vitesse = bouton.dataset.vitesseChoix;
    boutons.forEach(autre => autre.setAttribute('aria-pressed', autre === bouton));
  }));
})();
