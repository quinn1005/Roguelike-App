// The paper cutout drawing kit: torn-edge shapes with hard drop shadows, characters,
// pigeons and relic icons. Every shape's torn edge is generated once per key and cached,
// so a shape keeps the same edge from frame to frame.
import { view } from './core.js';

export const INK = '#2c1a2a', CREAM = '#f6e9c9';

export function rng(s) { return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function hash(str) { let h = 7; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
export const circ = (cx, cy, rx, ry, n = 18) => [...Array(n)].map((_, i) => [cx + Math.cos(i / n * 6.2832) * rx, cy + Math.sin(i / n * 6.2832) * (ry ?? rx)]);

const cache = new Map();
function jag(pts, seed, amp = 1.6) {
  const r = rng(seed), out = [];
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    const n = Math.max(1, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 12));
    for (let k = 0; k < n; k++) { const u = k / n; out.push([x1 + (x2 - x1) * u + (r() - 0.5) * amp * 2, y1 + (y2 - y1) * u + (r() - 0.5) * amp * 2]); }
  }
  return out;
}
/** Fill a torn-edged polygon. `key` must always describe the same points. */
export function cut(g, key, pts, col, sh = 4) {
  let o = cache.get(key);
  if (!o) { o = jag(pts, hash(key)); cache.set(key, o); }
  g.save();
  if (sh) { g.shadowColor = 'rgba(0,0,0,.32)'; g.shadowOffsetX = sh * 0.6 * view.K; g.shadowOffsetY = sh * view.K; g.shadowBlur = 0; }
  g.beginPath();
  for (let i = 0; i < o.length; i++) { const [x, y] = o[i]; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fillStyle = col; g.fill(); g.restore();
}
export function rect(g, x, y, w, h, col, sh = 4, tag = '') {
  w = Math.round(w); h = Math.round(h);
  g.save(); g.translate(x, y); cut(g, `r${w}x${h}${tag}`, [[0, 0], [w, 0], [w, h], [0, h]], col, sh); g.restore();
}
export function oval(g, x, y, rx, ry, col, sh = 4, tag = '') {
  rx = Math.round(rx); ry = Math.round(ry ?? rx);
  g.save(); g.translate(x, y); cut(g, `o${rx}x${ry}${tag}`, circ(0, 0, rx, ry, Math.max(10, Math.round((rx + ry) / 3))), col, sh); g.restore();
}
export function poly(g, x, y, pts, col, sh = 4, key) {
  g.save(); g.translate(x, y); cut(g, key || ('p' + pts.flat().map(Math.round).join(',')), pts, col, sh); g.restore();
}
export function star(g, x, y, r1, r2, col, sh = 3, n = 5) {
  const p = []; for (let k = 0; k < n * 2; k++) { const r = k % 2 ? r2 : r1, a = k * Math.PI / n - Math.PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
  poly(g, x, y, p, col, sh, `star${r1}-${r2}-${n}`);
}

/* ---------- surfaces and text ---------- */
const grain = (() => {
  const c = document.createElement('canvas'); c.width = 480; c.height = 270;
  const x = c.getContext('2d'), r = rng(42);
  for (let k = 0; k < 5200; k++) { x.fillStyle = r() < 0.5 ? 'rgba(40,25,10,.5)' : 'rgba(255,250,230,.45)'; x.fillRect(r() * 480, r() * 270, 1, 1); }
  return c;
})();
export function grainOver(g, a = 0.14) { g.save(); g.globalAlpha = a; g.drawImage(grain, 0, 0, 960, 540); g.restore(); }
export function fill(g, col) { g.fillStyle = col; g.fillRect(0, 0, 960, 540); }
export function text(g, s, x, y, o = {}) {
  const { size = 24, col = INK, font = 'Chewy', align = 'center', base = 'middle', rot = 0, stroke = null, sw = 6, weight = '' } = o;
  g.save(); g.translate(x, y); if (rot) g.rotate(rot);
  g.font = `${weight} ${size}px ${font === 'Chewy' ? 'Chewy, cursive' : 'Nunito, sans-serif'}`;
  g.textAlign = align; g.textBaseline = base;
  if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, 0, 0); }
  g.fillStyle = col; g.fillText(s, 0, 0); g.restore();
}
/** Stop-motion time: snaps to 12 frames a second. */
export const stopT = (t, fps = 12) => Math.floor(t * fps) / fps;
/** A small per-frame jitter in [-0.5, 0.5] that changes 12 times a second. */
export function hj(k, t) { const v = Math.sin(k * 91.3 + Math.floor(t * 12) * 7.7) * 999; return (v - Math.floor(v)) - 0.5; }
export function shade(hex, k) { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.min(255, (n >> 16) * k) | 0},${Math.min(255, (n >> 8 & 255) * k) | 0},${Math.min(255, (n & 255) * k) | 0})`; }

/* ---------- scenery ---------- */
export function nightSky(g, t, col = '#2c4a7a') {
  fill(g, col); grainOver(g, 0.16);
  oval(g, 120, 86, 40, 40, '#f6e7b0', 3, 'moon'); oval(g, 108, 78, 8, 8, '#e3d08f', 1, 'cr1'); oval(g, 134, 100, 5, 5, '#e3d08f', 1, 'cr2');
  [[300, 50], [430, 110], [560, 40], [700, 90], [880, 60], [230, 150]].forEach(([x, y], i) => { if (Math.sin(t * 2 + i * 1.7) > -0.6) star(g, x, y, 12, 5, '#ffd84a', 2); });
}
export function daySky(g, rain) {
  fill(g, rain ? '#8a9bb0' : '#8ec9f0'); grainOver(g, 0.14);
  if (!rain) { oval(g, 120, 80, 42, 42, '#ffd84a', 3, 'sun'); }
}
export function skyline(g, col, base = 380, seed = 'sky') {
  cut(g, seed, [[0, base], [0, base - 120], [60, base - 120], [60, base - 170], [130, base - 170], [130, base - 90], [210, base - 90], [210, base - 200], [300, base - 200], [300, base - 130], [380, base - 130], [380, base - 160], [470, base - 160], [470, base - 100], [560, base - 100], [560, base - 190], [640, base - 190], [640, base - 120], [740, base - 120], [740, base - 175], [820, base - 175], [820, base - 110], [960, base - 110], [960, base]], col, 0);
}
export function rain(g, t, a = 0.5) {
  g.save(); g.strokeStyle = `rgba(220,235,255,${a})`; g.lineWidth = 2; g.beginPath();
  for (let i = 0; i < 70; i++) { const x = (i * 137 + stopT(t) * 220) % 1000 - 20, y = (i * 263 + stopT(t) * 700) % 560 - 20; g.moveTo(x, y); g.lineTo(x - 6, y + 18); }
  g.stroke(); g.restore();
}

/* ---------- characters ---------- */
function limb(g, px, py, ang, fn) { g.save(); g.translate(px, py); g.rotate(ang); fn(); g.restore(); }
export const BENNY = { tag: 'benny', coat: '#7a6a3a', pants: '#3a3550', skin: '#e8b48a', beard: '#5a3a22', hat: 'beanie', hatCol: '#2f8a6a' };
/**
 * A side-on paper puppet standing with its feet at (x, y). Options: scale, dir (1 right, -1 left),
 * walk + step (leg swing), arm / arm2 angles (0 = down, -1.3 = forward, -2.8 = up), coat, pants,
 * skin, beard, mustache, hat ('beanie' | 'fedora' | 'cap' | 'bun' | 'none'), hatCol, hair, glasses, mouth.
 */
export function person(g, x, y, o = {}) {
  const s = o.scale || 1, dir = o.dir || 1, tag = o.tag || 'p', sw = o.walk ? (o.step ? 0.34 : -0.34) : 0;
  const coat = o.coat || '#7a6a3a', pants = o.pants || '#3a3550', skin = o.skin || '#e8b48a';
  g.save(); g.translate(x, y); g.scale(s * dir, s);
  const leg = () => { cut(g, tag + 'leg', [[-7, 0], [7, 0], [7, 48], [-7, 48]], pants, 3); oval(g, 4, 49, 11, 6, '#1e1a22', 2, 'shoe'); };
  limb(g, -9, -52, sw, leg); limb(g, 9, -52, -sw, leg);
  const arm = (col) => () => { cut(g, tag + 'arm', [[-6, 0], [6, 0], [6, 44], [-6, 44]], col, 3); oval(g, 0, 47, 7, 7, skin, 2, 'hand'); };
  limb(g, -12, -112, o.arm2 ?? (o.walk ? -sw * 0.8 : 0.12), arm(shade(coat, 0.8)));
  cut(g, tag + 'body', [[-27, -48], [-21, -122], [21, -122], [29, -48]], coat, 4);
  cut(g, tag + 'lapel', [[2, -120], [10, -120], [6, -60], [0, -60]], shade(coat, 0.82), 0);
  oval(g, 0, -146, 23, 25, skin, 4, tag + 'head');
  if (o.hair) cut(g, tag + 'hair', [[-24, -150], [-20, -170], [8, -174], [22, -160], [-4, -162]], o.hair, 0);
  if (o.beard) cut(g, tag + 'beard', [[-21, -146], [24, -146], [14, -120], [-12, -120]], o.beard, 2);
  if (o.mustache) cut(g, tag + 'tache', [[0, -138], [24, -141], [21, -132], [2, -133]], o.mustache, 1);
  oval(g, 23, -143, 5, 5, shade(skin, 0.9), 0, 'nose');
  if (o.glasses) { g.fillStyle = INK; g.fillRect(4, -154, 16, 7); } else { g.fillStyle = INK; g.beginPath(); g.arc(11, -151, 3, 0, 7); g.fill(); }
  if (o.mouth === 'o') { g.fillStyle = INK; g.beginPath(); g.arc(13, -134, 4, 0, 7); g.fill(); }
  else if (o.mouth === 'smile') { g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(12, -140, 7, 0.3, 1.9); g.stroke(); }
  const hc = o.hatCol || '#444';
  if (o.hat === 'beanie') { cut(g, tag + 'beanie', [[-26, -152], [-18, -178], [18, -178], [26, -152]], hc, 3); oval(g, 0, -181, 6, 6, shade(hc, 1.3), 2, 'pom'); }
  else if (o.hat === 'fedora') { cut(g, tag + 'brim', [[-34, -160], [36, -160], [32, -153], [-30, -153]], hc, 3); cut(g, tag + 'crown', [[-20, -160], [-16, -186], [18, -186], [22, -160]], hc, 0); rect(g, -20, -166, 42, 5, shade(hc, 0.6), 0); }
  else if (o.hat === 'cap') { cut(g, tag + 'cap', [[-24, -156], [-18, -176], [16, -176], [24, -156]], hc, 3); cut(g, tag + 'bill', [[14, -160], [42, -158], [40, -152], [14, -154]], hc, 2); }
  else if (o.hat === 'bun') { oval(g, -14, -172, 14, 12, o.hair || '#ccc', 3, 'bun'); }
  limb(g, 12, -112, o.arm ?? (o.walk ? sw * 0.8 : -0.12), arm(coat));
  g.restore();
}
export function benny(g, x, y, o = {}) { person(g, x, y, { ...BENNY, ...o }); }

/** A front-facing head and shoulders that watches you. gaze: 0 looking away, 1 staring at you. */
export function watcherFace(g, x, y, o, gaze, side = 1, state = 'away') {
  const s = o.scale || 1, tag = o.tag || 'w', skin = o.skin || '#e8b48a';
  g.save(); g.translate(x, y); g.scale(s, s);
  cut(g, tag + 'sh', [[-62, 70], [-48, 18], [48, 18], [62, 70]], o.coat || '#555', 4);
  const tilt = (1 - gaze) * side * 0.12;
  g.rotate(tilt);
  oval(g, 0, -18, 40, 46, skin, 4, tag + 'fh');
  if (o.hair) cut(g, tag + 'fhair', [[-40, -24], [-34, -58], [0, -66], [34, -58], [40, -24], [20, -48], [-20, -48]], o.hair, 0);
  if (o.hat === 'fedora') { cut(g, tag + 'fbrim', [[-56, -44], [56, -44], [50, -34], [-50, -34]], o.hatCol, 3); cut(g, tag + 'fcrown', [[-32, -44], [-26, -84], [26, -84], [32, -44]], o.hatCol, 0); }
  else if (o.hat === 'cap') { cut(g, tag + 'fcap', [[-40, -40], [-30, -70], [30, -70], [40, -40]], o.hatCol, 3); cut(g, tag + 'fbill', [[-42, -42], [42, -42], [36, -32], [-36, -32]], shade(o.hatCol, 0.8), 2); }
  else if (o.hat === 'beanie') { cut(g, tag + 'fbean', [[-42, -36], [-30, -72], [30, -72], [42, -36]], o.hatCol, 3); }
  else if (o.hat === 'bun') { oval(g, 0, -70, 22, 16, o.hair || '#ccc', 3, 'fbun'); }
  else if (o.hat === 'police') { cut(g, tag + 'fpol', [[-44, -40], [-38, -76], [38, -76], [44, -40]], '#22305a', 3); oval(g, 0, -56, 8, 8, '#f2c94c', 1, 'badge'); }
  // eyes follow gaze: off to one side when away, straight ahead when staring
  const off = side * 9 * (1 - gaze);
  [-16, 16].forEach(ex => {
    oval(g, ex, -24, 11, 13, '#fffaf0', 0, 'eyew');
    g.fillStyle = INK; g.beginPath(); g.arc(ex + off, -22, 6, 0, 7); g.fill();
  });
  g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round';
  const angry = gaze >= 1 ? 6 : 0;
  g.beginPath(); g.moveTo(-26, -44 + angry * 0.2); g.lineTo(-8, -42 + angry); g.moveTo(26, -44 + angry * 0.2); g.lineTo(8, -42 + angry); g.stroke();
  if (o.mustache) cut(g, tag + 'fmus', [[-20, 0], [20, 0], [24, 8], [0, 4], [-24, 8]], o.mustache, 1);
  if (o.beard) cut(g, tag + 'fbeard', [[-36, -8], [36, -8], [20, 24], [-20, 24]], o.beard, 2);
  g.lineWidth = 3; g.beginPath(); g.moveTo(-10, 10); g.lineTo(10, gaze >= 1 ? 8 : 12); g.stroke();
  g.restore();
  // what they're thinking
  if (state === 'look') { poly(g, x - 14 * s, y - 120 * s, [[0, 0], [28, 0], [24, 30], [4, 30]], '#d23c3c', 3, 'bang'); text(g, '!', x, y - 104 * s, { size: 30, col: '#fff' }); }
  else if (state === 'turn' || state === 'fake') { text(g, '?', x + 34 * s * side, y - 96 * s, { size: 24, col: '#fff', stroke: INK, sw: 4 }); }
}

/** The eye in the sky: a ceiling camera dome that sweeps the room. */
export function camera(g, x, y, gaze, side = 1, state = 'away', blind = false) {
  g.save(); g.translate(x, y);
  rect(g, -6, -60, 12, 30, '#3a3a44', 2, 'cammt');
  cut(g, 'camdome', [[-34, -32], [34, -32], [28, -4], [14, 6], [-14, 6], [-28, -4]], '#2c2c36', 4);
  const look = (1 - gaze) * side * 16;
  oval(g, look, -12, 13, 11, blind ? '#f4a0c0' : '#1a1a22', 0, 'camlens');
  if (!blind) { g.fillStyle = state === 'look' ? '#ff3b3b' : '#5a9aff'; g.beginPath(); g.arc(look, -12, 5, 0, 7); g.fill(); }
  else text(g, 'gum', look, -12, { size: 11, col: '#fff', font: 'Nunito', weight: 900 });
  g.restore();
  if (state === 'look' && !blind) { poly(g, x - 14, y - 96, [[0, 0], [28, 0], [24, 30], [4, 30]], '#d23c3c', 3, 'bang'); text(g, '!', x, y - 80, { size: 30, col: '#fff' }); }
  else if ((state === 'turn' || state === 'fake') && !blind) text(g, '?', x + 40 * side, y - 66, { size: 24, col: '#fff', stroke: INK, sw: 4 });
}

export function pigeon(g, x, y, o = {}) {
  const s = o.scale || 1, dir = o.dir || 1, col = o.col || '#8a8fa0';
  g.save(); g.translate(x, y); g.scale(s * dir, s);
  if (!o.fly) { g.strokeStyle = '#e08a3a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-3, -6); g.lineTo(-4, 0); g.moveTo(4, -6); g.lineTo(5, 0); g.stroke(); }
  oval(g, 0, -14, 17, 11, col, 3, 'pbody');
  const peck = o.peck ? 9 : 0;
  oval(g, 13, -25 + peck, 8, 8, shade(col, 0.9), 2, 'phead');
  oval(g, 10, -18 + peck * 0.5, 5, 4, '#6f9e8a', 0, 'pneck');
  poly(g, 20, -26 + peck, [[0, -2], [8, 1], [0, 3]], '#e08a3a', 0, 'pbeak');
  g.fillStyle = INK; g.beginPath(); g.arc(15, -27 + peck, 1.8, 0, 7); g.fill();
  if (o.fly) { poly(g, -4, -18, [[0, 0], [-10, -26 - (o.flap ? 0 : 10)], [10, -4]], shade(col, 0.8), 2, o.flap ? 'pw1' : 'pw2'); }
  else poly(g, -6, -16, [[0, 0], [16, -2], [6, 6], [-12, 6]], shade(col, 0.8), 0, 'pwing');
  if (o.label) text(g, o.label, 0, -44, { size: 15, col: INK, font: 'Nunito', weight: 800 });
  g.restore();
}

export function cat(g, x, y, o = {}) {
  const s = o.scale || 1, col = o.col || '#e0903a';
  g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s);
  poly(g, -24, -20, [[0, 0], [-16, -18 - (o.wag || 0)], [-12, -22 - (o.wag || 0)], [4, -4]], col, 2, 'ctail' + (o.wag ? 1 : 0));
  oval(g, 0, -16, 26, 16, col, 3, 'cbody');
  oval(g, 22, -34, 15, 14, col, 3, 'chead');
  poly(g, 12, -46, [[0, 0], [6, -12], [10, 0]], col, 0, 'cear'); poly(g, 26, -46, [[0, 0], [6, -12], [10, 0]], col, 0, 'cear');
  g.strokeStyle = shade(col, 0.6); g.lineWidth = 3; g.beginPath(); for (let i = -12; i < 14; i += 8) { g.moveTo(i, -30); g.lineTo(i + 3, -20); } g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(19, -36, 2.4, 0, 7); g.arc(29, -36, 2.4, 0, 7); g.fill();
  if (o.mean) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(14, -42); g.lineTo(22, -39); g.moveTo(34, -42); g.lineTo(26, -39); g.stroke(); }
  g.restore();
}

/* ---------- relic icons (drawn once, cached as data URLs) ---------- */
const icons = {};
const ICON = {
  sock: g => { cut(g, 'isock', [[24, 8], [44, 8], [44, 40], [58, 50], [52, 64], [28, 60], [24, 42]], '#e05a6a'); rect(g, 24, 14, 20, 5, '#fff', 0); rect(g, 24, 24, 20, 5, '#fff', 0); },
  caps: g => { [[22, 30], [44, 26], [34, 48]].forEach(([x, y], i) => { oval(g, x, y, 13, 13, ['#d23c3c', '#3e7bd8', '#f2c94c'][i], 3, 'icap'); oval(g, x, y, 8, 8, '#eee', 0, 'icap2'); }); },
  pigeon: g => pigeon(g, 34, 60, { scale: 1.5 }),
  foot: g => { oval(g, 36, 42, 14, 20, '#f4f0e8', 3, 'ifoot'); oval(g, 36, 22, 10, 8, '#f4a0b0', 2, 'ifoot2'); rect(g, 31, 8, 10, 10, '#c9a477', 2); },
  spoon: g => { g.strokeStyle = '#b8c0c8'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(16, 60); g.quadraticCurveTo(40, 44, 38, 26); g.stroke(); oval(g, 42, 18, 11, 14, '#c8d0d8', 2, 'ispoon'); },
  specs: g => { [20, 48].forEach(x => { oval(g, x, 36, 14, 14, '#2c1a2a', 2, 'ispec'); oval(g, x, 36, 10, 10, '#8fe3c1', 0, 'ispec2'); }); rect(g, 30, 32, 8, 4, '#2c1a2a', 0); },
  die: g => { rect(g, 14, 14, 42, 42, '#fbf8ef', 3); g.fillStyle = INK;[[24, 24], [46, 46], [35, 35], [46, 24], [24, 46]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }); },
  dier: g => { rect(g, 14, 14, 42, 42, '#d23c3c', 3); g.fillStyle = '#fff';[[24, 24], [46, 46], [46, 24], [24, 46], [24, 35], [46, 35]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }); },
  seed: g => { cut(g, 'ibag', [[18, 20], [52, 20], [56, 62], [14, 62]], '#c9a477'); [[26, 14], [36, 10], [44, 15], [31, 18]].forEach(([x, y]) => oval(g, x, y, 3, 2, '#7a5a2a', 0, 'iseed')); },
  form: g => { rect(g, 16, 8, 38, 54, '#fbf8ef', 3); for (let y = 18; y < 56; y += 8) rect(g, 22, y, 26, 3, '#8a8a8a', 0, 'line'); },
  tache: g => { cut(g, 'itache', [[8, 40], [20, 28], [35, 34], [50, 28], [62, 40], [50, 46], [35, 40], [20, 46]], '#2c1a2a'); },
  hat: g => { cut(g, 'ihat', [[6, 52], [35, 12], [64, 52]], '#efe9dc'); for (let y = 30; y < 52; y += 7) rect(g, 22, y, 26, 2, '#8a8a8a', 0, 'hl'); },
  gloves: g => { cut(g, 'iglove', [[20, 62], [18, 30], [24, 14], [30, 30], [32, 10], [38, 30], [42, 12], [48, 32], [54, 24], [56, 44], [48, 62]], '#f2c94c'); },
  piggy: g => { oval(g, 36, 40, 24, 18, '#f4a0b0', 3, 'ipig'); oval(g, 58, 40, 7, 7, '#e88a9c', 0, 'isnout'); poly(g, 24, 22, [[0, 0], [6, -10], [12, 2]], '#f4a0b0', 0, 'iear'); rect(g, 28, 22, 14, 3, '#2c1a2a', 0); rect(g, 20, 54, 7, 9, '#e88a9c', 0); rect(g, 44, 54, 7, 9, '#e88a9c', 0); },
  pencil: g => { g.save(); g.translate(35, 35); g.rotate(-0.8); rect(g, -28, -6, 46, 12, '#f2c94c', 3); poly(g, 18, -6, [[0, 0], [14, 6], [0, 12]], '#e8c9a0', 0, 'itip'); rect(g, -34, -6, 7, 12, '#f4a0b0', 0); g.restore(); },
  shard: g => { cut(g, 'ishard', [[34, 6], [50, 26], [44, 62], [26, 62], [18, 28]], '#9a5cff'); cut(g, 'ishard2', [[34, 10], [42, 28], [34, 56], [28, 28]], '#c7a6ff', 0); },
  loupe: g => { g.strokeStyle = '#5a4630'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(46, 46); g.lineTo(62, 62); g.stroke(); oval(g, 30, 30, 20, 20, '#c9a477', 3, 'iloupe'); oval(g, 30, 30, 14, 14, '#bfe6f5', 0, 'iloupe2'); },
  card: g => { rect(g, 8, 18, 56, 36, '#3fb7b0', 3); text(g, 'PetCorp', 36, 30, { size: 12, col: '#fff', font: 'Nunito', weight: 800 }); oval(g, 22, 44, 5, 5, '#fff', 0, 'paw'); },
  shoes: g => { cut(g, 'ishoe', [[8, 50], [12, 30], [30, 28], [44, 40], [62, 44], [62, 56], [8, 56]], '#d23c3c'); rect(g, 8, 52, 54, 5, '#fff', 0); },
  mint: g => { oval(g, 35, 35, 22, 22, '#fbf8ef', 3, 'imint'); g.strokeStyle = '#5bbf6a'; g.lineWidth = 4; g.beginPath(); for (let a = 0; a < 6.28; a += 1.57) { g.moveTo(35, 35); g.arc(35, 35, 18, a, a + 0.8); } g.stroke(); },
  rock: g => { oval(g, 35, 40, 24, 18, '#8a8f98', 3, 'irock'); oval(g, 28, 34, 6, 4, '#b0b4bb', 0, 'irock2'); },
};
export function addIcons(o) { Object.assign(ICON, o); }
export function icon(name) {
  if (!icons[name]) {
    const c = document.createElement('canvas'); c.width = 72; c.height = 72;
    const g = c.getContext('2d'), k = view.K; view.K = 1;
    try { (ICON[name] || ICON.rock)(g); } finally { view.K = k; }
    icons[name] = c.toDataURL();
  }
  return icons[name];
}
