// Chapter 1's games: the shell game, alley dice and the races (pigeons, plus frogs on the riverboat
// and the clinic's creatures on the Strip). Each has a hold-to-cheat move that only works while no
// watcher is looking at you.
import * as juice from '../juice.js';
import * as fx from '../fx.js';
import { scenes, go, sfx } from '../core.js';
import { G, has, curse, rule, omen, chapter, cents, rand, chance, pick, shuffle, addHeat, save } from '../state.js';
import { el, btn, at, modal, toast, float, holdBtn } from '../ui.js';
import { watchers, anyLooking, finishCheat, caught, placeBet, settle, ensureNight } from '../casino.js';
import { frame, showResult, afterRound, okStake, bossVictory, vaultDone, venueBg, PEOPLE } from '../table.js';
import { found } from '../meta.js';
import { frog, creature } from '../art2.js';
import * as P from '../paper.js';

const { terry: TERRY, nan: NAN, shelly: SHELLY, sal: SAL, lefty: LEFTY, coop: COOP, pat: PAT } = PEOPLE;

/* ======================= SHELL GAME ======================= */
scenes.shell = {
  enter({ boss = false, vault = null } = {}) {
    this.boss = boss; this.vault = vault; this.n = boss || vault ? 4 : 3; this.phase = 'bet'; this.t = 0; this.msg = vault ? 'Thaddeus Vault shuffles his own shells. Gold ones.' : boss ? 'Three-Shell Shelly. Four shells. No mercy.' : 'Watch the pea. Tap a shell to pick it. Hold a shell to peek (cheat).';
    this.ws = watchers(boss ? [{ name: 'Shelly', x: 480, y: 160, side: 1, spec: SHELLY }, { name: 'Terry', x: 200, y: 165, side: -1, spec: TERRY, scale: 0.7 }]
      : [{ name: 'Two-Shell Terry', x: 480, y: 160, side: 1, spec: TERRY }, { name: 'Nosy Nan', x: 200, y: 165, side: -1, spec: NAN, scale: 0.7 }]);
    if (vault) this.ws = watchers([{ name: 'Thaddeus Vault', x: 480, y: 160, side: 1, spec: PEOPLE.vault, boss: true }]);
    frame(this, { title: 'Shell game', minBet: boss ? chapter().boss.min : undefined });
    this.slots = [...Array(this.n)].map((_, i) => 480 + (i - (this.n - 1) / 2) * (this.n === 4 ? 130 : 160));
    this.cups = this.slots.map((x, i) => ({ slot: i, x, y: 360, lift: 0 }));
    this.play = btn('Play', () => this.start(), { cls: 'green', parent: this.acts });
    this.callBtn = btn('He palmed it!', () => this.callOut(), { cls: 'pink small', parent: this.acts }); this.callBtn.style.display = 'none';
    if (has('specs')) { this.xray = btn('X-ray specs', () => { this.xrayOn = true; toast('Tap a shell to see through it', { cls: 'warn', ms: 900 }); }, { cls: 'blue small', parent: this.acts }); this.xray.style.display = 'none'; }
    this.hold = null;
  },
  start() {
    if (!okStake(this)) return;
    this.stake = this.vault ? 0 : placeBet(this.bp.value, 1, 'shell');
    const tough = this.boss || this.vault, f = tough ? 1 : Math.min(1, this.stake / this.bp.min / 200);
    this.swaps = tough ? 12 + Math.round(Math.random() * 4) : 5 + Math.round(7 * f);
    this.swapDur = (tough ? 0.26 : 0.44 - 0.2 * f) * (has('spoon') ? 1.2 : 1);
    this.palmed = chance(tough ? 0.2 : 0.1 + 0.12 * f);
    this.cups.forEach((c, i) => { c.slot = i; c.x = this.slots[i]; c.lift = 0; });
    this.pea = Math.floor(Math.random() * this.n);
    this.phase = 'show'; this.t = 0; this.peek = null; this.xrayOn = false;
    this.play.style.display = 'none'; this.bp.el.style.visibility = 'hidden'; this.back.disabled = true;
    this.msg = 'Watch the pea\u2026';
  },
  nextSwap() {
    sfx('whoosh', { pitch: 0.8 + Math.random() * 0.5, vol: 0.6 });
    const a = Math.floor(Math.random() * this.n); let b = Math.floor(Math.random() * (this.n - 1)); if (b >= a) b++;
    this.sw = { a, b, t: 0 };
  },
  callOut() {
    if (this.phase !== 'pick') return;
    this.phase = 'reveal'; this.t = 0;
    const win = this.pea < 0;
    if (win) { addHeat(10); this.msg = 'Palmed it! Busted. He grumbles and pays up.'; }
    else { addHeat(5); this.msg = 'The pea was there all along. Everyone stares at you.'; }
    if (this.vault) { this.reveal(-1, win); return; }
    this.res = settle(this.stake, win, 1, 'Calling out a hustler');
    if (win && this.boss) this.bossWin = true;
    this.reveal(-1);
  },
  pickCup(i) {
    if (this.phase !== 'pick') return;
    if (this.xrayOn && !G.run.night.specsUsed) { G.run.night.specsUsed = true; this.xrayOn = false; this.peek = { cup: i, t: 0 }; if (this.xray) this.xray.style.display = 'none'; return; }
    this.phase = 'reveal'; this.t = 0;
    const win = this.pea === i;
    this.msg = win ? 'Found it!' : this.pea < 0 ? 'Empty\u2026 and so are the others. Palmed!' : 'Wrong shell.';
    if (this.vault) { this.reveal(i, win); return; }
    const pay = this.boss ? 2 : (rule().shellPay || 1);
    this.res = settle(this.stake, win, pay, this.boss ? `Beating ${chapter().boss.name}` : 'The shell game');
    if (win && this.boss) this.bossWin = true;
    this.reveal(i);
  },
  reveal(i, vaultWin) {
    this.chosen = i; this.callBtn.style.display = 'none'; if (this.xray) this.xray.style.display = 'none';
    if (this.vault) { vaultDone(this, vaultWin); return; }
    showResult(this.res);
    setTimeout(() => this.reset(), 1900);
  },
  reset() {
    if (this.bossWin) { this.bossWin = false; if (bossVictory('Shelly tips her hat. \u201CNobody\u2019s beaten me in eleven years.\u201D')) return; }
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
      if (anyLooking(this.ws)) { const i = this.hold.cup; this.hold = null; caught('SPOTTED lifting a shell!'); this.phase = 'reveal'; this.msg = 'The shell gets slammed down. Bet forfeited.'; if (this.vault) { this.reveal(i, false); return; } this.res = settle(this.stake, false, 0, 'Caught cheating at shells'); this.reveal(i); return; }
      if (this.hold.t >= 0.7) {
        const i = this.hold.cup; this.hold = null;
        const res = finishCheat(0.1, 6);
        if (res === 'fumble') { this.phase = 'reveal'; this.msg = 'You knock the shell over. Bet forfeited.'; if (this.vault) { this.reveal(i, false); return; } this.res = settle(this.stake, false, 0, 'Fumbling a shell'); this.reveal(i); }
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
    venueBg(g, t, this.vault ? 'island' : null);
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
      P.poly(g, 0, 0, [[-38, 0], [-26, -78], [26, -78], [38, 0]], this.vault ? '#f2c94c' : '#e9e4d8', 4, 'cup');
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
  enter({ vault = null } = {}) {
    this.vault = vault; this.phase = 'bet'; this.point = null; this.dice = [3, 4]; this.roll = null; this.loaded = 0; this.msg = 'Come-out roll: 7 or 11 wins, 2, 3 or 12 loses. Anything else is your point.';
    this.ws = watchers(vault ? [{ name: 'Thaddeus Vault', x: 480, y: 160, side: 1, spec: PEOPLE.vault, boss: true }, { name: 'The eye in the sky', x: 780, y: 120, side: -1, spec: PEOPLE.cam }]
      : [{ name: 'Big Sal', x: 480, y: 160, side: 1, spec: SAL }, { name: 'Lefty', x: 760, y: 165, side: -1, spec: LEFTY, scale: 0.7 }]);
    frame(this, { title: 'Alley dice' });
    this.rollBtn = btn('Roll', () => this.doRoll(), { cls: 'green', parent: this.acts });
    if (has('dicebag')) this.bagBtn = btn('Dice Bag: re-roll', () => this.reroll(), { cls: 'small blue', parent: this.acts });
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
    this.rollBtn.disabled = rolling || !!this.canReroll;
    this.rollBtn.textContent = this.point ? `Roll for ${this.point}` : 'Roll';
    this.cheat.el.disabled = rolling || this.loaded > 0;
    if (this.bagBtn) this.bagBtn.style.display = this.canReroll ? '' : 'none';
    this.bp.el.style.visibility = this.point || rolling ? 'hidden' : '';
    this.back.disabled = !!this.point || rolling;
  },
  busted(msg) {
    caught(msg);
    if (this.vault) { this.loaded = 0; vaultDone(this, false); return; }
    if (this.point) { this.res = settle(this.stake, false, 0, 'Caught with loaded dice'); showResult(this.res); this.point = null; }
    this.loaded = 0; this.phase = 'bet';
    setTimeout(() => afterRound(this), 900);
  },
  doRoll() {
    const r = G.run;
    if (!this.point) {
      if (!okStake(this)) return;
      this.stake = this.vault ? 0 : placeBet(this.bp.value, 1, 'dice');
    }
    this.canReroll = false;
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
    if (this.vault && !this.point && chance(0.15)) [a, b] = pick([[1, 1], [1, 2], [6, 6]]); // Vault's gold-plated dice
    this.roll = [a, b];
    this.sync();
  },
  reroll() {
    const n = ensureNight();
    if (n.bagUsed || !this.canReroll) return;
    n.bagUsed = true; this.canReroll = false;
    this.point = this.prevPoint; this.phase = 'rolling'; this.t = 0; sfx('roll');
    this.roll = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
    clearTimeout(this.bagTimer); toast('Dice Bag: re-roll!', { cls: 'warn', ms: 800 });
    this.sync();
  },
  land() {
    sfx('thud', { pitch: 1.4 }); sfx('thud', { pitch: 1.7, at: 0.07, vol: 0.6 }); fx.shake(0.1);
    const s = this.roll[0] + this.roll[1];
    this.dice = this.roll; this.phase = 'bet'; this.prevPoint = this.point;
    let done = null, pay = 1;
    if (!this.point) {
      if (s === 2 && has('snake')) { done = true; pay = 30; }
      else if (s === 7 || s === 11) done = true;
      else if ([2, 3, 12].includes(s)) done = false;
      else { this.point = s; this.msg = `Your point is ${s}. Roll it again before a 7.`; }
    } else if (s === this.point) done = true;
    else if (s === 7) done = false;
    else this.msg = `${s}. Still need ${this.point}.`;
    if (done !== null) {
      this.msg = done ? `${s}! You win.` : `${s}. You lose.`;
      this.point = null;
      if (this.vault) { vaultDone(this, done); this.sync(); return; }
      // a Dice Bag re-roll can undo a loss: hold the bet until you decide
      if (!done && has('dicebag') && !ensureNight().bagUsed) {
        this.canReroll = true; this.pendingLoss = true; this.msg += ' Re-roll it?'; this.sync();
        this.bagTimer = setTimeout(() => { if (this.canReroll) { this.canReroll = false; this.lose(); } }, 2600);
        return;
      }
      if (done) { this.res = settle(this.stake, true, pay, 'Alley dice'); showResult(this.res); }
      else this.lose();
      if (afterRound(this)) return;
    }
    this.sync();
  },
  lose() {
    if (curse('snake')) { G.run.cash = Math.max(0, G.run.cash - this.stake); toast('Snake Eyes Charm: double loss', { cls: 'warn' }); }
    this.res = settle(this.stake, false, 0, 'Alley dice'); showResult(this.res);
    this.sync();
    afterRound(this);
  },
  update(dt) {
    this.ws.forEach(w => w.update(dt));
    if (this.cheat.holding() && anyLooking(this.ws)) { this.cheat.stop(); this.busted('SPOTTED palming dice!'); this.sync(); }
    if (this.phase === 'rolling') { this.t += dt; if (this.t > 0.9) this.land(); }
  },
  draw(g, t) {
    venueBg(g, t, this.vault ? 'island' : null);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 160, 300, 640, 130, this.vault ? '#2a7a3a' : '#3e7bd8', 4, 'dblank'); P.rect(g, 170, 310, 620, 4, '#6fa0e8', 0, 'dstripe');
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

