'use strict';

/*
 * MUHR Immobilien – saisonale Gestaltung ohne externe Tracking-Skripte.
 * 01.12.–27.12.: Weihnachten; 28.12.–06.01.: Silvester/Neujahr.
 * Ab 07.01. wieder die normale Webseite.
 * Vorschau: ?saison=weihnachten oder ?saison=silvester
 * Ausschalten: ?saison=aus (oder bisher ?weihnachten=0).
 * Alle Partikel ignorieren Maus- und Touch-Interaktionen.
 */
(() => {
  const params = new URLSearchParams(window.location.search);
  const header = document.querySelector('.site-header');
  if (!header) return;

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastState = '';

  function getSeason(now) {
    const forced = params.get('saison');
    if (forced === 'aus' || forced === '0' || params.get('weihnachten') === '0') return null;
    if (forced === 'silvester' || params.get('silvester') === '1') return 'newyear';
    if (forced === 'weihnachten' || params.get('weihnachten') === '1') return 'christmas';
    const month = now.getMonth() + 1;
    const day = now.getDate();
    if ((month === 12 && day >= 28) || (month === 1 && day <= 6)) return 'newyear';
    if (month === 12 && day >= 1 && day <= 27) return 'christmas';
    return null;
  }

  function buildParticles(season) {
    if (media.matches) return;
    const layer = document.createElement('div');
    layer.className = 'season-particles season-particles-' + season;
    layer.setAttribute('aria-hidden', 'true');
    const mobile = window.innerWidth <= 650;
    const total = season === 'christmas' ? (mobile ? 20 : 37) : (mobile ? 15 : 26);
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < total; i++) {
      const flake = document.createElement('span');
      flake.className = 'season-particle';
      flake.style.setProperty('--particle-x', `${(i * 47.31 + 9) % 100}%`);
      flake.style.setProperty('--particle-size', `${season === 'christmas' ? 2 + i % 4 : 2 + i % 3}px`);
      flake.style.setProperty('--particle-speed', `${season === 'christmas' ? 18 + (i * 11) % 17 : 10 + (i * 7) % 13}s`);
      flake.style.setProperty('--particle-delay', `-${(i * 13.77) % 35}s`);
      flake.style.setProperty('--particle-drift', `${(i % 2 ? 1 : -1) * (15 + (i * 9) % 55)}px`);
      flake.style.setProperty('--particle-opacity', `${season === 'christmas' ? .31 + (i % 5) * .075 : .22 + (i % 4) * .085}`);
      flake.style.setProperty('--particle-rotation', `${(i * 41) % 280 + 180}deg`);
      fragment.appendChild(flake);
    }

    layer.appendChild(fragment);
    // Direkt im Body, damit Flocken auch VOR der Buchseite sichtbar sind.
    // pointer-events:none verhindert jede Beeinträchtigung der Buchbedienung.
    document.body.appendChild(layer);
  }

  function applySeason() {
    const now = new Date();
    const season = getSeason(now);
    const label = season === 'christmas' ? 'Frohe Festtage' :
      season === 'newyear' ? (now.getMonth() === 0 ? 'Ein frohes neues Jahr' : 'Guten Rutsch ins neue Jahr') : '';
    const newState = (season || 'none') + ':' + label + ':' + String(media.matches);
    if (newState === lastState) return;
    lastState = newState;

    document.querySelectorAll('.season-decor,.season-particles').forEach(el => el.remove());
    document.body.classList.remove('season-active', 'season-christmas', 'season-newyear');
    if (!season) return;

    document.body.classList.add('season-active', 'season-' + season);
    const decor = document.createElement('div');
    decor.className = 'season-decor';
    decor.setAttribute('aria-hidden', 'true');
    const caption = document.createElement('span');
    caption.className = 'season-caption';
    caption.textContent = label;
    decor.appendChild(caption);
    header.insertBefore(decor, header.firstChild);
    buildParticles(season);
  }

  applySeason();

  // Automatische Umschaltung auch bei einem über Mitternacht geöffneten Tab.
  // Maximal einmal am Tag; keine laufende Animationstimer-Schleife.
  function scheduleMidnightCheck() {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    window.setTimeout(() => {
      applySeason();
      scheduleMidnightCheck();
    }, Math.max(1000, midnight.getTime() - now.getTime() + 200));
  }
  scheduleMidnightCheck();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) applySeason();
  });
  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', applySeason);
  }
})();
