/* Homepage addition, kept apart from the original script so nothing in it changes.
   Each sheet's plate opens its field page: the black-and-white plate lifts off the table,
   fills the screen and takes on the colour of the page it leads to. */
import AF from './adela-frame.js';
const G = window.gsap;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HERO = {
  investment: 'inv-elevation', 'agricultural-supply': 'agr-rows',
  'engineering-contracting': 'eng-frame', 'it-consultancy': 'it-corridor'
};
const still = slug => new URL(`./media/v/${HERO[slug]}.webp`, import.meta.url).href;

function flip(a) {
  const slug = a.dataset.page, img = a.querySelector('img'), r = img.getBoundingClientRect();
  const g = document.createElement('div');
  g.className = 'adela-flip'; g.setAttribute('aria-hidden', 'true');
  g.style.cssText = `position:fixed;z-index:150;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;overflow:hidden;pointer-events:none;background:#e4e4e1`;
  const bw = new Image(); bw.src = img.currentSrc || img.src; bw.alt = '';
  bw.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.04)';
  const col = new Image(); col.src = still(slug); col.alt = '';
  col.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0';
  g.append(bw, col); document.body.appendChild(g);
  try { sessionStorage.setItem('adela:return', JSON.stringify({ y: window.scrollY, t: Date.now() })); } catch (e) {}
  try { sessionStorage.setItem('adela:flip', JSON.stringify({ href: new URL(a.href).pathname, src: col.src, t: Date.now() })); } catch (e) {}
  G.timeline({ onComplete: () => { location.href = a.href; } })
    .to(g, { left: 0, top: 0, width: innerWidth, height: innerHeight, duration: 1.05, ease: 'expo.inOut' })
    .to(col, { opacity: 1, duration: 0.55, ease: 'power2.inOut' }, 0.45);
}

