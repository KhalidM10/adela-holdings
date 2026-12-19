/* Adela Holdings: the brand film, opened from any [data-film] button.
   A line is drawn along the crossbar of the A, then the picture opens from it like a slit.
   Starts muted (so it can play at once), sound on request, Esc or Close returns you exactly where you were. */
const BASE = new URL('./media/v/', import.meta.url).href;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = window.gsap;
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const ICON = {
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z"/></svg>',
  off: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9.5l5 5m0-5-5 5" stroke="currentColor" stroke-width="1.6" fill-rule="evenodd"/></svg>',
  on: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19" stroke="currentColor" stroke-width="1.8"/></svg>'
};

/* the aperture is the A of the mark: a triangle that opens out of the button you pressed and closes back into it */
const aOf = (cx, cy, s) => `polygon(${cx}px ${cy - s}px, ${cx + s * 0.92}px ${cy + s * 0.62}px, ${cx - s * 0.92}px ${cy + s * 0.62}px)`;
const centre = b => { const r = b && b.getBoundingClientRect && b.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : [innerWidth / 2, innerHeight / 2]; };
const cover = (cx, cy) => aOf(cx, cy, Math.hypot(innerWidth, innerHeight) * 2.4);
let el = null, v = null, opener = null, scrollY0 = 0, idleT = 0, busy = false;

