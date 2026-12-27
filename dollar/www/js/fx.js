// Visual effects drawn on a canvas above everything else: paper coins, confetti, sparkles,
// floating numbers, screen shake, flashes, hit-stop and the big-win banner.
// It knows nothing about the game; juice.js decides when to use it.

const W = 960, H = 540;
const INK = '#2c1a2a';
let cv = null, g = null, K = 1;
const parts = [], texts = [];
let trauma = 0, stop = 0, flashes = [], banner = null, glow = { gold: 0, red: 0 }, stageEl = null;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const HUD_CASH = { x: 62, y: 28 };

export function init(stage, k) {
  stageEl = stage;
  cv = document.createElement('canvas'); cv.id = 'fx';
  stage.appendChild(cv); g = cv.getContext('2d');
  resize(k);
  addEventListener('pointerdown', () => { if (banner && banner.t > 0.35) banner.skip = true; }, true);
}
export function resize(k) { K = k; if (cv) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); } }

/* ---------------- controls ---------------- */
export function shake(a) { trauma = Math.min(1, trauma + a * (reduced ? 0.3 : 1)); }
export function flash(col = '#fff', a = 0.3, d = 0.25) { flashes.push({ col, a: reduced ? a * 0.4 : a, d, t: 0 }); }
export function hitstop(sec) { stop = Math.max(stop, sec); }
/** The scene's clock runs at this rate (0 during a hit-stop). */
export function timeScale() { return stop > 0 ? 0.05 : 1; }
export function mood({ gold = 0, red = 0 }) { glow.gold = gold; glow.red = red; }
export const busy = () => !!banner;

const rnd = (a, b) => a + Math.random() * (b - a);
const PALETTE = ['#ffd84a', '#ff5ab0', '#5bbf6a', '#3e9bd8', '#ff8a3d', '#b07aff', '#fff'];
/**
 * Throw particles. kind: coin, confetti, spark, bill, chip, puff.
 * to: {x,y} makes them fly there (and call land() as each arrives).
 */
export function burst(x, y, { kind = 'coin', n = 12, power = 1, up = 1, to = null, land = null, delay = 0.03, cols = PALETTE } = {}) {
  for (let i = 0; i < n && parts.length < 450; i++) {
    const a = rnd(-Math.PI * 0.92, -Math.PI * 0.08), s = rnd(220, 520) * power;
    const p = { kind, x: x + rnd(-10, 10), y: y + rnd(-6, 6), vx: Math.cos(a) * s, vy: Math.sin(a) * s * up, r: 0, vr: rnd(-9, 9), life: 0, max: rnd(1.4, 2.4), spin: rnd(0, 6), col: cols[i % cols.length], size: rnd(0.8, 1.25), wait: to ? i * delay : 0 };
    if (kind === 'confetti') { p.vx *= 0.8; p.max = rnd(2, 3.2); }
    if (kind === 'spark') { p.vx *= 0.6; p.vy *= 0.6; p.max = rnd(0.4, 0.8); }
    if (kind === 'puff') { p.vx = rnd(-60, 60); p.vy = rnd(-90, -30); p.max = rnd(0.6, 1); }
    if (kind === 'bill') { p.vx = rnd(-120, 120); p.vy = rnd(-200, 40); p.max = rnd(2.4, 3.6); }
    if (to) { p.to = to; p.land = land; p.sx = p.x; p.sy = p.y; p.ft = 0; p.dur = rnd(0.55, 0.8); p.cx = (p.x + to.x) / 2 + rnd(-140, 140); p.cy = Math.min(p.y, to.y) - rnd(80, 220); }
    parts.push(p);
  }
}
/** Money falling from the top of the screen. */
export function rain(n = 30, kind = 'bill') {
  for (let i = 0; i < n && parts.length < 450; i++) parts.push({ kind, x: rnd(0, W), y: rnd(-120, -10), vx: rnd(-40, 40), vy: rnd(40, 160), r: rnd(0, 6), vr: rnd(-4, 4), life: 0, max: rnd(2.6, 3.8), spin: rnd(0, 6), col: PALETTE[i % PALETTE.length], size: rnd(0.9, 1.3), wait: 0, drift: true });
}
/** Pop-up text on the effects canvas. */
export function text(x, y, str, { col = '#ffd84a', size = 40, life = 1.2, rise = 60, wob = 0 } = {}) {
  texts.push({ x, y, str, col, size, life, rise, wob, t: 0 });
}
/**
 * The big-win banner: a title, a number that counts up, sun rays and coin fountains.
 * onCount(p) is called on each count tick, with p from 0 to 1.
 */
