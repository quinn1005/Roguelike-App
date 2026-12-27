// Odd Todd's wacky quick bets. Each one is a short scene: pick a side, watch it play out, get paid.
// Most are pure luck with a small house edge. Spot the Fake rewards a sharp eye.
import * as juice from '../juice.js';
import { scenes, go, sfx } from '../core.js';
import { G, has, earn, cents, rand, chance, pick, shuffle, save, nice, chapter, tableMax, tableMin } from '../state.js';
import { placeBet, settle, ensureNight } from '../casino.js';
import { venueBg } from '../venues.js';
import { el, btn, at, modal, toast, betPicker } from '../ui.js';
import { hud } from '../hud.js';
import { found } from '../meta.js';
import { card, frog, creature } from '../art2.js';
import * as P from '../paper.js';

/*
 * A bet: outcomes the world picks from (with odds), picks you can choose (each wins on some outcomes
 * and pays a profit multiple), a story line per outcome and a drawing. kind 'race' bets use lanes.
 */
const race = (names, col) => ({ kind: 'race', lanes: names, col });
export const BETS = {
  pigeondefense: {
    name: 'Pigeon Defense', desc: 'A kid on the stoop is playing Pigeon Defense. Wave 10 has the boss pigeon. Does he hold?', ref: 'pigeondef',
    out: [['hold', 0.45], ['fall', 0.55]], picks: [['He holds (pays 11:10)', ['hold'], 1.1], ['Boss gets through (7:10)', ['fall'], 0.7]],
    story: { hold: 'The boss pigeon goes down! The kid screams.', fall: 'The boss pigeon flaps through the gate. The kid throws the controller.' },
  },
  roach: { name: 'Roach rally', desc: 'Three cockroaches behind the diner. Pick one. Pays 17:10.', ...race(['Speedy', 'Gus', 'Nibbles'], '#5a3a22'), pays: 1.7 },
  socks: {
    name: 'The sock dryer', desc: 'How many unmatched socks come out of the laundromat dryer?',
    out: [['0', 0.2], ['1', 0.45], ['2', 0.35]], picks: [['None (7:2)', ['0'], 3.5], ['Exactly one (1:1)', ['1'], 1], ['Two or more (8:5)', ['2'], 1.6]],
    story: { 0: 'Every sock has its partner. A miracle.', 1: 'One lonely sock. As always.', 2: 'Socks everywhere. Nothing matches. Chaos.' },
  },
  spotfake: { name: 'Spot the Fake', desc: 'Three cards. One is a fake. Find it and Todd pays 9:5. A sharp eye helps.', kind: 'spot', pays: 1.8, ref: 'spotfake' },
  hotdog: {
    name: 'Hot dog showdown', desc: 'Big Earl vs. Tiny Tina at the food truck. Who eats more in a minute?',
    out: [['earl', 0.6], ['tina', 0.4]], picks: [['Big Earl (11:20)', ['earl'], 0.55], ['Tiny Tina (13:10)', ['tina'], 1.3]],
    story: { earl: 'Big Earl wins with 14 hot dogs and a nap.', tina: 'Tiny Tina wins! Nobody knows where she put them.' },
  },
  goldfish: {
    name: 'Goldie the goldfish', desc: 'Todd drops a flake in the bowl. Does Goldie eat it in 5 seconds?',
    out: [['eat', 0.5], ['ignore', 0.5]], picks: [['She eats (9:10)', ['eat'], 0.9], ['She ignores it (9:10)', ['ignore'], 0.9]],
    story: { eat: 'Gulp. Goldie is a professional.', ignore: 'Goldie stares into the middle distance.' },
  },
  gradeguess: {
    name: 'Grade guess', desc: 'Gemline is grading a card on live TV. Will it get a 9 or 10?', ref: 'loupe',
    out: [['high', 0.35], ['low', 0.65]], picks: [['9 or 10 (8:5)', ['high'], 1.6], ['8 or lower (2:5)', ['low'], 0.4]],
    story: { high: 'GEM MINT 10! The collector faints.', low: 'A 6. Soft corners. The collector weeps.' },
  },
  bestinshow: { name: 'Best in show', desc: 'The county dog show. Pick the winner. Pays 13:5.', ...race(['Biscuit', 'Lady Woof', 'Captain', 'Muffin'], '#c9a477'), pays: 2.6, show: true },
  balloon: {
    name: 'Balloon animal', desc: 'A clown is making a giraffe. Does the balloon pop before he finishes?',
    out: [['pop', 0.3], ['fine', 0.7]], picks: [['It pops (2:1)', ['pop'], 2], ['He finishes (3:10)', ['fine'], 0.3]],
    story: { pop: 'POP! The clown keeps smiling. His eyes do not.', fine: 'A lovely giraffe. It looks a bit like a dog.' },
  },
  duckpond: { name: 'Duck pond derby', desc: 'Four rubber ducks race down the creek. Pays 13:5.', ...race(['Quackers', 'Sir Duck', 'Bubbles', 'Admiral'], '#ffd84a'), pays: 2.6 },
  mime: {
    name: 'Make the mime laugh', desc: 'Make faces at the mime for 10 seconds. Does he crack?',
    out: [['crack', 0.4], ['stone', 0.6]], picks: [['He cracks (13:10)', ['crack'], 1.3], ['Stone cold (1:2)', ['stone'], 0.5]],
    story: { crack: 'A snort! He tries to pass it off as being trapped in a box.', stone: 'Nothing. You may have lost a part of yourself.' },
  },
  highscore: {
    name: 'High score', desc: 'A kid on a handheld is going for the Neon Bastion high score. Does he get it?', ref: 'handheld',
    out: [['yes', 0.3], ['no', 0.7]], picks: [['New high score (2:1)', ['yes'], 2], ['Game over (2:5)', ['no'], 0.4]],
    story: { yes: 'NEW HIGH SCORE. He enters his initials: B.U.T.', no: 'Sector 9 gets him. It always does.' },
  },
  waiter: {
    rich: true, name: 'The champagne tower', desc: 'A waiter carries a champagne tower across the yacht deck. Does it make it?',
    out: [['drop', 0.25], ['safe', 0.75]], picks: [['Crash (13:5)', ['drop'], 2.6], ['Makes it (1:5)', ['safe'], 0.2]],
    story: { drop: 'CRASH. A billionaire claps slowly.', safe: 'Not a drop spilled. The waiter bows.' },
  },
  elevator: { rich: true, name: 'The billionaire elevator', desc: 'Which floor does Mr. Vance\u2019s private elevator stop at first? Pays 7:2.', kind: 'floors', pays: 3.5, ref: 'vance' },
  // the private tables on the Riviera
  yachtducks: { name: 'Yacht duck regatta', desc: 'Four golden rubber ducks race between two yachts. Pays 13:5.', ...race(['Duck I', 'Duck II', 'Duck III', 'Duck IV'], '#f2c94c'), pays: 2.6, rich: true },
  polo: { name: 'Polo goats', desc: 'Mr. Vance\u2019s polo is played on goats. Pick the goat that scores first. Pays 13:5.', ...race(['Sir Bleats', 'Captain Chewy', 'Gruff Daddy', 'Lady Hay'], '#e8e0d0'), pays: 2.6, rich: true, ref: 'vance' },
  market: {
    name: 'The closing bell', desc: 'VP Glimmerstone bets on the market every afternoon. Up or down at the close?', rich: true, ref: 'glimmer',
    out: [['up', 0.5], ['down', 0.5]], picks: [['Up (9:10)', ['up'], 0.9], ['Down (9:10)', ['down'], 0.9]],
    story: { up: 'Up 2%. Glimmerstone takes credit.', down: 'Down 3%. Glimmerstone blames the moon.' },
  },
  colossus: {
    name: 'Diamond hands', desc: 'The Rock Candy Colossus has held his stock for 40 years. Will he finally sell today?', rich: true, ref: 'colossus',
    out: [['sell', 0.25], ['hold', 0.75]], picks: [['He sells (5:2)', ['sell'], 2.5], ['Diamond hands (1:5)', ['hold'], 0.2]],
    story: { sell: 'He sells! Then buys it all back an hour later.', hold: '\u201CDiamond hands,\u201D he says, and goes back to sleep.' },
  },
  duchess: {
    name: 'Duchess\u2019s mood', desc: 'Will Duchess, Mr. Vance\u2019s Static Cat, sit on his lap or zap him?', rich: true, ref: 'vance',
    out: [['lap', 0.45], ['zap', 0.55]], picks: [['Lap (11:10)', ['lap'], 1.1], ['Zap (7:10)', ['zap'], 0.7]],
    story: { lap: 'She curls up on his lap. He doesn\u2019t dare move.', zap: 'ZAP. Mr. Vance\u2019s hair is now a cloud.' },
  },
  dog: {
    name: 'Weigh the yacht dog', desc: 'The captain\u2019s dog is being weighed. Over or under 30 lbs?',
    out: [['over', 0.5], ['under', 0.5]], picks: [['Over (9:10)', ['over'], 0.9], ['Under (9:10)', ['under'], 0.9]],
    story: { over: '34 lbs. He is a very good, very large boy.', under: '22 lbs. Mostly fluff.' },
  },
};

