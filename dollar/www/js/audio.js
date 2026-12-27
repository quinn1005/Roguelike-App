// Sound effects and music, all synthesized with Web Audio. Nothing is loaded from files.
//
// The graph: every sound goes to a bus (effects or music), both buses go through a compressor
// so stacked wins don't clip, and there are reverb and echo sends for sparkle.
// The music is a small step sequencer: each venue has its own song (tempo, swing, chords,
// bass, drums, keys and a melody), and the band plays harder as the night heats up.

let ac = null, master, sfxBus, musBus, verbIn, delayIn, NB = null;
export const sound = { on: true, music: true };
try {
  sound.on = localStorage.getItem('bottom-dollar-sound') !== 'off';
  sound.music = localStorage.getItem('bottom-dollar-music') !== 'off';
} catch (e) { /* storage may be blocked */ }
const MUSIC_VOL = 0.42, SFX_VOL = 2.1; // effects sit well above the band, so wins cut through

export function setSound(on) { sound.on = on; try { localStorage.setItem('bottom-dollar-sound', on ? 'on' : 'off'); } catch (e) { /* ignore */ } applyVolumes(); }
export function setMusic(on) { sound.music = on; try { localStorage.setItem('bottom-dollar-music', on ? 'on' : 'off'); } catch (e) { /* ignore */ } applyVolumes(); }
function applyVolumes() {
  if (!ac) return;
  const t = ac.currentTime;
  sfxBus.gain.setTargetAtTime(sound.on ? SFX_VOL : 0, t, 0.05);
  musBus.gain.setTargetAtTime(sound.on && sound.music ? MUSIC_VOL : 0, t, 0.15);
}

export function unlockAudio() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    build();
  }
  if (ac.state === 'suspended') ac.resume();
  if (want && !cur) startSong(want);
}
function build() {
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
  master = ac.createGain(); master.gain.value = 0.9; master.connect(comp).connect(ac.destination);
  sfxBus = ac.createGain(); sfxBus.connect(master);
  musBus = ac.createGain(); musBus.connect(master);
  // reverb: a generated room
  const len = Math.floor(ac.sampleRate * 1.8), ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
  const verb = ac.createConvolver(); verb.buffer = ir;
  const vOut = ac.createGain(); vOut.gain.value = 0.35;
  verbIn = ac.createGain(); verbIn.connect(verb).connect(vOut).connect(master);
  // echo
  const dl = ac.createDelay(1); dl.delayTime.value = 0.27;
  const fb = ac.createGain(); fb.gain.value = 0.33;
  const dlp = ac.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2600;
  const dOut = ac.createGain(); dOut.gain.value = 0.3;
  delayIn = ac.createGain(); delayIn.connect(dl); dl.connect(dlp).connect(fb).connect(dl); dl.connect(dOut).connect(master);
  applyVolumes();
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });
}

