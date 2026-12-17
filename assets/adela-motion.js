/* Adela Holdings: the motion layer of the media pages.
   - everything is tied to the scroll: frames rise over still photographs, sections stack over one another,
     full-width titles hold at the top, one picture is seen through three windows or quartered by hairlines;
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

  /* ---------- the scroll is the camera ----------
     Everything below is tied to the scroll itself, never to a clock: it moves exactly as far as you do,
     stops when you stop, and runs backwards when you go back. */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const eo = t => 1 - Math.pow(1 - t, 3);
  const scrub = (trigger, start, end, fn, extra = {}) => ST.create({ trigger, start, end, scrub: true, onUpdate: s => fn(s.progress), onRefresh: s => fn(s.progress), ...extra });

  /* windows: a frame rises while the picture inside holds still, as if the page slid over a fixed photograph */
  const FIGS = '.macro__fig, .macro__small, .plate:not(.plate--2), .ap-read__a, .ap-read__b, .next__plate, .cv--stack .cv-tall';
  $$(FIGS).forEach(fig => {
    const box = fig.matches('.plate') ? $('.m', fig) : fig;
    const img = box && $('img', box); if (!img) return;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.classList.add('rv', 'rv--win');
    box.style.setProperty('--rvs', 1.3);
    const cap = $('figcaption', fig); if (cap) cap.classList.add('rv-cap');
    // the top edge of the frame climbs faster than the page; the picture is counter-moved so it barely travels
    scrub(box, 'top bottom', 'top 42%', p => {
      const e = eo(p);
      box.style.clipPath = e >= 0.999 ? 'none' : `inset(${((1 - e) * 100).toFixed(2)}% 0 0 0)`;
      if (cap) cap.classList.toggle('is-in', p > 0.85);
      box.classList.toggle('is-done', p > 0.98);
    });
    scrub(box, 'top bottom', 'bottom top', p => { box.style.setProperty('--py', ((p - 0.5) * -22).toFixed(2) + '%'); box.style.setProperty('--rvs', (1.3 - 0.12 * p).toFixed(4)); });
  });

  /* the panorama opens with the scroll itself, like a letterbox, and pans while it is on screen */
  $$('.plate--2').forEach(fig => {
    const box = $('.m', fig); if (!box) return;
    box.classList.add('rv', 'rv--letterbox', 'is-done');
    const cap = $('figcaption', fig); if (cap) cap.classList.add('rv-cap');
    scrub(box, 'top 95%', 'top 30%', p => { const e = eo(p); box.style.clipPath = `inset(${(46 * (1 - e)).toFixed(2)}% ${(8 * (1 - e)).toFixed(2)}% ${(46 * (1 - e)).toFixed(2)}% ${(8 * (1 - e)).toFixed(2)}%)`; if (cap) cap.classList.toggle('is-in', p > 0.9); });
    scrub(box, 'top bottom', 'bottom top', p => { box.style.setProperty('--px', ((0.5 - p) * 7).toFixed(2) + '%'); box.style.setProperty('--rvs', (1.14 - 0.06 * p).toFixed(4)); });
  });
  // the smaller anatomy picture sits nearer: it travels faster than the page
  $$('.ap-read__b').forEach(b => G.fromTo(b, { y: 110 }, { y: -110, ease: 'none', scrollTrigger: { trigger: b.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* full-width titles: the letters stand spread across the page and hold at the top while the section passes beneath.
     They gather from the centre as the section arrives. */
  $$('[data-spread]').forEach(sec => {
    const word = sec.dataset.spread.toUpperCase();
    const t = document.createElement('p'); t.className = 'spread'; t.setAttribute('aria-hidden', 'true');
    t.innerHTML = [...word].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    sec.prepend(t);
    const ls = $$('span', t);
    scrub(sec, 'top bottom', 'top 25%', p => {
      const e = eo(p), mid = t.clientWidth / 2;
      ls.forEach(l => { const c = l.offsetLeft + l.offsetWidth / 2; l.style.transform = `translate3d(${((mid - c) * (1 - e)).toFixed(1)}px,0,0)`; l.style.opacity = (0.15 + 0.85 * e).toFixed(3); });
    });
    // hand over: the title fades as the section's end passes under it
    // the title gives way when the section's own heading (or its first text) climbs up to it, and at the section's end
    let a = 1, b = 1; const fade = () => { t.style.opacity = Math.min(a, b).toFixed(3); };
    const head = sec.querySelector('.h2, h2, .lead, .tri__line, p:not(.spread)');
    if (head && !sec.matches('[data-tri],[data-quad],.cv')) scrub(head, 'top 34%', 'top 18%', p => { a = 1 - p; fade(); });
    scrub(sec, 'bottom 70%', 'bottom 35%', p => { b = 1 - p; fade(); });
  });

  /* one picture, three windows: narrow and apart at first, they widen until they close into the whole picture */
  $$('[data-tri]').forEach(sec => {
    const stage = $('.tri__stage', sec), ws = $$('.tri__w', sec), imgs = ws.map(w => $('img', w));
    const draw = p => {
      const e = eo(p), W = stage.clientWidth, gap = W * 0.045 * (1 - e), w = (W - 2 * gap) / 3 * (0.62 + 0.38 * e);
      const total = 3 * w + 2 * gap, x0 = (W - total) / 2;
      ws.forEach((el, k) => {
        const x = x0 + k * (w + gap), lift = (1 - e) * (k === 1 ? -6 : 6);
        el.style.left = x.toFixed(1) + 'px'; el.style.width = w.toFixed(1) + 'px';
        el.style.top = (8 * (1 - e) + lift).toFixed(2) + '%'; el.style.bottom = (8 * (1 - e) - lift).toFixed(2) + '%';
        imgs[k].style.left = (-x).toFixed(1) + 'px'; imgs[k].style.width = W + 'px';
        imgs[k].style.scale = (1.18 - 0.18 * e).toFixed(4);
      });
      sec.classList.toggle('is-whole', e > 0.995);
    };
    scrub(sec, 'top 85%', 'center 55%', draw);
    addEventListener('resize', () => ST.refresh());
  });

  /* one picture, quartered by hairlines: the cross draws, each quarter takes its name */
  $$('[data-quad]').forEach(sec => {
    const v = $('.quad__v', sec), h = $('.quad__h', sec), img = $('.quad__img', sec), cells = $$('.quad__c', sec);
    scrub(sec, 'top 80%', 'center 50%', p => {
      v.style.transform = `scaleY(${eo(clamp(p / 0.6)).toFixed(4)})`;
      h.style.transform = `scaleX(${eo(clamp((p - 0.2) / 0.6)).toFixed(4)})`;
      cells.forEach((c, k) => { const q = eo(clamp((p - 0.45 - k * 0.1) / 0.3)); c.style.opacity = q.toFixed(3); c.style.transform = `translate3d(0,${(14 * (1 - q)).toFixed(1)}px,0)`; });
    });
    scrub(sec, 'top bottom', 'bottom top', p => { img.style.scale = (1.16 - 0.12 * p).toFixed(4); img.style.translate = `0 ${((p - 0.5) * -6).toFixed(2)}%`; });
    if (fine) cells.forEach(c => { c.addEventListener('pointerenter', () => sec.style.setProperty('--on', c.style.getPropertyValue('--k'))); c.addEventListener('pointerenter', () => sec.classList.add('is-pick')); c.addEventListener('pointerleave', () => sec.classList.remove('is-pick')); });
  });

  /* stacked panels: an ordinary section holds still when its end reaches the bottom of the screen,
     and the next one slides up over it while it darkens. Sections with their own pinned scenes are left alone. */
  const PINNED = '[data-portal],[data-inf],[data-awake],[data-shut],[data-tunnel],[data-journey],[data-fold],[data-conveyor],[data-ap-open],[data-ap-cut],[data-tri],[data-quad]';
  const secs = $$('main > section');
  secs.forEach((sec, i) => {
    const nx = secs[i + 1];
    if (sec.matches(PINNED) || !nx || sec.closest('.no-stack')) return;
    sec.classList.add('stk');
    const place = () => { sec.style.top = Math.min(0, innerHeight - sec.offsetHeight) + 'px'; };
    place(); ST.addEventListener('refreshInit', place);
    scrub(nx, 'top bottom', 'top top', p => sec.style.setProperty('--cover', p.toFixed(3)));
  });

  /* light through louvres: a soft shadow drifts across the white panels as you pass */
  $$('main > section.light').forEach(sec => {
    const sh = document.createElement('i'); sh.className = 'louvre'; sh.setAttribute('aria-hidden', 'true'); sec.prepend(sh);
    scrub(sec, 'top bottom', 'bottom top', p => { sh.style.backgroundPosition = `${(-160 + 320 * p).toFixed(1)}px 0`; });
  });

  /* the closing view turns from evening to night as you arrive */
  $$('.ap-vision__dusk').forEach(d => scrub(d.closest('.ap-vision'), 'top bottom', 'top 10%', p => { d.style.opacity = (1 - eo(p)).toFixed(3); }));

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
