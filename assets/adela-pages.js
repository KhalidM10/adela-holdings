/* Adela Holdings: field pages and capabilities archive.
   Uses the libraries the homepage already loads (GSAP, ScrollTrigger, Lenis). No extra WebGL. */
import AF from './adela-frame.js';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('no-motion');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const G = window.gsap, ST = window.ScrollTrigger;
const live = !reduce && !!(G && ST);
if (!live) root.classList.add('no-motion');

/* the A, as drawn on the homepage: six pieces, four of them the four fields */
export const GEOM = { A: [[0, 0], [277.2, 521], [195.8, 521], [0, 153], [-71.3, 287], [-152.7, 287]], X: [[-157.5, 296], [67.1, 296], [110.2, 377], [-119.2, 377], [-195.8, 521], [-277.2, 521]], TL: [[-214, 95], [-140, 95], [-140, 246.2], [-214, 385.3]], TR: [[214, 95], [140, 95], [140, 246.2], [214, 385.3]], BL: [[-115, 386], [-80, 386], [-80, 521], [-148, 521], [-148, 448.1]], BR: [[115, 386], [80, 386], [80, 521], [148, 521], [148, 448.1]] };
const ORDER = ['A', 'X', 'TL', 'TR', 'BL', 'BR'];

/* ---------- smooth scroll ---------- */
let lenis = null;
if (live) { G.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); }
if (!reduce && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1 });
  if (live) { lenis.on('scroll', ST.update); G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
  else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
}
window.__adelaLenis = lenis;

/* ---------- small things shared with the homepage ---------- */
$$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
$$('[data-roll]').forEach(el => {
  const txt = el.textContent.trim();
  const chars = [...txt].map((c, i) => `<i style="--i:${i}">${c === ' ' ? ' ' : c}</i>`).join('');
  const host = el.closest('a,button') || el;
  host.setAttribute('aria-label', host.getAttribute('aria-label') || txt);
  el.innerHTML = `<span class="roll" aria-hidden="true"><span>${chars}</span><span>${chars}</span></span>`;
});
$$('.btn').forEach(b => b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); }));

/* nav: hides on the way down, turns dark over light sections */
const nav = $('#nav');
if (nav) {
  let lastY = scrollY;
  const theme = () => {
    let light = false;
    for (const s of $$('[data-theme="light"]')) { const r = s.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { light = true; break; } }
    nav.classList.toggle('is-light', light);
  };
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y > lastY + 6 && y > 200) nav.classList.add('is-hidden');
    else if (y < lastY - 6 || y < 200) nav.classList.remove('is-hidden');
    lastY = y; theme();
  }, { passive: true });
  theme();
}

/* menu */
const menu = $('#menu'), menuBtn = $('.nav__menu'), menuClose = $('.menu__close');
function openMenu() { menu.classList.add('is-open'); menuBtn.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); root.style.overflow = 'hidden'; setTimeout(() => menuClose.focus(), 80); }
function closeMenu(focus) { if (!menu.classList.contains('is-open')) return; menu.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); root.style.overflow = ''; if (lenis) lenis.start(); if (focus) menuBtn.focus({ preventScroll: true }); }
if (menu) {
  menuBtn.addEventListener('click', openMenu);
  menuClose.addEventListener('click', () => closeMenu(true));
  $$('[data-film]', menu).forEach(b => b.addEventListener('click', () => closeMenu(false)));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu(true);
    if (e.key === 'Tab' && menu.classList.contains('is-open')) {
      const f = $$('a,button', menu), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
}

/* cursor */
if (fine && !reduce && $('.cursor')) {
  const cur = $('.cursor'), ring = $('.cursor__ring'), dot = $('.cursor__dot'), lab = $('.cursor__ring span');
  let x = -100, y = -100, rx = -100, ry = -100;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cur.classList.remove('is-hidden'); });
  document.addEventListener('pointerleave', () => cur.classList.add('is-hidden'));
  const cursorTask = AF.add('cursor', { priority: 'critical', write() {
    rx = lerp(rx, x, 0.16); ry = lerp(ry, y, 0.16); dot.style.transform = `translate(${x}px,${y}px)`; ring.style.transform = `translate(${rx}px,${ry}px)`;
    if (Math.abs(rx - x) < 0.1 && Math.abs(ry - y) < 0.1) cursorTask.sleep();
  } });
  addEventListener('pointermove', () => cursorTask.wake(), { passive: true });
  document.addEventListener('pointerover', e => {
    const l = e.target.closest('[data-cursor]'), a = e.target.closest('a,button');
    cur.classList.toggle('is-label', !!l); cur.classList.toggle('is-link', !!a && !l);
    if (l) lab.textContent = l.dataset.cursor;
  });
}

