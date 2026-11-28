// Menus mobiles : ferme le panneau après un choix et affiche le cas en cours.
(() => {
  const panneaux = [...document.querySelectorAll('nav[popover]')];
  const fermer = panneau => { if (panneau.matches(':popover-open')) panneau.hidePopover(); };
  panneaux.forEach(panneau => panneau.addEventListener('click', e => {
    if (e.target.closest('a,[data-cas]')) fermer(panneau);
  }));
  matchMedia('(min-width: 901px)').addEventListener('change', () => panneaux.forEach(fermer));

  const choix = document.getElementById('cas');
  if (!choix) return;
  const afficher = () => {
    const actif = choix.querySelector('[data-cas][aria-pressed="true"]');
    if (!actif) return;
    document.getElementById('cas-nom').textContent = actif.textContent;
    document.getElementById('cas-metier').textContent =
      actif.closest('.secteur').querySelector('.titre-secteur').textContent;
  };
  new MutationObserver(afficher).observe(choix, { subtree: true, attributeFilter: ['aria-pressed'] });
  afficher();
})();
