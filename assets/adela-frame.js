/* ADELA frame budget: one coordinated frame for every page.

   - One driver. When GSAP is present the scheduler rides gsap.ticker, the same clock Lenis and ScrollTrigger use,
     so nothing competes with the smooth scroll. Without GSAP (a failed CDN) it falls back to requestAnimationFrame.
   - Two phases per frame. Every task's `read` runs first, in a ticker callback placed ahead of Lenis and
     ScrollTrigger, while the layout from the last frame is still clean. Every `write` runs after them.
     DOM measurements never interleave with style mutations.
   - Priorities. `critical` and `high` tasks always run. `normal` and `low` tasks are skipped for a frame when the
     frame budget is already spent, and run less often on lower quality tiers. Scrolling, navigation, pointer
     response and the signature transitions are registered as critical/high.
   - A frame-time monitor (rolling window, average, percentiles, spikes) drives three quality tiers, with
     hysteresis and cooldowns so the tier never flickers.

   Tiers: 0 full quality, 1 reduced secondary effects, 2 lean (lower resolutions, fewer particles and decoders). */

const W = typeof window !== 'undefined' ? window : {};
const now = () => performance.now();
const reduce = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
const qs = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();

/* ---------- frame-time monitor ---------- */
const N = 180;                                   // rolling window: ~3 s at 60 Hz
const ring = new Float32Array(N); let ri = 0, rn = 0;
let refresh = 16.67;                             // estimated display interval, learnt from the quietest frames
const spikes = [];                               // [time, ms] of frames over 2.5x the display interval
let lastT = 0, frameNo = 0, activeUntil = 0;
const sorted = new Float32Array(N);
const stats = { fps: 0, avg: 0, p50: 0, p95: 0, p99: 0, refresh, frames: 0, spikes: 0, skipped: 0, budgetMs: 0, tier: 0, active: false };
function sample(dt) {
  if (dt <= 0) return;
  if (dt > 250) { spikes.push([now(), dt]); return; }     // a tab switch or a long stall: noted, but not used for tiering
  ring[ri] = dt; ri = (ri + 1) % N; rn = Math.min(rn + 1, N);
  if (dt > refresh * 2.5) { spikes.push([now(), dt]); if (spikes.length > 60) spikes.shift(); }
}
function computeStats() {
  const n = rn; if (!n) return stats;
  sorted.set(ring.subarray(0, n)); const a = sorted.subarray(0, n).sort();
  let s = 0; for (let i = 0; i < n; i++) s += a[i];
  stats.avg = s / n; stats.p50 = a[n >> 1]; stats.p95 = a[Math.min(n - 1, Math.floor(n * 0.95))]; stats.p99 = a[Math.min(n - 1, Math.floor(n * 0.99))];
  // the display interval: the 10th percentile of recent frames, snapped to a common refresh rate
  const q = a[Math.floor(n * 0.1)], rates = [6.94, 8.33, 11.11, 13.33, 16.67, 33.33];
  refresh = rates.reduce((b, r) => Math.abs(r - q) < Math.abs(b - q) ? r : b, 16.67);
  stats.refresh = refresh; stats.fps = 1000 / stats.avg; stats.frames = frameNo;
  const t = now(); stats.spikes = spikes.filter(x => t - x[0] < 10000).length;
  return stats;
}

/* ---------- quality tiers with hysteresis and cooldown ---------- */
const nav = W.navigator || {};
const saveData = !!(nav.connection && nav.connection.saveData);
const lowEnd = (nav.deviceMemory && nav.deviceMemory <= 4) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4);
const forced = qs.has('tier') ? Math.max(0, Math.min(2, +qs.get('tier') | 0)) : null;
let tier = forced != null ? forced : saveData ? 2 : lowEnd ? 1 : 0;
const floorTier = saveData ? 2 : 0;              // data saver never climbs back to full quality
let lastSwitch = now(), lastDown = -1e9, badSince = 0, goodSince = 0;
const tierSubs = new Set();
const TIER = { DOWN_P95: 1.75, DOWN_FOR: 1500, UP_P95: 1.2, UP_FOR: 8000, COOLDOWN: 5000, UP_AFTER_DOWN: 15000 };
function setTier(t, why) {
  if (t === tier) return;
  tier = t; stats.tier = t; lastSwitch = now(); if (why === 'down') lastDown = lastSwitch; badSince = goodSince = 0;
  tierSubs.forEach(fn => { try { fn(t); } catch (e) { console.warn('adela-frame tier', e); } });
}
function judge() {
  if (forced != null || rn < 60) return;
  const t = now(), s = stats;
  // only judge while the page is actually doing something: an idle page at 60 Hz says nothing about load
  if (!s.active) { badSince = goodSince = 0; return; }
  if (s.p95 > refresh * TIER.DOWN_P95) { goodSince = 0; badSince = badSince || t; }
  else if (s.p95 < refresh * TIER.UP_P95) { badSince = 0; goodSince = goodSince || t; }
  else { badSince = goodSince = 0; }
  if (t - lastSwitch < TIER.COOLDOWN) return;
  if (badSince && t - badSince > TIER.DOWN_FOR && tier < 2) setTier(tier + 1, 'down');
  else if (goodSince && t - goodSince > TIER.UP_FOR && tier > floorTier && t - lastDown > TIER.UP_AFTER_DOWN) setTier(tier - 1, 'up');
}

