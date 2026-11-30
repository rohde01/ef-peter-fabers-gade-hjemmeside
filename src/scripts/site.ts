import type { Map as LeafletMap } from 'leaflet';
import { createMap, type Place } from './map';

function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Mangler #${id}`);
  return el as T;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9æøå ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const body = document.body;
const q = byId<HTMLInputElement>('q');
const none = byId('none');
const status = byId('status');
const count = byId('count');
const clear = byId('clear');
const catBox = byId('cats');
const cats = [...document.querySelectorAll<HTMLElement>('[data-q]')];
const rhead = byId('rhead');
const rtitle = byId('rtitle');
const rcount = byId('rcount');
const sheet = byId('sheet');
const grab = byId('grab');
const head = byId('ask-h');
const bar = document.querySelector<HTMLElement>('.search')!;
const mobile = matchMedia('(max-width:640px)');

// Både svarene og kontaktkortene kan søges frem.
const items = [...document.querySelectorAll<HTMLElement>('main details, main .card')];
const answers = items.filter((el): el is HTMLDetailsElement => el instanceof HTMLDetailsElement);
const blocks = [...document.querySelectorAll<HTMLElement>('section.block')];
const texts = new Map(items.map((el) => [el, norm(`${el.textContent} ${el.dataset.k ?? ''}`)]));

// Huset glider til side, så snart man søger. At folde et svar ud flytter ikke billedet.
function focusMode() {
  const on = norm(q.value) !== '';
  body.classList.toggle('focus', on);
  if (on) setView(false);
}

// Billedet og kortet. Tryk på billedet, og det zoomer ud og bliver til et kort.
const photo = byId('photo');
const photoBtn = byId('photo-btn');
const mapBox = byId('map');
const swPhoto = byId('sw-photo');
const swMap = byId('sw-map');
const places: Place[] = JSON.parse(mapBox.dataset.places ?? '[]');

const slides = [...photoBtn.querySelectorAll('img')];
let slide = 0;
if (slides.length > 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  setInterval(() => {
    if (photo.classList.contains('show-map') || document.hidden) return;
    slides[slide].classList.remove('on');
    slide = (slide + 1) % slides.length;
    slides[slide].classList.add('on');
  }, 7000);
}

function setView(map: boolean) {
  photo.classList.toggle('show-map', map);
  swPhoto.setAttribute('aria-pressed', String(!map));
  swMap.setAttribute('aria-pressed', String(map));
  if (map) void loadMap();
}

let theMap: LeafletMap | null = null;
let mapLoading = false;
async function loadMap() {
  if (theMap) {
    const m = theMap;
    setTimeout(() => m.invalidateSize(), 1100);
    return;
  }
  if (mapLoading) return;
  mapLoading = true;
  try {
    theMap = await createMap(mapBox, places, () => mobile.matches);
  } catch {
    mapBox.innerHTML =
      '<p class="map-fail">Kortet kunne ikke hentes. <a href="https://www.google.com/maps/search/?api=1&query=Peter%20Fabers%20Gade%2016%2C%202200%20K%C3%B8benhavn%20N" target="_blank" rel="noopener">Åbn i Google Maps</a></p>';
  } finally {
    mapLoading = false;
  }
}

photoBtn.addEventListener('click', () => {
  // Er billedet skubbet til side af en søgning, rydder et tryk på det valget, så billedet bliver stort igen.
  if (body.classList.contains('focus')) clear.click();
  else setView(true);
});
swPhoto.addEventListener('click', () => setView(false));
swMap.addEventListener('click', () => setView(true));