/* ---------- media: a film loads only when it comes near the screen, and plays only while it is seen ---------- */
const small = () => innerWidth < 720 || (navigator.connection && navigator.connection.saveData);
/* which encoding suits the frame the film fills: a portrait cut for tall frames (full-screen scenes on phones),
   a 960 px one for small landscape frames, the full 1280 px one otherwise */
const cut = el => {
  const r = el.getBoundingClientRect(), w = r.width || innerWidth, h = r.height || innerHeight;
  if (h > w * 1.05) return '-p';
  return (w * Math.min(devicePixelRatio || 1, 2) <= 1000 || (navigator.connection && navigator.connection.saveData)) ? '-m' : '';
};
const want = new Set();
const ambient = new Set();          // ambient films currently allowed to decode
const waiting = new Set();          // films in view but held back by the decoder budget
const ambientMax = () => AF.pick([Infinity, 3, 2]);
const admit = () => { for (const f of waiting) { if (ambient.size >= ambientMax()) break; waiting.delete(f); f(); } };
AF.onTier(() => admit());
export function bindMedia(box) {
  const v = $('video', box); if (!v || v._bound) return; v._bound = true;
  AF.video(v);
  const load = () => { if (v.src) return; v.src = v.dataset.v + cut(box) + '.mp4'; v.load(); };
  const start = () => { ambient.add(start); load(); const p = v.play(); if (p) p.then(() => box.classList.add('is-playing')).catch(() => {}); };
  // scenes that drive a film themselves (data-hold) are never held back
  const play = () => { if (reduce) return; if (!box.dataset.hold && !ambient.has(start) && ambient.size >= ambientMax()) { waiting.add(start); load(); return; } start(); };
  const stop = () => { waiting.delete(start); if (!v.paused) v.pause(); if (ambient.delete(start)) admit(); };
  box._play = play; box._stop = stop; box._load = load;
  if (reduce) return;
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) load(); }), { rootMargin: '60% 0px' }).observe(box);
  new IntersectionObserver(es => es.forEach(e => {
    if (box.dataset.hold) return;
    if (e.isIntersecting) play(); else stop();
  }), { threshold: 0.15 }).observe(box);
}
$$('[data-media]').forEach(bindMedia);
/* leaving the tab pauses every film; coming back resumes exactly the ones that were playing and are still on screen
   (films a scene is scrubbing stay paused, as the scene left them, and a film someone paused stays paused) */
let resumeSet = [];
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { resumeSet = $$('video').filter(v => !v.paused); resumeSet.forEach(v => v.pause()); return; }
  const seen = v => { const r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  resumeSet.forEach(v => { if (v.paused && v.isConnected && seen(v)) { const p = v.play(); if (p) p.catch(() => {}); } });
  resumeSet = [];
});