const toddMax = () => nice(chapter().max / 2);
function draws(out) { let x = Math.random(); for (const [id, p] of out) if ((x -= p) < 0) return id; return out[out.length - 1][0]; }

scenes.bet = {
  enter({ kind, back = 'todd' }) {
    const D = BETS[kind];
    this.kind = kind; this.D = D; this.backTo = back; this.table = back === 'private'; this.racers = null; this.phase = 'bet'; this.t = 0; this.out = null; this.mine = null;
    hud();
    const panel = at(el('div', 'card'), 30, 380, 900); panel.style.setProperty('--r', '0deg');
    panel.innerHTML = `<h3>${D.name}</h3>`;
    const row = el('div', 'row', '', panel); row.style.justifyContent = 'space-between'; row.style.alignItems = 'center';
    this.bp = this.table ? betPicker(row, { max: tableMax, min: tableMin() }) : betPicker(row, { max: toddMax });
    const ch = el('div', 'row', '', row); ch.style.margin = '0';
    this.row = row;
    if (D.kind === 'race') {
      D.lanes.forEach((n, i) => btn(n, () => this.start(i), { cls: 'small', parent: ch }));
    } else if (D.kind === 'spot') {
      this.fake = Math.floor(Math.random() * 3); this.flaw = pick(['star', 'corner', 'colour']);
      [0, 1, 2].forEach(i => btn(`Card ${i + 1}`, () => this.start(i), { cls: 'small', parent: ch }));
    } else if (D.kind === 'floors') {
      [1, 2, 3, 4, 5].forEach(f => btn(`Floor ${f}`, () => this.start(f), { cls: 'small', parent: ch }));
    } else D.picks.forEach(([label, wins], i) => btn(label + (has('binoculars') ? ` <small>${Math.round(D.out.filter(o => wins.includes(o[0])).reduce((a, o) => a + o[1], 0) * 100)}%</small>` : ''), () => this.start(i), { cls: 'small' + (i ? ' cream' : ''), parent: ch }));
    if (D.ref) found(D.ref);
  },
  start(choice) {
    const r = G.run, D = this.D, stake = this.bp.value;
    if (stake < (this.table ? tableMin() : 1)) { toast(this.table ? `The minimum is ${cents(tableMin())}` : 'Pick a bet first', { cls: 'warn' }); return; }
    if (this.table) { this.stake = placeBet(stake, 2, 'private:' + this.kind); ensureNight().privUsed = [...(ensureNight().privUsed || []), this.kind]; }
    else { r.cash -= stake; this.stake = stake; r.today.toddUsed.push(this.kind); }
    this.mine = choice; this.phase = 'play'; this.t = 0;
    this.row.style.visibility = 'hidden';
    if (D.kind === 'race') this.racers = D.lanes.map(n => ({ n, x: 0, v: rand(0.9, 1.1), stall: 0 }));
    else if (D.kind === 'floors') this.out = 1 + Math.floor(Math.random() * 5);
    else if (D.kind !== 'spot') this.out = draws(D.out);
    sfx('tick');
  },
  finish(win, mult, line) {
    const r = G.run;
    if (this.table) {
      const res = settle(this.stake, win, mult, this.D.name); this.phase = 'done'; save();
      modal(win ? 'You win!' : 'You lose', `<p class="price">${res.net >= 0 ? '+' : '\u2212'}${cents(Math.abs(res.net))}</p><p>${line}</p>${res.notes.map(n => `<p><small>${n}</small></p>`).join('')}`, [['Back to the tables', () => go('private'), 'green']]);
      return;
    }
    let net = -this.stake;
    if (win) { const profit = Math.round(this.stake * mult * (has('pencil') ? 1.25 : 1)); earn(this.stake + profit); net = profit; r.streak++; } else r.streak = 0;
    juice.result({ net }, this.stake);
    r.stats.bets++; if (win) r.stats.wins++;
    if (net > r.stats.best) { r.stats.best = net; r.stats.bestWhat = this.D.name; }
    if (net < r.stats.worst) { r.stats.worst = net; r.stats.worstWhat = this.D.name; }
    this.phase = 'done'; save();
    modal(win ? 'You win!' : 'You lose', `<p class="price">${net >= 0 ? '+' : '\u2212'}${cents(Math.abs(net))}</p><p>${line}</p>`, [['Back to Todd', () => go('todd'), 'green']]);
  },
  update(dt) {
    if (this.phase !== 'play') return;
    this.t += dt;
    const D = this.D;
    if (D.kind === 'race') {
      for (const b of this.racers) {
        if (b.stall > 0) { b.stall -= dt; continue; }
        if (chance(dt * 0.6)) b.stall = rand(0.2, 0.8);
        b.x += b.v * rand(0.5, 1.5) * 0.16 * dt;
      }
      const w = this.racers.findIndex(b => b.x >= 1);
      if (w >= 0) { this.phase = 'wait'; this.out = w; setTimeout(() => this.finish(w === this.mine, D.pays, `${D.lanes[w]} wins!`), 600); }
    } else if (this.t > 2.4) {
      this.phase = 'wait';
      if (D.kind === 'spot') setTimeout(() => this.finish(this.mine === this.fake, D.pays, this.mine === this.fake ? 'Sharp eye. Todd grumbles.' : `Card ${this.fake + 1} was the fake. Look at the ${this.flaw === 'colour' ? 'colour' : this.flaw}.`), 300);
      else if (D.kind === 'floors') setTimeout(() => this.finish(this.mine === this.out, D.pays, `Ding. Floor ${this.out}. ${this.out === 5 ? 'The penthouse. Duchess the cat steps out.' : 'A man in a robe steps out with a smoothie.'}`), 300);
      else { const [, wins, mult] = D.picks[this.mine]; setTimeout(() => this.finish(wins.includes(this.out), mult, D.story[this.out]), 300); }
    }
  },
  draw(g, t) {
    const D = this.D, u = Math.min(1, this.t / 2.4);
    if (this.table) venueBg(g, t, 'riviera'); else { P.fill(g, '#e9d9b0'); P.grainOver(g, 0.15); P.rect(g, 0, 330, 960, 210, '#a07a50', 3, 'bfloor'); }
    if (D.kind === 'race') {
      P.rect(g, 120, 90, 720, 220, D.show ? '#5fae55' : '#6fa0c8', 4, 'btrack' + this.kind);
      D.lanes.forEach((n, i) => {
        const y = 110 + i * (200 / D.lanes.length), b = this.racers ? this.racers[i] : { x: 0 };
        P.text(g, n, 130, y + 10, { size: 14, col: '#fff', font: 'Nunito', weight: 800, align: 'left' });
        const x = 230 + Math.min(1, b.x) * 560;
        if (this.mine === i) P.rect(g, 124, y, 712, 200 / D.lanes.length - 4, 'rgba(255,216,74,.3)', 0, 'blane');
        if (this.kind === 'roach') { P.oval(g, x, y + 22, 16, 8, D.col, 2, 'roach'); g.strokeStyle = P.INK; g.lineWidth = 1.5; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x + k * 6, y + 22); g.lineTo(x + k * 6 + Math.sin(t * 30 + k) * 3, y + 32); g.stroke(); } }
        else if (this.kind === 'duckpond') { P.oval(g, x, y + 22, 16, 11, D.col, 2, 'duck'); P.oval(g, x + 12, y + 12, 8, 7, D.col, 2, 'duckh'); P.poly(g, x + 18, y + 12, [[0, 0], [8, 2], [0, 4]], '#ff8a3a', 0, 'beak'); }
        else P.cat(g, x, y + 34, { scale: 0.6, col: ['#c9a477', '#fbf8ef', '#5a3a22', '#e0903a'][i] });
      });
    } else if (D.kind === 'spot') {
      [0, 1, 2].forEach(i => {
        const x = 300 + i * 180, f = i === this.fake;
        card(g, x, 190, { r: 12, s: 1 }, { w: 110 });
        P.star(g, x, 160, 14, 6, f && this.flaw === 'colour' ? '#f0b030' : '#ffd84a', 0, f && this.flaw === 'star' ? 6 : 5);
        if (f && this.flaw === 'corner') { g.fillStyle = '#e9d9b0'; g.beginPath(); g.moveTo(x + 55, 113); g.lineTo(x + 45, 113); g.lineTo(x + 55, 123); g.fill(); }
        P.text(g, `${i + 1}`, x, 300, { size: 24 });
        if (this.phase !== 'bet' && u >= 1 && f) P.text(g, 'FAKE', x, 190, { size: 30, col: '#d23c3c', stroke: '#fff', sw: 4, rot: -0.2 });
      });
      P.text(g, 'Look closely\u2026', 480, 60, { size: 26 });
    } else if (D.kind === 'floors') {
      P.rect(g, 380, 60, 200, 260, '#c9a85a', 4, 'elev'); P.rect(g, 400, 100, 160, 210, '#8a7a5a', 0, 'elevd');
      const f = this.phase === 'bet' ? 1 : u < 1 ? 1 + Math.floor((t * 6) % 5) : this.out;
      for (let k = 1; k <= 5; k++) P.oval(g, 400 + k * 27, 80, 9, 9, k === f ? '#ffd84a' : '#5a4a2a', 1, 'eflo');
      P.text(g, String(f), 480, 200, { size: 60, col: '#ffd84a' });
    } else {
      // a drumroll, then the answer on a paper card
      P.person(g, 240, 330, { tag: 'todd', coat: '#8a7a5a', hat: 'fedora', hatCol: '#4a3a2a', mustache: '#3a2a1a', scale: 1, arm: this.phase === 'bet' ? -1 : -2.4 + Math.sin(t * 20) * 0.3 });
      if (this.phase === 'bet') P.text(g, D.name, 560, 160, { size: 40 });
      else if (u < 1) { P.text(g, 'drumroll' + '.'.repeat(1 + Math.floor(t * 4) % 3), 560 + Math.sin(t * 40) * 2, 160, { size: 36 }); P.rect(g, 400, 220, 320 * u, 12, '#d23c3c', 0, 'roll'); }
      else { g.save(); g.translate(560, 170); g.rotate(-0.04); P.rect(g, -220, -60, 440, 120, '#fbf8ef', 4, 'answer'); g.restore(); P.text(g, (D.story[this.out] || '').slice(0, 44), 560, 170, { size: 18, font: 'Nunito', weight: 800 }); }
      if (this.kind === 'goldfish') { P.oval(g, 760, 290, 60, 50, 'rgba(190,230,245,.8)', 3, 'bowl'); P.oval(g, 760 + Math.sin(t * 2) * 25, 295, 14, 9, '#ff8a3a', 1, 'fish'); }
      if (this.kind === 'balloon' || this.kind === 'mime') P.person(g, 780, 330, { tag: this.kind, coat: this.kind === 'mime' ? '#fbf8ef' : '#ff5ab0', hat: this.kind === 'mime' ? 'beanie' : 'cap', hatCol: '#1a1a1a', skin: this.kind === 'mime' ? '#fff' : '#f0c8a8', scale: 0.9, dir: -1, arm: -2 });
    }
  },
};

