// Machines and oddities: slots, pachinko, High Score Watch, the Dumbwaiter Drop and Lucky Lanes.
import * as juice from '../juice.js';
import * as fx from '../fx.js';
import { scenes, go, sfx } from '../core.js';
import { G, has, curse, rule, chapter, cents, chance, pick, shuffle, rand, addHeat, earn, save } from '../state.js';
import { btn, toast, modal } from '../ui.js';
import { watchers, ensureNight, settle } from '../casino.js';
import { frame, showResult, afterRound, beginRound, endRound, cheatBtn, chooser, venueBg, PEOPLE } from '../table.js';
import { found } from '../meta.js';
import { symbol } from '../art2.js';
import * as P from '../paper.js';

const floorCrew = (extra = []) => watchers([...extra, { name: 'The eye in the sky', x: 820, y: 100, side: -1, spec: PEOPLE.cam }, ...(G.run.chapter === 3 ? [{ name: 'Harlan Pike', x: 140, y: 150, side: 1, spec: PEOPLE.pike, scale: 0.7 }] : [])]);

/* ======================= SLOTS ======================= */
// return to player is about 86%: a 3-of-a-kind pays these multiples of the stake
const MACHINES = [
  { id: 'classic', name: 'Lucky 7s', syms: ['cherry', 'lemon', 'bell', 'bar', 'seven'], col: '#d23c3c' },
  { id: 'sector', name: 'Sector Slots', syms: ['bulwark', 'hive', 'disruptor', 'stalker', 'leviathan'], col: '#1a1440', ref: 'sector' },
  { id: 'gullet', name: 'Gullet Gold', syms: ['meatball', 'mint', 'cherry', 'bell', 'burp'], col: '#3a7a3a', ref: 'gullet' },
  { id: 'bloom', name: 'Bloomlings Bonanza', syms: ['bloom', 'lemon', 'cherry', 'star', 'saint'], col: '#c86a8a' },
  { id: 'gloop', name: 'Gloop Drop', syms: ['Gloop', 'Pebblet', 'Fernling', 'Mothhound', 'Static Cat'], col: '#2a6a5a', ref: 'gloopdrop' },
];
const PAY3 = [4, 12, 22, 50, 1000];
scenes.slots = {
  enter() {
    this.phase = 'bet'; this.m = MACHINES[G.run.chapter === 5 ? 1 : 0]; this.reels = [0, 1, 2]; this.held = -1; this.spinT = [0, 0, 0]; this.free = false;
    this.ws = floorCrew([{ name: 'A change girl', x: 480, y: 150, side: 1, spec: PEOPLE.showgirl, scale: 0.65 }]);
    frame(this, { title: 'Slots' });
    const sel = chooser(this);
    this.pickBtns = MACHINES.map((M, i) => btn(M.name, () => { this.m = M; this.held = -1; this.sync(); if (M.ref) found(M.ref); }, { cls: 'small cream', parent: sel }));
    this.spinBtn = btn('Spin', () => this.spin(), { cls: 'green', parent: this.acts });
    if (has('wrench')) this.kickBtn = btn('Kick it', () => this.spin(true), { cls: 'small red', parent: this.acts });
    this.cheat = cheatBtn(this, 'Coin on a string (hold)', 0.8, { base: 0.1, heat: 6, ok: () => { this.free = true; toast('Next spin is on the house', { cls: 'good' }); this.sync(); }, bust: () => { this.msg = 'The change girl spots your string! +Heat.'; } });
    this.msg = 'Pick a machine and spin. Three of a kind wins.' + (has('gum') ? ' Tap a reel to hold it with gum.' : '');
    this.sync();
  },
  weights() {
    const w = [9, 5, 4, 3, 1];
    if (has('stickers')) w[4] += 1;
    if (G.run.char === 'mae') w[4] += 0.5;
    return w;
  },
  sync() {
    const p = this.phase;
    this.pickBtns.forEach((b, i) => { b.style.display = p === 'bet' ? '' : 'none'; b.classList.toggle('green', MACHINES[i] === this.m); });
    this.spinBtn.style.display = p === 'bet' ? '' : 'none';
    if (this.kickBtn) this.kickBtn.style.display = p === 'bet' ? '' : 'none';
    this.cheat.show(p === 'bet' && !this.free);
    this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet';
  },
  spin(kick = false) {
    if (!beginRound(this, 1, 'slots:' + this.m.id)) return;
    if (this.m.ref) found(this.m.ref);
    if (this.free) { earn(this.stake); this.refund = this.stake; this.free = false; } else this.refund = 0;
    const w = this.weights(), S = w.reduce((a, b) => a + b, 0);
    const roll = () => { let x = Math.random() * S; for (let i = 0; i < 5; i++) if ((x -= w[i]) < 0) return i; return 0; };
    this.target = [0, 1, 2].map(i => i === this.held ? this.reels[i] : roll());
    this.kick = kick;
    if (kick) { addHeat(15); this.target = [roll(), roll(), roll()]; if (chance(0.03)) this.target = [4, 4, 4]; }
    this.phase = 'spin'; this.t = 0; sfx('whoosh'); this.sync();
    // if the first two reels match, the third one takes its time
    const [a, b] = this.target;
    this.tease = a === b;
    this.stopAt = [0.75, 1.15, this.tease ? 1.15 + (a >= 3 ? 2.1 : 1.4) : 1.55].map((x, i) => i === this.held ? 0 : x);
    this.stopped = [false, false, false]; this.tk = 0; this.winT = 0;
    this.msg = kick ? 'You kick the machine. It shudders\u2026' : 'Spinning\u2026';
  },
  stop() {
    const [a, b, c] = this.target, win = a === b && b === c;
    this.reels = this.target; this.phase = 'done'; this.held = -1; this.sync();
    let profit = win ? PAY3[a] : 0;
    if (win && a < 4 && rule().hotslots) profit *= 1.25;
    if (this.kick && win && a === 4) profit = 100;
    if (win && has('jar') && G.run.jar > 0) { const j = G.run.jar * 10; earn(j); toast(`Penny Jar pays out ${cents(j)}!`, { cls: 'good' }); G.run.jar = 0; }
    if (!win && has('jar')) G.run.jar += Math.round(this.stake * 0.01);
    this.msg = win ? (a === 4 ? (this.m.id === 'gullet' ? 'BUUURRRP! JACKPOT!' : 'JACKPOT!') : 'Three of a kind!') : 'No luck.';
    if (this.m.id === 'gloop' && win) this.msg += ' The reels jiggle with joy.';
    // a free spin already gave the stake back; a win would return it again
    if (this.refund && win) G.run.cash -= this.refund;
    if (win) this.winT = 2.5;
    else if (this.tease) juice.nearMiss(480, 300);
    juice.from(480, 320);
    endRound(this, { jackpot: win && a === 4, win, profit, what: `${this.m.name}${win && a === 4 ? ' jackpot' : ''}`, delay: 900, after: () => { this.phase = 'bet'; this.sync(); } });
  },
  update(dt) {
    this.ws.forEach(w => w.update(dt)); this.cheat.check();
    this.winT = Math.max(0, (this.winT || 0) - dt);
    if (this.phase === 'spin') {
      this.t += dt; this.tk += dt;
      const going = [0, 1, 2].filter(i => this.t < this.stopAt[i]).length;
      if (going && this.tk > (this.stopped[1] && this.tease ? 0.09 : 0.055)) { this.tk = 0; sfx('tick', { pitch: 0.7 + (3 - going) * 0.25 + (this.stopped[1] && this.tease ? this.t * 0.15 : 0), vol: 0.7 }); }
      for (let i = 0; i < 3; i++) if (!this.stopped[i] && this.t >= this.stopAt[i]) {
        this.stopped[i] = true;
        if (this.stopAt[i] > 0) { sfx('thud', { pitch: 1 + i * 0.12 }); fx.shake(0.06 + i * 0.03); }
        if (i === 1 && this.tease) { juice.suspense(this.stopAt[2] - this.stopAt[1]); this.msg = this.target[0] === 4 ? 'TWO JACKPOT SYMBOLS\u2026' : 'Two of a kind\u2026'; }
      }
      if (this.t > this.stopAt[2] + 0.25) this.stop();
    }
  },
  down(x, y) {
    if (this.phase !== 'bet' || !has('gum')) return;
    const i = Math.floor((x - 330) / 100);
    if (i >= 0 && i < 3 && y > 250 && y < 390) { this.held = this.held === i ? -1 : i; sfx('tick'); }
  },
  draw(g, t) {
    venueBg(g, t);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 300, 210, 360, 220, this.m.col, 5, 'slotcab' + this.m.id);
    P.text(g, this.m.name, 480, 232, { size: 22, col: '#ffd84a', stroke: P.INK, sw: 4 });
    [0, 1, 2].forEach(i => {
      const x = 330 + i * 100;
      P.rect(g, x, 250, 96, 140, '#fbf8ef', 0, 'reel');
      const spinning = this.phase === 'spin' && this.t < this.stopAt[i] && i !== this.held;
      const hot = (this.phase === 'spin' && i === 2 && this.tease && this.stopped[1] && spinning) || this.winT > 0;
      if (hot) { const pul = 0.5 + 0.5 * Math.sin(t * (this.winT > 0 ? 14 : 22)); g.save(); g.shadowColor = '#ffd84a'; g.shadowBlur = 18 + pul * 16; g.strokeStyle = this.winT > 0 ? '#fff6a0' : '#ffd84a'; g.lineWidth = 5; g.strokeRect(x - 2, 248, 100, 144); g.restore(); }
      if (spinning) { const k = Math.floor(t * 18 + i * 3) % 5; symbol(g, x + 48, 300 + ((t * 600) % 60) - 30, this.m.syms[k], 34); symbol(g, x + 48, 350 + ((t * 600) % 60) - 30, this.m.syms[(k + 1) % 5], 34); }
      else symbol(g, x + 48, 322, this.m.syms[this.phase === 'spin' ? this.target[i] : this.reels[i]], 44);
      if (i === this.held) { P.text(g, 'GUM', x + 48, 380, { size: 14, col: '#e05a9a', stroke: '#fff', sw: 3 }); }
    });
    // pay table
    this.m.syms.forEach((s, i) => { symbol(g, 176, 236 + i * 30, s, 18); P.text(g, `\u00D73 = ${PAY3[i]}:1`, 236, 236 + i * 30, { size: 13, col: '#fff', stroke: P.INK, sw: 3, font: 'Nunito', weight: 900 }); });
    if (has('jar')) P.text(g, `Jar: ${cents(G.run.jar)}`, 720, 250, { size: 15, col: '#fff', stroke: P.INK, sw: 3 });
    P.text(g, this.msg, 480, 194, { size: 20, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= PACHINKO ======================= */
// tuned by simulating the physics: about 86% back on an honest board
const POCKETS = [0.5, 0, 1.5, 0, 3, 0, 1.5, 0, 0.5];
const PINS = (() => { const p = []; for (let r = 0; r < 7; r++) for (let c = 0; c < 9 + (r % 2); c++) p.push([310 + c * 38 - (r % 2) * 19, 230 + r * 24]); return p; })();
scenes.pachinko = {
  enter() {
    this.phase = 'bet'; this.balls = []; this.left = 0; this.won = 0; this.tilt = 0; this.power = 0.5;
    this.ws = floorCrew([{ name: 'The parlor attendant', x: 140, y: 150, side: 1, spec: PEOPLE.showgirl, scale: 0.65 }]);
    frame(this, { title: 'Pachinko' });
    this.goBtn = btn('Buy 5 balls', () => this.start(), { cls: 'green', parent: this.acts });
    this.cheat = cheatBtn(this, 'Tilt the machine (hold)', 0.6, { base: 0.12, heat: 6, ok: () => { this.tilt = 3; toast('Tilted toward the jackpot!', { cls: 'good', ms: 900 }); }, bust: () => { this.balls = []; this.left = 0; this.tiltLock = true; } });
    this.msg = 'Each ball is a fifth of your bet. The middle pocket pays 3\u00D7.';
    this.sync();
  },
  sync() { const p = this.phase; this.goBtn.style.display = p === 'bet' ? '' : 'none'; this.cheat.show(p === 'play'); this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet'; },
  start() {
    if (!beginRound(this, 1, 'pachinko')) return;
    this.left = 5; this.won = 0; this.tiltLock = false; this.phase = 'play'; this.sync(); this.launch();
    this.msg = 'Launching\u2026';
  },
  launch() { if (this.left <= 0) return; this.left--; this.balls.push({ x: 480 + rand(-60, 60), y: 205, vx: rand(-40, 40), vy: 0 }); sfx('tick'); },
  update(dt) {
    this.ws.forEach(w => w.update(dt)); this.cheat.check();
    if (this.phase !== 'play') return;
    this.tilt = Math.max(0, this.tilt - dt); this.clock = (this.clock || 0) + dt;
    for (const b of this.balls) {
      b.vy += 600 * dt;
      if (this.tilt > 0) b.vx += (480 - b.x) * 3 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      for (const [px, py] of PINS) { const dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy); if (d < 9 && d > 0) { const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny; if (dot < 0) { b.vx -= 1.6 * dot * nx; b.vy -= 1.6 * dot * ny; b.vx += rand(-20, 20); if (!b.pt || b.pt < this.clock - 0.04) { b.pt = this.clock; sfx('ping', { pitch: 1.6 - (py - 230) / 400, vol: 0.35 }); } } b.x = px + nx * 9; b.y = py + ny * 9; } }
      if (b.x < 300) { b.x = 300; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > 660) { b.x = 660; b.vx = -Math.abs(b.vx) * 0.6; }
      if (b.y > 410 && !b.done) { b.done = true; const k = Math.max(0, Math.min(8, Math.floor((b.x - 300) / 40))); const m = POCKETS[k]; this.won += m; if (m) { sfx(m >= 3 ? 'streak' : 'coin'); fx.burst(320 + k * 40, 415, { kind: 'spark', n: m >= 3 ? 16 : 6 }); fx.text(320 + k * 40, 390, `${m}\u00D7`, { col: m >= 3 ? '#ff5ab0' : '#ffd84a', size: m >= 3 ? 40 : 26 }); if (m >= 3) fx.shake(0.15); } else sfx('tick', { pitch: 0.6 }); this.msg = m ? `${m}\u00D7!` : 'Nothing.'; }
    }
    this.balls = this.balls.filter(b => !b.done);
    if (!this.balls.length) {
      if (this.left > 0) this.launch();
      else {
        this.phase = 'done'; this.sync();
        const ret = this.tiltLock ? 0 : this.won / 5; // fraction of the stake returned
        this.msg = this.tiltLock ? 'TILT! The machine locks. You lose the balls.' : `You get back ${Math.round(ret * 100)}% of your bet.`;
        endRound(this, { win: ret > 0, push: ret === 1, profit: ret - 1, what: 'Pachinko', after: () => { this.phase = 'bet'; this.sync(); } });
      }
    }
  },
  draw(g, t) {
    venueBg(g, t);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 290, 200, 380, 230, '#f4f0e0', 5, 'pboard');
    for (const [x, y] of PINS) { g.fillStyle = '#9aa4ae'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    POCKETS.forEach((m, i) => { P.rect(g, 302 + i * 40, 410, 36, 18, m >= 3 ? '#ffd84a' : m ? '#5bbf6a' : '#c8c0b0', 0, 'ppk'); P.text(g, m ? `${m}\u00D7` : '\u2013', 320 + i * 40, 419, { size: 11, font: 'Nunito', weight: 900 }); });
    for (const b of this.balls) P.oval(g, b.x, b.y, 6, 6, '#c8ccd4', 1, 'pball');
    if (this.tilt > 0) P.text(g, 'TILT \u2192\u2190', 480, 444 - 30, { size: 14, col: '#d23c3c' });
    P.text(g, `Balls left: ${this.left}`, 760, 300, { size: 18, col: '#fff', stroke: P.INK, sw: 4 });
    P.text(g, this.msg, 480, 186, { size: 20, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= HIGH SCORE WATCH (the Neon Bastion cabinet) ======================= */
scenes.arcade = {
  enter() {
    this.phase = 'bet'; this.score = 0; this.hi = 0; this.lives = 3; this.side = null; found('cabinet');
    this.ws = floorCrew([{ name: 'The kid\u2019s mom', x: 140, y: 150, side: 1, spec: PEOPLE.gran2, scale: 0.65 }]);
    frame(this, { title: 'High Score Watch' });
    this.yes = btn('He beats it (13:10)', () => this.start('yes'), { cls: 'green small', parent: this.acts });
    this.no = btn('He doesn\u2019t (9:20)', () => this.start('no'), { cls: 'small cream', parent: this.acts });
    this.cheat = cheatBtn(this, 'Bump his elbow (hold)', 0.7, { base: 0.12, heat: 7, ok: () => { this.lives = Math.max(0, this.lives - 1); toast('He loses a life!', { cls: 'good', ms: 800 }); }, bust: () => { this.voided = true; this.msg = 'His mom saw that. Your bet is void.'; } });
    this.newHi();
    this.msg = 'A kid is playing Neon Bastion. Will he beat the high score?';
    this.sync();
  },
  newHi() { this.hi = Math.round(rand(25, 65)) * 1000; }, // he beats it about 38% of the time
  sync() { const p = this.phase; [this.yes, this.no].forEach(b => b.style.display = p === 'bet' ? '' : 'none'); this.cheat.show(p === 'play'); this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet'; },
  start(side) {
    if (!beginRound(this, 1, 'arcade')) return;
    this.side = side; this.score = 0; this.lives = 3; this.voided = false; this.phase = 'play'; this.t = 0; this.sync();
    this.skill = rand(0.75, 1.25);
  },
  update(dt) {
    this.ws.forEach(w => w.update(dt)); this.cheat.check();
    if (this.phase !== 'play') return;
    this.t += dt;
    this.score += dt * 3000 * this.skill * rand(0.5, 1.5);
    if (chance(dt * 0.22)) { this.lives--; sfx('lose'); }
    if (this.score >= this.hi || this.lives <= 0) {
      const beat = this.score >= this.hi;
      this.phase = 'done'; this.sync();
      this.msg = beat ? 'NEW HIGH SCORE! The kid screams.' : 'GAME OVER. Sector 9 got him.';
      const win = !this.voided && ((beat && this.side === 'yes') || (!beat && this.side === 'no'));
      endRound(this, { win, profit: this.side === 'yes' ? 1.3 : 0.45, what: 'High Score Watch', after: () => { this.newHi(); this.phase = 'bet'; this.sync(); } });
    }
  },
  draw(g, t) {
    venueBg(g, t);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 360, 200, 240, 240, '#1a1440', 5, 'cab'); P.rect(g, 380, 230, 200, 130, '#000', 0, 'cabscr');
    P.text(g, 'NEON BASTION', 480, 216, { size: 18, col: '#00d0ff' });
    for (let i = 0; i < 6; i++) { const x = 400 + ((t * 80 + i * 37) % 160), y = 250 + (i * 19) % 90; P.rect(g, x, y, 8, 8, ['#ff5ab0', '#ffd23a', '#2ad0ff'][i % 3], 0, 'en'); }
    P.rect(g, 470, 330, 20, 20, '#5affb0', 0, 'tower');
    P.text(g, `${Math.floor(this.score)}`, 420, 372, { size: 14, col: '#fff', font: 'Nunito', weight: 900 });
    P.text(g, `HI ${this.hi}`, 540, 372, { size: 14, col: '#ffd84a', font: 'Nunito', weight: 900 });
    P.text(g, '\u2665'.repeat(Math.max(0, this.lives)), 480, 392, { size: 16, col: '#ff5ab0' });
    P.person(g, 650, 450, { tag: 'kid', coat: '#3e7bd8', scale: 0.7, hair: '#2a1a10', dir: -1, arm: -1.4 + Math.sin(t * 20) * 0.2 });
    P.text(g, this.msg, 480, 186, { size: 20, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= DUMBWAITER DROP ======================= */
const DW = [1.12, 1.3, 1.5, 1.75, 2.0, 2.3];
scenes.dumbwaiter = {
  enter() {
    this.phase = 'bet'; this.floor = 0; this.snap = 0.15;
    this.ws = floorCrew([{ name: 'The galley cook', x: 140, y: 150, side: 1, spec: PEOPLE.barkeep, scale: 0.7 }]);
    frame(this, { title: 'Dumbwaiter Drop' });
    this.goBtn = btn('Ride it', () => this.start(), { cls: 'green', parent: this.acts });
    this.downBtn = btn('Down a deck', () => this.down1(), { cls: 'green small', parent: this.acts });
    this.cashBtn = btn('Cash out', () => this.cash(), { cls: 'small', parent: this.acts });
    this.cheat = cheatBtn(this, 'Grease the pulley (hold)', 0.8, { base: 0.1, heat: 6, ok: () => { this.snap = 0.075; toast('Smooth as butter', { cls: 'good' }); }, bust: () => { this.snap = 1; } });
    this.msg = 'Your bet rides the galley dumbwaiter down the decks. Each deck pays more. The rope might snap.';
    this.sync();
  },
  sync() { const p = this.phase; this.goBtn.style.display = p === 'bet' ? '' : 'none'; this.downBtn.style.display = p === 'ride' && this.floor < DW.length ? '' : 'none'; this.cashBtn.style.display = p === 'ride' && this.floor > 0 ? '' : 'none'; this.cheat.show(p === 'ride' && this.snap === 0.15); this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet'; },
  start() { if (!beginRound(this, 1, 'dumbwaiter')) return; this.floor = 0; this.snap = 0.15; this.phase = 'ride'; this.sync(); this.down1(); },
  down1() {
    if (chance(this.snap)) { this.phase = 'done'; this.sync(); sfx('thud', { pitch: 0.5 }); fx.shake(0.5); fx.text(480, 240, 'SNAP!', { col: '#ff6b5a', size: 64, wob: 0.1 }); this.msg = 'SNAP! Your bet crashes into the bilge.'; endRound(this, { win: false, what: 'The Dumbwaiter Drop', after: () => { this.phase = 'bet'; this.sync(); } }); return; }
    this.floor++; sfx('thud', { pitch: 0.7 + this.floor * 0.08 }); sfx('tension', { pitch: 1 + this.floor * 0.35, at: 0.1 }); fx.shake(0.04 * this.floor);
    fx.text(600, 210 + this.floor * 36, `${DW[this.floor - 1]}\u00D7`, { col: '#ffd84a', size: 26 + this.floor * 4, life: 0.8 });
    this.msg = `Deck ${this.floor}: worth ${DW[this.floor - 1]}\u00D7 your bet.${this.floor < DW.length ? ' Keep going?' : ' The bottom!'}`;
    if (this.floor >= DW.length) { this.cash(); return; }
    this.sync();
  },
  cash() { this.phase = 'done'; this.sync(); const m = DW[this.floor - 1]; endRound(this, { win: true, profit: m - 1, what: 'The Dumbwaiter Drop', after: () => { this.phase = 'bet'; this.sync(); } }); },
  update(dt) { this.ws.forEach(w => w.update(dt)); this.cheat.check(); },
  draw(g, t) {
    venueBg(g, t);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 420, 196, 120, 240, '#3a2a1a', 4, 'shaft');
    for (let k = 0; k <= DW.length; k++) { P.rect(g, 400, 210 + k * 36, 160, 3, '#c9a85a', 0, 'deck'); if (k) P.text(g, `${DW[k - 1]}\u00D7`, 600, 210 + k * 36, { size: 14, col: '#ffd84a', stroke: P.INK, sw: 3 }); }
    g.strokeStyle = '#d8c090'; g.lineWidth = 2; g.beginPath(); g.moveTo(480, 196); g.lineTo(480, 200 + this.floor * 36); g.stroke();
    P.rect(g, 450, 200 + this.floor * 36, 60, 32, '#8a5a2a', 3, 'dwbox'); P.oval(g, 480, 210 + this.floor * 36, 10, 6, '#ffd84a', 1, 'dwcoin');
    P.text(g, this.msg, 480, 180, { size: 18, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= LUCKY LANES ======================= */
const BOWLERS = ['Big Lou', 'Sheila', 'Dutch', 'Rhonda', 'Pins McGee', 'Gutterball Gary'];
scenes.lanes = {
  enter() {
    this.phase = 'bet'; this.pick = null;
    this.ws = watchers([{ name: 'The lane attendant', x: 140, y: 150, side: 1, spec: PEOPLE.manager, scale: 0.7 }, { name: 'A league bowler', x: 820, y: 155, side: -1, spec: PEOPLE.coop, scale: 0.7 }]);
    frame(this, { title: 'Lucky Lanes' });
    this.goBtn = btn('Bowl!', () => this.start(), { cls: 'green', parent: this.acts });
    this.cheat = cheatBtn(this, 'Wax a rival\u2019s lane (hold)', 0.9, { base: 0.1, heat: 6, ok: () => this.wax(), bust: () => { this.voided = true; this.msg = 'The attendant catches you with the wax. Your bet is void.'; } });
    this.setup(); this.sync();
  },
  setup() {
    this.b = shuffle(BOWLERS.slice()).slice(0, 3).map(n => ({ n, form: rand(5, 8.5), score: 0, frame: 0, waxed: 0 }));
    // odds from a quick simulation
    const wins = [0, 0, 0];
    for (let k = 0; k < 500; k++) { const s = this.b.map(b => { let t = 0; for (let f = 0; f < 5; f++) t += Math.min(10, Math.max(0, Math.round(b.form + rand(-4, 3.5)))); return t; }); wins[s.indexOf(Math.max(...s))]++; }
    this.b.forEach((b, i) => { b.p = Math.max(0.02, wins[i] / 500); b.odds = Math.min(20, Math.max(0.5, Math.round((0.87 / b.p - 1) * 2) / 2)); });
    this.pick = null; this.voided = false; this.msg = 'Three bowlers, five frames. Tap a bowler to back them.';
  },
  sync() { const p = this.phase; this.goBtn.style.display = p === 'bet' ? '' : 'none'; this.cheat.show(p === 'bowl'); this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet'; },
  start() {
    if (this.pick == null) { toast('Tap a bowler first', { cls: 'warn' }); return; }
    if (!beginRound(this, 1, 'lanes')) return;
    this.phase = 'bowl'; this.t = 0; this.sync();
  },
  wax() { const rivals = this.b.filter((b, i) => i !== this.pick).sort((a, b) => b.score - a.score); rivals[0].waxed = 2; toast(`${rivals[0].n}\u2019s lane is slick!`, { cls: 'good' }); },
  update(dt) {
    this.ws.forEach(w => w.update(dt)); this.cheat.check();
    if (this.phase !== 'bowl') return;
    this.t += dt;
    if (this.t > 0.9) {
      this.t = 0;
      this.b.forEach(b => { if (b.frame < 5) { let pins = Math.min(10, Math.max(0, Math.round(b.form + rand(-4, 3.5)))); if (b.waxed > 0) { pins = Math.max(0, pins - 5); b.waxed--; } b.score += pins; b.last = pins; b.frame++; } });
      this.b.forEach((b, i) => { if (b.last === 10) { fx.text(285 + i * 190, 290, 'STRIKE!', { col: i === this.pick ? '#ffd84a' : '#fff', size: 30, life: 0.8 }); if (i === this.pick) sfx('streak'); } });
      sfx('hit');
      if (this.b.every(b => b.frame >= 5)) {
        const top = Math.max(...this.b.map(b => b.score)), w = this.b.findIndex(b => b.score === top);
        this.phase = 'done'; this.sync();
        this.msg = `${this.b[w].n} wins with ${top}!`;
        endRound(this, { win: !this.voided && w === this.pick, profit: this.b[this.pick].odds, what: `Lucky Lanes (${this.b[this.pick].n})`, after: () => { this.setup(); this.phase = 'bet'; this.sync(); } });
      }
    }
  },
  down(x, y) { if (this.phase !== 'bet') return; const i = Math.floor((x - 200) / 190); if (i >= 0 && i < 3 && y > 220 && y < 430) { this.pick = i; sfx('tick'); this.msg = `Backing ${this.b[i].n} at ${this.b[i].odds}:1.`; } },
  draw(g, t) {
    venueBg(g, t, 'bingo');
    this.ws.forEach(w => w.draw(g));
    this.b.forEach((b, i) => {
      const x = 200 + i * 190;
      P.rect(g, x, 220, 170, 210, i === this.pick ? '#e8c080' : '#d8b070', 4, 'lane');
      for (let k = 0; k < 10; k++) { const row = k < 4 ? 0 : k < 7 ? 1 : k < 9 ? 2 : 3, col = k - [0, 4, 7, 9][row]; P.oval(g, x + 85 - (3 - row) * 9 + col * 18 - (3 - row) * 0, 240 + row * 12, 5, 7, k < (b.last || 0) && this.phase === 'bowl' ? '#b8a890' : '#fbf8ef', 1, 'pin'); }
      if (this.phase === 'bowl') P.oval(g, x + 85, 400 - (this.t / 0.9) * 140, 10, 10, '#2c2c36', 1, 'bball');
      P.text(g, b.n, x + 85, 330, { size: 16, col: P.INK, font: 'Nunito', weight: 900 });
      P.text(g, `${b.odds}:1${has('form') ? ` (${Math.round(b.p * 100)}%)` : ''}`, x + 85, 352, { size: 14, col: '#7a3a1a', font: 'Nunito', weight: 900 });
      P.text(g, `${b.score}`, x + 85, 380, { size: 22 });
      if (b.waxed) P.text(g, 'slick!', x + 85, 410, { size: 14, col: '#3e7bd8' });
    });
    P.text(g, this.msg, 480, 196, { size: 20, col: '#fff', stroke: P.INK, sw: 5 });
  },
};
