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

/* ---------------- fitting the stage to the screen ----------------
   iPhone Safari is unreliable here: its resize event often fires before a rotation has
   finished (so the size it reports is stale), and the address bar changes the visible
   height without moving the page. So the stage is placed in pixels over the part of the
   screen you can actually see (the visual viewport), and that is re-checked every frame:
   if it ever changes, the stage is fitted again, whether or not an event fired. */
let fitKey = '', lastK = 0;
function visible() {
  const vv = window.visualViewport;
  // when zoomed, the visual viewport is a small window onto the page: fit the page instead
  if (vv && vv.scale < 1.05) return [vv.width, vv.height, vv.offsetLeft, vv.offsetTop];
  return [document.documentElement.clientWidth || innerWidth, document.documentElement.clientHeight || innerHeight, 0, 0];
}
export function fit() {
  const [w, h, x, y] = visible(), dpr = window.devicePixelRatio || 1;
  if (!(w > 50 && h > 50)) return;
  const key = `${w}|${h}|${x}|${y}|${dpr}`;
  if (key === fitKey) return;
  fitKey = key;
  if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  const s = Math.min(w / W, h / H);
  view.scale = s;
  stage.style.transform = `translate(${Math.round(x + (w - W * s) / 2)}px, ${Math.round(y + (h - H * s) / 2)}px) scale(${s})`;
  view.K = Math.min(3, Math.max(1, s * dpr));
  if (view.K !== lastK) {
    lastK = view.K;
    canvas.width = Math.round(W * view.K);
    canvas.height = Math.round(H * view.K);
    fx.resize(view.K);
  }
}
/** Fit now and again a few times as the browser settles (rotations take a while on iOS). */
function refit() { fitKey = ''; fit(); for (const ms of [60, 200, 450, 900]) setTimeout(() => { fitKey = ''; fit(); }, ms); }
fx.init(stage, 1);
addEventListener('resize', refit);
addEventListener('orientationchange', refit);
addEventListener('pageshow', refit); // coming back to the tab, or reopening from the home screen
document.addEventListener('visibilitychange', () => { if (!document.hidden) refit(); });
if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
fit();
// iPhone Safari ignores user-scalable=no: stop pinch and double-tap zoom, and page scrolling
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('.scroll')) e.preventDefault(); }, { passive: false });
let lastTouchEnd = 0;
document.addEventListener('touchend', e => { const now = Date.now(); if (now - lastTouchEnd < 300 && !e.target.closest('button')) e.preventDefault(); lastTouchEnd = now; }, { passive: false });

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
document.addEventListener('fullscreenchange', refit);
document.addEventListener('webkitfullscreenchange', refit);
addEventListener('contextmenu', e => e.preventDefault());

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  fit(); // cheap unless the visible area changed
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
