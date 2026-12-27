// One race engine with three skins: pigeons (the alley), frogs (the riverboat) and the
// pet clinic's creatures (the Strip). Speed comes in bursts, so anything can win, but fit,
// fast racers win more often. The odds come from simulating the race 400 times.
import * as juice from '../juice.js';
import * as fx from '../fx.js';
import { scenes, sfx } from '../core.js';
import { G, has, curse, rule, omen, rand, chance, shuffle, pick } from '../state.js';
import { btn, toast, holdBtn } from '../ui.js';
import { watchers, finishCheat, caught, placeBet, settle } from '../casino.js';
import { frame, showResult, afterRound, okStake, venueBg, PEOPLE } from '../table.js';
import { frog, creature } from '../art2.js';
import { found } from '../meta.js';
import * as P from '../paper.js';

function simStep(b, dt, chaos, kind) {
  if (b.stall > 0) { b.stall -= dt; return; }
  if (!b.cur || chance(dt * 1.2)) b.cur = b.v * rand(0.55, 1.45) * (chaos > 1 ? rand(0.6, 1.4) : 1);
  b.x += b.cur * 0.085 * dt;
  if (chance(dt * (1.1 - b.f) * 0.5 * chaos)) b.stall = rand(0.3, 1.0);
  // the Static Cat zaps whoever is next to it now and then
  if (kind === 'creatures' && b.name.startsWith('Static') && chance(dt * 0.25)) b.zap = 0.4;
}

const SKINS = {
  race: {
    title: 'Pigeon races', what: 'pigeon', lanes: 6,
    names: ['Railgun', 'Pulse', 'Cryo', 'Tesla', 'Biscuit', 'Lady Coo', 'Breadwinner', 'Sir Flaps', 'Nugget', 'Gus Jr.', 'Dumpster Dan', 'Featherstone'],
    star: 'Railgun', cols: ['#8a8fa0', '#a0a4b0', '#6f7380', '#c8c0b0', '#7a6a5a', '#9a8fa8', '#b0a080', '#5a5f6a'],
    staff: [{ name: 'Coop the bookie', x: 200, y: 160, side: -1, spec: PEOPLE.coop, scale: 0.7 }, { name: 'Pigeon Pat', x: 760, y: 160, side: 1, spec: PEOPLE.pat, scale: 0.7 }],
    cheat: 'Toss breadcrumbs (hold)', cheatDone: n => `${n} found some bread`, caughtMsg: 'SPOTTED tossing breadcrumbs!', fumbleMsg: 'Your breadcrumbs scatter everywhere!',
    track: '#4a4458', draw: (g, b, x, y, t) => P.pigeon(g, x, y, { scale: 0.75, col: b.col, peck: b.stall > 0 && Math.floor(t * 8) % 2 === 0, fly: false }),
  },
  frogs: {
    title: 'Frog derby', what: 'frog', lanes: 6,
    names: ['Sir Hops', 'Lily', 'Big Gus', 'Toadally', 'Ribbitson', 'Puddles', 'Kermitage', 'Swampy', 'Hopscotch', 'Greenback', 'Old Croaker', 'Leapfrog'],
    star: 'Old Croaker', cols: ['#5fae55', '#7acc6a', '#3f8a3a', '#a8c84a', '#4a9a7a', '#8ab84a'],
    staff: [{ name: 'Lacewing the starter', x: 200, y: 160, side: -1, spec: PEOPLE.lacewing, scale: 0.7 }, { name: 'The eye in the sky', x: 760, y: 110, side: 1, spec: PEOPLE.cam }],
    cheat: 'Spike their water with coffee (hold)', cheatDone: n => `Your frog\u2019s wired on coffee!`, caughtMsg: 'SPOTTED pouring coffee in the trough!', fumbleMsg: 'You spill hot coffee on the starter!',
    track: '#2a6a8a', mine: true, draw: (g, b, x, y, t) => frog(g, x, y, { scale: 0.8, col: b.col, hop: b.stall > 0 ? 0 : Math.abs(Math.sin(t * 9 + b.ph)) * 10 }),
  },
  creatures: {
    title: 'Critter Cup', what: 'critter', lanes: 5,
    names: ['Gloop', 'Pebblet', 'Static Cat', 'Fernling', 'Mothhound'], fixed: true,
    staff: [{ name: 'Tex the bookie', x: 200, y: 160, side: -1, spec: PEOPLE.tex, scale: 0.7 }, { name: 'The eye in the sky', x: 760, y: 110, side: 1, spec: PEOPLE.cam }],
    cheat: 'Shake a treat bag (hold)', cheatDone: n => `Your critter smells treats!`, caughtMsg: 'SPOTTED shaking a treat bag!', fumbleMsg: 'Every critter charges at you!',
    track: '#3a2a5a', mine: true, draw: (g, b, x, y, t) => creature(g, x, y, b.name, { scale: 0.8, t, zap: b.zap > 0 }),
  },
};