// Søgning og genveje.
function filter() {
  const text = norm(q.value);
  const words = text ? text.split(' ') : [];
  const contactOnly = text.startsWith('kontakt'); // "kontakt" viser kun kontaktkortene
  let hits = 0;
  items.forEach((el) => {
    const ok = contactOnly ? el.classList.contains('card') : words.every((w) => texts.get(el)!.includes(w));
    el.hidden = !ok;
    if (ok) hits++;
  });

  const searching = words.length > 0;
  // Når søgningen ryddes, lukkes de åbne svar, så billedet bliver stort igen.
  const leaving = !searching && body.classList.contains('searching');
  if (leaving) answers.forEach((d) => (d.open = false));
  body.classList.toggle('searching', searching);
  blocks.forEach((b) => {
    b.hidden = searching && !b.querySelector('details:not([hidden]), .card:not([hidden])');
  });
  none.hidden = !searching || hits > 0;
  status.hidden = !searching;
  count.textContent = hits === 1 ? '1 svar' : `${hits} svar`;

  let label = '';
  cats.forEach((b) => {
    const on = text === norm(b.dataset.q ?? '');
    if (on) label = b.dataset.label ?? b.textContent?.trim() ?? '';
    b.setAttribute('aria-pressed', String(on));
  });
  rhead.hidden = !searching;
  rtitle.textContent = label || `„${q.value.trim()}“`;
  rcount.textContent = count.textContent;
  catBox.classList.toggle('active', label !== '');

  // Et enkelt svar foldes ud med det samme.
  if (searching && hits === 1) {
    const only = items.find((el) => !el.hidden);
    if (only instanceof HTMLDetailsElement) only.open = true;
  }
  focusMode();

  // På mobil ligger søgefeltet i bunden. Arket åbner, og svarene rulles op til toppen, mens man skriver.
  if (mobile.matches) {
    if (searching) {
      setSheet(true);
      sheet.scrollTop = 0;
    } else if (leaving) {
      setSheet(false); // tilbage fra et valg: arket falder ned igen, så billedet ses
    }
  }
}

// Arket på mobil. Tryk på håndtaget, eller træk det op og ned.
function isOpen() {
  return body.classList.contains('sheet');
}
function setSheet(open: boolean) {
  body.classList.toggle('sheet', open);
  grab.setAttribute('aria-expanded', String(open));
  if (!open) sheet.scrollTop = 0;
}

// Hvor meget af arket der stikker op, når det er nede. Overskriften og kortene, på lave skærme kun første række.
function peekPx() {
  const first = catBox.firstElementChild as HTMLElement;
  if (window.innerHeight < 700) return catBox.offsetTop + first.offsetHeight + 4;
  return catBox.offsetTop + catBox.offsetHeight + 16;
}
function measure() {
  if (mobile.matches && !body.classList.contains('searching')) {
    document.documentElement.style.setProperty('--peek', `${peekPx()}px`);
  }
  q.placeholder = mobile.matches ? 'Søg …' : 'Søg: nøgle, vaskeri, støj …';
}
measure();
window.addEventListener('resize', measure);
void document.fonts?.ready.then(measure);

byId('back').addEventListener('click', () => clear.click());

let drag: { y: number; top: number; dy: number } | null = null;
let dragged = false;
[grab, head, rhead].forEach((el) => {
  el.addEventListener('pointerdown', (e) => {
    if (!mobile.matches) return;
    drag = { y: e.clientY, top: sheet.getBoundingClientRect().top, dy: 0 };
    dragged = false;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Nogle browsere afviser fangsten. Trækket virker stadig, så længe fingeren er over elementet.
    }
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.y;
    if (Math.abs(dy) < 6 && !dragged) return;
    dragged = true;
    drag.dy = dy;
    const peek = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--peek'));
    const max = window.innerHeight - bar.offsetHeight - peek;
    sheet.style.transition = 'none';
    sheet.style.top = `${Math.max(62, Math.min(max, drag.top + dy))}px`;
  });
  const end = () => {
    if (!drag) return;
    const dy = drag.dy; // sidste kendte træk, for et afbrudt tryk har ingen pålidelig position
    drag = null;
    sheet.style.transition = '';
    sheet.style.top = '';
    if (!dragged) return;
    const open = dy < -40 ? true : dy > 40 ? false : isOpen();
    // Trækkes arket ned midt i et valg, ryddes valget også, så man lander på forsiden.
    if (!open && body.classList.contains('searching')) clear.click();
    else setSheet(open);
    setTimeout(() => (dragged = false), 250); // sluger det klik, der følger efter et træk
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('click', (e) => {
    if (!mobile.matches || el === rhead) return;
    e.preventDefault();
    if (dragged) return;
    setSheet(!isOpen());
  });
});

q.addEventListener('focus', () => {
  if (mobile.matches) setSheet(true);
});
document.querySelectorAll('.top nav a').forEach((a) =>
  a.addEventListener('click', () => {
    if (mobile.matches) setSheet(true);
  }),
);

q.addEventListener('input', filter);
q.addEventListener('search', filter);
answers.forEach((d) => d.addEventListener('toggle', focusMode));
cats.forEach((b) =>
  b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') === 'true';
    q.value = on ? '' : (b.dataset.q ?? '');
    filter();
    if (!on && !mobile.matches) status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }),
);
clear.addEventListener('click', () => {
  q.value = '';
  answers.forEach((d) => (d.open = false));
  filter();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  sheet.scrollTop = 0;
});