/* ---------- 1. portal: the field's own piece of the A is the window; scroll walks through it ---------- */
function portal(sec) {
  const pin = $('.portal__pin', sec), svg = $('.portal__mask', sec), shade = $('.portal__shade', sec);
  const title = $$('.portal__title b', sec), top = $('.portal__top', sec), low = $('.portal__low', sec);
  const key = sec.dataset.piece, P = GEOM[key];
  const NS = 'http://www.w3.org/2000/svg';
  const pts = k => GEOM[k].map(p => p.join(',')).join(' ');
  svg.innerHTML = `<defs><mask id="pm" maskUnits="userSpaceOnUse"><rect class="pm-bg" fill="#fff"/><g class="pm-g">${ORDER.map(k => `<polygon data-k="${k}" points="${pts(k)}" fill="#000"/>`).join('')}</g></mask></defs>
    <rect class="pm-cover" fill="#000" mask="url(#pm)"/><g class="pm-e">${ORDER.map(k => `<polygon class="pc-edge" data-k="${k}" points="${pts(k)}"/>`).join('')}</g>`;
  const bg = $('.pm-bg', svg), cover = $('.pm-cover', svg), gM = $('.pm-g', svg), gE = $('.pm-e', svg);
  const others = ORDER.filter(k => k !== key).map(k => $(`.pm-g [data-k="${k}"]`, svg));
  const edges = $$('.pc-edge', svg);
  // the piece's bounds and the point the camera walks towards
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys);
  const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2 + (by1 - by0) * 0.08;
  let W = 1, H = 1, s0 = 1, s1 = 1;
  const size = () => {
    W = pin.clientWidth; H = pin.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    [bg, cover].forEach(r => { r.setAttribute('width', W); r.setAttribute('height', H); });
    s0 = Math.min(H * 0.56 / 533, W * 0.8 / 564);
    // big enough that the piece's inscribed box covers the screen
    const iw = (bx1 - bx0) * 0.92, ih = (by1 - by0) * 0.5;
    s1 = Math.max(W / iw, H / ih) * 1.08;
    draw(last);
  };
  let last = 0;
  const draw = p => {
    last = p;
    const z = eio(smooth(0.06, 0.82, p));
    const s = s0 * Math.pow(s1 / s0, z);                  // log zoom reads as constant speed
    const fx = lerp(0, cx, smooth(0, 0.5, p)), fy = lerp(260, cy, smooth(0, 0.5, p));
    const tf = `translate(${(W / 2).toFixed(2)} ${(H / 2).toFixed(2)}) scale(${s.toFixed(4)}) translate(${(-fx).toFixed(2)} ${(-fy).toFixed(2)})`;
    gM.setAttribute('transform', tf); gE.setAttribute('transform', tf);
    const o = 1 - smooth(0.04, 0.3, p);
    others.forEach(el => el.setAttribute('fill-opacity', o.toFixed(3)));
    edges.forEach(el => el.style.opacity = (el.dataset.k === key ? 1 - smooth(0.5, 0.8, p) : o * 0.7).toFixed(3));
    svg.style.opacity = (1 - smooth(0.8, 0.86, p)).toFixed(3);
    shade.style.setProperty('--shade', smooth(0.75, 0.95, p).toFixed(3));
    title.forEach((b, i) => { const t = eio(smooth(0.8 + i * 0.05, 0.95 + i * 0.03, p)); b.style.transform = `translateY(${((1 - t) * 105).toFixed(2)}%)`; });
    if (top) top.style.opacity = (1 - smooth(0.12, 0.3, p) + smooth(0.85, 1, p)).toFixed(3);
    if (low) low.style.opacity = (1 - smooth(0.04, 0.16, p)).toFixed(3);
  };
  size(); addEventListener('resize', size);
  const m = $('[data-media]', sec);
  if (m && m._play) { m.dataset.hold = '1'; m._play(); }
  if (!live) { draw(1); return; }
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress),
    onToggle: s => { if (!m || !m._play) return; s.isActive || s.progress < 1 ? m._play() : m._stop(); } });
}

/* ---------- 2. infinite frame: a plate opens to the whole screen, becomes film, then settles elsewhere ---------- */
function infinite(sec) {
  const pin = $('.inf__pin', sec), md = $('.inf__media', sec), box = $('[data-media]', md) || $('.m', md);
  const words = $('.inf__words p', sec), copy = $('.inf__copy', sec), plate = $('.inf__plate', sec), cap = $('.inf__cap', sec);
  if (!live) return;
  if (box && box.dataset) box.dataset.hold = '1';
  let A, B;
  const size = () => {
    const W = pin.clientWidth, H = pin.clientHeight, mob = W < 720;
    // A: a plate to the right of the copy; B: a smaller plate low on the left, where the next line will read
    A = mob ? { t: H * 0.5, r: W * 0.08, b: H * 0.16, l: W * 0.08 } : { t: H * 0.28, r: W * 0.07, b: H * 0.24, l: W * 0.56 };
    B = mob ? { t: H * 0.56, r: W * 0.3, b: H * 0.12, l: W * 0.08 } : { t: H * 0.54, r: W * 0.6, b: H * 0.12, l: W * 0.07 };
    plate.style.cssText = `left:${A.l}px;top:${A.t}px;right:${A.r}px;bottom:${A.b}px`;
  };
  const set = (r, k) => { md.style.setProperty('--t', r.t.toFixed(1) + 'px'); md.style.setProperty('--r', r.r.toFixed(1) + 'px'); md.style.setProperty('--b', r.b.toFixed(1) + 'px'); md.style.setProperty('--l', r.l.toFixed(1) + 'px'); md.style.setProperty('--k', k.toFixed(4)); };
  const mix = (a, b, t) => ({ t: lerp(a.t, b.t, t), r: lerp(a.r, b.r, t), b: lerp(a.b, b.b, t), l: lerp(a.l, b.l, t) });
  const Z = { t: 0, r: 0, b: 0, l: 0 };
  let playing = false;
  const draw = p => {
    const o = eio(smooth(0.05, 0.36, p)), c = eio(smooth(0.64, 0.95, p));
    const r = c > 0 ? mix(Z, B, c) : mix(A, Z, o);
    set(r, lerp(1.12, 1, o) + c * 0.04);
    const full = p > 0.3 && p < 0.7;
    if (box && box._play) { if (p > 0.02 && p < 0.995 && !playing) { box._play(); playing = true; } else if ((p <= 0.02 || p >= 0.995) && playing) { box._stop(); playing = false; } }
    if (words) { const w = smooth(0.36, 0.44, p) * (1 - smooth(0.56, 0.64, p)); words.style.opacity = w.toFixed(3); words.style.transform = `translateY(${((1 - w) * 24).toFixed(1)}px)`; }
    copy.style.opacity = (1 - smooth(0.06, 0.2, p) + smooth(0.84, 0.98, p)).toFixed(3);
    plate.style.opacity = (1 - smooth(0.04, 0.12, p)).toFixed(3);
    cap.style.opacity = full ? 1 : (smooth(0.86, 0.98, p) + (1 - smooth(0.02, 0.1, p))).toFixed(3);
  };
  size(); draw(0);
  addEventListener('resize', size);
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(s.progress), onRefresh: s => { size(); draw(s.progress); } });
}

