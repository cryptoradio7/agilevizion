// Montre le scénario avant l'animation, qui reste en pause jusqu'à « Voir ».
(() => {
  const el = id => document.getElementById(id);
  const lecteur = el('lecteur'), detail = el('detail');
  let dernier = '', relance = false;

  const enPause = () => el('pause').textContent !== 'Pause';
  const deplier = oui => {
    lecteur.classList.toggle('deplie', oui);
    detail.setAttribute('aria-expanded', oui);
  };

  // Le lecteur réécrit le titre à chaque chargement (cas, étape, redémarrage, rotation).
  new MutationObserver(() => {
    const titre = el('titre').textContent;
    if (titre !== dernier || relance) {
      lecteur.classList.add('intro');
      deplier(false);
    }
    dernier = titre;
    relance = false;
    if (lecteur.classList.contains('intro') && !enPause()) el('pause').click();
  }).observe(el('titre'), { childList: true });

  // En capture : le drapeau doit être posé avant que le lecteur recharge le cas.
  el('rejouer').addEventListener('click', () => { relance = true; }, true);

  el('voir').addEventListener('click', () => {
    lecteur.classList.remove('intro');
    if (enPause()) el('pause').click();
    lecteur.scrollIntoView({ block: 'start' });
  });
  detail.addEventListener('click', () => deplier(!lecteur.classList.contains('deplie')));
})();
