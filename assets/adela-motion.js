/* Adela Holdings: the motion layer of the media pages.
   One vocabulary, used everywhere so the pages read as one exhibition:
   - photographs arrive through a diagonal cut at the angle of the A's leg, a hairline riding the cut,
     and develop from a pale black-and-white print into their colour; then drift slowly against the scroll;
   - headings rise word by word out of their lines; small labels settle their letter spacing;
   - rules draw themselves; captions follow their pictures;
   - on the contact sheet each frame is exposed in turn.
   Nothing here is hidden without JavaScript, and nothing moves with reduced motion. */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement;
const G = window.gsap, ST = window.ScrollTrigger;
const live = !root.classList.contains('no-motion') && !!(G && ST);
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

if (live) {
  root.classList.add('mo');
  const seen = (els, fn, opt = {}) => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }),
      { rootMargin: opt.margin || '0px 0px -10% 0px', threshold: opt.t ?? 0.15 });
    els.forEach(el => io.observe(el));
  };

  /* ---------- photographs: cut, hairline, develop ---------- */
  const FIGS = '.macro__fig, .macro__small, .plate, .ap-read__a, .ap-read__b, .next__plate, .cv--stack .cv-tall';
  $$(FIGS).forEach(fig => {
    const box = fig.matches('.plate') ? $('.m', fig) : fig;
    const img = $('img', box); if (!box || !img) return;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    const end = fig.matches('.macro__fig, .macro__small') ? 1 : 1.1;     // the quiet gallery already sits zoomed in
    box.classList.add('rv'); box.style.setProperty('--w', -24); box.style.setProperty('--rvs', end * 1.24);
    const edge = document.createElement('i'); edge.className = 'rv__edge'; edge.setAttribute('aria-hidden', 'true'); box.appendChild(edge);
    const tone = box.matches('.m') ? box : img;
    tone.style.filter = 'grayscale(1) brightness(1.32) contrast(.82)';
    const cap = $('figcaption', fig);
    if (cap) cap.classList.add('rv-cap');
    // a fully cut frame has no visible area, so it is watched by position, not by visibility
    ST.create({ trigger: box, start: 'top 90%', once: true, onEnter: () => {
      G.timeline({ onComplete: () => { box.classList.add('is-done'); tone.style.filter = ''; edge.remove(); } })
        .to(box, { '--w': 128, duration: 1.45, ease: 'expo.inOut' })
        .to(box, { '--rvs': end, duration: 2, ease: 'expo.out' }, 0.12)
        .to(tone, { filter: 'grayscale(0) brightness(1) contrast(1)', duration: 1.7, ease: 'power2.out' }, 0.5)
        .to(edge, { opacity: 0, duration: 0.35 }, 1.15)
        .call(() => cap && cap.classList.add('is-in'), null, 0.9);
    } });
    // the picture drifts a little against the page, so frames feel like windows rather than prints
    G.fromTo(box, { '--py': '4.5%' }, { '--py': '-4.5%', ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // the smaller anatomy picture sits nearer: it travels faster than the page
  $$('.ap-read__b').forEach(b => G.fromTo(b, { y: 110 }, { y: -110, ease: 'none', scrollTrigger: { trigger: b.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* ---------- headings: each word rises out of its line ---------- */
  const words = el => {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(p)); return; }
          const o = document.createElement('span'), i = document.createElement('span');
          o.className = 'rw'; i.className = 'rw__i'; i.textContent = p; o.appendChild(i); f.appendChild(o);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
    walk(el); return $$('.rw__i', el);
  };
  const HEADS = '.intro__h, main .h2, .ask__h, .next__t, .arc-h, .cv-st, .ap-cut__say';
  const heads = $$(HEADS).filter(h => !h.closest('.jrny__meaning, .op__title, .portal__title, .ap-open'));
  heads.forEach(h => {
    const ws = words(h); h.classList.add('rw-host');
    seen([h], () => {
      let top = null, line = -1;
      ws.forEach((w, k) => { const t = w.parentNode.offsetTop; if (t !== top) { top = t; line++; } w.style.transitionDelay = (line * 0.11 + k * 0.018).toFixed(3) + 's'; });
      h.classList.add('is-in');
    }, { t: 0.3 });
  });

  /* ---------- small labels, rules, capability rows ---------- */
  seen($$('.kk, .cs-edge, .fold__step, main .note'), el => el.classList.add('is-in'));
  seen($$('.cap'), el => el.classList.add('is-in'));
  seen($$('.rv-cap'), () => {});  // captions are released by their picture

  /* ---------- contact sheet: frames exposed one after another ---------- */
  ST.batch('.cs-cell', {
    start: 'top 92%', once: true,
    onEnter: b => {
      G.fromTo(b, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 });
      b.forEach((c, i) => {
        const im = $('.arc-plate img', c);
        if (im) G.fromTo(im, { filter: 'grayscale(1) brightness(2.6) contrast(.55)' }, { filter: 'grayscale(1) brightness(.9) contrast(1.05)', duration: 1.3, delay: 0.12 + i * 0.08, ease: 'power2.out', clearProps: 'filter' });
        const no = $('.cs-no', c); if (no) G.from(no, { opacity: 0, x: -10, duration: 0.6, delay: 0.3 + i * 0.08 });
      });
    }
  });

  /* ---------- conveyor: outline numerals fill as their field arrives ---------- */
  seen($$('.cv--stack .cv-group'), g => g.classList.add('is-on'), { t: 0.25 });

  /* ---------- pointer: a framed photograph leans toward you ---------- */
  if (fine) $$('.rv').forEach(b => {
    b.addEventListener('pointermove', e => { if (!b.classList.contains('is-done')) return; const r = b.getBoundingClientRect(); b.style.setProperty('--hx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); b.style.setProperty('--hy', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); b.classList.add('is-near'); });
    b.addEventListener('pointerleave', () => { b.classList.remove('is-near'); b.style.setProperty('--hx', 0); b.style.setProperty('--hy', 0); });
  });
}
