/* Capabilities archive: filter by field, open a capability from its plate (shared element), deep links, back button. */
import { CASE_STUDIES } from './capabilities.js';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const G = window.gsap;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FIELD_SLUGS = ['investment', 'agricultural-supply', 'engineering-contracting', 'it-consultancy'];
const items = $$('.arc-item'), list = $('.arc-list');
const lenis = () => window.__adelaLenis;

/* filter */
const btns = $$('[data-filter]');
function filter(k, push) {
  btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === k)));
  const show = items.filter(it => k === 'all' || it.dataset.field === k);
  items.forEach(it => { it.hidden = !show.includes(it); });
  if (G && !reduce) G.fromTo(show, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.035 });
  if (push) history.replaceState(null, '', k === 'all' ? location.pathname : '#' + k);
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
}
btns.forEach(b => b.addEventListener('click', () => filter(b.dataset.filter, true)));
list.addEventListener('pointerover', e => list.classList.toggle('is-hovering', !!e.target.closest('.arc-link')));
list.addEventListener('pointerleave', () => list.classList.remove('is-hovering'));

/* detail: the plate grows into the picture on the left, the text settles on the right */
const dlg = $('.arc-detail'), fig = $('.arc-detail__fig'), img = $('img', fig), body = $('.arc-detail__in'), bg = $('.arc-detail__bg'), xBtn = $('.arc-detail__x');
let current = null, from = null;
const target = () => innerWidth >= 900 ? { left: 0, top: 0, width: innerWidth * 0.52, height: innerHeight } : { left: 0, top: 0, width: innerWidth, height: innerHeight * 0.42 };
const rectOf = el => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };

function open(id, push) {
  const it = document.getElementById(id); if (!it || !it.classList.contains('arc-item')) return;
  if (it.hidden) filter('all', false);
  current = id; from = $('.arc-plate', it);
  img.src = $('img', from).currentSrc || $('img', from).src;
  body.innerHTML = $('template', it).innerHTML;
  body.querySelector('.arc-dt').id = 'dt-title';
  $$('[data-roll]', body).forEach(el => { const t = el.textContent.trim(); const ch = [...t].map((c, i) => `<i style="--i:${i}">${c === ' ' ? ' ' : c}</i>`).join(''); (el.closest('a') || el).setAttribute('aria-label', t); el.innerHTML = `<span class="roll" aria-hidden="true"><span>${ch}</span><span>${ch}</span></span>`; });
  dlg.hidden = false; document.documentElement.style.overflow = 'hidden'; if (lenis()) lenis().stop();
  if (push) history.pushState({ cap: id }, '', '#' + id);
  const end = target();
  if (G && !reduce) {
    const a = rectOf(from);
    G.set(fig, a); from.style.visibility = 'hidden';
    G.timeline()
      .fromTo(bg, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
      .to(fig, { ...end, duration: 0.95, ease: 'expo.inOut' }, 0)
      .fromTo(body.children, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, 0.45)
      .fromTo(xBtn, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.6);
  } else { Object.assign(fig.style, Object.fromEntries(Object.entries(end).map(([k, v]) => [k, v + 'px']))); }
  setTimeout(() => xBtn.focus({ preventScroll: true }), 50);
}

function close(fromPop) {
  if (dlg.hidden) return;
  const done = () => { dlg.hidden = true; if (from) from.style.visibility = ''; document.documentElement.style.overflow = ''; if (lenis()) lenis().start(); const l = from && from.closest('.arc-link'); if (l) l.focus({ preventScroll: true }); current = null; };
  if (!fromPop && history.state && history.state.cap) { history.back(); return; }   // popstate will call us back
  if (!fromPop) history.replaceState(null, '', location.pathname);
  if (G && !reduce && from) {
    G.timeline({ onComplete: done })
      .to([body.children, xBtn], { opacity: 0, duration: 0.25 }, 0)
      .to(fig, { ...rectOf(from), duration: 0.8, ease: 'expo.inOut' }, 0.05)
      .to(bg, { opacity: 0, duration: 0.5 }, 0.35);
  } else done();
}
$$('[data-open]').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(a.dataset.open, true); }));
xBtn.addEventListener('click', () => close(false));
addEventListener('keydown', e => {
  if (dlg.hidden) return;
  if (e.key === 'Escape') close(false);
  if (e.key === 'Tab') { const f = $$('a,button', dlg), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});
addEventListener('popstate', () => { const h = location.hash.slice(1); if (h && document.getElementById(h) && h !== current && !FIELD_SLUGS.includes(h)) open(h, false); else close(true); });
addEventListener('resize', () => { if (!dlg.hidden) G ? G.set(fig, target()) : null; });

/* case studies: rendered only when real ones exist */
if (CASE_STUDIES.length) {
  const host = $('[data-cases]');
  host.innerHTML = CASE_STUDIES.map(c => `<article class="case"><p class="kk">${c.sector} · ${c.location} · ${c.date}</p><h3>${c.title}</h3><p>${c.client}</p><p>${c.description}</p>${c.scope.length ? `<ul>${c.scope.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}${c.verifiedOutcomes.length ? `<ul>${c.verifiedOutcomes.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}</article>`).join('');
}

/* deep links on arrival: #<field> filters, #<capability> opens */
const h0 = location.hash.slice(1);
if (FIELD_SLUGS.includes(h0)) filter(h0, false);
else if (h0 && document.getElementById(h0)) { history.replaceState(null, '', location.pathname); history.pushState({ cap: h0 }, '', '#' + h0); setTimeout(() => open(h0, false), 400); }