/* ---------------- voices ---------------- */
const mf = m => 440 * 2 ** ((m - 69) / 12);
function env(gn, t0, a, d, vol) {
  gn.gain.setValueAtTime(0.0001, t0);
  gn.gain.linearRampToValueAtTime(vol, t0 + a);
  gn.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
}
function sends(gn, send, echo) {
  if (send) { const s = ac.createGain(); s.gain.value = send; gn.connect(s).connect(verbIn); }
  if (echo) { const s = ac.createGain(); s.gain.value = echo; gn.connect(s).connect(delayIn); }
}
/** One oscillator note. */
function v(type, f, t0, d, { vol = 0.1, a = 0.004, to, dest, lp, q = 1, send = 0, echo = 0, detune = 0 } = {}) {
  const o = ac.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + a + d);
  if (detune) o.detune.value = detune;
  const gn = ac.createGain(); env(gn, t0, a, d, vol);
  let n = o;
  if (lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; fl.Q.value = q; o.connect(fl); n = fl; }
  n.connect(gn).connect(dest || sfxBus);
  sends(gn, send, echo);
  o.start(t0); o.stop(t0 + a + d + 0.05);
}
function nbuf() {
  if (!NB) { const len = ac.sampleRate * 2; NB = ac.createBuffer(1, len, ac.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
  return NB;
}
/** A burst of filtered noise. */
function n(t0, d, { vol = 0.05, type = 'bandpass', f = 1800, to, q = 1, a = 0.002, dest, send = 0 } = {}) {
  const s = ac.createBufferSource(); s.buffer = nbuf();
  const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0); fl.Q.value = q;
  if (to) fl.frequency.exponentialRampToValueAtTime(to, t0 + a + d);
  const gn = ac.createGain(); env(gn, t0, a, d, vol);
  s.connect(fl).connect(gn).connect(dest || sfxBus);
  sends(gn, send, 0);
  s.start(t0, Math.random() * 1.5, a + d + 0.05);
}
/** A struck bell: a fundamental and an inharmonic partial. */
function bell(f, t0, d = 0.6, vol = 0.06, dest) {
  v('sine', f, t0, d, { vol, send: 0.35, dest });
  v('sine', f * 2.76, t0, d * 0.45, { vol: vol * 0.45, send: 0.35, dest });
  v('sine', f * 5.4, t0, d * 0.2, { vol: vol * 0.2, dest });
}

/* ---------------- sound effects ---------------- */
// Each takes (t, p, k): start time, pitch multiplier, volume multiplier.
const SFX = {
  click: (t, p, k) => { v('triangle', 1500 * p, t, 0.035, { vol: 0.05 * k }); n(t, 0.02, { vol: 0.03 * k, type: 'highpass', f: 4000 }); },
  paper: (t, p, k) => n(t, 0.14, { vol: 0.05 * k, f: 1200 * p, to: 2600 * p }),
  coin: (t, p, k) => { const f = 1975 * p * (0.97 + Math.random() * 0.06); v('square', f, t, 0.05, { vol: 0.025 * k, lp: 6000 }); v('sine', f, t, 0.22, { vol: 0.07 * k, send: 0.25 }); v('sine', f * 1.335, t + 0.055, 0.3, { vol: 0.06 * k, send: 0.3 }); },
  coins: (t, p, k) => { for (let i = 0; i < 9; i++) SFX.coin(t + i * 0.045 + Math.random() * 0.03, p * (0.85 + Math.random() * 0.4), k * 0.6); },
  chip: (t, p, k) => { for (let i = 0; i < 2; i++) { n(t + i * 0.045, 0.025, { vol: 0.12 * k, type: 'highpass', f: 2600 * p }); v('triangle', 760 * p, t + i * 0.045, 0.035, { vol: 0.05 * k }); } },
  card: (t, p, k) => n(t, 0.08, { vol: 0.09 * k, f: 3200 * p, to: 900 * p, q: 0.8 }),
  tick: (t, p, k) => v('square', 1000 * p, t, 0.022, { vol: 0.03 * k, lp: 5000 }),
  thud: (t, p, k) => { v('sine', 140 * p, t, 0.16, { vol: 0.28 * k, to: 55 }); n(t, 0.07, { vol: 0.08 * k, type: 'lowpass', f: 700 }); },
  pop: (t, p, k) => v('sine', 700 * p, t, 0.07, { vol: 0.1 * k, to: 220 * p }),
  ping: (t, p, k) => { v('sine', 1500 * p, t, 0.16, { vol: 0.06 * k, send: 0.3 }); v('triangle', 3000 * p, t, 0.05, { vol: 0.02 * k }); },
  whoosh: (t, p, k) => n(t, 0.25, { vol: 0.07 * k, f: 500 * p, to: 3200 * p, q: 1.5 }),
  count: (t, p, k) => v('square', 900 * p, t, 0.03, { vol: 0.025 * k, lp: 4000 }),
  tension: (t, p, k) => v('sine', 300 * p, t, 0.06, { vol: 0.035 * k }),
  riser: (t, p, k) => { const d = 1.1 * k; n(t, d, { vol: 0.05, f: 400, to: 5000, q: 2, a: d * 0.8 }); v('sawtooth', 180 * p, t, d, { vol: 0.03, to: 720 * p, lp: 1800, a: d * 0.8 }); },
  cheat: (t, p, k) => { [0, 4, 7, 11, 14].forEach((s, i) => v('sine', mf(84 + s) * p, t + i * 0.035, 0.25, { vol: 0.045 * k, send: 0.5, echo: 0.3 })); },
  win: (t, p, k) => {
    [72, 76, 79, 84].forEach((m, i) => { v('triangle', mf(m) * p, t + i * 0.065, 0.2, { vol: 0.08 * k, send: 0.2 }); v('square', mf(m + 12) * p, t + i * 0.065, 0.07, { vol: 0.02 * k, lp: 5000 }); });
    bell(mf(96) * p, t + 0.28, 0.5, 0.04 * k);
  },
  bigwin: (t, p, k) => {
    const brass = (m, at, d, vol = 0.05) => { v('sawtooth', mf(m) * p, t + at, d, { vol: vol * k, lp: 2400, a: 0.02, send: 0.2 }); v('sawtooth', mf(m) * p, t + at, d, { vol: vol * k, lp: 2400, a: 0.02, detune: 12 }); };
    brass(67, 0, 0.12); brass(72, 0.12, 0.12); brass(76, 0.24, 0.12);
    [72, 76, 79, 84].forEach(m => brass(m, 0.38, 0.7, 0.035));
    n(t + 0.38, 0.9, { vol: 0.05 * k, type: 'highpass', f: 5000 });
    SFX.coins(t + 0.4, p, k);
  },
  mega: (t, p, k) => {
    for (let i = 0; i < 10; i++) n(t + i * 0.035, 0.05, { vol: 0.03 + i * 0.006, f: 1500 }); // drum roll
    const brass = (m, at, d, vol = 0.045) => { v('sawtooth', mf(m) * p, t + at, d, { vol: vol * k, lp: 2800, a: 0.02, send: 0.25 }); v('sawtooth', mf(m + 12) * p, t + at, d, { vol: vol * 0.5 * k, lp: 2800, a: 0.02, detune: 8 }); };
    [[65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((ch, i) => ch.forEach(m => brass(m, 0.4 + i * 0.28, i === 2 ? 1.1 : 0.22)));
    n(t + 0.96, 1.4, { vol: 0.07 * k, type: 'highpass', f: 4500 });
    SFX.coins(t + 0.96, p, k); SFX.coins(t + 1.3, p * 1.12, k);
  },
  jackpot: (t, p, k) => {
    for (let i = 0; i < 2; i++) v('square', 600, t + i * 0.5, 0.45, { vol: 0.03 * k, to: 1500, lp: 3000, a: 0.2 }); // siren
    [84, 88, 91, 96, 91, 96, 100, 103].forEach((m, i) => bell(mf(m), t + 0.9 + i * 0.09, 0.9, 0.05 * k));
    SFX.mega(t + 0.9, p, k);
    for (let i = 0; i < 3; i++) SFX.coins(t + 1.8 + i * 0.35, p * (1 + i * 0.1), k);
  },
  streak: (t, p, k) => { [0, 4, 7, 12, 16].forEach((s, i) => v('square', mf(76 + s) * p, t + i * 0.05, 0.09, { vol: 0.035 * k, lp: 4000, echo: 0.25 })); },
  lose: (t, p, k) => { v('sawtooth', 196 * p, t, 0.22, { vol: 0.075 * k, lp: 900, to: 185 }); v('sawtooth', 175 * p, t + 0.26, 0.5, { vol: 0.075 * k, lp: 700, to: 140 }); },
  nearmiss: (t, p, k) => { v('sine', 880 * p, t, 0.45, { vol: 0.06 * k, to: 400, send: 0.2 }); v('triangle', 660 * p, t + 0.08, 0.4, { vol: 0.03 * k, to: 300 }); },
  caught: (t, p, k) => { for (let i = 0; i < 2; i++) { v('square', 650, t + i * 0.34, 0.16, { vol: 0.05 * k, to: 1400, lp: 3500 }); v('square', 1400, t + i * 0.34 + 0.17, 0.16, { vol: 0.05 * k, to: 650, lp: 3500 }); } n(t, 0.1, { vol: 0.1 * k, type: 'lowpass', f: 300 }); },
  register: (t, p, k) => { n(t, 0.05, { vol: 0.1 * k, type: 'highpass', f: 3000 }); bell(2093 * p, t + 0.06, 0.7, 0.06 * k); bell(2637 * p, t + 0.13, 0.8, 0.05 * k); },
  roll: (t, p, k) => { for (let i = 0; i < 6; i++) { n(t + i * 0.07 + Math.random() * 0.02, 0.03, { vol: 0.08 * k, f: 900 + Math.random() * 600 }); v('triangle', 300 + Math.random() * 200, t + i * 0.07, 0.03, { vol: 0.03 * k }); } },
  burp: (t, p, k) => v('sawtooth', 95 * p, t, 0.55, { vol: 0.09 * k, to: 50, lp: 800 }),
  coo: (t, p, k) => { v('sine', 520 * p, t, 0.18, { vol: 0.05 * k, to: 360 }); v('sine', 480 * p, t + 0.2, 0.2, { vol: 0.04 * k, to: 340 }); },
  hit: (t, p, k) => v('triangle', 220 * p, t, 0.08, { vol: 0.08 * k, to: 140 }),
  zap: (t, p, k) => v('sawtooth', 1200 * p, t, 0.15, { vol: 0.04 * k, to: 2000 }),
  crowd: (t, p, k) => { n(t, 0.9, { vol: 0.05 * k, f: 900, q: 0.4, a: 0.25 }); n(t, 0.7, { vol: 0.03 * k, f: 1800, q: 0.6, a: 0.15 }); },
};
/** Play a sound effect. opts: { pitch, vol, at } (at is seconds from now). */
export function sfx(name, { pitch = 1, vol = 1, at = 0 } = {}) {
  if (!ac || !sound.on || !SFX[name] || ac.state !== 'running') return;
  try { SFX[name](ac.currentTime + at, pitch, vol); } catch (e) { /* ignore */ }
}

/* ---------------- music ---------------- */
const CH = { maj: [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9] };
const SC = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10], blues: [0, 3, 5, 6, 7, 10] };
export const SONGS = {
  title: { bpm: 118, swing: 0.13, key: 50, prog: [[0, '6'], [9, 'm7'], [2, 'm7'], [7, '7']], scale: 'maj', bass: 'walk', drums: 'swing', keys: 'comp', lead: 'vibes', leadAt: 0 },
  street: { bpm: 86, swing: 0.15, key: 53, prog: [[0, 'maj7'], [9, 'm7'], [5, 'maj7'], [7, '7']], scale: 'maj', bass: 'lofi', drums: 'lofi', keys: 'epiano', lead: 'clar', leadAt: 0.45 },
  night: { vol: 2.2, bpm: 70, swing: 0.1, key: 53, prog: [[0, 'maj7'], [4, 'm7'], [5, 'maj7'], [7, '7']], scale: 'maj', bass: 'sparse', drums: 'none', keys: 'pad', lead: 'vibes', leadAt: 0, sparse: true },
  alley: { bpm: 96, swing: 0.15, key: 45, prog: [[0, 'm7'], [0, 'm7'], [5, 'm7'], [0, 'm7'], [7, '7'], [5, 'm7'], [0, 'm7'], [7, '7']], scale: 'blues', bass: 'walk', drums: 'swing', keys: 'piano', lead: 'clar' },
  backroom: { bpm: 104, swing: 0.14, key: 43, prog: [[0, '7'], [5, '7'], [0, '7'], [7, '7']], scale: 'blues', bass: 'walk', drums: 'swing', keys: 'organ', lead: 'organ' },
  bingo: { bpm: 132, swing: 0, key: 48, prog: [[0, 'maj'], [7, '7'], [7, '7'], [0, 'maj'], [5, 'maj'], [0, 'maj'], [7, '7'], [0, 'maj']], scale: 'maj', bass: 'oom', drums: 'rag', keys: 'stride', lead: 'organ' },
  casino: { bpm: 126, swing: 0.12, key: 46, prog: [[2, 'm7'], [7, '7'], [0, 'maj7'], [9, '7']], scale: 'maj', bass: 'walk', drums: 'swing', keys: 'comp', lead: 'vibes' },
  riverboat: { bpm: 140, swing: 0.06, key: 48, prog: [[0, 'maj'], [9, '7'], [2, '7'], [7, '7']], scale: 'maj', bass: 'oom', drums: 'rag', keys: 'stride', lead: 'clar' },
  strip: { bpm: 120, swing: 0, key: 45, prog: [[0, 'm7'], [5, 'm7'], [10, '7'], [3, 'maj7']], scale: 'min', bass: 'octave', drums: 'four', keys: 'stabs', lead: 'synth' },
  riviera: { bpm: 128, swing: 0, key: 50, prog: [[0, 'maj7'], [2, 'm7'], [7, '7'], [5, 'maj7']], scale: 'maj', bass: 'bossa', drums: 'bossa', keys: 'bossa', lead: 'clar' },
  island: { bpm: 116, swing: 0, key: 48, prog: [[0, 'maj'], [5, 'maj'], [7, '7'], [0, 'maj']], scale: 'maj', bass: 'bossa', drums: 'bossa', keys: 'steel', lead: 'steel' },
};

// a fixed pseudo-random melody per song, so each one has a tune you can recognise
function seeded(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
function motif(id, S) {
  const rnd = seeded(id), sc = SC[S.scale], out = [];
  let idx = sc.length + 1;
  for (let b = 0; b < 2; b++) {
    const bar = [];
    for (let s = 0; s < 8; s++) {
      const rest = S.sparse ? rnd() < 0.6 : rnd() < (s % 2 ? 0.45 : 0.2);
      if (rest && s !== 0) { bar.push(null); continue; }
      idx += Math.round((rnd() - 0.5) * 4); idx = Math.max(2, Math.min(sc.length * 2 + 2, idx));
      bar.push(idx);
    }
    out.push(bar);
  }
  return out;
}

let cur = null, want = null;
const lvl = { base: 0.3, boost: 0, duck: 1 };
export const music = {
  /** Switch to a song (a key of SONGS). The old one fades out. */
  play(id) {
    want = id;
    if (!ac) return;
    if (cur && cur.id === id) return;
    if (cur) { const g = cur.gain; g.gain.setTargetAtTime(0, ac.currentTime, 0.25); setTimeout(() => g.disconnect(), 2000); cur = null; }
    startSong(id);
  },
  /** How hard the band plays when nothing is happening: 0 (calm) to 1 (wild). */
  base(x) { lvl.base = x; },
  /** A burst of excitement that fades over a few seconds. */
  excite(x) { lvl.boost = Math.min(0.7, lvl.boost + x); },
  /** Pull the music down for a moment so a big win can be heard. */
  duck(sec = 1.5) { if (!ac || !cur) return; const g = cur.gain.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.18, t, 0.04); g.setTargetAtTime(cur.S.vol || 1, t + sec, 0.4); },
  get level() { return Math.max(0, Math.min(1, lvl.base + lvl.boost)); },
};
function startSong(id) {
  const S = SONGS[id]; if (!S) return;
  const gain = ac.createGain(); gain.gain.value = 0; gain.connect(musBus);
  gain.gain.setTargetAtTime(S.vol || 1, ac.currentTime, 0.3);
  cur = { id, S, gain, step: 0, next: ac.currentTime + 0.08, mel: motif(id, S) };
}
let lastTick = 0;
setInterval(() => {
  if (!ac || !cur || ac.state !== 'running') return;
  const now = ac.currentTime;
  const dt = lastTick ? Math.min(0.2, now - lastTick) : 0; lastTick = now;
  lvl.boost = Math.max(0, lvl.boost - dt * 0.06);
  if (cur.next < now - 0.25) cur.next = now + 0.05; // after the tab was asleep
  const sd = 60 / cur.S.bpm / 4;
  while (cur.next < now + 0.15) { playStep(cur, cur.step, cur.next, sd); cur.step++; cur.next += sd; }
}, 25);

function playStep(C, step, t0, sd) {
  const S = C.S, d = C.gain, pos = step % 16, bar = Math.floor(step / 16), I = music.level;
  const [deg, q] = S.prog[bar % S.prog.length], [ndeg] = S.prog[(bar + 1) % S.prog.length];
  const chord = CH[q], root = S.key + deg;
  const t = t0 + (pos % 4 === 2 ? S.swing * sd * 4 : 0); // swung off-beats
  const beat = sd * 4;
  /* drums */
  const K = (vol) => { v('sine', 150, t, 0.13, { vol: 0.34 * vol, to: 45, dest: d }); n(t, 0.01, { vol: 0.05 * vol, type: 'highpass', f: 3000, dest: d }); };
  const SN = (vol) => { n(t, 0.12, { vol: 0.1 * vol, f: 1900, q: 0.8, dest: d }); v('triangle', 190, t, 0.06, { vol: 0.06 * vol, dest: d }); };
  const BR = (vol) => n(t, 0.18, { vol: 0.035 * vol, f: 3200, q: 0.5, a: 0.02, dest: d });
  const HH = (vol, open) => n(t, open ? 0.16 : 0.03, { vol: 0.035 * vol, type: 'highpass', f: 7500, dest: d });
  const RD = (vol) => { n(t, 0.28, { vol: 0.025 * vol, type: 'highpass', f: 5500, dest: d }); v('sine', 3150, t, 0.2, { vol: 0.006 * vol, dest: d }); };
  const RIM = (vol) => { v('square', 1700, t, 0.012, { vol: 0.03 * vol, lp: 4000, dest: d }); n(t, 0.015, { vol: 0.04 * vol, f: 2500, dest: d }); };
  const SH = (vol) => n(t, 0.05, { vol: 0.02 * vol, type: 'highpass', f: 6000, a: 0.01, dest: d });
  const CL = (vol) => { for (let i = 0; i < 3; i++) n(t + i * 0.011, 0.05, { vol: 0.07 * vol, f: 1300, q: 1.2, dest: d }); };
  const busy = I > 0.6, wild = I > 0.85;
  switch (S.drums) {
    case 'swing':
      if (pos % 4 === 0 || (I > 0.25 && pos % 8 === 6)) RD(pos % 4 ? 0.7 : 1);
      if (pos === 4 || pos === 12) { HH(0.8); BR(I > 0.3 ? 1 : 0.5); }
      if (I > 0.35 && pos === 0) K(0.6); if (busy && pos === 8) K(0.5);
      if (wild && (pos === 14 || pos === 11)) SN(0.4);
      break;
    case 'four':
      if (pos % 4 === 0) K(1);
      if (pos === 4 || pos === 12) CL(I > 0.3 ? 1 : 0.6);
      if (pos % 4 === 2) HH(1, true);
      if (busy && pos % 2 === 1) HH(0.5);
      if (wild && pos === 0 && bar % 4 === 0) n(t, 1.2, { vol: 0.05, type: 'highpass', f: 4000, dest: d });
      break;
    case 'bossa':
      if ([0, 3, 6, 10, 12].includes(pos)) RIM(0.9);
      if (pos % 2 === 0) SH(pos % 4 ? 0.7 : 1);
      if (I > 0.3 && (pos === 0 || pos === 8)) K(0.55); if (busy && (pos === 6 || pos === 14)) K(0.4);
      break;
    case 'lofi':
      if (pos === 0 || pos === 10) K(0.8); if (pos === 4 || pos === 12) SN(0.6);
      if (pos % 2 === 0) HH(pos % 4 ? 0.5 : 0.8);
      break;
    case 'rag':
      if (pos === 0 || pos === 8) K(0.8); if (pos === 4 || pos === 12) SN(0.6);
      if (pos % 4 === 2) HH(0.7); if (busy && pos % 2 === 1) HH(0.4);
      break;
  }
  /* bass */
  const B = (m, dur, vol = 1) => { v('triangle', mf(m), t, dur, { vol: 0.2 * vol, lp: 700, dest: d }); v('sine', mf(m), t, dur, { vol: 0.12 * vol, dest: d }); };
  const lo = root - 12;
  switch (S.bass) {
    case 'walk':
      if (pos % 4 === 0) { const b = pos / 4; B(b === 0 ? lo : b === 1 ? lo + chord[1] : b === 2 ? lo + chord[2] : S.key - 12 + ndeg + (Math.random() < 0.5 ? 1 : -1), beat * 0.9); }
      break;
    case 'octave': if (pos % 2 === 0) B(pos % 4 ? lo + 12 : lo, sd * 1.6, pos % 4 ? 0.7 : 1); break;
    case 'bossa': if (pos === 0) B(lo, beat * 1.4); if (pos === 6) B(lo + 7, beat * 0.5, 0.8); if (pos === 8) B(lo + 7, beat * 1.4, 0.9); if (pos === 14) B(lo, beat * 0.5, 0.8); break;
    case 'oom': if (pos === 0) B(lo, beat * 0.8); if (pos === 8) B(lo - 5, beat * 0.8, 0.9); break;
    case 'lofi': if (pos === 0) B(lo, beat * 1.6); if (pos === 10) B(lo + (bar % 2 ? 7 : 0), beat * 1.2, 0.8); break;
    case 'sparse': if (pos === 0) B(lo, beat * 3.5, 0.7); break;
  }
  /* keys */
  const notes = chord.map(c => root + 12 + c);
  const KY = (dur, vol = 1, kind = S.keys) => notes.forEach((m, i) => {
    const f = mf(m), dt = kind === 'bossa' || kind === 'steel' ? i * 0.012 : 0;
    if (kind === 'organ' || kind === 'stride') { v('square', f, t + dt, dur, { vol: 0.012 * vol, lp: 1500, dest: d }); v('sine', f * 2, t + dt, dur, { vol: 0.012 * vol, dest: d }); }
    else if (kind === 'pad' || kind === 'stabs') { v('sawtooth', f, t + dt, dur, { vol: 0.012 * vol, lp: kind === 'stabs' ? 2200 : 900, a: kind === 'pad' ? 0.3 : 0.005, dest: d, send: 0.15 }); v('sawtooth', f, t + dt, dur, { vol: 0.012 * vol, lp: 900, a: kind === 'pad' ? 0.3 : 0.005, detune: 9, dest: d }); }
    else if (kind === 'steel') { v('sine', f * 2, t + dt, dur, { vol: 0.03 * vol, dest: d, send: 0.2 }); v('sine', f * 4.02, t + dt, dur * 0.3, { vol: 0.01 * vol, dest: d }); }
    else if (kind === 'piano') { v('triangle', f, t + dt, dur, { vol: 0.03 * vol, dest: d, send: 0.15 }); v('sine', f * 2, t + dt, dur * 0.4, { vol: 0.01 * vol, dest: d }); }
    else { v('sine', f, t + dt, dur, { vol: 0.03 * vol, dest: d, send: 0.15 }); v('sine', f * 3, t + dt, dur * 0.25, { vol: 0.008 * vol, dest: d }); } // electric piano
  });
  switch (S.keys) {
    case 'comp': if (pos === 6 || pos === 14 || (I > 0.5 && pos === 0)) KY(sd * 1.5); break;
    case 'epiano': if (pos === 0) KY(beat * 1.8); if (pos === 10) KY(beat * 0.8, 0.7); break;
    case 'pad': if (pos === 0) KY(beat * 3.8, 0.9); break;
    case 'piano': if (pos === 6 || pos === 14) KY(sd * 1.6); if (I > 0.5 && pos === 8) KY(sd, 0.7); break;
    case 'organ': if (pos === 0 || pos === 8) KY(beat * 1.8, 0.9); break;
    case 'stride': if (pos === 4 || pos === 12) KY(sd * 1.6); break;
    case 'stabs': if (pos === 0) KY(beat * 3.8, 0.5, 'pad'); if (pos % 4 === 2) KY(sd * 0.9, 0.8); break;
    case 'bossa': if ([0, 3, 6, 10, 12].includes(pos)) KY(sd * 1.4, 0.9, 'piano'); break;
    case 'steel': if (pos % 4 === 2) KY(sd * 1.5); break;
  }
  /* melody: always on for some songs, otherwise once the night gets going */
  const leadAt = S.leadAt ?? 0.5;
  if (I >= leadAt && pos % 2 === 0) {
    const pair = Math.floor(bar / 2) % 4, slot = C.mel[bar % 2][pos / 2];
    if (slot != null) {
      const sc = SC[S.scale];
      let idx = slot + (pair === 2 ? 2 : 0);
      let m = S.key + 24 + sc[idx % sc.length] + 12 * Math.floor(idx / sc.length);
      if (pos === 0) { let best = m, bd = 99; for (const c of chord) for (const o of [0, 12, 24, 36]) { const cm = S.key + deg + c + o; if (Math.abs(cm - m) < bd) { bd = Math.abs(cm - m); best = cm; } } m = best; }
      const dur = sd * 2 * 0.95, f = mf(m);
      switch (S.lead) {
        case 'vibes': v('sine', f, t, dur * 1.8, { vol: 0.06, dest: d, send: 0.3, echo: 0.15 }); v('sine', f * 4, t, dur * 0.3, { vol: 0.012, dest: d }); break;
        case 'clar': v('triangle', f, t, dur, { vol: 0.05, a: 0.03, dest: d, send: 0.2 }); v('square', f, t, dur, { vol: 0.01, a: 0.03, lp: 1600, dest: d }); break;
        case 'organ': v('square', f, t, dur, { vol: 0.02, lp: 2000, dest: d }); v('sine', f * 2, t, dur, { vol: 0.025, dest: d }); break;
        case 'synth': v('square', f, t, dur, { vol: 0.028, lp: 2600, dest: d, echo: 0.35 }); v('sawtooth', f * 1.003, t, dur, { vol: 0.012, lp: 2600, dest: d }); break;
        case 'steel': v('sine', f, t, dur * 1.3, { vol: 0.06, dest: d, send: 0.25 }); v('sine', f * 2, t, dur * 0.6, { vol: 0.03, dest: d }); v('sine', f * 3.01, t, dur * 0.25, { vol: 0.012, dest: d }); break;
      }
    }
  }
  /* a sparkly arpeggio when you're on a roll */
  if (wild && pos % 2 === 1) {
    const ar = chord.map(c => root + 24 + c), m = ar[(pos >> 1) % ar.length] + (bar % 2 ? 12 : 0);
    v('square', mf(m), t, sd * 0.8, { vol: 0.012, lp: 4000, dest: d, echo: 0.3 });
  }
}
/** For tests: the context and the master bus. */
export const _debug = () => ({ ac, master });