/* ---------- 3. macro: the detail is read slowly, the frame closing in as you pass ---------- */
function macro(fig) {
  if (!live) return;
  G.fromTo(fig, { '--mz': 1.22 }, { '--mz': 1, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
  G.fromTo(fig, { clipPath: 'inset(14% 10% 14% 10%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: fig, start: 'top 95%', end: 'top 25%', scrub: true } });
}

/* ---------- 4. shutters: the next image arrives in panels cut to the sector's own geometry ----------
   rise     investment   panels climb like floors of an elevation
   rows     agriculture  bands are drawn across like furrows, each the other way
   columns  engineering  the steel columns part and travel, revealing what stands behind
   depth    IT           panels come forward out of the dark, one rack at a time      */
function shutters(sec) {
  const mode = sec.dataset.mode || 'rise';
  const layers = $$('.shut__layer', sec), capEl = $('[data-shut-cap]', sec), nEl = $('[data-shut-n]', sec);
  const N = mode === 'rows' ? 6 : mode === 'depth' ? 5 : 4;
  const vert = mode === 'rows';
  // cut each layer into panes that all show the same image, aligned as one picture
  const cut = layer => {
    const src = layer.querySelector('img'), vid = layer.querySelector('video');
    const panes = document.createElement('div'); panes.className = 'shut__panes'; panes.style.setProperty('--n', N);
    if (vert) { panes.style.gridTemplateColumns = '1fr'; panes.style.gridTemplateRows = `repeat(${N},1fr)`; }
    for (let i = 0; i < N; i++) {
      const p = document.createElement('div'); p.className = 'shut__pane'; p.style.setProperty('--i', i);
      const inner = document.createElement('div');
      if (vert) inner.style.cssText = `left:0;right:0;width:auto;height:${N * 100}%;top:${-i * 100}%`;
      const im = document.createElement('img'); im.alt = ''; im.decoding = 'async';
      if (src.getAttribute('srcset')) { im.sizes = '100vw'; im.srcset = src.getAttribute('srcset'); }
      im.src = src.getAttribute('src'); inner.appendChild(im);
      p.appendChild(inner); panes.appendChild(p);
    }
    layer._panes = $$('.shut__pane', panes);
    // a film in the gallery plays whole, behind the panes, once the panes have settled
    if (vid) { const box = layer.querySelector('[data-media]'); box.style.cssText = 'position:absolute;inset:0;opacity:0;transition:opacity .6s'; box.dataset.hold = '1'; layer._film = box; }
    else layer.querySelector('.m').style.display = 'none';
    layer.prepend(panes);
  };
  if (!live) return;
  layers.forEach(cut);
  const seams = [];
  for (let i = 1; i < N && !vert; i++) { const s = document.createElement('i'); s.className = 'shut__seam'; s.style.left = (i / N * 100) + '%'; $('.shut__pin', sec).appendChild(s); seams.push(s); }
  const order = i => mode === 'depth' ? Math.abs(i - (N - 1) / 2) : mode === 'columns' ? [1, 3, 0, 2][i] : i;  // columns: the homepage's own pillar order
  const span = 0.55;                                    // how much of a step the stagger takes
  const local = (q, i) => { const d = order(i) / (mode === 'depth' ? (N - 1) / 2 : N - 1); return eio(clamp((q - d * span) / (1 - span))); };
  const apply = (layer, q) => {
    layer._panes.forEach((p, i) => {
      const t = local(q, i);
      if (mode === 'rise') { p.style.clipPath = `inset(${((1 - t) * 100).toFixed(2)}% 0 0 0)`; p.firstChild.style.transform = `translateY(${((1 - t) * 18).toFixed(2)}%)`; }
      else if (mode === 'rows') { const l = i % 2 ? 0 : (1 - t) * 100, r = i % 2 ? (1 - t) * 100 : 0; p.style.clipPath = `inset(0 ${r.toFixed(2)}% 0 ${l.toFixed(2)}%)`; }
      else if (mode === 'columns') { const dir = i % 2 ? 1 : -1; p.style.transform = `translateY(${(dir * t * 104).toFixed(2)}%)`; p.style.clipPath = `inset(0 ${(t * 8).toFixed(2)}% 0 ${(t * 8).toFixed(2)}%)`; }
      else { p.style.opacity = t.toFixed(3); p.firstChild.style.transform = `scale(${(1 + (1 - t) * 0.35).toFixed(4)})`; p.style.clipPath = `inset(${((1 - t) * 22).toFixed(2)}% 0 ${((1 - t) * 22).toFixed(2)}% 0)`; }
    });
  };
  const steps = layers.length - 1;
  let shown = -1;
  const draw = p => {
    const u = p * steps;
    for (let k = 1; k < layers.length; k++) {
      const q = clamp((u - (k - 1)) / 0.82);
      if (mode === 'columns') apply(layers[k - 1], q); else apply(layers[k], q);
    }
    if (sec.dataset.opener) {
      opBars(sec, p, 0.02, 0.1);
      const hud = $('.shut__hud', sec); if (hud) hud.style.opacity = smooth(0.12, 0.18, p).toFixed(3);
      for (let k = 1; k < layers.length; k++) { const q = clamp((u - (k - 1)) / 0.82); layers[k].style.transform = `scale(${(1.08 - 0.08 * eio(q)).toFixed(4)})`; }
    }
    seams.forEach((s, i) => { const f = u % 1, a = Math.sin(Math.PI * clamp(f / 0.82)); s.style.opacity = (a * 0.9).toFixed(3); s.style.transform = `scaleY(${a.toFixed(3)})`; });
    const cur = clamp(Math.floor(u + 0.6), 0, layers.length - 1);
    if (cur !== shown) {
      shown = cur; if (capEl) capEl.textContent = layers[cur].dataset.cap; if (nEl) nEl.textContent = cur + 1;
      layers.forEach((l, k) => { if (!l._film) return; if (k === cur && Math.abs(u - cur) < 0.4) { l._film.style.opacity = 1; l._film._play && l._film._play(); } else { l._film.style.opacity = 0; l._film._stop && l._film._stop(); } });
    }
  };
  // panes start hidden (or, for columns, closed)
  draw(0);
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress) });
  if (mode !== 'columns') layers.slice(1).forEach(l => apply(l, 0));
}

/* ---------- a film scrubbed by the scroll ----------
   Encoded with a keyframe every few frames so seeking is cheap. Its first frame is also the still underneath,
   so nothing flashes when the film takes over. Loads only when the section is close. */
export function scrubber(box) {
  const v = $('video', box), base = box.dataset.scrub;
  let target = 0, cur = 0, ready = false, asked = false;
  const load = () => { if (asked || reduce) return; asked = true; v.preload = 'auto'; v.src = base + cut(box) + '.mp4'; v.load(); };
  AF.video(v);
  // a seek is only issued when the previous one has landed, so the decoder is never asked for frames it cannot show
  const task = AF.add('scrub', { priority: 'high', asleep: true, write() {
    if (!ready || !v.duration) { task.sleep(); return; }
    cur += (target - cur) * 0.2; if (Math.abs(target - cur) < 0.0006) cur = target;
    const t = cur * (v.duration - 0.05);
    if (!v.seeking && Math.abs(v.currentTime - t) > 0.015) v.currentTime = t;
    if (cur === target && !v.seeking) task.sleep();
  } });
  const kick = () => task.wake();
  v.addEventListener('loadeddata', () => { ready = true; box.classList.add('is-ready'); kick(); });
  v.addEventListener('seeked', kick);
  if (!reduce) new IntersectionObserver(es => { if (es[0].isIntersecting) load(); }, { rootMargin: '150% 0px' }).observe(box);
  return { set(p) { target = clamp(p); kick(); }, load };
}

/* the openers of the field pages share their title and bars */
function opBars(sec, p, a = 0.03, b = 0.14) {
  const o = (1 - smooth(a, b, p)).toFixed(3);
  $$('.op__top,.op__title,.op__low', sec).forEach(el => { el.style.opacity = o; });
}

/* ---------- 02 colour awakening: colour comes up out of the road, then runs along the rows ---------- */
function awake(sec) {
  const svg = $('.awake__svg', sec), g = $('.aw-g', svg), spot = $('.aw-spot', svg), all = $('.aw-all', svg), col = $('.aw-col', svg);
  const meter = $('.awake__meter b', sec), num = $('[data-aw-n]', sec);
  const NS = 'http://www.w3.org/2000/svg';
  // the road with the tractor on it, as it runs across this photograph (1600 x 899)
  const ROAD = 'M-80 676 C 250 560, 640 418, 930 304 S 1420 92, 1700 18';
  const C = 0.66;                                   // where along the road the tractor sits: colour starts there
  // the rows lie along the road; each band is the road moved across the slope, nearest first
  const ks = [0]; for (let k = 1; k <= 11; k++) ks.push(k, -k);
  const perp = [0.35, 0.94];
  const bands = ks.map((k, rank) => {
    const d = k * 64, gg = document.createElementNS(NS, 'g');
    gg.setAttribute('transform', `translate(${(d * perp[0]).toFixed(1)} ${(d * perp[1]).toFixed(1)})`);
    // a soft edge without a blur filter: three strokes, the outer ones faint
    const strokes = [[52, 0.3], [26, 0.6], [0, 1]].map(([extra, op]) => {
      const pa = document.createElementNS(NS, 'path');
      pa.setAttribute('d', ROAD); pa.setAttribute('pathLength', '1'); pa.setAttribute('stroke-opacity', op); pa._extra = extra;
      gg.appendChild(pa); return pa;
    });
    g.appendChild(gg);
    return { rank, strokes, start: k === 0 ? 0.1 : 0.2 + (Math.abs(k) - 1) * 0.034 + (k < 0 ? 0.012 : 0) };
  });
  const draw = p => {
    // stage 2: a first light at the tractor
    spot.setAttribute('r', (smooth(0.07, 0.2, p) * 120 * (1 - smooth(0.6, 0.7, p))).toFixed(1));
    bands.forEach(b => {
      const t = eio(smooth(b.start, b.start + 0.2, p));
      const w = b.rank === 0 ? 14 + t * 90 : 8 + t * 104;
      const dash = `0 ${(C * (1 - t)).toFixed(4)} ${t.toFixed(4)} 2`;
      b.strokes.forEach(s => { s.setAttribute('stroke-width', t > 0 ? (w + s._extra).toFixed(1) : 0); s.setAttribute('stroke-dasharray', dash); });
    });
    all.setAttribute('opacity', smooth(0.62, 0.74, p).toFixed(3));
    // stage 5: leaving, the picture returns to the group's black and white
    col.style.opacity = (1 - smooth(0.9, 1, p)).toFixed(3);
    const c = Math.round(100 * smooth(0.08, 0.74, p) * (1 - smooth(0.9, 1, p)));
    if (meter) meter.style.transform = `scaleX(${(c / 100).toFixed(3)})`;
    if (num) num.textContent = c;
    opBars(sec, p, 0.05, 0.16);
  };
  if (!live) { draw(0.8); return; }
  draw(0);
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress) });
}

