'use strict';

/*
 * Leichte Weihnachtsdekoration für MUHR Immobilien.
 * Ohne Tracking, externe Skripte oder Klick-Eingriffe.
 * 1. Dezember bis einschließlich 6. Januar; danach automatisch aus.
 * Vorschau: ?weihnachten=1  |  Ausblenden: ?weihnachten=0
 */
(() => {
  const params = new URLSearchParams(window.location.search);
  const forced = params.get('weihnachten');
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const inSeason = month === 12 || (month === 1 && day <= 6);
  if (forced === '0' || (forced !== '1' && !inSeason)) return;

  const wrap = document.querySelector('.site-wrap');
  if (!wrap || wrap.querySelector('.holiday-garland')) return;

  document.body.classList.add('holiday-enabled');

  const garland = document.createElement('div');
  garland.className = 'holiday-garland';
  garland.setAttribute('aria-hidden', 'true');
  wrap.insertBefore(garland, wrap.firstChild);

  // Schneeflocken werden nur einmal erzeugt; alles Weitere animiert CSS.
  // Auf Wunsch des Betriebssystems entfällt die Bewegung vollständig.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const snow = document.createElement('div');
  snow.className = 'holiday-snow';
  snow.setAttribute('aria-hidden', 'true');
  const count = window.innerWidth < 650 ? 17 : 38;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span');
    flake.className = 'holiday-flake';
    flake.style.setProperty('--flake-x', `${(i * 47.31 + 9) % 100}%`);
    flake.style.setProperty('--flake-size', `${2 + (i * 7) % 5}px`);
    flake.style.setProperty('--flake-speed', `${15 + (i * 11) % 19}s`);
    flake.style.setProperty('--flake-delay', `-${(i * 13.77) % 33}s`);
    flake.style.setProperty('--flake-drift', `${(i % 2 ? 1 : -1) * (18 + (i * 9) % 42)}px`);
    flake.style.setProperty('--flake-alpha', `${0.27 + ((i * 3) % 6) * .075}`);
    fragment.appendChild(flake);
  }
  snow.appendChild(fragment);
  wrap.insertBefore(snow, wrap.firstChild);
})();