export function bigWin({ title, amount, fmt, dur = 2, col = '#ffd84a', fountain = 3, onCount, onDone }) {
  if (banner && banner.dur - banner.t > 0.3 && banner.rank > dur) return false;
  banner = { title, amount, fmt, dur, col, t: 0, fountain, nextF: 0, onCount, onDone, last: -1, rank: dur };
  return true;
}

/* ---------------- drawing ---------------- */
function coin(x, y, s, spin, size) {
  const w = Math.abs(Math.cos(spin)) * 11 * size + 1.5, h = 11 * size;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 2.5, y + 3.5, w, h, 0, 0, 7); g.fill();
  g.fillStyle = Math.cos(spin) > 0 ? '#ffd84a' : '#e8b42a'; g.strokeStyle = INK; g.lineWidth = 1.6;
  g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); g.stroke();
  if (w > 6) { g.fillStyle = '#c99a1a'; g.font = `400 ${Math.round(13 * size)}px Chewy`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', x, y + 1); }
  else { g.fillStyle = '#fff6c0'; g.fillRect(x - 0.8, y - h * 0.7, 1.6, h * 1.4); }
}
function star(x, y, r, col, a) {
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.fillStyle = col;
  g.beginPath();
  for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r; g.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); }
  g.fill(); g.restore();
}
function outlined(str, x, y, size, col, sw = 6) {
  g.font = `400 ${size}px Chewy`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = INK; g.strokeText(str, x, y);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillText(str, x + 3, y + 4);
  g.fillStyle = col; g.fillText(str, x, y);
}
function rays(x, y, t, a, col) {
  g.save(); g.translate(x, y); g.rotate(t * 0.6); g.globalAlpha = a;
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? col : '#fff6c0'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 700, i * Math.PI / 8, (i + 0.55) * Math.PI / 8); g.fill(); }
  g.restore();
}

