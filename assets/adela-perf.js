/* ADELA frame diagnostics: development only.
   Loaded by adela-frame.js when the address has ?perf (or localStorage adela:perf = 1); never in normal visits.
   Shows the frame monitor, the quality tier, every registered renderer and film, and recent spikes.
   Press the tier buttons to force a tier for comparison; "auto" hands control back to the monitor. */
import AF from './adela-frame.js';

const el = document.createElement('div');
el.setAttribute('aria-hidden', 'true');
el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#e8e8e8;background:rgba(0,0,0,.82);padding:8px 10px;border:1px solid rgba(255,255,255,.2);border-radius:6px;max-width:min(360px,92vw);pointer-events:auto;white-space:pre;user-select:text';
const body = document.createElement('div'); el.appendChild(body);
const bar = document.createElement('div'); bar.style.cssText = 'margin-top:6px;display:flex;gap:4px';
['0', '1', '2', 'auto'].forEach(t => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = t === 'auto' ? 'auto' : 'T' + t;
  b.style.cssText = 'font:inherit;color:#fff;background:#222;border:1px solid #555;border-radius:3px;padding:1px 6px;cursor:pointer';
  b.addEventListener('click', () => { if (t === 'auto') location.search = location.search.replace(/[?&]tier=\d/, '') || '?perf'; else AF.setTier(+t, 'manual'); });
  bar.appendChild(b);
});
const hide = document.createElement('button'); hide.type = 'button'; hide.textContent = '×';
hide.style.cssText = 'font:inherit;color:#fff;background:none;border:0;margin-left:auto;cursor:pointer';
hide.addEventListener('click', () => el.remove()); bar.appendChild(hide);
el.appendChild(bar);
(document.body ? Promise.resolve() : new Promise(r => addEventListener('DOMContentLoaded', r))).then(() => document.body.appendChild(el));

const lastFrame = new Map();
const f1 = x => (Math.round(x * 10) / 10).toFixed(1);
function info(name, r) {
  if (r.raw) return { name, live: !!r.live, calls: r.calls || 0, tris: r.triangles || 0, tex: r.textures || 0, extra: r.uploads != null ? ` up ${r.uploads}` : '' };
  const i = r.info, frame = i.render.frame, live = frame !== lastFrame.get(name); lastFrame.set(name, frame);
  const pr = r.getPixelRatio ? r.getPixelRatio() : 1;
  return { name, live, calls: i.render.calls, tris: i.render.triangles, tex: i.memory.textures, extra: ` geo ${i.memory.geometries} pr ${f1(pr)}` };
}
AF.add('perf-overlay', { priority: 'low', every: 500, write() {
  const s = AF.stats(), sp = AF.spikes().filter(x => performance.now() - x[0] < 10000);
  const rs = [...AF.renderers()].map(([n, r]) => { try { return info(n, r); } catch (e) { return { name: n, live: false, calls: 0, tris: 0, tex: 0, extra: ' ?' }; } });
  const vids = [...AF.videos()].filter(v => v.isConnected);
  const playing = vids.filter(v => !v.paused && !v.ended && v.readyState > 2).length;
  const tex = rs.reduce((a, r) => a + r.tex, 0), calls = rs.reduce((a, r) => a + r.calls, 0), tris = rs.reduce((a, r) => a + r.tris, 0);
  const tk = AF.tasks().filter(t => !t.asleep).map(t => `${t.name}${t.deferred ? '(' + t.deferred + ')' : ''}`).join(' ');
  body.textContent =
`ADELA frame  ${AF.driver}  ${f1(1000 / s.refresh)} Hz
fps ~${f1(s.fps)}   tier ${AF.tier}${s.active ? '  active' : '  idle'}
frame avg ${f1(s.avg)}  p50 ${f1(s.p50)}  p95 ${f1(s.p95)}  p99 ${f1(s.p99)} ms
budget ${f1(s.budgetMs)} ms  deferred ${s.skipped}
renderers ${rs.filter(r => r.live).length}/${rs.length} live   draws ${calls}  tris ${tris}  tex ${tex}
${rs.map(r => `  ${r.live ? '●' : '○'} ${r.name}: ${r.calls} draws, ${r.tris} tris, ${r.tex} tex${r.extra}`).join('\n')}
films playing ${playing}/${vids.length}
spikes (10 s) ${sp.length}${sp.length ? ': ' + sp.slice(-5).map(x => Math.round(x[1]) + 'ms').join(' ') : ''}
tasks: ${tk}`;
} });