function build() {
  el = document.createElement('div');
  el.className = 'film'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Adela Holdings brand film');
  el.setAttribute('data-lenis-prevent', '');
  el.innerHTML = `
    <div class="film__stage"><video playsinline preload="none" poster="${BASE}film.webp"></video></div>
    <i class="film__line" aria-hidden="true"></i>
    <div class="film__top"><p class="film__k">Adela Holdings · Film</p><a class="film__btn film__go" hidden></a><button class="film__btn" type="button" data-x>${ICON.close}<span>Close</span></button></div>
    <div class="film__bar">
      <button class="film__btn" type="button" data-play aria-label="Pause">${ICON.pause}</button>
      <div class="film__track" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i class="film__fill"></i></div>
      <span class="film__time" aria-hidden="true">0:00 / 0:00</span>
      <button class="film__btn" type="button" data-snd aria-pressed="false">${ICON.off}<span>Sound off</span></button>
      <button class="film__btn" type="button" data-fs aria-label="Full screen">${ICON.full}</button>
      <span class="film__note">Illustrative film</span>
    </div>`;
  document.body.appendChild(el);
  v = el.querySelector('video');
  const play = el.querySelector('[data-play]'), snd = el.querySelector('[data-snd]'), fs = el.querySelector('[data-fs]'), track = el.querySelector('.film__track'), fill = el.querySelector('.film__fill'), time = el.querySelector('.film__time');
  const sync = () => {
    const p = v.duration ? v.currentTime / v.duration : 0;
    fill.style.setProperty('--p', p.toFixed(4)); track.setAttribute('aria-valuenow', Math.round(p * 100));
    time.textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`;
  };
  v.addEventListener('timeupdate', sync); v.addEventListener('loadedmetadata', sync);
  v.addEventListener('play', () => { play.innerHTML = ICON.pause; play.setAttribute('aria-label', 'Pause'); });
  v.addEventListener('pause', () => { play.innerHTML = ICON.play; play.setAttribute('aria-label', 'Play'); });
  v.addEventListener('ended', () => close());
  play.addEventListener('click', () => (v.paused ? v.play() : v.pause()));
  v.addEventListener('click', () => (v.paused ? v.play() : v.pause()));
  snd.addEventListener('click', () => {
    v.muted = !v.muted; snd.setAttribute('aria-pressed', String(!v.muted));
    snd.innerHTML = (v.muted ? ICON.off : ICON.on) + `<span>${v.muted ? 'Sound off' : 'Sound on'}</span>`;
  });
  fs.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
  });
  const seek = e => { const r = track.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); if (v.duration) v.currentTime = p * v.duration; };
  track.addEventListener('pointerdown', e => { track.setPointerCapture(e.pointerId); seek(e); const mv = ev => seek(ev); track.addEventListener('pointermove', mv); track.addEventListener('pointerup', () => track.removeEventListener('pointermove', mv), { once: true }); });
  track.addEventListener('keydown', e => { if (!v.duration) return; if (e.key === 'ArrowRight') v.currentTime = Math.min(v.duration, v.currentTime + 5); if (e.key === 'ArrowLeft') v.currentTime = Math.max(0, v.currentTime - 5); });
  el.querySelector('[data-x]').addEventListener('click', () => close());
  const wake = () => { el.classList.remove('is-idle'); clearTimeout(idleT); idleT = setTimeout(() => { if (!v.paused) el.classList.add('is-idle'); }, 2600); };
  el.addEventListener('pointermove', wake); el.addEventListener('keydown', wake); el.addEventListener('touchstart', wake, { passive: true });
  el.addEventListener('keydown', e => {
    if (e.key === ' ' && e.target === el) { e.preventDefault(); v.paused ? v.play() : v.pause(); }
    if (e.key === 'Tab') {
      // every focusable control in the dialog, the Explore link included; focus never leaves it
      const f = [...el.querySelectorAll('a[href]:not([hidden]),button:not([hidden]),[tabindex="0"]')].filter(x => x.getClientRects().length), a = f[0], z = f[f.length - 1];
      if (!f.length) return;
      if (!el.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? z : a).focus(); }
      else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
}

function open(from) {
  if (busy || (el && el.classList.contains('is-on'))) return;
  if (!el) build();
  busy = true; opener = from || document.activeElement; scrollY0 = window.scrollY;
  const sbw = innerWidth - document.documentElement.clientWidth;   // measured before anything hides the scrollbar: keep the page's width, so nothing reflows underneath
  const lenis = window.__adelaLenis; if (lenis) lenis.stop();
  if (sbw > 0) document.documentElement.style.paddingRight = sbw + 'px';
  document.documentElement.style.overflow = 'hidden';
  const small = innerWidth < 720 || (navigator.connection && navigator.connection.saveData);
  // [data-film] alone is the brand film; [data-film="investment"] etc. is that field's short film
  const key = (from && from.dataset && from.dataset.film) || '';
  const FIELD = { investment: ['Investment', 'inv-elevation'], 'agricultural-supply': ['Agricultural supply', 'agr-rows'], 'engineering-contracting': ['Engineering contracting', 'eng-frame'], 'it-consultancy': ['IT consultancy', 'it-corridor'] };
  const f = FIELD[key];
  const want = BASE + (f ? `film-${key}` : 'film') + (small ? '-m.mp4' : '.mp4');
  if (v.src !== want) { v.src = want; v.poster = BASE + (f ? f[1] : 'film') + '.webp'; }
  el.querySelector('.film__k').textContent = f ? `${f[0]} \u00b7 Film` : 'Adela Holdings \u00b7 Film';
  el.setAttribute('aria-label', f ? `${f[0]} film` : 'Adela Holdings brand film');
  const go = el.querySelector('.film__go'), link = from && from.dataset && from.dataset.filmLink;
  go.hidden = !link; if (link) { go.href = link; go.innerHTML = `<span>Explore ${f ? f[0].toLowerCase() : 'more'}</span><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`; }
  v.muted = true; v.currentTime = 0;
  el.classList.add('is-on'); el.classList.remove('is-ready', 'is-idle');
  const stage = el.querySelector('.film__stage'), line = el.querySelector('.film__line');
  const start = () => { v.play().catch(() => {}); el.classList.add('is-ready'); busy = false; el.querySelector('[data-play]').focus({ preventScroll: true }); };
  if (!G || reduce) { stage.style.clipPath = 'inset(0)'; start(); return; }
  const [cx, cy] = centre(opener); glimpseOff();
  G.timeline()
    .set(line, { opacity: 0 })
    .set(stage, { clipPath: aOf(cx, cy, 2) })
    .to(stage, { clipPath: aOf(cx, cy, 70), duration: 0.45, ease: 'power3.out' })
    .call(() => { v.play().catch(() => {}); })
    .to(stage, { clipPath: cover(cx, cy), duration: 1.15, ease: 'expo.inOut' }, '+=.08')
    .set(stage, { clipPath: 'none' })
    .call(start);
}

function close() {
  if (!el || !el.classList.contains('is-on') || busy) return;
  busy = true;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  const stage = el.querySelector('.film__stage'), line = el.querySelector('.film__line');
  const done = () => {
    v.pause(); el.classList.remove('is-on', 'is-ready', 'is-idle');
    const lenis = window.__adelaLenis; if (lenis) lenis.start();          // the scrollbar comes back in the same frame as the padding goes
    document.documentElement.style.overflow = ''; document.documentElement.style.paddingRight = '';
    window.scrollTo(0, scrollY0);
    if (lenis) lenis.scrollTo(scrollY0, { immediate: true, force: true });
    if (opener && opener.focus) opener.focus({ preventScroll: true });
    // if the button that opened the film is no longer focusable (the menu closed behind it, a desk seal hid again),
    // land on the control that leads back to it: the menu button, or the nearest link beside the seal
    if (opener && document.activeElement !== opener) {
      const near = opener.closest('figure,section');
      const shown = x => x !== opener && x.getClientRects().length && (x.checkVisibility ? x.checkVisibility({ visibilityProperty: true }) : getComputedStyle(x).visibility !== 'hidden');
      const pool = near ? [...near.querySelectorAll((opener.dataset.film ? `a[href*="${opener.dataset.film}"],` : '') + 'a[href],button')] : [];
      const alt = (opener.closest('.menu') && document.querySelector('.nav__menu')) || pool.find(shown);
      if (alt) alt.focus({ preventScroll: true });
    }
    busy = false;
  };
  if (!G || reduce) { done(); return; }
  el.classList.remove('is-ready');
  const [cx, cy] = centre(opener);
  G.timeline({ onComplete: () => { stage.style.clipPath = ''; done(); } })
    .set(stage, { clipPath: cover(cx, cy) })
    .to(stage, { clipPath: aOf(cx, cy, 70), duration: 0.95, ease: 'expo.inOut' })
    .to(stage, { clipPath: aOf(cx, cy, 0), duration: 0.3, ease: 'power3.in' });
}

/* Esc closes from anywhere while the film is open, before the page's own Esc handlers see it */
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !el || !el.classList.contains('is-on')) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (busy) { setTimeout(close, 400); return; }
  close();
}, true);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-film]'); if (!b) return;
  e.preventDefault(); open(b);
});
/* deep link: #film opens it, but only when someone asked for it by URL */
if (location.hash === '#film') addEventListener('load', () => setTimeout(() => open(null), 600));
export { open as openFilm, close as closeFilm };

/* a glimpse: pointing at a film button shows a small A of its picture, so you know what will open */
let gl = null;
function glimpseOff() { if (gl) gl.classList.remove('is-on'); }
if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const POSTER = { investment: 'inv-elevation', 'agricultural-supply': 'agr-rows', 'engineering-contracting': 'eng-frame', 'it-consultancy': 'it-corridor' };
  document.addEventListener('pointerover', e => {
    const b = e.target.closest && e.target.closest('[data-film]'); if (!b || b.closest('.film')) return;
    if (!gl) { gl = document.createElement('i'); gl.className = 'film-glimpse'; gl.setAttribute('aria-hidden', 'true'); document.body.appendChild(gl); }
    const r = b.getBoundingClientRect(), up = r.top > 200;
    gl.style.backgroundImage = `url(${BASE}${POSTER[b.dataset.film] || 'film'}.webp)`;
    gl.style.left = (r.left + r.width / 2) + 'px'; gl.style.top = (up ? r.top - 14 : r.bottom + 14) + 'px';
    gl.classList.toggle('is-below', !up);
    gl.classList.add('is-on');
    b.addEventListener('pointerleave', glimpseOff, { once: true });
  });
}
