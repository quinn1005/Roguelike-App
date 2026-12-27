// Stage, scene switching, the main loop and input. Sound is in audio.js, effects in fx.js.
import { unlockAudio } from './audio.js';
import * as fx from './fx.js';
// The game is laid out on a fixed 960x540 stage that is scaled to fit the screen.
export const W = 960, H = 540;
export const stage = document.getElementById('stage');
export const canvas = document.getElementById('view');
export const g = canvas.getContext('2d');
export const ui = document.getElementById('ui');
export const view = { K: 1, scale: 1 };
export const scenes = {};
export const ticks = []; // per-frame callbacks owned by the current scene's UI; cleared on scene change
export const clock = { t: 0 };

let cur = null, curName = '';

function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  view.scale = s;
  stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  const dpr = window.devicePixelRatio || 1;
  view.K = Math.min(3, Math.max(1, s * dpr));
  canvas.width = Math.round(W * view.K);
  canvas.height = Math.round(H * view.K);
  fx.resize(view.K);
}
fx.init(stage, 1);
addEventListener('resize', fit);
fit();

export function go(name, p = {}) {
  if (cur && cur.exit) cur.exit();
  ui.innerHTML = '';
  ticks.length = 0;
  cur = scenes[name];
  curName = name;
  if (!cur) throw new Error('No scene ' + name);
  if (cur.enter) cur.enter(p);
  if (hooks.scene) try { hooks.scene(name, p); } catch (e) { console.error(e); }
}
export const sceneName = () => curName;
/** Called after every scene change (main.js picks the music). */
export const hooks = { scene: null };

function toStage(e) {
  const r = canvas.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
}
canvas.addEventListener('pointerdown', e => { const [x, y] = toStage(e); if (cur && cur.down) cur.down(x, y, e); });
addEventListener('pointermove', e => { if (cur && cur.move) { const [x, y] = toStage(e); cur.move(x, y, e); } });
addEventListener('pointerup', e => { if (cur && cur.up) { const [x, y] = toStage(e); cur.up(x, y, e); } });
addEventListener('pointerdown', () => unlockAudio(), true);

/* ---------------- full screen ----------------
   On phones the browser's bars leave the game a small strip, so the first tap goes full screen
   (and locks landscape where the phone allows it). Anywhere else there's a button and the F key. */
const root = document.documentElement;
export const canFullscreen = () => !!(root.requestFullscreen || root.webkitRequestFullscreen) && document.fullscreenEnabled !== false;
export const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
export function setFullscreen(on) {
  try {
    if (on && !isFullscreen()) {
      const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' });
      if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* not supported */ } }).catch(() => {});
    } else if (!on && isFullscreen()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  } catch (e) { /* refused, e.g. inside a frame that doesn't allow it */ }
}
export const toggleFullscreen = () => setFullscreen(!isFullscreen());
const touch = matchMedia('(pointer: coarse)').matches;
let autoTried = false;
addEventListener('pointerup', () => { if (touch && !autoTried && canFullscreen()) { autoTried = true; setFullscreen(true); } }, true);
addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) toggleFullscreen(); });
document.addEventListener('fullscreenchange', fit);
document.addEventListener('webkitfullscreenchange', fit);
addEventListener('contextmenu', e => e.preventDefault());

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const sdt = dt * fx.timeScale(); // hit-stop freezes the scene for a moment on big wins
  clock.t += sdt;
  try {
    if (cur && cur.update) cur.update(sdt);
    for (const f of ticks.slice()) f(sdt);
    g.setTransform(view.K, 0, 0, view.K, 0, 0);
    g.save();
    if (cur && cur.draw) cur.draw(g, clock.t);
    g.restore();
  } catch (err) { console.error(err); }
  try { fx.frame(dt); } catch (err) { console.error(err); }
  requestAnimationFrame(loop);
}
export function start(name) { go(name); requestAnimationFrame(loop); }

/* sound lives in audio.js; these names stay here so older imports keep working */
export { sfx, sound, setSound, setMusic, music } from './audio.js';
