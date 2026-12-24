// The three alley games: the shell game, alley dice and pigeon races.
// Each has a hold-to-cheat move that only works while no watcher is looking at you.
import { scenes, go, sfx } from '../core.js';
import { G, RELICS, has, rule, omen, cents, rand, chance, pick, shuffle, tableMax, addHeat, save } from '../state.js';
import { el, btn, at, modal, toast, float, betPicker, holdBtn } from '../ui.js';
import { hud } from '../hud.js';
import { watchers, finishCheat, caught, checkHeat, placeBet, settle, resultText, ensureNight } from '../casino.js';
import { alleyBg } from './night.js';
import * as P from '../paper.js';

/* shared layout: watchers along the top, the table in the middle, a control strip at the bottom */
function frame(scene, { title, minBet = 1, maxBet }) {
  ensureNight();
  hud({ heat: true, hours: true });
  const bar = at(el('div', 'card'), 14, 438, 932, 92); bar.style.setProperty('--r', '0deg');
  bar.style.cssText += 'display:flex;align-items:center;gap:14px;padding:10px 14px';
  scene.bp = betPicker(bar, { max: maxBet || tableMax, min: minBet, start: Math.max(minBet, 5) });
  scene.acts = el('div', 'row', '', bar); scene.acts.style.cssText += 'margin:0;flex:1;justify-content:flex-end';
  const back = btn('\u2190 Alley', () => go('alley'), { cls: 'small dark' });
  at(back, 14, 386);
  scene.back = back;
  scene.titleText = title;
}
function anyLooking(ws) { return ws.some(w => w.sees()); }
function showResult(res, x = 480, y = 250) {
  float(resultText(res), x, y, res.net > 0 ? '#ffd84a' : res.net < 0 ? '#ff6b5a' : '#fff');
  res.notes.forEach((n, i) => setTimeout(() => toast(n, { cls: 'warn', ms: 1100 }), 300 + i * 500));
}
function afterRound(scene) {
  save();
  if (checkHeat()) return true;
  if (G.run.hours <= 0) { modal('Last call', '<p>You\u2019re out of time tonight.</p>', [['OK', () => go('alley')]]); return true; }
  if (G.run.cash <= 0) { modal('Broke', '<p>You\u2019re out of cash. Tomorrow\u2019s another day of gigs.</p>', [['Back to the alley', () => go('alley')]]); return true; }
  scene.bp.refresh();
  return false;
}

const TERRY = { tag: 'terry', coat: '#6a3a2a', hat: 'cap', hatCol: '#3a6a3a', skin: '#e8b48a', mustache: '#3a2a1a' };
const NAN = { tag: 'nan', coat: '#8a6aa0', hat: 'bun', hair: '#d8d8d8', skin: '#f0c8a8' };
const SHELLY = { tag: 'shelly', coat: '#2f8a6a', hat: 'bun', hair: '#c84a2a', skin: '#f0c09a' };
const SAL = { tag: 'sal', coat: '#3a3a4a', hat: 'fedora', hatCol: '#222', skin: '#d8a07a', beard: '#2a2020' };
const LEFTY = { tag: 'lefty', coat: '#a85a3a', hair: '#2a1a10', skin: '#c98a5a' };
const COOP = { tag: 'coop', coat: '#5a7a4a', hat: 'cap', hatCol: '#d23c3c', skin: '#e8b48a', mustache: '#7a5a3a' };
const PAT = { tag: 'pat', coat: '#4a6a8a', hat: 'beanie', hatCol: '#e0903a', skin: '#f0c8a8' };

