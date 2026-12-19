/* Adela Holdings: the Capabilities sequence.
   Every block holds still when it reaches the screen and the next one slides up over it.
   - full pictures: the frame rises while the picture inside holds still;
   - three windows: the picture drifts inside each one;
   - a card slides over a picture that holds still; evening turns to night while it is held;
   - a letterbox opens under its word; pictures pass at their own speeds;
   - a stack of full pictures, each rising over the last, while the line and its labels hold;
   - pictures carried sideways; one picture quartered by hairlines.
   Everything follows the scroll and runs backwards with it. Nothing moves with reduced motion. */
import AF from './adela-frame.js';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const sec = $('[data-rx]');
const reduce = document.documentElement.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;

if (sec && !reduce) {
  sec.classList.add('rx-live');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const eo = t => 1 - Math.pow(1 - t, 3);
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  let vh = innerHeight;

  // each block sticks where its own end meets the bottom of the screen, so a tall block is read in full first
  const blocks = $$(':scope > .rx-b', sec);
  const place = () => { vh = innerHeight; blocks.forEach(b => b.style.setProperty('--stick', Math.min(0, vh - b.offsetHeight) + 'px')); };
  place(); addEventListener('resize', place); addEventListener('load', place);

  // hero: the picture in the small frame is replaced from below, one field after another
  const cyc = $$('.rx-cycle img', sec);
  let ci = 0;
  setInterval(() => {
    if (document.hidden || sec.getBoundingClientRect().top < -vh) return;
    const a = cyc[ci], b = cyc[(ci + 1) % cyc.length];
    cyc.forEach(i => i.classList.remove('is-off'));
    a.classList.replace('is-on', 'is-off'); b.classList.add('is-on');
    setTimeout(() => a.classList.remove('is-off'), 1150);
    ci = (ci + 1) % cyc.length;
  }, 2800);

  const still = $$('[data-still]', sec).map(f => ({ f, img: $(':scope > img', f) })).filter(o => o.img);
  const drift = $$('[data-drift]', sec).map(f => ({ f, img: $('img', f) }));
  const floats = $$('[data-speed]', sec).map(f => ({ f, k: +f.dataset.speed }));
  const letter = $$('[data-letter]', sec).map(f => ({ f, img: $('img', f) }));
  const dusk = $('[data-dusk]', sec), duskB = dusk && $('.rx-dusk__b', dusk), duskA = dusk && $('.rx-dusk__a', dusk);
  const court = $('.rx-court .rx-word', sec);
  const stack = $('[data-stack]', sec), stages = stack ? $$('.rx-stack__s', stack) : [], hud = stack && $('.rx-stack__hud', stack);
  const pan = $('[data-pan]', sec), track = pan && $('.rx-lobby__track', pan);
  const quad = $('[data-rxquad]', sec);
  let shown = 0;

  // measure (read phase) and apply (write phase) are kept apart, so no style change forces a layout mid-frame
  let M = null, lastY = -1, lastVh = 0, overW = 0;
  const remeasure = () => { lastY = -1; overW = track ? track.scrollWidth - innerWidth : 0; };
  remeasure(); addEventListener('resize', remeasure); addEventListener('load', remeasure);
  const measure = () => {
    const box = sec.getBoundingClientRect();
    if (box.bottom < -vh || box.top > vh * 2) return null;
    return {
      still: still.map(({ f }) => f.getBoundingClientRect().top),
      drift: drift.map(({ f }) => f.getBoundingClientRect()),
      floats: floats.map(({ f }) => [f.parentElement.getBoundingClientRect(), f.getBoundingClientRect()]),
      letter: letter.map(({ f }) => f.getBoundingClientRect().top),
      dusk: dusk ? dusk.getBoundingClientRect() : null,
      court: court ? court.parentElement.getBoundingClientRect().top : 0,
      stack: stack ? stages.map(s => s.getBoundingClientRect().top) : null,
      pan: pan ? pan.getBoundingClientRect() : null,
      quad: quad ? quad.getBoundingClientRect().top : 0
    };
  };
  const apply = m => {
    // the frame rises, the picture holds still: counter the frame's own travel while it comes up the screen
    still.forEach(({ img }, i) => { const t = m.still[i]; img.style.transform = t > 0 && t < vh ? `translate3d(0,${(-t).toFixed(1)}px,0)` : ''; });
    // windows: the picture drifts against the frame as it passes
    drift.forEach(({ img }, i) => { const r = m.drift[i]; if (r.bottom < 0 || r.top > vh) return; const p = (vh - r.top) / (vh + r.height); img.style.translate = `0 ${((p - 0.5) * -18).toFixed(2)}%`; });
    // pictures at their own speeds
    floats.forEach(({ f, k }, i) => { const [r, fr] = m.floats[i]; if (r.bottom < 0 || r.top > vh) return; const c = (fr.top + fr.height / 2) - vh / 2; f.style.transform = `translate3d(0,${(c * k).toFixed(1)}px,0)`; });
    // the letterbox opens from a thin band as it comes up
    letter.forEach(({ f, img }, i) => { const p = eo(clamp((vh - m.letter[i]) / (vh * 0.75))), y = (47 * (1 - p)).toFixed(2); f.style.clipPath = p >= 0.999 ? '' : `inset(${y}% 0 ${y}% 0)`; img.style.scale = (1.12 - 0.12 * p).toFixed(4); });
    // evening to night while the picture is held
    if (dusk) { const r = m.dusk, p = clamp(-r.top / (r.height - vh)); duskB.style.opacity = sm(0.12, 0.8, p).toFixed(3); duskA.style.scale = duskB.style.scale = (1.06 - 0.06 * p).toFixed(4); }
    // the word across the rising picture climbs a little faster than it
    if (court) court.style.transform = `translate3d(0,${(m.court * 0.35).toFixed(1)}px,0)`;
    // the stack: which picture is on top decides the labels
    if (stack) {
      let k = 0; m.stack.forEach((t, i) => { if (t < vh * 0.5) k = i; });
      if (k !== shown) {
        shown = k; hud.classList.add('is-swap');
        clearTimeout(hud._t); hud._t = setTimeout(() => { $('[data-k]', hud).textContent = stages[k].dataset.k; $('[data-t]', hud).textContent = stages[k].dataset.t; hud.classList.remove('is-swap'); }, 260);
      }
    }
    // pictures carried sideways while the block is held
    if (pan) { const r = m.pan, p = clamp(-r.top / (r.height - vh)); track.style.transform = `translate3d(${(-overW * sm(0.05, 0.95, p)).toFixed(1)}px,0,0)`; }
    // the quartered picture: the cross draws, then each quarter takes its name
    if (quad) {
      const p = clamp((vh - m.quad) / vh);
      quadV.style.transform = `scaleY(${eo(clamp(p / 0.6)).toFixed(4)})`;
      quadH.style.transform = `scaleX(${eo(clamp((p - 0.2) / 0.6)).toFixed(4)})`;
      quadC.forEach((c, i) => { const q = eo(clamp((p - 0.5 - i * 0.1) / 0.3)); c.style.opacity = q.toFixed(3); c.style.transform = `translate3d(0,${(14 * (1 - q)).toFixed(1)}px,0)`; });
      quadI.style.scale = (1.14 - 0.14 * eo(p)).toFixed(4);
    }
  };
  const quadV = quad && $('.quad__v', quad), quadH = quad && $('.quad__h', quad), quadC = quad ? $$('.quad__c', quad) : [], quadI = quad && $('.quad__img', quad);
  // high priority: this sequence is the page's scroll-bound transition
  AF.add('capabilities-sequence', { priority: 'high',
    read() { const y = window.scrollY; if (y === lastY && vh === lastVh) { M = undefined; return; } lastY = y; lastVh = vh; M = measure(); },
    write() { if (M) apply(M); } });
}