/* ---------- tasks ---------- */
const PRI = { critical: 0, high: 1, normal: 2, low: 3 };
const tasks = [];                                // sorted by priority
let rr = 0;                                      // round-robin start for deferrable tasks
function add(name, spec) {
  const t = { name, read: spec.read || null, write: spec.write || spec.run || null, pri: PRI[spec.priority || 'normal'] ?? 2,
    every: spec.every || null, last: 0, asleep: !!spec.asleep, ran: 0, ms: 0, deferred: 0 };
  tasks.push(t); tasks.sort((a, b) => a.pri - b.pri);
  const h = { wake() { t.asleep = false; ensure(); }, sleep() { t.asleep = true; }, remove() { const i = tasks.indexOf(t); if (i >= 0) tasks.splice(i, 1); }, get awake() { return !t.asleep; }, task: t };
  ensure(); return h;
}
// minimum interval for a task on the current tier: `every` may be a number or [tier0, tier1, tier2]
const interval = t => t.every == null ? 0 : Array.isArray(t.every) ? t.every[Math.min(tier, t.every.length - 1)] : t.every;

/* ---------- the frame ---------- */
let frameStart = 0, due = [];
function readPhase(time) {
  const t = now(); frameStart = t;
  if (lastT) sample(t - lastT); lastT = t; frameNo++;
  if ((frameNo & 15) === 0) { computeStats(); judge(); }
  stats.active = t < activeUntil;
  stats.budgetMs = refresh * (tier === 0 ? 0.6 : 0.45);   // time our own tasks may use before deferrable ones wait
  due = [];
  for (const k of tasks) {
    if (k.asleep) continue;
    const iv = interval(k); if (iv && t - k.last < iv - 1) continue;
    due.push(k);
  }
  for (const k of due) if (k.read) { try { k.read(t); } catch (e) { console.warn('adela-frame read ' + k.name, e); k.asleep = true; } }
}
function runWrite(k) {
  const a = now();
  if (k.write) { try { k.write(a, a - (k.last || a)); } catch (e) { console.warn('adela-frame ' + k.name, e); k.asleep = true; } }
  k.last = a; k.ran++; const d = now() - a; k.ms = k.ms * 0.9 + d * 0.1; return d;
}
function writePhase() {
  let spent = now() - frameStart;
  // critical and high: always, in priority order
  const defer = [];
  for (const k of due) { if (k.pri <= 1) spent += runWrite(k); else defer.push(k); }
  // normal and low: while the frame budget lasts, starting from a rotating point so none is starved
  const n = defer.length;
  for (let j = 0; j < n; j++) {
    const k = defer[(j + rr) % n];
    if (spent > stats.budgetMs && k.ran > 0) { k.deferred++; stats.skipped++; continue; }
    spent += runWrite(k);
  }
  rr++;
}

let driver = null, queued = false;
function attach() {
  const G = W.gsap;
  if (G && G.ticker) {
    // one callback after the smooth scroll and ScrollTrigger have moved the page for this frame:
    // every task measures the settled positions (read phase), then every task restyles (write phase).
    // Attached after the page's own setup has run, so the smooth scroll's ticker callback is already ahead of it.
    G.ticker.add(time => { readPhase(time); writePhase(); });
    driver = 'gsap';
  } else if (W.requestAnimationFrame) {
    const f = time => { readPhase(time); writePhase(); W.requestAnimationFrame(f); };
    W.requestAnimationFrame(f); driver = 'raf';
  }
}
function ensure() { if (driver || queued) return; queued = true; setTimeout(attach, 0); }

/* ---------- activity: scrolling, pointer, keys mark the page as busy for a moment ---------- */
const poke = () => { activeUntil = now() + 1200; };
if (W.addEventListener) {
  ['scroll', 'wheel', 'touchmove', 'pointermove', 'keydown'].forEach(e => W.addEventListener(e, poke, { passive: true, capture: true }));
  // a hidden tab stops the clock: forget the gap so the first frame back is not read as a stall
  W.document && W.document.addEventListener('visibilitychange', () => { lastT = 0; badSince = goodSince = 0; });
}

/* ---------- renderers and media, for the diagnostics overlay ---------- */
const renderers = new Map();
const videos = new Set();

const AF = {
  add, reduce,
  get tier() { return tier; }, get driver() { return driver; }, get refresh() { return refresh; },
  onTier(fn) { tierSubs.add(fn); return () => tierSubs.delete(fn); },
  pick(arr) { return arr[Math.min(tier, arr.length - 1)]; },
  stats: () => computeStats(), spikes: () => spikes.slice(),
  tasks: () => tasks.map(t => ({ name: t.name, pri: t.pri, asleep: t.asleep, ran: t.ran, ms: t.ms, deferred: t.deferred, every: interval(t) })),
  renderer(name, info) { renderers.set(name, info); }, renderers: () => renderers,
  video(v) { videos.add(v); }, videos: () => videos,
  poke, setTier: (t, why) => setTier(Math.max(0, Math.min(2, t)), why || 'manual'),
  TIER
};
W.__adelaFrame = AF;

/* the development overlay loads only when asked for: ?perf in the address, or localStorage adela:perf = 1 */
try { if (qs.has('perf') || (W.localStorage && W.localStorage.getItem('adela:perf') === '1')) import('./adela-perf.js'); } catch (e) {}

export default AF;