/* ======================= SHELL GAME ======================= */
scenes.shell = {
  enter({ boss = false } = {}) {
    this.boss = boss; this.n = boss ? 4 : 3; this.phase = 'bet'; this.t = 0; this.msg = boss ? 'Three-Shell Shelly. Four shells. No mercy.' : 'Watch the pea. Tap a shell to pick it. Hold a shell to peek (cheat).';
    this.ws = watchers(boss ? [{ name: 'Shelly', x: 480, y: 160, side: 1, spec: SHELLY }, { name: 'Terry', x: 200, y: 165, side: -1, spec: TERRY, scale: 0.7 }]
      : [{ name: 'Two-Shell Terry', x: 480, y: 160, side: 1, spec: TERRY }, { name: 'Nosy Nan', x: 200, y: 165, side: -1, spec: NAN, scale: 0.7 }]);
    frame(this, { title: 'Shell game', minBet: boss ? 100 : 1, maxBet: boss ? () => 500 : tableMax });
    this.slots = [...Array(this.n)].map((_, i) => 480 + (i - (this.n - 1) / 2) * (boss ? 130 : 160));
    this.cups = this.slots.map((x, i) => ({ slot: i, x, y: 360, lift: 0 }));
    this.play = btn('Play', () => this.start(), { cls: 'green', parent: this.acts });
    this.callBtn = btn('He palmed it!', () => this.callOut(), { cls: 'pink small', parent: this.acts }); this.callBtn.style.display = 'none';
    if (has('specs')) { this.xray = btn('X-ray specs', () => { this.xrayOn = true; toast('Tap a shell to see through it', { cls: 'warn', ms: 900 }); }, { cls: 'blue small', parent: this.acts }); this.xray.style.display = 'none'; }
    this.hold = null;
  },
  start() {
    const r = G.run, stake = this.bp.value, min = this.boss ? 100 : 1;
    if (stake < min) { toast(this.boss ? 'Shelly\u2019s minimum is $1' : 'Pick a bet first', { cls: 'warn' }); return; }
    this.stake = placeBet(stake, 1);
    const f = Math.min(1, this.stake / (this.boss ? 500 : 200));
    this.swaps = this.boss ? 10 + Math.round(6 * f) : 5 + Math.round(7 * f);
    this.swapDur = (this.boss ? 0.3 - 0.08 * f : 0.44 - 0.2 * f) * (has('spoon') ? 1.2 : 1);
    this.palmed = chance(this.boss ? 0.2 : 0.1 + 0.12 * f);
    this.cups.forEach((c, i) => { c.slot = i; c.x = this.slots[i]; c.lift = 0; });
    this.pea = Math.floor(Math.random() * this.n);
    this.phase = 'show'; this.t = 0; this.peek = null; this.xrayOn = false;
    this.play.style.display = 'none'; this.bp.el.style.visibility = 'hidden'; this.back.disabled = true;
    this.msg = 'Watch the pea\u2026';
  },
  nextSwap() {
    const a = Math.floor(Math.random() * this.n); let b = Math.floor(Math.random() * (this.n - 1)); if (b >= a) b++;
    this.sw = { a, b, t: 0 };
  },
  callOut() {
    if (this.phase !== 'pick') return;
    this.phase = 'reveal'; this.t = 0;
    const win = this.pea < 0;
    if (win) { addHeat(10); this.msg = 'He palmed it! He grumbles and pays up.'; }
    else { addHeat(5); this.msg = 'The pea was there all along. Everyone stares at you.'; }
    this.res = settle(this.stake, win, 1, 'Calling out a hustler');
    this.reveal(-1);
  },
  pickCup(i) {
    if (this.phase !== 'pick') return;
    if (this.xrayOn && !G.run.night.specsUsed) { G.run.night.specsUsed = true; this.xrayOn = false; this.peek = { cup: i, t: 0 }; if (this.xray) this.xray.style.display = 'none'; return; }
    this.phase = 'reveal'; this.t = 0;
    const win = this.pea === i;
    const pay = this.boss ? 2 : (rule().shellPay || 1);
    this.res = settle(this.stake, win, pay, this.boss ? 'Beating Three-Shell Shelly' : 'The shell game');
    this.msg = win ? 'Found it!' : this.pea < 0 ? 'Empty\u2026 and so are the others. He palmed it!' : 'Wrong shell.';
    if (win && this.boss && !G.run.shellyBeaten) this.bossWin = true;
    this.reveal(i);
  },
  reveal(i) {
    this.chosen = i; this.callBtn.style.display = 'none'; if (this.xray) this.xray.style.display = 'none';
    showResult(this.res);
    setTimeout(() => this.reset(), 1900);
  },
  reset() {
    if (this.bossWin) {
      const r = G.run; r.shellyBeaten = true; this.bossWin = false;
      const pool = Object.keys(RELICS).filter(k => !has(k) && (RELICS[k].rar === 'heirloom' || RELICS[k].rar === 'pawned'));
      const k = pick(pool);
      let body = '<p>Shelly tips her hat. \u201CNobody\u2019s beaten me in eleven years.\u201D</p>';
      if (k && r.relics.length < r.pockets) { r.relics.push(k); body += `<p>She hands you her lucky charm: <b>${RELICS[k].name}</b>. ${RELICS[k].desc}</p>`; }
      else if (k) { r.pockets++; r.relics.push(k); body += `<p>She hands you a coat with an extra pocket, and her lucky charm: <b>${RELICS[k].name}</b>.</p>`; }
      save();
      modal('You beat Three-Shell Shelly!', body, [['Nice', () => { if (!afterRound(this)) go('alley'); }, 'green']]);
      return;
    }
    if (afterRound(this)) return;
    this.phase = 'bet'; this.play.style.display = ''; this.bp.el.style.visibility = ''; this.back.disabled = false;
    this.msg = this.boss ? 'Again? Shelly is waiting.' : 'Another round?';
  },
  update(dt) {
    this.ws.forEach(w => w.update(dt));
    this.t += dt;
    if (this.phase === 'show') { this.cups[this.pea].lift = Math.min(1, this.t * 3) * (this.t < 1.2 ? 1 : Math.max(0, 1 - (this.t - 1.2) * 4)); if (this.t > 1.6) { this.cups.forEach(c => c.lift = 0); this.phase = 'shuffle'; this.done = 0; this.nextSwap(); } }
    else if (this.phase === 'shuffle') {
      const s = this.sw; s.t += dt / this.swapDur;
      const A = this.cups.find(c => c.slot === s.a), B = this.cups.find(c => c.slot === s.b), u = Math.min(1, s.t), e = u * u * (3 - 2 * u);
      A.x = this.slots[s.a] + (this.slots[s.b] - this.slots[s.a]) * e; A.y = 360 - Math.sin(u * Math.PI) * 26;
      B.x = this.slots[s.b] + (this.slots[s.a] - this.slots[s.b]) * e; B.y = 360 + Math.sin(u * Math.PI) * 18;
      if (u >= 1) {
        A.slot = s.b; B.slot = s.a; A.y = B.y = 360;
        if (++this.done >= this.swaps) {
          this.phase = 'pick'; this.t = 0; if (this.palmed) this.pea = -1;
          this.msg = 'Pick a shell. Hold one down to peek, if you dare.';
          this.callBtn.style.display = ''; if (this.xray && !G.run.night.specsUsed) this.xray.style.display = '';
        } else this.nextSwap();
      }
    }
    if (this.press && !this.hold && this.phase === 'pick' && !this.xrayOn && performance.now() - this.press.t0 > 220) this.hold = { cup: this.press.cup, t: 0 };
    if (this.peek) { this.peek.t += dt; if (this.peek.t > 0.9) this.peek = null; }
    if (this.hold) {
      this.hold.t += dt;
      if (anyLooking(this.ws)) { const i = this.hold.cup; this.hold = null; caught('SPOTTED lifting a shell!'); this.phase = 'reveal'; this.res = settle(this.stake, false, 0, 'Caught cheating at shells'); this.msg = 'Terry slams the shell down. Bet forfeited.'; this.reveal(i); return; }
      if (this.hold.t >= 0.7) {
        const i = this.hold.cup; this.hold = null;
        const res = finishCheat(0.1, 6);
        if (res === 'fumble') { this.phase = 'reveal'; this.res = settle(this.stake, false, 0, 'Fumbling a shell'); this.msg = 'You knock the shell over. Bet forfeited.'; this.reveal(i); }
        else if (res === 'ok') { this.peek = { cup: i, t: 0 }; sfx('tick'); }
      }
    }
  },
  cupAt(x, y) { return this.cups.findIndex(c => Math.abs(c.x - x) < 55 && y > c.y - 90 && y < c.y + 20); },
  down(x, y) {
    if (this.phase !== 'pick') return;
    const i = this.cupAt(x, y);
    if (i >= 0) this.press = { cup: i, t0: performance.now() };
  },
  up() {
    if (!this.press) return;
    const p = this.press; this.press = null;
    if (this.hold) { this.hold = null; return; } // let go before the peek finished: no harm done
    if (performance.now() - p.t0 < 220 || this.xrayOn) this.pickCup(p.cup);
  },
  draw(g, t) {
    alleyBg(g, t);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 140, 300, 680, 130, '#c9965b', 5, 'shtab'); P.rect(g, 140, 300, 680, 10, '#b5824b', 0, 'shtab2');
    const showPea = (i, c) => this.phase === 'show' && i === this.pea || this.phase === 'reveal' && i === this.pea || (this.peek && this.peek.cup === i && this.pea === i);
    this.cups.forEach((c, i) => {
      const peeking = this.peek && this.peek.cup === i, holding = this.hold && this.hold.cup === i;
      let lift = c.lift * 50;
      if (peeking) lift = 34; if (holding) lift = 8 * Math.min(1, this.hold.t / 0.7);
      if (this.phase === 'reveal' && (i === this.chosen || i === this.pea)) lift = 50;
      if (showPea(i, c)) P.oval(g, c.x, c.y - 4, 9, 9, '#f2e3b0', 2, 'pea');
      if (peeking && this.pea !== i) P.text(g, 'empty', c.x, c.y - 70, { size: 20, col: '#fff', stroke: P.INK, sw: 4 });
      g.save(); g.translate(c.x, c.y - lift);
      P.poly(g, 0, 0, [[-38, 0], [-26, -78], [26, -78], [38, 0]], '#e9e4d8', 4, 'cup');
      P.rect(g, -30, -60, 60, 6, '#d23c3c', 0, 'cupband');
      g.restore();
      if (holding) { g.strokeStyle = '#ff9e3d'; g.lineWidth = 6; g.beginPath(); g.arc(c.x, c.y - 40, 56, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, this.hold.t / 0.7)); g.stroke(); }
    });
    if (this.phase === 'pick' && this.pea < 0 && has('loupe')) P.text(g, 'Your loupe catches a glint in his hand\u2026', 480, 286, { size: 18, col: '#ffd84a', font: 'Nunito', weight: 800 });
    P.text(g, this.msg, 480, 260, { size: 24, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= ALLEY DICE ======================= */
const SPLIT = { 4: [1, 3], 5: [2, 3], 6: [2, 4], 8: [3, 5], 9: [4, 5], 10: [4, 6] };
scenes.dice = {
  enter() {
    this.phase = 'bet'; this.point = null; this.dice = [3, 4]; this.roll = null; this.loaded = 0; this.msg = 'Come-out roll: 7 or 11 wins, 2, 3 or 12 loses. Anything else is your point.';
    this.ws = watchers([{ name: 'Big Sal', x: 480, y: 160, side: 1, spec: SAL }, { name: 'Lefty', x: 760, y: 165, side: -1, spec: LEFTY, scale: 0.7 }]);
    frame(this, { title: 'Alley dice' });
    this.rollBtn = btn('Roll', () => this.doRoll(), { cls: 'green', parent: this.acts });
    this.cheat = holdBtn('Slip in loaded dice (hold)', 1.0, {
      parent: this.acts, cls: 'small',
      onDone: () => {
        const res = finishCheat(has('loaded') ? 0.08 : 0.12, 6);
        if (res === 'ok') { this.loaded = has('loaded') ? 2 : 1; toast('Loaded dice in play', { cls: 'good', ms: 900 }); }
        else if (res === 'fumble') this.busted('Your loaded dice clatter out of your sleeve!');
        this.sync();
      },
    });
    this.sync();
  },
  sync() {
    const rolling = this.phase === 'rolling';
    this.rollBtn.disabled = rolling;
    this.rollBtn.textContent = this.point ? `Roll for ${this.point}` : 'Roll';
    this.cheat.el.disabled = rolling || this.loaded > 0;
    this.bp.el.style.visibility = this.point || rolling ? 'hidden' : '';
    this.back.disabled = !!this.point || rolling;
  },
  busted(msg) {
    caught(msg);
    if (this.point) { this.res = settle(this.stake, false, 0, 'Caught with loaded dice'); showResult(this.res); this.point = null; }
    this.loaded = 0; this.phase = 'bet';
    setTimeout(() => afterRound(this), 900);
  },
  doRoll() {
    const r = G.run;
    if (!this.point) {
      const stake = this.bp.value;
      if (stake < 1) { toast('Pick a bet first', { cls: 'warn' }); return; }
      this.stake = placeBet(stake, 1);
    }
    this.phase = 'rolling'; this.t = 0; sfx('roll');
    const d6 = () => 1 + Math.floor(Math.random() * 6);
    let a = d6(), b = d6();
    if (this.loaded > 0) {
      this.loaded--;
      if (!this.point && chance(0.65)) [a, b] = pick([[3, 4], [5, 2], [6, 1], [5, 6], [4, 3]]);
      else if (this.point && chance(0.45)) [a, b] = SPLIT[this.point];
    }
    if (!this.point && omen().seven && chance(0.1)) [a, b] = [3, 4];
    if (!this.point && [2, 3, 12].includes(a + b) && has('chewed')) { toast('Chewed Die: roll again!', { cls: 'warn', ms: 900 }); a = d6(); b = d6(); }
    this.roll = [a, b];
    this.sync();
  },
  land() {
    const s = this.roll[0] + this.roll[1];
    this.dice = this.roll; this.phase = 'bet';
    let done = null;
    if (!this.point) {
      if (s === 7 || s === 11) done = true;
      else if ([2, 3, 12].includes(s)) done = false;
      else { this.point = s; this.msg = `Your point is ${s}. Roll it again before a 7.`; }
    } else if (s === this.point) done = true;
    else if (s === 7) done = false;
    else this.msg = `${s}. Still need ${this.point}.`;
    if (done !== null) {
      this.res = settle(this.stake, done, 1, 'Alley dice');
      this.msg = done ? `${s}! You win.` : `${s}. You lose.`;
      this.point = null; showResult(this.res);
      if (afterRound(this)) return;
    }
    this.sync();
  },
  update(dt) {
    this.ws.forEach(w => w.update(dt));
    if (this.cheat.holding() && anyLooking(this.ws)) { this.cheat.stop(); this.busted('SPOTTED palming dice!'); this.sync(); }
    if (this.phase === 'rolling') { this.t += dt; if (this.t > 0.9) this.land(); }
  },
  draw(g, t) {
    alleyBg(g, t);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 160, 300, 640, 130, '#3e7bd8', 4, 'dblank'); P.rect(g, 170, 310, 620, 4, '#6fa0e8', 0, 'dstripe');
    const rolling = this.phase === 'rolling';
    const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    [0, 1].forEach(i => {
      const v = rolling ? 1 + Math.floor((t * 20 + i * 3) % 6) : this.dice[i];
      const x = rolling ? 300 + this.t * 300 + i * 60 : 430 + i * 90, y = rolling ? 370 - Math.abs(Math.sin(this.t * 12 + i)) * 50 : 365;
      g.save(); g.translate(x, y); g.rotate(rolling ? this.t * 14 + i : (i ? 0.12 : -0.08));
      P.rect(g, -26, -26, 52, 52, this.loaded > 0 && !rolling ? '#ffe0e0' : '#fbf8ef', 4, 'die');
      g.fillStyle = P.INK; for (const [px, py] of pips[v]) { g.beginPath(); g.arc(px * 13, py * 13, 5, 0, 7); g.fill(); }
      g.restore();
    });
    if (this.point) { P.oval(g, 720, 340, 30, 30, '#f6e9c9', 3, 'puck'); P.text(g, String(this.point), 720, 341, { size: 30 }); P.text(g, 'POINT', 720, 384, { size: 16, col: '#fff' }); }
    if (this.loaded > 0) P.text(g, 'loaded', 475, 420, { size: 18, col: '#ffd84a' });
    P.text(g, this.msg, 480, 260, { size: 22, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= PIGEON RACES ======================= */
const NAMES = ['Railgun', 'Pulse', 'Cryo', 'Tesla', 'Biscuit', 'Lady Coo', 'Breadwinner', 'Sir Flaps', 'Nugget', 'Gus Jr.', 'Dumpster Dan', 'Featherstone'];
const COLS = ['#8a8fa0', '#a0a4b0', '#6f7380', '#c8c0b0', '#7a6a5a', '#9a8fa8', '#b0a080', '#5a5f6a'];
function simStep(b, dt, chaos) {
  if (b.stall > 0) { b.stall -= dt; return; }
  // speed comes in bursts, so any bird can win, but fitter, faster birds win more often
  if (!b.cur || chance(dt * 1.2)) b.cur = b.v * rand(0.55, 1.45) * (chaos > 1 ? rand(0.6, 1.4) : 1);
  b.x += b.cur * 0.085 * dt;
  if (chance(dt * (1.1 - b.f) * 0.5 * chaos)) b.stall = rand(0.3, 1.0);
}
scenes.race = {
  enter() {
    this.ws = watchers([{ name: 'Coop the bookie', x: 200, y: 160, side: -1, spec: COOP, scale: 0.7 }, { name: 'Pigeon Pat', x: 760, y: 160, side: 1, spec: PAT, scale: 0.7 }]);
    frame(this, { title: 'Pigeon races' });
    this.startBtn = btn('Start race', () => this.start(), { cls: 'green', parent: this.acts });
    this.cheat = holdBtn('Toss breadcrumbs (hold)', 0.8, {
      parent: this.acts, cls: 'small',
      onDone: () => {
        const res = finishCheat(0.1, 6);
        if (res === 'ok') { const lead = this.birds.filter((b, i) => i !== this.pick).sort((a, b) => b.x - a.x)[0]; if (lead) { lead.stall = 2.4; lead.crumbs = 2.4; toast(`${lead.name} found some bread`, { cls: 'good', ms: 900 }); } this.crumbed = true; }
        else if (res === 'fumble') this.dq('Your breadcrumbs scatter everywhere!');
        this.cheat.el.disabled = true;
      },
    });
    this.setup();
  },
  setup() {
    const names = shuffle(NAMES.slice(1)).slice(0, 5); names.splice(Math.floor(Math.random() * 6), 0, 'Railgun');
    this.birds = names.map((name, i) => ({ name, v: name === 'Railgun' ? 1.04 : rand(0.94, 1.04), f: rand(0.5, 0.95), col: COLS[i % COLS.length], x: 0, stall: 0 }));
    const chaos = omen().race || 1, wins = this.birds.map(() => 0);
    for (let k = 0; k < 400; k++) {
      const sim = this.birds.map(b => ({ ...b, x: 0, stall: 0, cur: 0 }));
      for (let s = 0; s < 400; s++) { sim.forEach(b => simStep(b, 0.1, chaos)); const w = sim.findIndex(b => b.x >= 1); if (w >= 0) { wins[w]++; break; } }
    }
    this.birds.forEach((b, i) => {
      b.p = Math.max(0.01, wins[i] / 400);
      b.odds = Math.min(40, Math.max(0.5, Math.round((1 / b.p * 0.85 - 1) * rand(0.75, 1.25) * 2) / 2));
    });
    this.pick = null; this.phase = 'bet'; this.crumbed = false; this.voided = false; this.winner = null;
    this.cheat.el.disabled = true; this.startBtn.style.display = ''; this.bp.el.style.visibility = ''; this.back.disabled = false;
    this.msg = 'Tap a pigeon to back it. Odds are what it pays.';
  },
  start() {
    if (this.pick == null) { toast('Tap a pigeon first', { cls: 'warn' }); return; }
    const stake = this.bp.value; if (stake < 1) { toast('Pick a bet first', { cls: 'warn' }); return; }
    this.stake = placeBet(stake, 2);
    this.birds.forEach((b, i) => { b.x = i === this.pick && has('seed') ? 0.04 : 0; b.stall = 0; b.cur = 0; });
    this.phase = 'race'; this.startBtn.style.display = 'none'; this.bp.el.style.visibility = 'hidden'; this.back.disabled = true;
    this.cheat.el.disabled = false; sfx('coo');
    this.msg = `Go, ${this.birds[this.pick].name}!`;
  },
  dq(msg) {
    caught(msg); this.voided = true;
    this.msg = 'Coop voids your bet. The race goes on without your money.';
  },
  finish(w) {
    this.phase = 'done'; this.winner = w; this.cheat.el.disabled = true;
    const b = this.birds[this.pick], win = !this.voided && w === this.pick;
    let profit = b.odds; if (rule().longshot && b.odds >= 5) profit *= 2;
    this.res = settle(this.stake, win, profit, `Pigeon races (${b.name})`);
    if (this.voided && !win) this.res.notes = [];
    this.msg = `${this.birds[w].name} wins!`;
    showResult(this.res);
    setTimeout(() => { if (!afterRound(this)) this.setup(); }, 2000);
  },
  update(dt) {
    this.ws.forEach(w => w.update(dt));
    if (this.cheat.holding() && this.phase === 'race' && this.ws.some(w => w.sees())) { this.cheat.stop(); this.cheat.el.disabled = true; this.dq('SPOTTED tossing breadcrumbs!'); }
    if (this.phase !== 'race') return;
    const chaos = omen().race || 1;
    this.birds.forEach(b => { simStep(b, dt, chaos); if (b.crumbs) b.crumbs = Math.max(0, b.crumbs - dt); });
    const w = this.birds.findIndex(b => b.x >= 1);
    if (w >= 0) this.finish(w);
  },
  down(x, y) {
    if (this.phase !== 'bet') return;
    const i = Math.floor((y - 228) / 32);
    if (i >= 0 && i < 6 && x > 120) { this.pick = i; sfx('coo'); this.msg = `Backing ${this.birds[i].name} at ${this.birds[i].odds}:1.`; }
  },
  draw(g, t) {
    alleyBg(g, t);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 100, 222, 820, 200, '#4a4458', 4, 'track');
    P.rect(g, 880, 222, 8, 200, '#f6e9c9', 0, 'finish');
    this.birds.forEach((b, i) => {
      const y = 228 + i * 32, mine = i === this.pick;
      if (mine) P.rect(g, 104, y, 812, 30, 'rgba(255,216,74,.25)', 0, 'mylane');
      P.rect(g, 104, y + 30, 812, 2, '#6a6478', 0, 'lanel');
      P.text(g, `${b.name}`, 110, y + 11, { size: 13, col: '#f6e9c9', font: 'Nunito', align: 'left', weight: 800 });
      P.text(g, `${b.odds}:1${has('form') ? `  (${Math.round(b.p * 100)}%)` : ''}`, 110, y + 24, { size: 12, col: '#ffd84a', font: 'Nunito', align: 'left', weight: 800 });
      const px = 220 + Math.min(1, b.x) * 650;
      if (b.crumbs) for (let k = 0; k < 4; k++) P.oval(g, px + 20 + k * 6, y + 26, 2, 2, '#e8c070', 0, 'crumb');
      P.pigeon(g, px, y + 30, { scale: 0.75, col: b.col, peck: b.stall > 0 && Math.floor(t * 8) % 2 === 0, fly: false });
    });
    P.text(g, this.msg, 480, 206, { size: 22, col: '#fff', stroke: P.INK, sw: 5 });
  },
};