/* ---------- 06 macro to monumental: the grain, the hand, the store, then the land ---------- */
function journey(sec) {
  const film = $('.jrny__film', sec), land = $('.jrny__land', sec), ticks = $$('.jrny__scale li', sec), mean = $('.jrny__meaning', sec);
  const lm = $('[data-media]', land);
  if (!live) return;
  const S = scrubber(film);
  if (lm) lm.dataset.hold = '1';
  let on = false, idx = -1;
  const draw = p => {
    S.set(smooth(0.03, 0.6, p));
    // the camera keeps withdrawing: the film closes to a frame inside the landscape it came from
    const w = eio(smooth(0.6, 0.84, p));
    film.style.clipPath = `inset(${(w * 34).toFixed(2)}% ${(w * 37).toFixed(2)}% ${(w * 40).toFixed(2)}% ${(w * 37).toFixed(2)}%)`;
    film.style.opacity = (1 - smooth(0.84, 0.92, p)).toFixed(3);
    land.style.opacity = smooth(0.58, 0.68, p).toFixed(3);
    land.style.transform = `scale(${(1.32 - 0.32 * w).toFixed(4)})`;
    const want = p > 0.56 && p < 0.999;
    if (lm && lm._play && want !== on) { on = want; on ? lm._play() : lm._stop(); }
    const m = smooth(0.86, 0.95, p);
    mean.style.opacity = m.toFixed(3); mean.style.transform = `translateY(${((1 - m) * 40).toFixed(1)}px)`;
    const k = p < 0.2 ? 0 : p < 0.38 ? 1 : p < 0.62 ? 2 : 3;
    if (k !== idx) { idx = k; ticks.forEach((t, i) => t.classList.toggle('is-on', i === k)); }
  };
  draw(0);
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress) });
}

