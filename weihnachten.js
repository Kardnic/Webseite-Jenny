'use strict';

/*
 * MUHR Immobilien – saisonale Gestaltung, rein dekorativ und ohne Tracking.
 *
 * Automatisch (jeweils lokale Besucherzeit):
 * Karneval: Weiberfastnacht bis Veilchendienstag (Ostern -52 bis -47 Tage)
 * Valentinstag: 10.–14. Februar
 * Ostern: Gründonnerstag bis Ostermontag (Ostern -3 bis +1 Tage)
 * Muttertag: Freitag bis 2. Sonntag im Mai
 * Herbst: 1. September bis 31. Oktober
 * Weihnachten: 1.–27. Dezember
 * Silvester/Neujahr: 28. Dezember bis 6. Januar
 *
 * Vorschaulinks: ?saison=karneval|valentinstag|ostern|muttertag|herbst|
 *                         weihnachten|silvester
 * Ausschalten: ?saison=aus
 * Rückwärtskompatibel: ?weihnachten=1 bzw. ?weihnachten=0
 */
(() => {
  const params = new URLSearchParams(window.location.search);
  const header = document.querySelector('.site-header');
  if (!header) return;

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const aliases = Object.freeze({
    karneval:'carnival', valentinstag:'valentine', ostern:'easter',
    muttertag:'mother', herbst:'autumn',
    weihnachten:'christmas', silvester:'newyear'
  });
  const labels = Object.freeze({
    carnival:'Alaaf! Schöne Karnevalszeit',
    valentine:'Liebe beginnt Zuhause',
    easter:'Frohe Ostern',
    mother:'Alles Liebe zum Muttertag',
    autumn:'Goldener Herbst',
    christmas:'Frohe Festtage',
    newyear:'Guten Rutsch ins neue Jahr'
  });
  let lastState = '';

  // Meeus/Jones/Butcher: westliches (gregorianisches) Osterdatum.
  function easterSunday(year) {
    const a=year%19, b=Math.floor(year/100), c=year%100;
    const d=Math.floor(b/4), e=b%4, f=Math.floor((b+8)/25);
    const g=Math.floor((b-f+1)/3), h=(19*a+b-d-g+15)%30;
    const i=Math.floor(c/4), k=c%4, l=(32+2*e+2*i-h-k)%7;
    const m=Math.floor((a+11*h+22*l)/451);
    const n=h+l-7*m+114;
    return new Date(year, Math.floor(n/31)-1, n%31+1, 12);
  }
  function offsetDay(day, offset) {
    const result = new Date(day.getFullYear(),day.getMonth(),day.getDate(),12);
    result.setDate(result.getDate()+offset);
    return result;
  }
  function dayNumber(day) {
    return day.getFullYear()*10000+(day.getMonth()+1)*100+day.getDate();
  }
  function between(day,start,end) {
    const number=dayNumber(day);
    return number>=dayNumber(start)&&number<=dayNumber(end);
  }
  function motherSunday(year) {
    const may1=new Date(year,4,1,12);
    const daysToFirstSunday=(7-may1.getDay())%7;
    return new Date(year,4,1+daysToFirstSunday+7,12);
  }

  function getSeason(now) {
    const forced=(params.get('saison')||'').toLowerCase();
    if (forced==='aus'||forced==='0'||params.get('weihnachten')==='0') return null;
    if (Object.hasOwn(aliases,forced)) return aliases[forced];
    if (params.get('weihnachten')==='1') return 'christmas';
    if (params.get('silvester')==='1') return 'newyear';

    const year=now.getFullYear(), month=now.getMonth()+1, day=now.getDate();
    // Festgelegte Übergänge haben Vorrang vor den flexiblen Feiertagen.
    if ((month===12&&day>=28)||(month===1&&day<=6)) return 'newyear';
    if (month===12&&day<=27) return 'christmas';

    const easter=easterSunday(year);
    // Karneval vor Valentinstag, falls sich die Tage in einem Jahr überschneiden.
    if (between(now,offsetDay(easter,-52),offsetDay(easter,-47))) return 'carnival';
    if (month===2&&day>=10&&day<=14) return 'valentine';
    if (between(now,offsetDay(easter,-3),offsetDay(easter,1))) return 'easter';

    const mother=motherSunday(year);
    if (between(now,offsetDay(mother,-2),mother)) return 'mother';
    if ((month===9)||(month===10)) return 'autumn';
    return null;
  }

  function buildParticles(season) {
    if (media.matches) return;
    const layer=document.createElement('div');
    layer.className='season-particles season-particles-'+season;
    layer.setAttribute('aria-hidden','true');
    const mobile=window.innerWidth<=650;
    const density={
      christmas:[20,37],newyear:[15,26],
      carnival:[13,25],valentine:[11,20],easter:[10,19],
      mother:[11,20],autumn:[15,28]
    };
    const [small,large]=density[season]||[10,20];
    const total=mobile?small:large;
    const fragment=document.createDocumentFragment();

    for(let i=0;i<total;i++) {
      const particle=document.createElement('span');
      particle.className='season-particle';
      const size=season==='christmas'?2+i%4:
        (season==='newyear'||season==='carnival')?2+i%3:3+i%4;
      const speed=(season==='autumn'?18:season==='christmas'?18:15)+(i*11)%18;
      particle.style.setProperty('--particle-x',`${(i*47.31+9)%100}%`);
      particle.style.setProperty('--particle-size',`${size}px`);
      particle.style.setProperty('--particle-speed',`${speed}s`);
      particle.style.setProperty('--particle-delay',`-${(i*13.77)%35}s`);
      particle.style.setProperty('--particle-drift',`${(i%2?1:-1)*(15+(i*9)%55)}px`);
      particle.style.setProperty('--particle-opacity',`${.21+(i%5)*.064}`);
      particle.style.setProperty('--particle-rotation',`${(i*41)%280+180}deg`);
      fragment.appendChild(particle);
    }
    layer.appendChild(fragment);
    // Über dem Buch sichtbar, aber weder Klicks noch Wischgesten blockierend.
    document.body.appendChild(layer);
  }

  function applySeason() {
    const now=new Date();
    const season=getSeason(now);
    const label=season==='newyear'&&now.getMonth()===0
      ? 'Ein frohes neues Jahr':(labels[season]||'');
    const state=(season||'none')+':'+label+':'+String(media.matches);
    if(state===lastState)return;
    lastState=state;

    document.querySelectorAll('.season-decor,.season-particles').forEach(el=>el.remove());
    document.body.classList.remove(
      'season-active','season-christmas','season-newyear',
      'season-carnival','season-valentine','season-easter',
      'season-mother','season-autumn'
    );
    if(!season)return;

    document.body.classList.add('season-active','season-'+season);
    const decor=document.createElement('div');
    decor.className='season-decor';
    decor.setAttribute('aria-hidden','true');
    const caption=document.createElement('span');
    caption.className='season-caption';
    caption.textContent=label;
    decor.appendChild(caption);
    header.insertBefore(decor,header.firstChild);
    buildParticles(season);
  }

  applySeason();

  // Automatische Umschaltung über Mitternacht und bei Wiederaufnahme eines Tabs.
  function scheduleMidnightCheck() {
    const now=new Date();
    const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
    window.setTimeout(()=>{
      applySeason();
      scheduleMidnightCheck();
    },Math.max(1000,midnight.getTime()-now.getTime()+200));
  }
  scheduleMidnightCheck();
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)applySeason();
  });
  if(typeof media.addEventListener==='function')media.addEventListener('change',applySeason);
})();
