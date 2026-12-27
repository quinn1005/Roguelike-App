// Table games: roulette, craps, the Big Wheel, keno, bingo and scratch-offs.
import * as juice from '../juice.js';
import * as fx from '../fx.js';
import { scenes, go, sfx } from '../core.js';
import { G, has, curse, rule, omen, chapter, cents, chance, pick, shuffle, rand, addHeat, save } from '../state.js';
import { btn, toast, modal, hotspot } from '../ui.js';
import { watchers, ensureNight, caught, settle } from '../casino.js';
import { frame, showResult, afterRound, beginRound, endRound, cheatBtn, chooser, bossVictory, vaultDone, venueBg, PEOPLE } from '../table.js';
import { found } from '../meta.js';
import { chip } from '../art2.js';
import * as P from '../paper.js';

const pitCrew = () => G.run.chapter >= 3 ? [{ name: 'Harlan Pike', x: 140, y: 150, side: 1, spec: PEOPLE.pike, scale: 0.7 }, { name: 'The eye in the sky', x: 820, y: 100, side: -1, spec: PEOPLE.cam }] : [{ name: 'The eye in the sky', x: 820, y: 100, side: -1, spec: PEOPLE.cam }];

/* ======================= ROULETTE ======================= */
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const colour = n => n === 'G' ? '#f2c94c' : n === 0 || n === '00' ? '#2a8a3a' : RED.has(n) ? '#c8302a' : '#1a1a1a';
const OUTSIDE = [['low', '1-18', 1], ['even', 'EVEN', 1], ['red', 'RED', 1], ['black', 'BLACK', 1], ['odd', 'ODD', 1], ['high', '19-36', 1], ['d1', '1st 12', 2], ['d2', '2nd 12', 2], ['d3', '3rd 12', 2]];
function rwins(bet, n) {
  if (typeof n !== 'number' || n === 0) return false;
  switch (bet) {
    case 'low': return n <= 18; case 'high': return n >= 19; case 'even': return n % 2 === 0; case 'odd': return n % 2 === 1;
    case 'red': return RED.has(n); case 'black': return !RED.has(n);
    case 'd1': return n <= 12; case 'd2': return n > 12 && n <= 24; case 'd3': return n > 24;
    default: return bet === n;
  }
}
scenes.roulette = {
  enter() {
    this.phase = 'bet'; this.bet = 'red'; this.res = null; this.angle = 0; this.ball = 0;
    this.wheel = ORDER.slice(); if (rule().doublezero) this.wheel.splice(19, 0, '00'); if (has('goldpocket')) this.wheel.splice(9, 0, 'G');
    this.ws = watchers([{ name: 'The croupier', x: 480, y: 140, side: 1, spec: PEOPLE.croupier, scale: 0.7 }, ...pitCrew()]);
    frame(this, { title: 'Roulette' });
    this.spinBtn = btn('Spin', () => this.spin(), { cls: 'green', parent: this.acts });
    this.cheat = cheatBtn(this, 'Slide your chip (hold)', 0.7, { base: 0.13, heat: 9, ok: () => this.pastPost(), bust: () => { this.moved = false; this.msg = 'Caught past-posting! Bet forfeited.'; this.pay(false); } });
    if (has('magnet')) this.magBtn = btn('Magnet nudge', () => this.nudge(), { cls: 'small blue', parent: this.acts });
    this.msg = 'Tap the board to place your bet, then spin.';
    this.sync();
  },
  sync() {
    const p = this.phase;
    this.spinBtn.style.display = p === 'bet' ? '' : 'none';
    this.cheat.show(p === 'landed');
    if (this.magBtn) this.magBtn.style.display = p === 'landed' && !ensureNight().magnetUsed ? '' : 'none';
    this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet';
  },
  spin() {
    if (!beginRound(this, 1, 'roulette')) return;
    this.idx = Math.floor(Math.random() * this.wheel.length);
    this.phase = 'spin'; this.t = 0; this.moved = false; sfx('roll'); this.sync();
    this.msg = 'No more bets!';
  },
  landed() {
    this.phase = 'landed'; this.n = this.wheel[this.idx]; this.sync();
    this.msg = `${this.n === 'G' ? 'The GOLD pocket!' : this.n}. ${this.won() ? 'Winner!' : ''}`;
    this.timer = setTimeout(() => this.pay(), 2200);
  },
  won() { return this.n === 'G' || rwins(this.bet, this.n); },
  nudge() {
    const n = ensureNight(); if (n.magnetUsed) return; n.magnetUsed = true; addHeat(12);
    const L = this.wheel.length, a = (this.idx + 1) % L, b = (this.idx - 1 + L) % L;
    this.idx = rwins(this.bet, this.wheel[a]) || this.wheel[a] === 'G' ? a : b; this.n = this.wheel[this.idx];
    sfx('tick'); this.msg = `The ball hops to ${this.n}!`; this.sync();
  },
  pastPost() {
    // slide your chip to a winning spot of the same kind
    const n = this.n; if (typeof n !== 'number' || n === 0) { toast('Nowhere to slide to', { ms: 900 }); return; }
    const swap = { low: 'high', high: 'low', even: 'odd', odd: 'even', red: 'black', black: 'red' };
    if (swap[this.bet]) this.bet = rwins(this.bet, n) ? this.bet : swap[this.bet];
    else if (/^d/.test(this.bet)) this.bet = n <= 12 ? 'd1' : n <= 24 ? 'd2' : 'd3';
    else if (Math.abs(this.bet - n) <= 3) this.bet = n;
    else { toast('Too far to slide', { ms: 900 }); return; }
    this.moved = true; this.msg = 'Your chip is now on a winner\u2026'; sfx('tick');
  },
  pay(forceWin) {
    clearTimeout(this.timer);
    if (this.phase !== 'landed') return;
    this.phase = 'done'; this.sync();
    const win = forceWin === false ? false : this.won();
    let profit = 1;
    if (this.n === 'G') profit = 5;
    else if (typeof this.bet === 'number') profit = this.bet === G.run.luckyNum && has('tattoo') ? 40 : 35;
    else if (/^d/.test(this.bet)) profit = 2;
    else if (this.bet === 'red' && has('hymn') && G.run.totalDay % 7 === 0) profit = 2;
    endRound(this, { win, profit, what: `Roulette (${this.n})`, after: () => { this.phase = 'bet'; this.msg = 'Place your bet.'; this.sync(); } });
  },
  update(dt) {
    this.ws.forEach(w => w.update(dt)); this.cheat.check();
    if (this.phase === 'spin') {
      this.t += dt;
      const L = this.wheel.length, target = -this.idx / L * Math.PI * 2;
      const u = Math.min(1, this.t / 3), e = 1 - Math.pow(1 - u, 3);
      this.angle = target + (1 - e) * 14; this.ball = -(1 - e) * 22;
      const pk = Math.floor((this.ball - this.angle) / (Math.PI * 2 / L));
      if (pk !== this.pk && u > 0.25) { this.pk = pk; sfx('tick', { pitch: 1.4 - u * 0.5, vol: 0.4 + u * 0.6 }); }
      if (u > 0.82 && !this.sus) { this.sus = true; juice.suspense(0.6); }
      if (u >= 1) { this.sus = false; sfx('thud', { pitch: 1.6 }); fx.shake(0.1); this.landed(); }
    }
  },
  down(x, y) {
    if (this.phase !== 'bet') return;
    if (y >= 250 && y < 340 && x >= 330 && x < 870) { const col = Math.floor((x - 330) / 45), row = Math.floor((y - 250) / 30); this.bet = col * 3 + (3 - row); sfx('tick'); this.msg = `Straight up on ${this.bet}: pays ${this.bet === G.run.luckyNum && has('tattoo') ? 40 : 35}:1.`; return; }
    if (y >= 250 && y < 340 && x >= 290 && x < 330) { this.bet = 0; this.msg = 'Straight up on 0: pays 35:1.'; return; }
    if (y >= 345 && y < 425 && x >= 330 && x < 870) {
      const i = y < 385 ? Math.floor((x - 330) / 90) : 6 + Math.floor((x - 330) / 180);
      const o = OUTSIDE[i]; if (o) { this.bet = o[0]; sfx('tick'); this.msg = `${o[1]}: pays ${o[2]}:1.`; }
    }
  },
  draw(g, t) {
    venueBg(g, t);
    this.ws.forEach(w => w.draw(g));
    // the wheel
    const L = this.wheel.length, cx = 160, cy = 305, R = 84;
    P.oval(g, cx, cy, R + 14, R + 14, '#6a3a1a', 4, 'rwrim');
    for (let i = 0; i < L; i++) {
      const a0 = this.angle + i / L * Math.PI * 2 - Math.PI / 2, a1 = a0 + Math.PI * 2 / L;
      g.fillStyle = colour(this.wheel[i]); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a1); g.closePath(); g.fill();
      if (L < 45) { g.save(); g.translate(cx + Math.cos(a0 + Math.PI / L) * (R - 12), cy + Math.sin(a0 + Math.PI / L) * (R - 12)); g.rotate(a0 + Math.PI / L + Math.PI / 2); P.text(g, String(this.wheel[i] === 'G' ? '$' : this.wheel[i]), 0, 0, { size: 9, col: '#fff', font: 'Nunito', weight: 900 }); g.restore(); }
    }
    P.oval(g, cx, cy, 44, 44, '#8a5a2a', 2, 'rwhub');
    const ba = this.phase === 'spin' ? this.ball - Math.PI / 2 : -Math.PI / 2 + Math.PI / L;
    P.oval(g, cx + Math.cos(ba) * (R - 22), cy + Math.sin(ba) * (R - 22), 6, 6, '#fff', 1, 'rball');
    // the board
    P.rect(g, 280, 240, 600, 190, '#1f6a3a', 4, 'rboard');
    P.rect(g, 290, 250, 38, 88, colour(0), 0, 'rz'); P.text(g, '0', 309, 294, { size: 16, col: '#fff' });
    for (let n = 1; n <= 36; n++) {
      const col = Math.floor((n - 1) / 3), row = 2 - (n - 1) % 3, x = 330 + col * 45, y = 250 + row * 30;
      P.rect(g, x, y, 43, 28, colour(n), 0, 'rc');
      P.text(g, String(n), x + 21, y + 14, { size: 14, col: '#fff', font: 'Nunito', weight: 900 });
      if (n === G.run.luckyNum && has('tattoo')) P.text(g, '\u2665', x + 36, y + 6, { size: 10, col: '#ffd84a' });
    }
    OUTSIDE.forEach(([id, label], i) => { const big = i >= 6, x = big ? 330 + (i - 6) * 180 : 330 + i * 90, y = big ? 388 : 346, w = big ? 178 : 88; P.rect(g, x, y, w, 36, id === 'red' ? '#c8302a' : id === 'black' ? '#1a1a1a' : '#2a7a4a', 0, 'ro' + w); P.text(g, label, x + w / 2, y + 18, { size: 14, col: '#fff', font: 'Nunito', weight: 900 }); });
    // your chip
    let bx, by;
    if (typeof this.bet === 'number') { if (this.bet === 0) { bx = 309; by = 294; } else { const col = Math.floor((this.bet - 1) / 3), row = 2 - (this.bet - 1) % 3; bx = 352 + col * 45; by = 264 + row * 30; } }
    else { const i = OUTSIDE.findIndex(o => o[0] === this.bet); const big = i >= 6; bx = big ? 420 + (i - 6) * 180 : 375 + i * 90; by = big ? 406 : 364; }
    chip(g, bx, by, this.moved ? '#ff9e3d' : '#3e7bd8');
    P.text(g, this.msg, 560, 214, { size: 20, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= CRAPS ======================= */
const CRAPS_BETS = [['pass', 'Pass line'], ['dont', 'Don\u2019t pass'], ['field', 'Field'], ['seven', 'Any 7 (4:1)']];
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
export function die(g, x, y, v, rot = 0, col = '#fbf8ef') {
  g.save(); g.translate(x, y); g.rotate(rot); P.rect(g, -24, -24, 48, 48, col, 4, 'die48');
  g.fillStyle = P.INK; for (const [px, py] of PIPS[v]) { g.beginPath(); g.arc(px * 12, py * 12, 4.5, 0, 7); g.fill(); }
  g.restore();
}
scenes.craps = {
  enter() {
    this.phase = 'bet'; this.kind = 'pass'; this.point = null; this.dice = [3, 4]; this.control = 0; this.bar = 0;
    this.ws = watchers([{ name: 'The stickman', x: 480, y: 140, side: 1, spec: PEOPLE.dealer, scale: 0.7 }, ...pitCrew()]);
    frame(this, { title: 'Craps' });
    const sel = chooser(this);
    this.kindBtns = CRAPS_BETS.map(([k, label]) => btn(label, () => { this.kind = k; this.kindBtns.forEach((b, i) => { b.classList.toggle('green', CRAPS_BETS[i][0] === k); b.classList.toggle('cream', CRAPS_BETS[i][0] !== k); }); this.hint(); }, { cls: 'small' + (k === 'pass' ? ' green' : ' cream'), parent: sel }));
    this.rollBtn = btn('Roll', () => this.roll(), { cls: 'green', parent: this.acts });
    this.cheat = cheatBtn(this, 'Set the dice (hold)', 1.0, { base: has('loaded') ? 0.08 : 0.12, heat: 6, ok: () => { this.control = has('loaded') ? 2 : 1; toast('Dice set. Throw when the bar is in the green!', { cls: 'good', ms: 1400 }); this.sync(); }, bust: () => { this.control = 0; this.busted(); } });
    this.hint(); this.sync();
  },
  hint() { this.msg = { pass: 'Pass line: 7 or 11 wins on the come-out, 2, 3 or 12 loses. Then hit your point before a 7.', dont: 'Don\u2019t pass: the opposite. 2 or 3 wins, 7 or 11 loses (12 is a push).', field: 'Field, one roll: 3, 4, 9, 10, 11 pay 1:1. 2 pays 2:1. 12 pays 3:1.', seven: 'Any 7, one roll: pays 4:1.' }[this.kind]; },
  sync() {
    const p = this.phase;
    this.kindBtns.forEach(b => b.style.display = p === 'bet' && !this.point ? '' : 'none');
    this.rollBtn.disabled = p === 'rolling';
    this.rollBtn.textContent = this.point ? `Roll for ${this.point}` : 'Roll';
    this.cheat.show(p !== 'rolling' && !this.control);
    this.bp.el.style.visibility = this.point || p === 'rolling' ? 'hidden' : ''; this.back.disabled = !!this.point || p === 'rolling';
  },
  busted() { if (this.point) { this.point = null; this.res = settle(this.stake, false, 0, 'Caught setting dice'); showResult(this.res); } this.phase = 'bet'; this.sync(); setTimeout(() => afterRound(this), 900); },
  want() {
    // what a set throw aims for
    if (this.kind === 'seven') return 7; if (this.kind === 'field') return 12;
    if (this.kind === 'dont') return this.point ? 7 : 3;
    return this.point || 7;
  },
  roll() {
    if (!this.point) { if (!beginRound(this, 1, 'craps')) return; }
    const d6 = () => 1 + Math.floor(Math.random() * 6);
    let a = d6(), b = d6();
    if (this.control > 0) {
      this.control--;
      const inZone = Math.abs(this.bar - 0.5) < 0.12;
      if (inZone) { const w = this.want(); const pairs = []; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === w) pairs.push([i, j]); [a, b] = pick(pairs); toast('Perfect throw!', { cls: 'good', ms: 800 }); }
      else toast('The throw got away from you', { cls: 'warn', ms: 800 });
    }
    if (!this.point && omen().seven && chance(0.1)) [a, b] = [3, 4];
    if (!this.point && this.kind === 'pass' && [2, 3, 12].includes(a + b) && has('chewed')) { toast('Chewed Die: roll again!', { cls: 'warn', ms: 900 }); a = d6(); b = d6(); }
    this.next = [a, b]; this.phase = 'rolling'; this.t = 0; sfx('roll'); this.sync();
  },
  land() {
    sfx('thud', { pitch: 1.4 }); sfx('thud', { pitch: 1.7, at: 0.07, vol: 0.6 }); fx.shake(0.1);
    const [a, b] = this.next, s = a + b; this.dice = this.next; this.phase = 'bet';
    let done = null, profit = 1, push = false;
    if (s === 2 && has('snake')) { done = true; profit = 30; }
    else if (this.kind === 'seven') { done = s === 7; profit = 4; }
    else if (this.kind === 'field') { done = [2, 3, 4, 9, 10, 11, 12].includes(s); profit = s === 2 ? 2 : s === 12 ? 3 : 1; }
    else if (!this.point) {
      if ([7, 11].includes(s)) done = this.kind === 'pass';
      else if ([2, 3].includes(s)) done = this.kind === 'dont';
      else if (s === 12) { if (this.kind === 'pass') done = false; else { done = false; push = true; } }
      else { this.point = s; this.msg = `The point is ${s}.`; }
    } else if (s === this.point) done = this.kind === 'pass';
    else if (s === 7) done = this.kind === 'dont';
    else this.msg = `${s}. The point is still ${this.point}.`;
    if (done !== null) {
      this.point = null;
      if (!done && !push && curse('snake')) { G.run.cash = Math.max(0, G.run.cash - this.stake); toast('Snake Eyes Charm: double loss', { cls: 'warn' }); }
      this.msg = `${s}. ${push ? 'Push.' : done ? 'Winner!' : 'You lose.'}`;
      const res = settle(this.stake, done || push, push ? 0 : profit, `Craps (${s})`); showResult(res);
      if (afterRound(this)) return;
    }
    this.sync();
  },
  update(dt) {
    this.ws.forEach(w => w.update(dt)); this.cheat.check();
    this.bar = (Math.sin(performance.now() / 1000 * 2.6) + 1) / 2;
    if (this.phase === 'rolling') { this.t += dt; if (this.t > 0.9) this.land(); }
  },
  draw(g, t) {
    venueBg(g, t);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 140, 240, 680, 190, '#1f6a3a', 5, 'crtab'); P.rect(g, 150, 250, 660, 4, '#fff', 0, 'crline');
    P.text(g, 'PASS LINE', 260, 410, { size: 16, col: 'rgba(255,255,255,.6)' }); P.text(g, 'FIELD 2\u00B73\u00B74\u00B79\u00B710\u00B711\u00B712', 560, 410, { size: 14, col: 'rgba(255,255,255,.6)' });
    const rolling = this.phase === 'rolling';
    [0, 1].forEach(i => {
      const v = rolling ? 1 + Math.floor((t * 20 + i * 3) % 6) : this.dice[i];
      const x = rolling ? 300 + this.t * 320 + i * 60 : 440 + i * 90, y = rolling ? 340 - Math.abs(Math.sin(this.t * 12 + i)) * 50 : 335;
      die(g, x, y, v, rolling ? this.t * 14 + i : (i ? 0.12 : -0.08), this.control ? '#ffe0e0' : '#fbf8ef');
    });
    if (this.point) { P.oval(g, 740, 310, 28, 28, '#f6e9c9', 3, 'puck'); P.text(g, String(this.point), 740, 311, { size: 26 }); P.text(g, 'ON', 740, 350, { size: 16, col: '#fff' }); }
    if (this.control) { P.rect(g, 330, 270, 300, 14, '#f6e9c9', 2, 'cbar'); P.rect(g, 444, 270, 72, 14, '#5bbf6a', 0, 'cbarg'); P.rect(g, 330 + this.bar * 296, 266, 6, 22, '#d23c3c', 0, 'cbarm'); }
    P.text(g, this.msg, 480, 214, { size: 17, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= THE BIG WHEEL ======================= */
const SEGS = (() => { const s = []; const add = (k, n) => { for (let i = 0; i < n; i++) s.push(k); }; add('1', 24); add('2', 15); add('5', 7); add('10', 4); add('20', 2); add('J', 1); add('L', 1); return shuffle(s); })();
const SEG_PAY = { 1: 1, 2: 2, 5: 5, 10: 10, 20: 20, J: 40, L: 40 };
const SEG_COL = { 1: '#f6e9c9', 2: '#6fb7e8', 5: '#ff8fb1', 10: '#5bbf6a', 20: '#9a5cff', J: '#ffd84a', L: '#d23c3c' };
const SEG_LABEL = { 1: '$1', 2: '$2', 5: '$5', 10: '$10', 20: '$20', J: 'JOKER', L: 'LOGO' };
scenes.wheel = {
  enter({ boss = false } = {}) {
    this.boss = boss; this.phase = 'bet'; this.sym = '1'; this.angle = 0; this.idx = 0;
    this.ws = watchers([boss ? { name: 'Mister Spin', x: 820, y: 150, side: -1, spec: PEOPLE.spin, boss: true, scale: 0.75 } : { name: 'A showgirl', x: 820, y: 150, side: -1, spec: PEOPLE.showgirl, scale: 0.7 }, { name: 'The eye in the sky', x: 140, y: 100, side: 1, spec: PEOPLE.cam }]);
    frame(this, { title: 'Big Wheel', minBet: boss ? chapter().boss.min : undefined });
    const sel = chooser(this);
    this.symBtns = Object.keys(SEG_PAY).map(k => btn(`${SEG_LABEL[k]} <small>${SEG_PAY[k]}:1</small>`, () => { this.sym = k; this.symBtns.forEach(b => b.classList.toggle('green', b.dataset.k === k)); }, { cls: 'small' + (k === '1' ? ' green' : ''), parent: sel }));
    this.symBtns.forEach((b, i) => b.dataset.k = Object.keys(SEG_PAY)[i]);
    this.spinBtn = btn('Spin', () => this.spin(), { cls: 'green', parent: this.acts });
    this.cheat = cheatBtn(this, 'Foot brake (hold)', 0.8, { base: 0.12, heat: 8, ok: () => this.brake(), bust: () => { this.braked = false; this.forfeit = true; } });
    if (has('magnet')) this.magBtn = btn('Magnet nudge', () => this.nudge(), { cls: 'small blue', parent: this.acts });
    this.msg = boss ? 'Mister Spin sets the wheel himself. He has never lost a spin he cared about.' : 'Pick a symbol and spin. The rarer it is, the more it pays.';
    this.sync();
  },
  sync() {
    const p = this.phase;
    this.symBtns.forEach(b => b.style.display = p === 'bet' ? '' : 'none');
    this.spinBtn.style.display = p === 'bet' ? '' : 'none';
    this.cheat.show(p === 'spin' && !this.braked);
    if (this.magBtn) this.magBtn.style.display = p === 'landed' && !ensureNight().magnetUsed ? '' : 'none';
    this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet';
  },
  spin() {
    if (!beginRound(this, 1, 'wheel')) return;
    this.idx = Math.floor(Math.random() * SEGS.length);
    // Mister Spin knows the wheel: when you'd win, he often "resets" it
    if (this.boss && SEGS[this.idx] === this.sym && chance(0.3)) { this.idx = (this.idx + 3) % SEGS.length; this.rigged = true; }
    this.start = this.angle; this.phase = 'spin'; this.t = 0; this.braked = false; this.forfeit = false; sfx('roll'); this.sync();
    this.msg = 'Round and round\u2026';
  },
  brake() {
    // stop on the next matching segment if there's one close by
    for (let k = 0; k < 7; k++) { const j = (this.idx + k) % SEGS.length; if (SEGS[j] === this.sym) { this.idx = j; break; } }
    this.braked = true; this.msg = 'You press the brake with your foot\u2026'; this.sync();
  },
  nudge() {
    const n = ensureNight(); if (n.magnetUsed) return; n.magnetUsed = true; addHeat(12);
    const L = SEGS.length, a = (this.idx + 1) % L, b = (this.idx - 1 + L) % L;
    this.idx = SEGS[a] === this.sym ? a : SEGS[b] === this.sym ? b : a; sfx('tick');
    this.phase = 'landed2'; this.sync(); this.settleIt();
  },
  settleIt() {
    clearTimeout(this.timer);
    this.phase = 'done'; this.sync();
    const got = SEGS[this.idx], win = !this.forfeit && got === this.sym;
    this.msg = `${SEG_LABEL[got]}!${this.forfeit ? ' Caught braking: bet forfeited.' : ''}${this.rigged && has('loupe') ? ' (Loupe: Mister Spin nudged the start.)' : ''}`;
    this.rigged = false;
    endRound(this, { win, profit: SEG_PAY[this.sym], what: `Big Wheel (${SEG_LABEL[got]})`, after: () => { this.phase = 'bet'; this.sync(); }, bossLine: 'Mister Spin stops spinning for the first time anyone can remember. \u201CHuh.\u201D' });
  },
  update(dt) {
    this.ws.forEach(w => w.update(dt)); this.cheat.check();
    if (this.phase === 'spin') {
      this.t += dt;
      const L = SEGS.length, target = -this.idx / L * Math.PI * 2 - Math.PI * 2 * 4;
      const u = Math.min(1, this.t / 4), e = 1 - Math.pow(1 - u, 3);
      this.angle = this.start + (target - this.start) * e;
      const sg = Math.floor(this.angle / (Math.PI * 2 / L));
      if (sg !== this.sg) { this.sg = sg; sfx('tick', { pitch: 0.8 + (1 - u) * 0.5, vol: 0.9 }); }
      if (u > 0.85 && !this.sus) { this.sus = true; juice.suspense(0.6); }
      if (u >= 1) { this.sus = false; sfx('thud'); fx.shake(0.12); this.angle = -this.idx / L * Math.PI * 2; this.phase = 'landed'; this.sync(); this.timer = setTimeout(() => this.settleIt(), has('magnet') && !ensureNight().magnetUsed ? 2000 : 200); }
    }
  },
  draw(g, t) {
    venueBg(g, t);
    this.ws.forEach(w => w.draw(g));
    const cx = 480, cy = 300, R = 118, L = SEGS.length;
    P.oval(g, cx, cy, R + 16, R + 16, '#c9a85a', 5, 'bwrim');
    for (let i = 0; i < L; i++) {
      const a0 = this.angle + i / L * Math.PI * 2 - Math.PI / 2 - Math.PI / L, a1 = a0 + Math.PI * 2 / L;
      g.fillStyle = SEG_COL[SEGS[i]]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a1); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.stroke();
      g.save(); g.translate(cx + Math.cos(a0 + Math.PI / L) * (R - 24), cy + Math.sin(a0 + Math.PI / L) * (R - 24)); g.rotate(a0 + Math.PI / L + Math.PI / 2);
      P.text(g, SEG_LABEL[SEGS[i]].replace('JOKER', 'J').replace('LOGO', '\u2605'), 0, 0, { size: 11, col: P.INK, font: 'Nunito', weight: 900 }); g.restore();
    }
    P.oval(g, cx, cy, 30, 30, '#2c1a2a', 3, 'bwhub');
    P.poly(g, cx, cy - R - 26, [[-14, 0], [14, 0], [0, 26]], '#d23c3c', 3, 'bwptr');
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; P.oval(g, cx + Math.cos(a) * (R + 9), cy + Math.sin(a) * (R + 9), 4, 4, (k + Math.floor(t * 6)) % 2 ? '#fff6c4' : '#e58a3a', 0, 'bwb'); }
    P.text(g, this.msg, 480, 158, { size: 19, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= KENO ======================= */
const KENO_PAY = { 1: { 1: 2.2 }, 2: { 2: 11 }, 3: { 2: 1, 3: 28 }, 4: { 2: 0.5, 3: 4, 4: 90 }, 5: { 3: 2, 4: 14, 5: 450 }, 6: { 3: 1, 4: 5, 5: 70, 6: 1400 } };
scenes.keno = {
  enter() {
    this.phase = 'bet'; this.picks = new Set(); this.drawn = []; this.fixed = null;
    this.ws = watchers([{ name: 'The keno caller', x: 820, y: 150, side: -1, spec: PEOPLE.showgirl, scale: 0.7 }, { name: 'The eye in the sky', x: 140, y: 100, side: 1, spec: PEOPLE.cam }]);
    frame(this, { title: 'Keno' });
    this.playBtn = btn('Play', () => this.play(), { cls: 'green', parent: this.acts });
    this.quick = btn('Quick pick', () => { this.picks = new Set(shuffle([...Array(80)].map((_, i) => i + 1)).slice(0, 5)); }, { cls: 'small cream', parent: this.acts });
    this.cheat = cheatBtn(this, 'Bribe the caller (hold)', 1.0, { base: 0.12, heat: 8, ok: () => { this.fixed = pick([...this.picks]); toast(`The caller winks. ${this.fixed} is coming up.`, { cls: 'good', ms: 1400 }); this.sync(); }, bust: () => { this.msg = 'The caller reports you! +Heat.'; } });
    this.msg = 'Tap up to 6 numbers. 20 balls are drawn.';
    this.sync();
  },
  sync() {
    const p = this.phase;
    [this.playBtn, this.quick].forEach(b => b.style.display = p === 'bet' ? '' : 'none');
    this.cheat.show(p === 'bet' && this.picks.size > 0 && !this.fixed);
    this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet';
  },
  play() {
    if (!this.picks.size) { toast('Pick some numbers first', { cls: 'warn' }); return; }
    if (!beginRound(this, 2, 'keno')) return;
    let balls = shuffle([...Array(80)].map((_, i) => i + 1)).slice(0, 20);
    if (this.fixed && !balls.includes(this.fixed)) balls[Math.floor(Math.random() * 20)] = this.fixed;
    this.drawn = []; this.phase = 'draw'; this.sync();
    let hits = 0;
    balls.forEach((b, i) => setTimeout(() => { this.drawn.push(b); if (this.picks.has(b)) { hits++; sfx('ping', { pitch: 1 + hits * 0.18 }); fx.text(480, 200, `HIT \u00D7${hits}!`, { col: '#ffd84a', size: 30 + hits * 4, life: 0.7 }); fx.shake(0.06 * hits); } else sfx('tick', { pitch: 0.8 + Math.random() * 0.3, vol: 0.6 }); }, 180 * (i + 1)));
    setTimeout(() => this.finish(), 180 * 21 + 300);
  },
  finish() {
    const hits = [...this.picks].filter(n => this.drawn.includes(n)).length, pay = (KENO_PAY[this.picks.size] || {})[hits] || 0;
    this.phase = 'done'; this.fixed = null; this.sync();
    this.msg = `${hits} of ${this.picks.size} hit. ${pay ? `Pays ${pay}:1!` : 'No win.'}`;
    endRound(this, { win: pay > 0, profit: pay, what: `Keno (${hits}/${this.picks.size})`, after: () => { this.phase = 'bet'; this.drawn = []; this.sync(); } });
  },
  update(dt) { this.ws.forEach(w => w.update(dt)); this.cheat.check(); },
  down(x, y) {
    if (this.phase !== 'bet') return;
    const c = Math.floor((x - 200) / 56), r = Math.floor((y - 222) / 26);
    if (c < 0 || c > 9 || r < 0 || r > 7) return;
    const n = r * 10 + c + 1;
    if (this.picks.has(n)) this.picks.delete(n); else if (this.picks.size < 6) this.picks.add(n); else toast('Six numbers at most', { ms: 800 });
    sfx('tick'); this.sync();
    const pt = KENO_PAY[this.picks.size]; this.msg = pt ? `${this.picks.size} spots. Pays: ${Object.entries(pt).map(([h, p]) => `${h} hits ${p}:1`).join(', ')}` : 'Tap up to 6 numbers.';
  },
  draw(g, t) {
    venueBg(g, t);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 190, 214, 580, 220, '#fbf8ef', 4, 'kboard');
    for (let n = 1; n <= 80; n++) {
      const c = (n - 1) % 10, r = Math.floor((n - 1) / 10), x = 200 + c * 56, y = 222 + r * 26;
      const picked = this.picks.has(n), hit = this.drawn.includes(n);
      P.rect(g, x, y, 54, 24, hit && picked ? '#5bbf6a' : hit ? '#ffd84a' : picked ? '#ff8fb1' : '#efe6d0', 0, 'kc');
      P.text(g, String(n), x + 27, y + 12, { size: 13, font: 'Nunito', weight: 900 });
    }
    if (this.drawn.length) P.oval(g, 110, 320, 40, 40, '#d23c3c', 3, 'kball'), P.text(g, String(this.drawn[this.drawn.length - 1]), 110, 322, { size: 30, col: '#fff' });
    P.text(g, this.msg, 480, 196, { size: 18, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= BINGO ======================= */
const COLS = 'BINGO';
function bingoCard() { const c = []; for (let col = 0; col < 5; col++) { const nums = shuffle([...Array(15)].map((_, i) => col * 15 + i + 1)).slice(0, 5); for (let row = 0; row < 5; row++) c[row * 5 + col] = nums[row]; } c[12] = 0; return c; }
const LINES = (() => { const L = []; for (let i = 0; i < 5; i++) { L.push([0, 1, 2, 3, 4].map(k => i * 5 + k)); L.push([0, 1, 2, 3, 4].map(k => k * 5 + i)); } L.push([0, 6, 12, 18, 24]); L.push([4, 8, 12, 16, 20]); return L; })();
const hasLine = d => LINES.some(l => l.every(i => d.has(i)));
const GRANS = ['Nan', 'Dot', 'Edna', 'Mavis', 'Bea'];
scenes.bingo = {
  enter({ boss = false } = {}) {
    this.boss = boss; this.phase = 'bet';
    this.ws = watchers([boss ? { name: 'Bingo Queen Bernadette', x: 820, y: 150, side: -1, spec: PEOPLE.bernadette, boss: true, scale: 0.75 } : { name: 'Mrs. Abernathy', x: 820, y: 150, side: -1, spec: PEOPLE.abernathy, scale: 0.75 }, { name: 'A grandma', x: 140, y: 155, side: 1, spec: PEOPLE.gran2, scale: 0.7 }]);
    found('abernathy');
    frame(this, { title: 'Bingo', minBet: boss ? chapter().boss.min : undefined });
    this.playBtn = btn('Buy 2 cards', () => this.play(), { cls: 'green', parent: this.acts });
    this.bingoBtn = btn('BINGO!', () => this.call(), { cls: 'red', parent: this.acts });
    this.cheat = cheatBtn(this, 'Sneak a daub (hold)', 0.8, { base: 0.1, heat: 6, ok: () => this.sneak(), bust: () => { this.phase = 'done'; this.stopCalls(); this.msg = 'A grandma saw that. You\u2019re thrown out of the game!'; endRound(this, { win: false, what: 'Caught at bingo', after: () => this.reset() }); } });
    // perfect daubing wins about 2 games in 7, so 2:1 keeps the house ahead
    this.pays = boss ? 3 : G.run.char === 'mae' ? 2.5 : 2;
    this.msg = boss ? 'Bernadette\u2019s card gets a free space every 5 calls. Pays 3:1.' : `Two cards against five grandmas. Daub called numbers in time and shout BINGO. Pays ${this.pays}:1.`;
    this.sync();
  },
  sync() {
    const p = this.phase;
    this.playBtn.style.display = p === 'bet' ? '' : 'none';
    this.bingoBtn.style.display = p === 'play' ? '' : 'none';
    this.cheat.show(p === 'play');
    this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet';
  },
  play() {
    if (!beginRound(this, 2, 'bingo')) return;
    this.cards = [bingoCard(), bingoCard()]; this.daub = [new Set([12]), new Set([12])];
    this.grans = (this.boss ? ['Bernadette', ...GRANS.slice(0, 4)] : GRANS).map(n => ({ n, card: bingoCard(), d: new Set([12]) }));
    this.balls = shuffle([...Array(75)].map((_, i) => i + 1)); this.called = []; this.phase = 'play'; this.sync();
    this.timer = setInterval(() => this.next(), 1300);
    this.msg = 'Eyes down\u2026';
  },
  stopCalls() { clearInterval(this.timer); },
  exit() { this.stopCalls(); },
  next() {
    if (this.phase !== 'play') return;
    const b = this.balls.pop(); this.called.push(b); sfx('ping', { pitch: 0.7 });
    this.msg = `${COLS[Math.floor((b - 1) / 15)]}-${b}`;
    if (has('dauber')) this.cards.forEach((c, k) => { const i = c.indexOf(b); if (i >= 0) this.daub[k].add(i); });
    for (const gr of this.grans) {
      const i = gr.card.indexOf(b); if (i >= 0) gr.d.add(i);
      if (gr.n === 'Bernadette' && this.called.length % 5 === 0) { const free = LINES.flat().find(j => !gr.d.has(j)); if (free !== undefined) gr.d.add(free); }
    }
    const winner = this.grans.find(gr => hasLine(gr.d));
    if (winner) { this.phase = 'done'; this.stopCalls(); this.sync(); this.msg = `\u201CBINGO!\u201D shouts ${winner.n}.`; endRound(this, { win: false, what: 'Bingo', after: () => this.reset() }); }
  },
  sneak() {
    // daub the uncalled number that gets you closest to a line
    let best = null;
    this.cards.forEach((c, k) => { for (const l of LINES) { const miss = l.filter(i => !this.daub[k].has(i)); if (miss.length && (!best || miss.length < best.miss)) best = { k, i: miss[0], miss: miss.length }; } });
    if (best) { this.daub[best.k].add(best.i); sfx('tick'); toast('Sneaky daub', { cls: 'good', ms: 700 }); }
  },
  call() {
    if (this.phase !== 'play') return;
    const ok = this.daub.some(d => hasLine(d));
    this.phase = 'done'; this.stopCalls(); this.sync();
    if (ok) { this.msg = 'BINGO! The hall groans.'; endRound(this, { win: true, profit: this.pays, what: 'Bingo!', after: () => this.reset(), bossLine: 'Bernadette hands over her lucky dauber. \u201CYou\u2019ve earned it, dear.\u201D' }); }
    else { this.msg = 'False bingo! Your cards are void.'; endRound(this, { win: false, what: 'A false bingo', after: () => this.reset() }); }
  },
  reset() { this.phase = 'bet'; this.msg = 'Another game?'; this.sync(); },
  update(dt) { this.ws.forEach(w => w.update(dt)); this.cheat.check(); },
  down(x, y) {
    if (this.phase !== 'play') return;
    [250, 520].forEach((ox, k) => {
      const c = Math.floor((x - ox) / 38), r = Math.floor((y - 240) / 34);
      if (c < 0 || c > 4 || r < 0 || r > 4) return;
      const i = r * 5 + c, n = this.cards[k][i];
      // a called number can be daubed until three more balls are called
      const pos = this.called.lastIndexOf(n);
      if (n && pos >= 0 && pos >= this.called.length - 4) { this.daub[k].add(i); sfx('pop', { pitch: 1 + this.daub[k].size * 0.04 }); fx.burst(x, y, { kind: 'spark', n: 6 }); }
      else if (n && pos >= 0) toast('Too late for that one!', { cls: 'warn', ms: 700 });
      else if (n) toast('Not called yet', { ms: 600 });
    });
  },
  draw(g, t) {
    venueBg(g, t);
    this.ws.forEach(w => w.draw(g));
    if (this.cards) this.cards.forEach((c, k) => {
      const ox = 250 + k * 270;
      P.rect(g, ox - 6, 210, 202, 212, '#fbf8ef', 4, 'bcard');
      [...COLS].forEach((ch, i) => P.text(g, ch, ox + 19 + i * 38, 226, { size: 18, col: '#d23c8a' }));
      c.forEach((n, i) => {
        const x = ox + (i % 5) * 38, y = 240 + Math.floor(i / 5) * 34;
        if (this.daub[k].has(i)) P.oval(g, x + 19, y + 16, 15, 14, 'rgba(224,90,154,.75)', 0, 'daub');
        P.text(g, n ? String(n) : 'FREE', x + 19, y + 16, { size: n ? 15 : 10, font: 'Nunito', weight: 900 });
      });
    });
    else P.text(g, 'BINGO', 480, 320, { size: 70, col: '#d23c8a', stroke: '#fff', sw: 6 });
    if (this.grans) this.grans.forEach((gr, i) => { const need = Math.min(...LINES.map(l => l.filter(j => !gr.d.has(j)).length)); P.text(g, `${gr.n}: ${need} to go`, 90, 230 + i * 26, { size: 14, col: '#fff', stroke: P.INK, sw: 3, font: 'Nunito', weight: 900 }); });
    if (this.called && this.called.length) P.oval(g, 870, 330, 40, 40, '#ffd84a', 3, 'bball'), P.text(g, this.msg.length < 6 ? this.msg : String(this.called[this.called.length - 1]), 870, 332, { size: 24 });
    P.text(g, this.msg, 480, 192, { size: 20, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= SCRATCH-OFFS ======================= */
// return to player is about 83.5%: prizes are multiples of the ticket price
const SCRATCH = [[500, 0.0001], [50, 0.002], [10, 0.012], [5, 0.03], [2, 0.1], [1, 0.2]];
function ticket() {
  let x = Math.random(), prize = 0;
  for (const [p, q] of SCRATCH) { if ((x -= q) < 0) { prize = p; break; } }
  const vals = SCRATCH.map(s => s[0]), cells = [];
  if (prize) cells.push(prize, prize, prize);
  const counts = {}; cells.forEach(v => counts[v] = (counts[v] || 0) + 1);
  while (cells.length < 9) { const v = pick(vals); if ((counts[v] || 0) < 2 && v !== prize) { cells.push(v); counts[v] = (counts[v] || 0) + 1; } }
  return { prize, cells: shuffle(cells), scratched: Array(9).fill(0) };
}
scenes.scratch = {
  enter() {
    this.phase = 'shop'; this.tk = ticket(); this.lit = false;
    this.ws = watchers([G.run.chapter === 1 ? { name: 'The barkeep', x: 820, y: 150, side: -1, spec: PEOPLE.barkeep, scale: 0.75 } : { name: 'The bingo manager', x: 820, y: 150, side: -1, spec: PEOPLE.manager, scale: 0.75 }, { name: 'The eye in the sky', x: 140, y: 100, side: 1, spec: PEOPLE.cam }]);
    frame(this, { title: 'Scratch-offs' });
    this.buyBtn = btn('Buy this ticket', () => this.buy(), { cls: 'green', parent: this.acts });
    this.skipBtn = btn('Next ticket', () => { this.tk = ticket(); this.lit = false; this.sync(); }, { cls: 'small cream', parent: this.acts });
    this.allBtn = btn('Scratch it all', () => { this.tk.scratched.fill(100); this.check(); }, { cls: 'small', parent: this.acts });
    this.cheat = cheatBtn(this, 'Hold it to the light (hold)', 0.9, { base: 0.08, heat: 5, ok: () => { this.lit = true; this.sync(); }, bust: () => { this.tk = ticket(); this.lit = false; this.msg = 'The barkeep snatches the ticket back. \u201CBuy it or leave it.\u201D'; this.sync(); } });
    hotspot(440, 405, 80, 20, () => found('apex'));
    this.msg = 'Match three amounts to win that many times your ticket price.';
    this.sync();
  },
  sync() {
    const p = this.phase;
    this.buyBtn.style.display = this.skipBtn.style.display = p === 'shop' ? '' : 'none';
    this.allBtn.style.display = p === 'scratch' ? '' : 'none';
    this.cheat.show(p === 'shop' && !this.lit);
    this.bp.el.style.visibility = p === 'shop' ? '' : 'hidden'; this.back.disabled = p !== 'shop';
  },
  buy() {
    if (!beginRound(this, 1, 'scratch')) return;
    this.phase = 'scratch'; this.sync();
    if (has('specs')) this.tk.scratched[Math.floor(Math.random() * 9)] = 100;
    this.msg = 'Scratch! Drag across the silver.';
  },
  check() {
    if (this.phase !== 'scratch' || this.tk.scratched.some(s => s < 100)) return;
    this.phase = 'done'; this.sync();
    const p = this.tk.prize;
    this.msg = p ? `Three ${p}\u00D7! You win ${cents(this.stake * p)}.` : 'No match. The ticket goes in the bin.';
    endRound(this, { win: p > 0, push: p === 1, profit: p - 1, what: 'A scratch-off', after: () => { this.phase = 'shop'; this.tk = ticket(); this.lit = false; this.sync(); } });
  },
  move(x, y) {
    if (this.phase !== 'scratch' || !this.dragging) return;
    const c = Math.floor((x - 360) / 80), r = Math.floor((y - 230) / 56);
    if (c >= 0 && c < 3 && r >= 0 && r < 3) { const i = r * 3 + c; if (this.tk.scratched[i] < 100) { this.sk = (this.sk || 0) + 1; if (this.sk % 3 === 0) sfx('paper', { pitch: 1.6 + Math.random() * 0.6, vol: 0.5 }); if (this.tk.scratched[i] + 9 >= 100) { sfx('pop', { pitch: 1.2 }); fx.burst(x, y, { kind: 'spark', n: 5 }); } } this.tk.scratched[i] = Math.min(100, this.tk.scratched[i] + 9); if (this.tk.scratched[i] >= 100) this.check(); }
  },
  down(x, y) { this.dragging = true; this.move(x, y); },
  up() { this.dragging = false; },
  update(dt) { this.ws.forEach(w => w.update(dt)); this.cheat.check(); },
  draw(g, t) {
    venueBg(g, t);
    this.ws.forEach(w => w.draw(g));
    g.save(); g.translate(480, 320); g.rotate(-0.02); g.translate(-480, -320);
    P.rect(g, 340, 196, 280, 236, '#ffd84a', 5, 'ticket');
    P.text(g, 'LUCKY 3', 480, 214, { size: 22, col: '#d23c3c' });
    this.tk.cells.forEach((v, i) => {
      const x = 360 + (i % 3) * 80, y = 230 + Math.floor(i / 3) * 56, s = this.tk.scratched[i];
      P.rect(g, x, y, 76, 52, '#fbf8ef', 0, 'tcell');
      P.text(g, `${v}\u00D7`, x + 38, y + 26, { size: 22, col: v >= 50 ? '#d23c3c' : P.INK });
      if (s < 100) { g.globalAlpha = this.lit ? 0.45 : 1 - s / 140; P.rect(g, x, y, 76, 52, '#b8bcc4', 0, 'tsilver'); g.globalAlpha = 1; }
    });
    P.text(g, 'Odds of winning 1 in 2.9. Graded 10 by Apex Grading.', 480, 418, { size: 9, col: '#7a5a2a', font: 'Nunito', weight: 700 });
    g.restore();
    if (this.lit && this.phase === 'shop') P.text(g, this.tk.prize ? `Through the paper you can make out three ${this.tk.prize}\u00D7` : 'Held to the light: a dud.', 480, 450 - 20, { size: 16, col: '#fff', stroke: P.INK, sw: 4 });
    P.text(g, this.msg, 480, 180, { size: 20, col: '#fff', stroke: P.INK, sw: 5 });
  },
};