document.addEventListener('click', e => {
  const a = e.target.closest('a.sheet__frame[data-page]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button || !G || reduce) return;
  e.preventDefault(); flip(a);
});
/* coming back with the Back button: the page may be restored from memory with the ghost still on it */
addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.adela-flip').forEach(g => g.remove()); });

/* Back from a field page: the homepage always starts at the top, so once it has finished loading,
   return to the sheet the visitor left from. Only on Back/Forward, never on a fresh visit. */
(function back() {
  let r = null; try { r = JSON.parse(sessionStorage.getItem('adela:return') || 'null'); } catch (e) {}
  const nav = performance.getEntriesByType('navigation')[0];
  if (!r || !nav || nav.type !== 'back_forward' || Date.now() - r.t > 30 * 60 * 1000) return;
  sessionStorage.removeItem('adela:return');
  const t0 = performance.now();
  const wait = () => {
    if (document.querySelector('.loader') && performance.now() - t0 < 6000) { requestAnimationFrame(wait); return; }
    setTimeout(() => { window.scrollTo(0, r.y); if (window.ScrollTrigger) window.ScrollTrigger.update(); }, 120);
  };
  addEventListener('load', wait);
})();

/* ---------- the plates on the desk are films ----------
   Each plate plays its field's footage, muted, only while the desk is on screen.
   A turning "Play film" seal opens the full field film; the plate itself still opens the page. */
const NAMES = { investment: 'Investment', 'agricultural-supply': 'Agricultural supply', 'engineering-contracting': 'Engineering contracting', 'it-consultancy': 'IT consultancy' };
const clip = slug => new URL(`./media/v/${HERO[slug]}-m.mp4`, import.meta.url).href;
const fmt = t => `0:${String(Math.floor(t || 0)).padStart(2, '0')}`;
const plates = [];
document.querySelectorAll('.biz .sheet a.sheet__frame[data-page]').forEach(a => {
  const slug = a.dataset.page, fig = a.closest('figure');
  const v = document.createElement('video');
  v.className = 'plate-live'; v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.poster = still(slug);
  const tc = document.createElement('span'); tc.className = 'plate-tc'; tc.setAttribute('aria-hidden', 'true');
  tc.innerHTML = '<b></b><span>Film</span><i></i><em>0:00</em>';
  a.append(v, tc);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'plate-play'; btn.dataset.film = slug; btn.dataset.filmLink = `${slug}/`;
  btn.dataset.cursor = 'Play';   // named by the hidden text below, which starts with the words on the seal
  btn.innerHTML = `<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="pr-${slug}" d="M50 50m-39 0a39 39 0 1 1 78 0a39 39 0 1 1-78 0"/></defs><text><textPath href="#pr-${slug}">Play film · Play film · Play film ·</textPath></text></svg><span class="sr">Play film: ${NAMES[slug].toLowerCase()}</span><span class="tri" aria-hidden="true"></span>`;
  fig.style.position = 'relative'; fig.appendChild(btn);
  const P = { slug, a, v, tc, bar: tc.querySelector('i'), time: tc.querySelector('em'), on: false, fresh: false, lastT: -1 };
  if ('requestVideoFrameCallback' in v) { const vf = () => { P.fresh = true; v.requestVideoFrameCallback(vf); }; v.requestVideoFrameCallback(vf); }
  AF.video(v);
  v.addEventListener('playing', () => a.classList.add('is-live'));
  v.addEventListener('timeupdate', () => { P.bar.style.setProperty('--tp', (v.currentTime / (v.duration || 1)).toFixed(3)); P.time.textContent = fmt(v.currentTime); });
  plates.push(P);
});
const setPlay = (P, on) => {
  if (on === P.on) return; P.on = on;
  if (on) { if (!P.v.src) P.v.src = clip(P.slug); P.v.play().catch(() => {}); } else P.v.pause();
};
const decoders = () => AF.pick([4, 3, 2]);
let wantOn = false;
const playAll = on => {
  wantOn = on;
  if (!on) { plates.forEach(P => setPlay(P, false)); return; }
  // the field the desk is showing first, then its neighbours; paused prints keep their last frame on the table
  const f = (window.__adelaDeskField || 1) - 1, n = decoders();
  plates.map((P, i) => [P, Math.abs(i - f) + (i < f ? 0.1 : 0)]).sort((a, b) => a[1] - b[1]).forEach(([P], k) => setPlay(P, k < n));
};
let lastField = 0;
AF.add('desk-decoders', { priority: 'low', every: 400, write() { const f = window.__adelaDeskField || 1; if (wantOn && decoders() < plates.length && f !== lastField) { lastField = f; playAll(true); } } });
AF.onTier(() => { if (wantOn) playAll(true); });
const biz = document.querySelector('.biz');
let bizOn = false;
if (biz && plates.length && !reduce) new IntersectionObserver(es => { bizOn = es[0].isIntersecting; playAll(bizOn); if (bizOn) deskLoop(); }, { rootMargin: '20% 0px' }).observe(biz);
// back on the tab: play again only if the desk is on screen, and restart the paint loop (it stops itself while hidden)
addEventListener('visibilitychange', () => { const on = !document.hidden && bizOn; playAll(on); if (on) deskLoop(); });

/* the same footage, printed live onto the paper textures of the 3D desk, with a turning seal and a running bar */
let desk = null, deskT = 0, deskRaf = 0;
const takeDesk = () => { if (window.__adelaDesk && window.__adelaDesk.length) desk = window.__adelaDesk; };
takeDesk(); addEventListener('adela:desk', takeDesk);
function paint(ctx, P, rect, t) {
  const [bx, by, bw, bh] = rect, v = P.v;
  ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
  const vw = v.videoWidth, vh = v.videoHeight, s = Math.max(bw / vw, bh / vh) * 1.08, sw = bw / s, sh = bh / s;
  ctx.drawImage(v, (vw - sw) / 2, (vh - sh) * 0.56, sw, sh, bx, by, bw, bh);
  const g = ctx.createLinearGradient(0, by + bh * 0.6, 0, by + bh); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = g; ctx.fillRect(bx, by, bw, bh);
  // running bar
  const pad = bw * 0.05, ly = by + bh - pad * 0.9, p = v.currentTime / (v.duration || 1);
  ctx.fillStyle = (Math.floor(t * 1.4) % 2) ? '#e33' : 'rgba(238,51,51,.35)'; ctx.beginPath(); ctx.arc(bx + pad + 4, ly, 4.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '600 13px "Host Grotesk Variable",Arial'; ctx.textBaseline = 'middle'; ctx.fillText('FILM', bx + pad + 16, ly + 1);
  const x0 = bx + pad + 58, x1 = bx + bw - pad - 44; ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x0, ly, x1 - x0, 1.5); ctx.fillStyle = '#fff'; ctx.fillRect(x0, ly, (x1 - x0) * p, 1.5);
  ctx.fillText(fmt(v.currentTime), x1 + 10, ly + 1);
  // the seal: a pulse, a turning dashed ring and a play mark
  const R = Math.min(bw, bh) * 0.13, cx = bx + bw - pad - R, cy = by + pad + R, pulse = (t * 0.45) % 1;
  ctx.strokeStyle = `rgba(255,255,255,${(0.8 * (1 - pulse)).toFixed(3)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R * (1 + pulse * 0.45), 0, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.5); ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, 7); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx - R * 0.22, cy - R * 0.32); ctx.lineTo(cx + R * 0.36, cy); ctx.lineTo(cx - R * 0.22, cy + R * 0.32); ctx.closePath(); ctx.fill();
  ctx.restore();
}
let deskTask = null, deskUploads = 0;
const hasVFC = typeof HTMLVideoElement !== 'undefined' && 'requestVideoFrameCallback' in HTMLVideoElement.prototype;
function deskLoop() {
  if (!deskTask) deskTask = AF.add('desk-films', { priority: 'normal', every: [80, 120, 200], write(now) {
    if (!bizOn || document.hidden) { deskTask.sleep(); return; }
    if (!desk) return;
    let any = false;
    desk.forEach(d => {
      const P = plates.find(q => q.a.closest('.sheet') === d.sh); if (!P || !d.sh._plate || P.v.readyState < 2) return;
      // a new film frame (or, without frame callbacks, a moved playhead); paused prints keep the frame they have
      const changed = hasVFC ? P.fresh : P.v.currentTime !== P.lastT;
      if (!changed) return;
      P.fresh = false; P.lastT = P.v.currentTime;
      paint(d.dc.getContext('2d'), P, d.sh._plate, now / 1000); d.dt.needsUpdate = true; any = true; deskUploads++;
    });
    if (any) desk[0].redraw();
  } });
  deskTask.wake();
}
AF.renderer('desk-films', { raw: true, get calls() { return 0; }, triangles: 0, get textures() { return desk ? desk.length : 0; }, get uploads() { return deskUploads; }, get live() { return !!deskTask && deskTask.awake; } });

/* ---------- enquiry: one sentence becomes the email ---------- */
(function note() {
  const box = document.querySelector('[data-note]'); if (!box) return;
  const go = box.querySelector('[data-note-go]'), subj = box.querySelector('[data-note-subj]');
  const meas = document.createElement('canvas').getContext('2d');
  const fit = inp => {
    const cs = getComputedStyle(inp); meas.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const w = meas.measureText(inp.value || inp.placeholder).width + parseFloat(cs.fontSize) * 0.35;
    inp.style.setProperty('--w', Math.ceil(w) + 'px'); inp.parentElement.classList.toggle('is-filled', !!inp.value.trim());
  };
  const val = n => (box.querySelector(`[name="${n}"]`).value || '').trim();
  let ready = false;
  const upd = () => {
    const fs = [...box.querySelectorAll('input[name="f"]:checked')].map(i => i.value), where = val('where'), what = val('what'), name = val('name'), org = val('org');
    const S = 'Enquiry' + (fs.length ? ': ' + fs.join(' + ') : '') + (where ? ' — ' + where : '');
    const body = ['Hello Adela Holdings,', '', `We need help with ${fs.length ? fs.join(', ').toLowerCase() : '[a field]'} for a project in ${where || '[a place]'}.`, what ? `In short, ${what}.` : '', '', 'Regards,', [name, org].filter(Boolean).join(', ') || '[Your name]'].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');
    subj.textContent = S;
    go.href = 'mailto:info@adelaholdings.co.ke?subject=' + encodeURIComponent(S) + '&body=' + encodeURIComponent(body);
    const ok = fs.length > 0 && !!(where || what);
    if (ok && !ready) { go.classList.remove('is-ready'); void go.offsetWidth; go.classList.add('is-ready'); }
    ready = ok;
  };
  box.querySelectorAll('.gap input').forEach(i => { fit(i); i.addEventListener('input', () => fit(i)); });
  document.fonts && document.fonts.ready.then(() => box.querySelectorAll('.gap input').forEach(fit));
  box.addEventListener('input', upd); box.addEventListener('change', upd); upd();
  const ST = window.ScrollTrigger, paper = box.querySelector('.note__paper');
  if (G && ST && !reduce) {
    G.fromTo(paper, { '--seal': 0 }, { '--seal': 1, ease: 'none', scrollTrigger: { trigger: paper, start: 'top 90%', end: 'top 45%', scrub: 0.5 } });
    G.from(paper, { y: 60, rotate: 1.2, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: paper, start: 'top 88%', once: true } });
  }
})();

/* ---------- contact: Nairobi's time, and the cells rise into place ---------- */
(function reach() {
  const c = document.querySelector('[data-clock]');
  if (c) { const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', hour: '2-digit', minute: '2-digit' }); const tick = () => { c.textContent = f.format(new Date()) + ' EAT'; }; tick(); setInterval(tick, 20000); }
  const ST = window.ScrollTrigger, cells = document.querySelectorAll('.reach__cell');
  if (G && ST && !reduce && cells.length) G.from(cells, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: '.reach__grid', start: 'top 88%', once: true } });
})();

/* ---------- arriving from another page with #section: go there once the opening has finished ---------- */
(function deepLink() {
  const h = location.hash; if (!h || h.length < 2 || h === '#film' || h === '#top') return;
  let el = null; try { el = document.querySelector(h); } catch (e) { return; }
  if (!el) return;
  const nav = performance.getEntriesByType('navigation')[0]; if (nav && nav.type === 'back_forward') return;
  const t0 = performance.now();
  const wait = () => {
    if (document.querySelector('.loader') && performance.now() - t0 < 8000) { requestAnimationFrame(wait); return; }
    setTimeout(() => {
      const a = document.createElement('a'); a.href = h; a.style.display = 'none'; document.body.appendChild(a);
      a.click(); a.remove();
    }, 250);
  };
  addEventListener('load', wait);
})();