/* ---------- 10 perspective fold: the photograph turns on its own steel column ---------- */
function fold(sec) {
  const door = $('.fold__door', sec), shade = $('.fold__shade', sec), hinge = $('.fold__hinge', sec), cast = $('.fold__cast', sec);
  const fixed = $('.fold__fixed', sec), back = $('.fold__back img', sec), step = $('[data-fold-step]', sec), cap = $('[data-fold-cap]', sec);
  if (!live) { sec.classList.add('is-open'); return; }
  let s0 = -1;
  const draw = p => {
    const h = eio(smooth(0.06, 0.2, p)), r = eio(smooth(0.2, 0.7, p)), out = eio(smooth(0.7, 0.88, p));
    hinge.style.transform = `scaleY(${h.toFixed(3)})`; hinge.style.opacity = (1 - out).toFixed(3);
    door.style.transform = `rotateY(${(-r * 96).toFixed(2)}deg)`;
    door.style.opacity = (1 - smooth(0.62, 0.72, p)).toFixed(3);
    shade.style.opacity = (r * 0.75).toFixed(3);
    cast.style.opacity = (Math.sin(Math.PI * clamp(r * 1.2)) * 0.7).toFixed(3);
    fixed.style.clipPath = `inset(0 ${(out * 100).toFixed(2)}% 0 0)`;
    back.style.transform = `scale(${(1.08 - 0.08 * r).toFixed(4)})`;
    const s = p < 0.2 ? 0 : p < 0.66 ? 1 : 2;
    if (s !== s0) { s0 = s; step.textContent = ['Structure', 'The frame turns on its column', 'Power and plant'][s]; cap.textContent = s < 2 ? 'Civil and structural' : 'Electrical and mechanical'; }
  };
  draw(0);
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress) });
}

