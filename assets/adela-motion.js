/* Adela Holdings: the motion layer of the media pages.
   - photographs: each field has its own entrance (the A-cut, furrows, slabs, the scan; see below),
     most develop from a pale print into colour, then drift slowly against the scroll;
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

  /* ---------- photographs: each field enters its own way ----------
     Investment   the A-cut: a diagonal at the angle of the mark, leaning toward the centre of the page
     Agriculture  furrows: the picture grows up out of the ground in rows, in a slow wave
     Engineering  slabs: built floor by floor from the ground, each pour running out from the left
     IT           the scan: read top to bottom by a fine line, out of focus until it locks
     Detail       the loupe: opens as a circle from the point of interest
     Panorama     the letterbox: opens with your scroll, and pans as you go
     Next field   the slit: the film's own opening, a line that parts
     Close-up     the rack focus: no edge at all, the picture comes into focus */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const eo = t => 1 - Math.pow(1 - t, 3), eio = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const pc = v => v.toFixed(2) + '%';
  const seed = k => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // fixed per picture, never the same pattern twice in a row
  const FIELD_OF = { investment: 'acut', 'agricultural-supply': 'furrows', 'engineering-contracting': 'slabs', 'it-consultancy': 'scan', capital: 'acut', land: 'furrows', structure: 'slabs', intelligence: 'scan' };
  const pageField = FIELD_OF[location.pathname.split('/').filter(Boolean).pop()] || 'acut';

  const STYLES = {
    acut(box, n) {
      const r = box.getBoundingClientRect(), left = r.left + r.width / 2 < innerWidth / 2, lean = 10 + seed(n) * 8;
      return p => { const w = -lean - 6 + (112 + lean) * eio(p);
        return left ? { clip: `polygon(0 0,${pc(w + lean)} 0,${pc(w)} 100%,0 100%)`, edge: `polygon(calc(${pc(w + lean)} - 2px) 0,${pc(w + lean)} 0,${pc(w)} 100%,calc(${pc(w)} - 2px) 100%)` }
                    : { clip: `polygon(100% 0,${pc(100 - w - lean)} 0,${pc(100 - w)} 100%,100% 100%)`, edge: `polygon(${pc(100 - w - lean)} 0,calc(${pc(100 - w - lean)} + 2px) 0,calc(${pc(100 - w)} + 2px) 100%,${pc(100 - w)} 100%)` }; };
    },
    furrows(box, n) {
      const N = 7 + Math.round(seed(n) * 4), ph = seed(n + 3) * 6.28;
      const d = [...Array(N)].map((_, k) => 0.28 * (0.5 + 0.5 * Math.sin(k * 0.9 + ph)) + seed(n * 7 + k) * 0.08);
      return p => { const pts = ['0 100%'];
        for (let k = 0; k < N; k++) { const h = 100 * eo(clamp((p - d[k]) / 0.62)), x0 = 100 * k / N, x1 = 100 * (k + 1) / N; pts.push(`${pc(x0)} ${pc(100 - h)}`, `${pc(x1)} ${pc(100 - h)}`); }
        pts.push('100% 100%'); return { clip: `polygon(${pts.join(',')})` }; };
    },
    slabs(box, n) {
      const N = 5 + Math.round(seed(n) * 3), fromRight = seed(n + 1) > 0.5;
      return p => { const pts = [], H = 100 / N, w = k => 100 * eio(clamp((p - k * (0.5 / N)) / 0.5));
        // a staircase: floor k (from the ground up) has run out w(k) across the frame
        if (!fromRight) { pts.push('0 100%'); for (let k = 0; k < N; k++) pts.push(`${pc(w(k))} ${pc(100 - k * H)}`, `${pc(w(k))} ${pc(100 - (k + 1) * H)}`); pts.push(`0 0`); }
        else { pts.push('100% 100%'); for (let k = 0; k < N; k++) pts.push(`${pc(100 - w(k))} ${pc(100 - k * H)}`, `${pc(100 - w(k))} ${pc(100 - (k + 1) * H)}`); pts.push('100% 0'); }
        return { clip: `polygon(${pts.join(',')})` }; };
    },
    scan() { return p => { const y = 100 * eo(p); return { clip: `inset(0 0 ${pc(100 - y)} 0)`, edge: `inset(calc(${pc(y)} - 1px) 0 calc(${pc(100 - y)}) 0)`, blur: (1 - clamp((p - 0.35) / 0.6)) * 14 }; }; },
    loupe(box) { const f = (getComputedStyle(box.closest('[style*="--mo"]') || box).getPropertyValue('--mo') || '50% 50%').trim();
      return p => ({ clip: `circle(${pc(eio(p) * 125)} at ${f})` }); },
    slit() { return p => { const a = eo(clamp(p / 0.45)), b = eio(clamp((p - 0.38) / 0.62));
      return { clip: `inset(${pc(50 - 50 * b)} ${pc(50 - 50 * a)} ${pc(50 - 50 * b)} ${pc(50 - 50 * a)})`, edge: b < 0.02 ? `inset(calc(50% - 1px) ${pc(50 - 50 * a)})` : 'inset(50% 50%)' }; }; },
    focus() { return p => ({ blur: (1 - eo(p)) * 22, fade: eo(clamp(p / 0.5)) }); },
  };
  const DEVELOPS = { acut: 1, furrows: 1, slabs: 1, slit: 1, loupe: 1 };   // these develop from a pale print; scan and focus pull focus instead

  const styleFor = fig => {
    if (fig.matches('.next__plate')) return 'slit';
    if (fig.matches('.ap-read__b')) return 'focus';
    if (fig.matches('.macro__small')) return 'loupe';
    const ch = fig.closest('.ap-ch'); if (ch) return FIELD_OF[ch.id] || 'acut';
    const g = fig.closest('[data-cv-field]'); if (g) return FIELD_OF[g.dataset.cvField] || 'acut';
    return pageField;
  };

  let n = 0;
  const FIGS = '.macro__fig, .macro__small, .plate:not(.plate--2), .ap-read__a, .ap-read__b, .next__plate, .cv--stack .cv-tall';
  $$(FIGS).forEach(fig => {
    const box = fig.matches('.plate') ? $('.m', fig) : fig;
    const img = box && $('img', box); if (!img) return;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    const kind = styleFor(fig), k = n++, draw = STYLES[kind](box, k);
    const end = fig.matches('.macro__fig, .macro__small') ? 1 : 1.1;
    const tone = box.matches('.m') ? box : img, dev = DEVELOPS[kind];
    box.classList.add('rv', 'rv--' + kind); box.style.setProperty('--rvs', end * (kind === 'focus' ? 1.12 : 1.24));
    let edge = null;
    if (kind === 'acut' || kind === 'scan' || kind === 'slit') { edge = document.createElement('i'); edge.className = 'rv__edge'; edge.setAttribute('aria-hidden', 'true'); box.appendChild(edge); }
    const paint = p => {
      const s = draw(p);
      box.style.clipPath = s.clip || '';
      if (edge) edge.style.clipPath = s.edge || 'inset(50%)';
      if (s.fade != null) box.style.opacity = s.fade;
      const f = [];
      if (s.blur) f.push(`blur(${s.blur.toFixed(2)}px)`);
      if (dev) { const t = eo(clamp((p - 0.25) / 0.75)); f.push(`grayscale(${(1 - t).toFixed(3)}) brightness(${(1.32 - 0.32 * t).toFixed(3)}) contrast(${(0.82 + 0.18 * t).toFixed(3)})`); }
      tone.style.filter = f.join(' ');
    };
    paint(0);
    const cap = $('figcaption', fig); if (cap) cap.classList.add('rv-cap');
    // durations differ a little from picture to picture, so a row never lands in lockstep
    const dur = { acut: 1.5, furrows: 2.1, slabs: 1.9, scan: 1.7, loupe: 1.6, slit: 1.4, focus: 1.6 }[kind] * (0.9 + seed(k + 11) * 0.25);
    const st = { p: 0 };
    ST.create({ trigger: box, start: 'top 90%', once: true, onEnter: () => {
      G.timeline({ delay: seed(k + 5) * 0.18, onComplete: () => { box.classList.add('is-done'); box.style.clipPath = 'none'; tone.style.filter = ''; box.style.opacity = ''; if (edge) edge.remove(); } })
        .to(st, { p: 1, duration: dur, ease: 'none', onUpdate: () => paint(st.p) })
        .to(box, { '--rvs': end, duration: dur + 0.5, ease: 'expo.out' }, 0.05)
        .call(() => cap && cap.classList.add('is-in'), null, dur * 0.6);
    } });
    G.fromTo(box, { '--py': '4.5%' }, { '--py': '-4.5%', ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* the panorama opens with the scroll itself, like a letterbox, and pans while it is on screen */
  $$('.plate--2').forEach(fig => {
    const box = $('.m', fig); if (!box) return;
    box.classList.add('rv', 'rv--letterbox', 'is-done');
    const cap = $('figcaption', fig); if (cap) cap.classList.add('rv-cap');
    G.fromTo(box, { clipPath: 'inset(46% 8% 46% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: box, start: 'top 95%', end: 'top 35%', scrub: 0.6, onLeave: () => cap && cap.classList.add('is-in') } });
    G.fromTo(box, { '--px': '3.5%', '--rvs': 1.14 }, { '--px': '-3.5%', '--rvs': 1.08, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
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
