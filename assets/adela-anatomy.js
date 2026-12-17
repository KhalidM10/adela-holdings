/* The Anatomy of Progress: one continuous exhibition of the four fields.
   The fields are joined by the cuts already inside the footage: a report becomes grain, rows become a steel grid,
   a doorway on site opens onto a server corridor, the racks give way to the city. Scroll plays each cut. */
import { scrubber } from './adela-pages.js';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const root = document.documentElement;
const G = window.gsap, ST = window.ScrollTrigger;
const live = !root.classList.contains('no-motion') && !!(G && ST);

/* opening: four words stacked like floors; they part, and the city shows through the gaps */
(function opening() {
  const sec = $('[data-ap-open]'); if (!sec) return;
  const words = $$('.ap-open__w', sec), k = $('.ap-open__k', sec), hint = $('.ap-open__hint', sec), m = $('[data-media]', sec);
  if (m) m.dataset.hold = '1';
  if (!live) return;
  if (m && m._play) m._play();
  const draw = p => {
    const s = eio(smooth(0.08, 0.85, p));
    words.forEach((w, i) => {
      const dir = i - 1.5;                                         // -1.5 .. 1.5: the middle floors part least
      w.style.transform = `translate3d(0,${(dir * s * 118).toFixed(2)}vh,0)`;
      $('b', w).style.transform = `scale(${(1 - s * 0.12).toFixed(4)})`;
    });
    k.style.opacity = (smooth(0.72, 0.86, p) * (1 - smooth(0.92, 1, p))).toFixed(3);
    hint.style.opacity = (1 - smooth(0.02, 0.1, p)).toFixed(3);
  };
  draw(0);
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress) });
})();

/* the cuts: the film follows the scroll, the timeline shows where the edit falls */
const CUT_AT = { 'mc-capital-land': 0.72, 'mc-land-structure': 0.81, 'mc-structure-intel': 0.62, 'mc-intel-capital': 0.64 };
$$('[data-ap-cut]').forEach(sec => {
  const film = $('.ap-cut__film', sec), say = $('.ap-cut__say', sec), fill = $('.ap-cut__tl b', sec), mark = $('.ap-cut__tl em', sec), end = $('.ap-cut__end', sec);
  const name = film.dataset.scrub.split('/').pop(), at = CUT_AT[name] || 0.7;
  mark.style.left = (at * 100) + '%';
  if (!live) return;
  const S = scrubber(film);
  const draw = p => {
    const t = smooth(0.06, 0.9, p);
    S.set(t);
    fill.style.transform = `scaleX(${t.toFixed(4)})`;
    sec.classList.toggle('is-past', t >= at);
    say.style.opacity = (smooth(at - 0.2, at - 0.05, t) * (1 - smooth(0.93, 1, p))).toFixed(3);
    end.style.opacity = smooth(0.92, 0.99, p).toFixed(3);   // hold the last frame cleanly as the next chapter arrives
  };
  draw(0);
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress) });
});

/* chapters: the giant word drifts slower than the film; the reading block settles in */
$$('[data-ap-ch]').forEach(ch => {
  const word = $('.ap-stage__word', ch);
  if (!live) return;
  G.fromTo(word, { yPercent: -30 }, { yPercent: 30, ease: 'none', scrollTrigger: { trigger: $('.ap-stage', ch), start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.ap-read__txt > :not(.h2)', ch).forEach((el, i) => G.from(el, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', delay: i * 0.08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
});
if (live) {
  const v = $('.ap-vision__in');
  if (v) G.from($$('.ap-vision__in > *'), { y: 50, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: v, start: 'top 75%', once: true } });
}

/* chapter rail */
const rail = $$('[data-ap-to]');
const secs = rail.map(a => document.getElementById(a.dataset.apTo));
const mark = () => {
  const op = $('[data-ap-open]'), box = $('.ap-rail'); if (op && box) box.classList.toggle('is-away', op.getBoundingClientRect().bottom > innerHeight * 1.35);
  let k = 0; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.5) k = i; });
  // a cut belongs to the chapter it leaves
  rail.forEach((a, i) => { a.classList.toggle('is-on', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
};
addEventListener('scroll', mark, { passive: true }); mark();
rail.forEach(a => a.addEventListener('click', e => {
  const t = document.getElementById(a.dataset.apTo); if (!t) return;
  e.preventDefault();
  const y = t.getBoundingClientRect().top + scrollY, l = window.__adelaLenis;
  l ? l.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: root.classList.contains('no-motion') ? 'auto' : 'smooth' });
  history.replaceState(null, '', '#' + a.dataset.apTo);
}));
/* arriving at #chapter */
if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) addEventListener('load', () => setTimeout(() => scrollTo(0, t.getBoundingClientRect().top + scrollY), 120)); }
/* the static reading: the same page without pinning or scrubbing */
const st = $('[data-ap-static]');
if (st) {
  const on = /[?&]static/.test(location.search);
  st.textContent = on ? 'Play with motion' : 'Read without motion';
  st.href = on ? location.pathname : '?static';
}