function raceScene(kind) {
  const S = SKINS[kind];
  return {
    enter() {
      this.ws = watchers(S.staff);
      frame(this, { title: S.title });
      this.startBtn = btn('Start race', () => this.start(), { cls: 'green', parent: this.acts });
      this.cheat = holdBtn(S.cheat, 0.8, {
        parent: this.acts, cls: 'small',
        onDone: () => {
          const res = finishCheat(0.1, 6);
          if (res === 'ok') {
            if (S.mine) { const b = this.racers[this.pick]; b.boost = 2.2; b.stall = 0; toast(S.cheatDone(b.name), { cls: 'good', ms: 900 }); }
            else { const lead = this.racers.filter((b, i) => i !== this.pick).sort((a, b) => b.x - a.x)[0]; if (lead) { lead.stall = 2.4; lead.crumbs = 2.4; toast(S.cheatDone(lead.name), { cls: 'good', ms: 900 }); } }
          } else if (res === 'fumble') this.dq(S.fumbleMsg);
          this.cheat.el.disabled = true;
        },
      });
      if (has('whistle')) this.whistle = btn('Dog whistle', () => this.blow(), { cls: 'small blue', parent: this.acts });
      this.setup();
    },
    setup() {
      let names = S.fixed ? S.names.slice() : shuffle(S.names.filter(n => n !== S.star)).slice(0, S.lanes - 1);
      if (!S.fixed) names.splice(Math.floor(Math.random() * S.lanes), 0, S.star);
      this.racers = names.map((name, i) => ({ name, v: name === S.star ? 1.04 : rand(0.94, 1.04), f: rand(0.5, 0.95), col: (S.cols || ['#fff'])[i % (S.cols || ['#fff']).length], x: 0, stall: 0, ph: Math.random() * 6 }));
      const chaos = omen().race || 1, wins = this.racers.map(() => 0);
      for (let k = 0; k < 400; k++) {
        const sim = this.racers.map(b => ({ ...b, x: 0, stall: 0, cur: 0 }));
        for (let s = 0; s < 400; s++) { sim.forEach(b => simStep(b, 0.1, chaos, kind)); const w = sim.findIndex(b => b.x >= 1); if (w >= 0) { wins[w]++; break; } }
      }
      this.racers.forEach((b, i) => {
        b.p = Math.max(0.01, wins[i] / 400);
        b.odds = Math.min(40, Math.max(0.5, Math.round((1 / b.p * 0.85 - 1) * rand(0.75, 1.25) * 2) / 2));
      });
      this.pick = null; this.phase = 'bet'; this.voided = false; this.winner = null; this.whistled = false;
      this.cheat.el.disabled = true; if (this.whistle) this.whistle.disabled = true;
      this.startBtn.style.display = ''; this.bp.el.style.visibility = ''; this.back.disabled = false;
      this.msg = `Tap a ${S.what} to back it. Odds are what it pays.`;
    },
    start() {
      if (this.pick == null) { toast(`Tap a ${S.what} first`, { cls: 'warn' }); return; }
      if (!okStake(this)) return;
      this.stake = placeBet(this.bp.value, 2, kind);
      this.racers.forEach((b, i) => { b.x = i === this.pick && has('seed') ? 0.04 : 0; b.stall = 0; b.cur = 0; b.boost = 0; if (i === this.pick && has('stopwatch')) b.v *= 1.08; });
      this.phase = 'race'; this.startBtn.style.display = 'none'; this.bp.el.style.visibility = 'hidden'; this.back.disabled = true;
      this.cheat.el.disabled = false; if (this.whistle) this.whistle.disabled = false;
      sfx(kind === 'race' ? 'coo' : 'tick');
      this.msg = `Go, ${this.racers[this.pick].name}!`;
    },
    blow() {
      if (this.whistled || this.phase !== 'race') return;
      this.whistled = true; this.whistle.disabled = true;
      this.racers.forEach((b, i) => { if (i !== this.pick) b.stall = Math.max(b.stall, 0.8); });
      toast('Everyone else stops to listen', { cls: 'good', ms: 900 });
    },
    dq(msg) {
      caught(msg); this.voided = true;
      this.msg = 'Your bet is void. The race goes on without your money.';
    },
    finish(w) {
      this.phase = 'done'; this.winner = w; this.cheat.el.disabled = true;
      const b = this.racers[this.pick], win = !this.voided && w === this.pick;
      let profit = b.odds; if (rule().longshot && b.odds >= 5) profit *= 2;
      this.res = settle(this.stake, win, profit, `${S.title} (${b.name})`);
      if (this.voided && !win) this.res.notes = [];
      this.msg = `${this.racers[w].name} wins!`;
      if (kind === 'creatures' && this.racers[w].name === 'Pebblet') found('creatures');
      showResult(this.res);
      setTimeout(() => { if (!afterRound(this)) this.setup(); }, 2000);
    },
    update(dt) {
      this.ws.forEach(w => w.update(dt));
      if (this.cheat.holding() && this.phase === 'race' && this.ws.some(w => w.sees())) { this.cheat.stop(); this.cheat.el.disabled = true; this.dq(S.caughtMsg); }
      if (this.phase !== 'race') return;
      const chaos = omen().race || 1;
      this.racers.forEach((b, i) => {
        if (b.zap > 0) { b.zap -= dt; this.racers.forEach((o, j) => { if (Math.abs(j - i) === 1 && Math.abs(o.x - b.x) < 0.08) o.stall = Math.max(o.stall, 0.3); }); }
        const before = b.x; simStep(b, dt, chaos, kind);
        if (b.boost > 0) { b.x += (b.x - before) * 0.9; b.boost -= dt; }
        if (b.crumbs) b.crumbs = Math.max(0, b.crumbs - dt);
      });
      // the home stretch: the crowd gets loud, and a close race gets a drumroll
      const xs = this.racers.map(b => b.x).sort((a, b) => b - a);
      if (xs[0] > 0.78 && !this.stretch) { this.stretch = true; sfx('crowd'); juice.suspense(0.9); if (xs[0] - xs[1] < 0.05) fx.text(480, 200, 'NECK AND NECK!', { col: '#ffd84a', size: 40, wob: 0.08 }); }
      this.stepT = (this.stepT || 0) + dt; if (this.stepT > 0.16) { this.stepT = 0; sfx('tick', { pitch: 0.5 + Math.random() * 0.2, vol: 0.4 }); }
      const w = this.racers.findIndex(b => b.x >= 1);
      if (w >= 0) { this.stretch = false; sfx('crowd', { vol: 1.4 }); this.finish(w); }
    },
    laneY(i) { return 228 + i * (192 / S.lanes); },
    down(x, y) {
      if (this.phase !== 'bet') return;
      const h = 192 / S.lanes, i = Math.floor((y - 228) / h);
      if (i >= 0 && i < S.lanes && x > 100) { this.pick = i; sfx('tick'); if (this.racers[i].name === 'Railgun') found('railgun'); this.msg = `Backing ${this.racers[i].name} at ${this.racers[i].odds}:1.`; }
    },
    draw(g, t) {
      venueBg(g, t);
      this.ws.forEach(w => w.draw(g));
      const h = 192 / S.lanes;
      P.rect(g, 100, 222, 820, 200, S.track, 4, 'track' + kind);
      P.rect(g, 880, 222, 8, 200, '#f6e9c9', 0, 'finish');
      const showP = has('form') || has('stopwatch');
      this.racers.forEach((b, i) => {
        const y = this.laneY(i), mine = i === this.pick;
        if (mine) P.rect(g, 104, y, 812, h - 2, 'rgba(255,216,74,.25)', 0, 'mylane' + kind);
        P.rect(g, 104, y + h - 2, 812, 2, 'rgba(255,255,255,.18)', 0, 'lanel');
        P.text(g, b.name, 110, y + h * 0.35, { size: 13, col: '#f6e9c9', font: 'Nunito', align: 'left', weight: 800 });
        P.text(g, `${b.odds}:1${showP ? `  (${Math.round(b.p * 100)}%)` : ''}`, 110, y + h * 0.75, { size: 12, col: '#ffd84a', font: 'Nunito', align: 'left', weight: 800 });
        const px = 220 + Math.min(1, b.x) * 650;
        if (b.crumbs) for (let k = 0; k < 4; k++) P.oval(g, px + 20 + k * 6, y + h - 6, 2, 2, '#e8c070', 0, 'crumb');
        if (b.boost > 0) P.text(g, '\u2615', px - 24, y + h * 0.5, { size: 14, col: '#fff' });
        S.draw(g, b, px, y + h - 2, t);
      });
      P.text(g, this.msg, 480, 206, { size: 22, col: '#fff', stroke: P.INK, sw: 5 });
    },
  };
}
scenes.race = raceScene('race');
scenes.frogs = raceScene('frogs');
scenes.creatures = raceScene('creatures');