/* ---------- 07 photographic tunnel: three depths of one photograph, then the corridor on film, then the cable ---------- */
function tunnel(sec) {
  const layers = $$('.tun__l', sec), film = $('.tun__film', sec), iris = $('.tun__iris', sec), end = $('.tun__end', sec);
  const em = $('[data-media]', end), depth = $('[data-tun-m]', sec), line = $('.tun__line', sec);
  if (!live) { sec.classList.add('is-static'); return; }
  const S = scrubber(film);
  if (em) em.dataset.hold = '1';
  const RATE = [1.15, 0.7, 0.38];                    // near racks travel fastest, the far door slowest
  let on = false;
  const draw = p => {
    const a = eio(smooth(0, 0.34, p));
    layers.forEach((l, k) => { l.style.transform = `scale(${(1 + RATE[k] * a).toFixed(4)})`; });
    const x = smooth(0.27, 0.36, p);
    $('.tun__photo', sec).style.opacity = (1 - x).toFixed(3);
    film.style.opacity = x.toFixed(3);
    film.style.transform = `scale(${(1.12 - 0.12 * x).toFixed(4)})`;
    S.set(smooth(0.3, 0.8, p));
    // the far end of the corridor is dark: the camera goes into it
    const i = smooth(0.76, 0.87, p);
    iris.style.transform = `translate(-50%,-50%) scale(${(i * 40).toFixed(3)})`;
    iris.style.opacity = (i > 0 ? 1 : 0) * (1 - smooth(0.93, 0.99, p));
    const e = eio(smooth(0.85, 0.98, p));
    end.style.clipPath = `circle(${(e * 75).toFixed(2)}% at 50% 54%)`;
    const want = p > 0.82 && p < 0.999;
    if (em && em._play && want !== on) { on = want; on ? em._play() : em._stop(); }
    if (depth) depth.textContent = String(Math.round(smooth(0, 0.87, p) * 100)).padStart(3, '0');
    if (line) line.style.opacity = smooth(0.92, 0.99, p).toFixed(3);
    opBars(sec, p);
  };
  draw(0);
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress) });
}

