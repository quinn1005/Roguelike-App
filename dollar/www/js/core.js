// Stage, scene switching, the main loop, input and sound.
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
}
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
}
export const sceneName = () => curName;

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
  clock.t += dt;
  try {
    if (cur && cur.update) cur.update(dt);
    for (const f of ticks.slice()) f(dt);
    g.setTransform(view.K, 0, 0, view.K, 0, 0);
    g.save();
    if (cur && cur.draw) cur.draw(g, clock.t);
    g.restore();
  } catch (err) { console.error(err); }
  requestAnimationFrame(loop);
}
export function start(name) { go(name); requestAnimationFrame(loop); }

/* ---------------- sound: tiny synthesized effects ---------------- */
let ac = null;
export const sound = { on: true };
try { sound.on = localStorage.getItem('bottom-dollar-sound') !== 'off'; } catch (e) { /* storage may be blocked */ }
export function setSound(on) { sound.on = on; try { localStorage.setItem('bottom-dollar-sound', on ? 'on' : 'off'); } catch (e) { /* ignore */ } }
export function unlockAudio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } }
  if (ac.state === 'suspended') ac.resume();
}
function tone(f, d, type = 'square', vol = 0.06, slide = 0, delay = 0) {
  const t0 = ac.currentTime + delay, o = ac.createOscillator(), gn = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t0 + d);
  gn.gain.setValueAtTime(vol, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.03);
}
function noise(d, vol = 0.05, delay = 0, freq = 1800) {
  const t0 = ac.currentTime + delay, len = Math.max(1, Math.floor(ac.sampleRate * d));
  const buf = ac.createBuffer(1, len, ac.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; gn.gain.value = vol;
  src.connect(f).connect(gn).connect(ac.destination); src.start(t0);
}
const SFX = {
  click: () => noise(0.04, 0.06, 0, 2500),
  paper: () => noise(0.14, 0.05, 0, 1200),
  coin: () => { tone(1320, 0.07, 'square', 0.04); tone(1760, 0.12, 'square', 0.04, 0, 0.06); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, 0, i * 0.08)),
  lose: () => tone(330, 0.45, 'sawtooth', 0.04, -200),
  caught: () => { tone(1900, 0.16, 'square', 0.05); tone(1450, 0.26, 'square', 0.05, 0, 0.18); },
  roll: () => { for (let i = 0; i < 6; i++) noise(0.03, 0.07, i * 0.07, 900); },
  burp: () => tone(95, 0.55, 'sawtooth', 0.09, -45),
  coo: () => { tone(520, 0.18, 'sine', 0.05, -160); tone(480, 0.2, 'sine', 0.04, -140, 0.2); },
  hit: () => tone(220, 0.08, 'triangle', 0.08, -80),
  tick: () => tone(900, 0.03, 'square', 0.03),
  zap: () => tone(1200, 0.15, 'sawtooth', 0.04, 800),
};
export function sfx(name) { if (!ac || !sound.on || !SFX[name]) return; try { SFX[name](); } catch (e) { /* ignore */ } }