/* ---------- the private tables on the Riviera: rich people betting on anything ---------- */
const HOSTS = 'Mr. Vance, VP Glimmerstone and the Rock Candy Colossus';
scenes.private = {
  enter() {
    const r = G.run, n = ensureNight();
    if (!n.privOffers) n.privOffers = shuffle(Object.keys(BETS).filter(k => BETS[k].rich)).slice(0, 4);
    hud({ heat: true, hours: true });
    const c = at(el('div', 'card', `<h2>The private tables</h2><p><small>${HOSTS} bet on whatever they can see from the deck. Table stakes, 2 hours a bet. Each bet once a night.</small></p>`), 30, 70, 560);
    c.style.setProperty('--r', '-1deg');
    const opts = el('div', 'opts', '', c);
    for (const k of n.privOffers) {
      const D = BETS[k], used = (n.privUsed || []).includes(k);
      const o = el('div', 'opt', `<p><b>${D.name}</b><br><small>${D.desc}</small></p>`, opts);
      btn(used ? 'Done' : 'Bet', () => go('bet', { kind: k, back: 'private' }), { cls: 'small green', parent: o }).disabled = used || r.hours < 2 || r.cash < tableMin();
    }
    at(btn('\u2190 Leave', () => go('venue'), { cls: 'dark' }), 830, 480);
  },
  draw(g, t) {
    venueBg(g, t, 'riviera');
    P.person(g, 720, 470, { tag: 'vance', coat: '#2c2c3a', hair: '#e8e8e8', skin: '#f0c8a8', scale: 1.1, dir: -1, arm: -1 });
    P.cat(g, 790, 380, { scale: 1, col: '#f2d65a' });
    P.person(g, 860, 470, { tag: 'colossus', coat: '#ff8fb1', skin: '#f4d8e8', scale: 1.3, dir: -1, arm: -0.4 });
  },
};