export function frame(dtReal) {
  if (!g) return;
  const dt = dtReal;
  stop = Math.max(0, stop - dt);
  trauma = Math.max(0, trauma - dt * 1.7);
  if (stageEl) {
    const s = trauma * trauma * 16;
    stageEl.style.translate = s > 0.3 ? `${(Math.random() * 2 - 1) * s}px ${(Math.random() * 2 - 1) * s}px` : '';
  }
  g.setTransform(K, 0, 0, K, 0, 0);
  g.clearRect(0, 0, W, H);
  // edge glow: gold on a streak, red when the Heat is up
  const pulse = 0.6 + 0.4 * Math.sin(performance.now() / 260);
  for (const [k, col] of [['gold', '255,200,60'], ['red', '230,50,40']]) {
    const a = glow[k] * pulse * 0.45; if (a < 0.02) continue;
    const gr = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62);
    gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${a})`);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  // banner
  if (banner) {
    const B = banner; B.t += dt;
    if (B.skip && B.t < B.dur - 0.5) B.t = B.dur - 0.5;
    const inA = Math.min(1, B.t / 0.25), outA = Math.min(1, (B.dur - B.t) / 0.35), a = Math.max(0, Math.min(inA, outA));
    g.fillStyle = `rgba(20,10,30,${0.45 * a})`; g.fillRect(0, 0, W, H);
    rays(W / 2, 250, B.t, 0.22 * a, B.col);
    if (B.t >= B.nextF && B.fountain > 0 && B.t < B.dur - 0.6) { B.nextF = B.t + 0.35; burst(W / 2 + rnd(-200, 200), 520, { kind: Math.random() < 0.6 ? 'coin' : 'confetti', n: 10, power: 1.5, up: 1.3 }); }
    if (B.t >= B.dur) B.done = true;
  }
  // particles
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    if (p.wait > 0) { p.wait -= dt; continue; }
    p.life += dt; p.spin += dt * 12; p.r += p.vr * dt;
    if (p.to) {
      p.ft += dt; const u = Math.min(1, p.ft / p.dur), e = u * u * (3 - 2 * u);
      p.x = (1 - e) ** 2 * p.sx + 2 * (1 - e) * e * p.cx + e * e * p.to.x;
      p.y = (1 - e) ** 2 * p.sy + 2 * (1 - e) * e * p.cy + e * e * p.to.y;
      if (u >= 1) { if (p.land) p.land(); parts.splice(i, 1); continue; }
    } else {
      const grav = p.kind === 'coin' || p.kind === 'chip' ? 1100 : p.kind === 'spark' ? 200 : p.kind === 'puff' ? -40 : 260;
      const drag = p.kind === 'coin' || p.kind === 'chip' ? 0.995 : 0.97;
      p.vy += grav * dt; p.vx *= drag; if (p.kind !== 'coin' && p.kind !== 'chip') p.vy *= drag;
      if (p.kind === 'confetti' || p.kind === 'bill') p.vx += Math.sin(p.life * 5 + p.spin) * 30 * dt * 10;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if ((p.kind === 'coin' || p.kind === 'chip') && p.y > 520 && p.vy > 0) { p.y = 520; p.vy *= -0.45; p.vx *= 0.7; }
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
    }
    const fade = p.to ? 1 : Math.min(1, (p.max - p.life) / 0.35);
    g.globalAlpha = fade;
    if (p.kind === 'coin') coin(p.x, p.y, 1, p.spin, p.size);
    else if (p.kind === 'spark') star(p.x, p.y, 9 * p.size * (1 - p.life / p.max) + 2, p.col === '#fff' ? '#fff' : '#ffe680', fade);
    else if (p.kind === 'puff') { g.fillStyle = 'rgba(120,110,120,.5)'; g.beginPath(); g.arc(p.x, p.y, 8 + p.life * 22, 0, 7); g.fill(); }
    else {
      g.save(); g.translate(p.x, p.y); g.rotate(p.r);
      if (p.kind === 'confetti') { g.scale(1, Math.cos(p.spin * 0.7)); g.fillStyle = p.col; g.fillRect(-4, -6, 8, 12); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(-4, -6, 8, 12); }
      else if (p.kind === 'bill') { g.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(p.spin * 0.5))); g.fillStyle = '#7bc46a'; g.fillRect(-15, -8, 30, 16); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(-15, -8, 30, 16); g.fillStyle = '#4e9a48'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); }
      else if (p.kind === 'chip') { g.fillStyle = p.col; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = '#fff'; g.setLineDash([4, 4]); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.stroke(); g.setLineDash([]); }
      g.restore();
    }
    g.globalAlpha = 1;
  }
  if (banner) {
    const B = banner, inA = Math.min(1, B.t / 0.25), outA = Math.min(1, (B.dur - B.t) / 0.35), a = Math.max(0, Math.min(inA, outA));
    const pop = B.t < 0.3 ? 0.5 + Math.sin(B.t / 0.3 * Math.PI / 2) * 0.6 - (B.t > 0.2 ? (B.t - 0.2) * 1 : 0) : 1 + Math.sin(B.t * 9) * 0.025;
    g.save(); g.globalAlpha = a; g.translate(W / 2, 205); g.scale(pop, pop); g.rotate(-0.05 + Math.sin(B.t * 3) * 0.02);
    outlined(B.title, 0, 0, 92, B.col, 10); g.restore();
    const cp = Math.min(1, B.t / Math.max(0.5, B.dur * 0.55)), eased = 1 - (1 - cp) ** 3;
    const tick = Math.floor(cp * 24);
    if (tick !== B.last && cp < 1) { B.last = tick; if (B.onCount) B.onCount(cp); }
    if (cp >= 1 && !B.landed) { B.landed = true; shake(0.35); if (B.onCount) B.onCount(1); }
    g.save(); g.globalAlpha = a; g.translate(W / 2, 300); const s2 = B.landed ? 1 + Math.max(0, 0.25 - (B.t - B.dur * 0.55) * 1.2) : 1; g.scale(s2, s2);
    outlined('+' + B.fmt(Math.round(B.amount * eased)), 0, 0, 58, '#fff', 8); g.restore();
    if (B.t > 0.8) { g.globalAlpha = a * 0.6; g.font = '700 14px Nunito'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('tap to skip', W / 2, 352); g.globalAlpha = 1; }
  }
  // text
  for (let i = texts.length - 1; i >= 0; i--) {
    const T = texts[i]; T.t += dt;
    const u = T.t / T.life; if (u >= 1) { texts.splice(i, 1); continue; }
    const s = u < 0.15 ? 0.4 + u / 0.15 * 0.75 : u < 0.25 ? 1.15 - (u - 0.15) * 1.5 : 1;
    g.save(); g.globalAlpha = Math.min(1, (1 - u) / 0.3); g.translate(T.x, T.y - T.rise * Math.sqrt(u)); g.scale(s, s); g.rotate(Math.sin(T.t * 8) * T.wob);
    outlined(T.str, 0, 0, T.size, T.col, Math.max(4, T.size / 8)); g.restore();
  }
  if (banner && banner.done) { const B = banner; banner = null; if (B.onDone) B.onDone(); }
  // flashes
  for (let i = flashes.length - 1; i >= 0; i--) {
    const f = flashes[i]; f.t += dt; const u = f.t / f.d;
    if (u >= 1) { flashes.splice(i, 1); continue; }
    g.globalAlpha = f.a * (1 - u); g.fillStyle = f.col; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  }
}