/* ---------- 09 media conveyor: vertical scroll walks the exhibition sideways ---------- */
function conveyor(sec) {
  const track = $('.cv__track', sec), bar = $('.cv__bar i', sec), rail = $$('[data-cv-to]', sec), groups = $$('.cv-group', sec);
  const films = $$('[data-cv-film]', sec), nums = $$('.cv-num', sec);
  const boxes = films.map(f => $('[data-media]', f)).filter(Boolean);
  const stack = () => !live || innerWidth < 900;
  if (stack()) { sec.classList.add('cv--stack'); return; }
  boxes.forEach(b => { b.dataset.hold = '1'; });
  let dist = 0, playing = null, idx = -1;
  const tallImgs = $$('.cv-tall img', sec); tallImgs.forEach(im => { im.style.scale = '1.14'; });
  const size = () => { dist = Math.max(0, track.scrollWidth - innerWidth); sec.style.height = (dist * 0.9 + innerHeight) + 'px'; };
  size();
  const draw = p => {
    track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
    const W = innerWidth; let best = null, bd = 1e9;
    films.forEach((f, k) => {
      const r = f.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - W / 2) / W;
      f.style.setProperty('--dom', (1 - smooth(0, 0.42, d)).toFixed(3));
      if (d < bd) { bd = d; best = k; }
    });
    nums.forEach(n => { const r = n.parentElement.getBoundingClientRect(); n.style.transform = `translate3d(${((r.left - W * 0.2) * -0.22).toFixed(1)}px,0,0)`; });
    const pick = bd < 0.3 ? boxes[best] : null;
    if (pick !== playing) { if (playing && playing._stop) playing._stop(); playing = pick; if (pick && pick._play) pick._play(); }
    let g = 0; groups.forEach((gr, k) => { if (gr.getBoundingClientRect().left < W * 0.5) g = k; });
    if (g !== idx) { idx = g; rail.forEach((r, k) => r.classList.toggle('is-on', k === g)); groups.forEach((gr, k) => gr.classList.toggle('is-on', k <= g)); }
    // the standing photographs drift sideways inside their frames as the line passes
    tallImgs.forEach(im => { const r = im.parentElement.getBoundingClientRect(); im.style.translate = `${(-(r.left + r.width / 2 - W / 2) / W * 7).toFixed(2)}% 0`; });
  };
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress), onRefreshInit: size });
  rail.forEach((r, k) => r.addEventListener('click', () => {
    const gr = groups[k], top = sec.getBoundingClientRect().top + scrollY, p = clamp((gr.offsetLeft - innerWidth * 0.1) / dist);
    const y = top + p * (sec.offsetHeight - innerHeight);
    lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' });
  }));
  addEventListener('resize', () => { if (stack()) location.reload(); });
}

/* ---------- 5. shared element: the plate grows into the next page, the next page starts from it ---------- */
const FLIP_KEY = 'adela:flip';
export function flipTo(href, fromEl, imgSrc, label) {
  const r = fromEl.getBoundingClientRect();
  const g = document.createElement('div'); g.className = 'flip-ghost';
  g.innerHTML = `<img src="${imgSrc}" alt="">${label ? `<p class="fg-cap">${label}</p>` : ''}`;
  Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  document.body.appendChild(g);
  try { sessionStorage.setItem(FLIP_KEY, JSON.stringify({ href: new URL(href, location.href).pathname, src: imgSrc, t: Date.now() })); } catch (e) {}
  const go = () => { location.href = href; };
  if (!G || reduce) { go(); return; }
  if (lenis) lenis.stop();
  G.timeline({ onComplete: go })
    .to(g, { left: 0, top: 0, width: innerWidth, height: innerHeight, duration: 1.05, ease: 'expo.inOut' })
    .to($('img', g), { scale: 1.06, duration: 1.05, ease: 'expo.inOut' }, 0)
    .to($('.fg-cap', g), { opacity: 1, duration: 0.4 }, 0.5);
}
addEventListener('pageshow', e => { if (e.persisted) { $$('.flip-ghost').forEach(g => g.remove()); if (lenis) lenis.start(); } });

$$('[data-next]').forEach(a => a.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  const plate = $('.next__plate', a);
  flipTo(a.href, plate, $('img', plate).currentSrc || $('img', plate).src, $('.next__t', a).textContent);
}));

/* arriving from a plate: start full-bleed on the same still, then hand over to the page */
(function arrive() {
  let f = null; try { f = JSON.parse(sessionStorage.getItem(FLIP_KEY) || 'null'); sessionStorage.removeItem(FLIP_KEY); } catch (e) {}
  if (!f || f.href !== location.pathname || Date.now() - f.t > 8000 || !G || reduce) return;
  const g = document.createElement('div'); g.className = 'flip-ghost';
  g.innerHTML = `<img src="${f.src}" alt="">`;
  Object.assign(g.style, { left: 0, top: 0, width: '100vw', height: '100vh' });
  document.body.appendChild(g);
  G.to(g, { opacity: 0, duration: 0.9, delay: 0.25, ease: 'power2.inOut', onComplete: () => g.remove() });
})();

/* ---------- boot ---------- */
$$('[data-portal]').forEach(portal);
$$('[data-inf]').forEach(infinite);
$$('[data-macro]').forEach(macro);
$$('[data-shut]').forEach(shutters);
$$('[data-awake]').forEach(awake);
$$('[data-journey]').forEach(journey);
$$('[data-fold]').forEach(fold);
$$('[data-tunnel]').forEach(tunnel);
$$('[data-conveyor]').forEach(conveyor);
if (live) {
  $$('.cap,.who__list li,.fact,.plate').forEach(el => G.from(el, { y: 36, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
  addEventListener('load', () => ST.refresh());
}
