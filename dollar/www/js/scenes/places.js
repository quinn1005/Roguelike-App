// Daytime places: the pawn shop, the Last Stop Diner food truck, Odd Todd's quick bets and street events.
import * as juice from '../juice.js';
import { scenes, go, sfx } from '../core.js';
import { G, RELICS, OMENS, CHAPTERS, has, earn, addHeat, cents, fmt, rand, chance, pick, shuffle, discount, gigEnergy, gigScale, save, chapter, priceScale, tableMax, nice, loanRate } from '../state.js';
import { el, btn, at, modal, toast, float, relicHTML, betPicker, hotspot } from '../ui.js';
import { hud } from '../hud.js';
import { found } from '../meta.js';
import { BETS } from './bets.js';
import * as P from '../paper.js';

const ps = () => priceScale();
const sellPrice = id => Math.max(1, Math.floor(RELICS[id].price * ps() / 2));
const buyPrice = id => Math.round(RELICS[id].price * ps() * discount());
const REF_ON_BUY = { loupe: 'loupe', void: 'voidshard', petcorp: 'petcorp' };
/** What Lou's slab is worth today: three buy-ins if real (more each chapter), a dollar if not. */
const grailValue = () => G.run.grailReal ? Math.round(chapter().buyIn * (3 + G.run.chapter * 0.5)) : 100;
function addRelic(id) { const r = G.run; if (r.relics.length >= r.pockets) return false; r.relics.push(id); return true; }

/* ---------- pawn shop ---------- */
scenes.pawn = {
  enter() { hud(); this.box = el('div', 'pass'); at(this.box, 0, 0, 960, 540); this.build(); hotspot(640, 340, 70, 70, () => { found('cactus'); toast('The cactus\u2019s phone lights up. No new messages.', { ms: 1600 }); }); },
  build() {
    const r = G.run, box = this.box;
    box.innerHTML = '';
    const shelf = at(el('div', 'shelf', '', box), 30, 70);
    r.today.pawn.forEach((id, i) => {
      const c = el('div', 'card', '', shelf); c.style.setProperty('--r', [-1.5, 1, -0.5][i] + 'deg');
      if (!id) { c.innerHTML = '<h3>Sold</h3><p>Gus is already looking for the next bit of junk.</p>'; return; }
      c.innerHTML = relicHTML(id);
      const row = el('div', 'opt', `<span class="price">${cents(buyPrice(id))}</span>`, c);
      const b = btn('Buy', () => {
        if (r.cash < buyPrice(id)) { toast('Not enough cash', { cls: 'warn' }); return; }
        if (!addRelic(id)) { toast('Pockets full: sell something', { cls: 'warn' }); return; }
        r.cash -= buyPrice(id); r.today.pawn[i] = null; if (REF_ON_BUY[id]) found(REF_ON_BUY[id]); sfx('coin'); save(); this.build();
      }, { cls: 'green small', parent: row });
      b.disabled = r.cash < buyPrice(id) || r.relics.length >= r.pockets;
    });
    const sell = at(el('div', 'card', '<h3>Sell to Gus</h3>', box), 30, 360, 560);
    sell.style.setProperty('--r', '0.5deg');
    if (!r.relics.length) el('p', '', 'Your pockets are empty.', sell);
    const row = el('div', 'row', '', sell); row.style.justifyContent = 'flex-start';
    if (has('grail')) btn('Get the slab appraised', () => {
      const v = grailValue();
      modal('The appraisal', r.grailReal ? `<p>Gus holds the slab to the light for a long time. Then he sits down. \u201CIt\u2019s real.\u201D</p><p class="price">${fmt(v)}</p><p>Sell it now? It\u2019ll be worth more in a later chapter.</p>` : '<p>Gus squints. \u201CThe hologram\u2019s a sticker. Graded 10 by \u2026Apex Grading? Never heard of them.\u201D</p><p class="price">$1.00</p>',
        [['Sell it', () => { r.relics.splice(r.relics.indexOf('grail'), 1); earn(v); found('lou'); if (!r.grailReal) found('apex'); sfx(r.grailReal ? 'win' : 'lose'); save(); this.build(); }, 'red'], ['Keep it', null, 'cream']]);
    }, { cls: 'small pink', parent: row, r: 0 });
    for (const id of r.relics.filter(id => id !== 'grail')) btn(`${RELICS[id].name} \u2192 ${cents(sellPrice(id))}`, () => modal('Sell it?', `<p>Sell your ${RELICS[id].name} for ${cents(sellPrice(id))}?</p>`, [['Sell', () => { r.relics.splice(r.relics.indexOf(id), 1); earn(sellPrice(id)); sfx('coin'); save(); this.build(); }, 'red'], ['Keep', null, 'cream']]), { cls: 'small cream', parent: row, r: 0 });
    at(btn('Leave', () => go('street'), { cls: 'dark', parent: box }), 830, 480);
  },
  draw(g, t) {
    P.fill(g, ['#5a4a6a', '#5a4a6a', '#6a5a4a', '#4a3a2a', '#3a4a4a', '#2a1a3a', '#e8dcc0'][G.run.chapter]); P.grainOver(g, 0.15);
    for (let y = 120; y < 360; y += 110) P.rect(g, 0, y, 960, 12, '#7a5a3a', 3, 'shelfb');
    P.rect(g, 0, 400, 960, 140, '#7a5a3a', 4, 'counter');
    P.person(g, 760, 470, { tag: 'gus', coat: '#4a6a8a', hair: '#9a9a9a', mustache: '#7a7a7a', glasses: true, scale: 1, dir: -1, arm: -1.2 });
    // a cactus with a cracked phone sits on the counter. It never says anything.
    P.rect(g, 650, 380, 30, 24, '#b5654a', 3, 'pot'); P.oval(g, 665, 360, 12, 22, '#5fae55', 2, 'cactus');
    P.rect(g, 684, 390, 14, 22, '#2c1a2a', 2, 'phone'); g.strokeStyle = '#ddd'; g.lineWidth = 1; g.beginPath(); g.moveTo(686, 394); g.lineTo(694, 404); g.lineTo(690, 410); g.stroke();
  },
};

/* ---------- the Last Stop Diner food truck ---------- */
scenes.truck = {
  enter() { hud(); this.bite = 0; this.box = el('div', 'pass'); at(this.box, 0, 0, 960, 540); this.build(); found('truck'); hotspot(800, 200, 110, 130, () => { found('comfort'); toast('\u201CComfort Burn\u201D comes with a side of Emotional Support Butter.', { ms: 1800 }); }); },
  build() {
    const r = G.run, box = this.box, d = discount();
    box.innerHTML = '';
    const c = at(el('div', 'card', '<h2>Last Stop Diner</h2><p><small>Dolores\u2019 recipes, served from a truck. Meatball the cat comes with it.</small></p>', box), 30, 70, 450);
    c.style.setProperty('--r', '-1deg');
    const opts = el('div', 'opts', '', c);
    const opt = (text, label, cls, fn, dis) => { const o = el('div', 'opt', `<p>${text}</p>`, opts); const b = btn(label, fn, { cls: 'small ' + cls, parent: o }); b.disabled = !!dis; };
    const dog = Math.round(25 * d * ps()), mint = Math.round(30 * d * ps()), meal = Math.round(50 * d * ps());
    opt('<b>Hot dog</b>: +2 energy', cents(dog), '', () => { r.cash -= dog; r.energy = Math.min(r.maxEnergy, r.energy + 2); sfx('coin'); save(); this.build(); }, r.cash < dog || r.energy >= r.maxEnergy);
    opt('<b>Fortune Mint</b>: cancels your next losing bet (max 3)', cents(mint), '', () => { r.cash -= mint; r.mints++; sfx('coin'); save(); this.build(); }, r.cash < mint || r.mints >= 3);
    opt('<b>Pit Drizzle Soup</b>: a proper meal. +1 hour at the tables tonight', cents(meal), '', () => { r.cash -= meal; r.today.meal = true; r.hours += 1; sfx('coin'); save(); this.build(); }, r.cash < meal || r.today.meal);
    opt('<b>Pet Meatball</b>: he bites. Usually.', 'Pet', 'pink', () => {
      r.today.petted = true; found('meatball');
      if (chance(0.5)) { r.energy = Math.max(0, r.energy - 1); this.bite = 1; sfx('lose'); modal('Ow!', '<p>Meatball bites you. \u22121 energy. He looks pleased with himself.</p>'); }
      else { r.mints = Math.min(3, r.mints + 1); sfx('coin'); modal('Purr', '<p>Meatball purrs and coughs up a Fortune Mint. Gross, but useful.</p>'); }
      save(); this.build();
    }, r.today.petted);
    opt(`<b>Wash dishes</b>: a gig, ${gigEnergy()} energy, ${cents(Math.round(4 * gigScale()))} a plate`, 'Work', 'green', () => { r.today.dishes = true; save(); go('gig_dishes'); }, r.today.dishes || r.energy < gigEnergy());
    at(btn('Leave', () => go('street'), { cls: 'dark', parent: box }), 830, 480);
  },
  draw(g, t) {
    P.daySky(g, G.run.weather[G.run.totalDay - 1]);
    P.rect(g, 0, 420, 960, 120, '#c9c2b4', 3, 'twalk2');
    P.rect(g, 510, 170, 420, 260, '#3fb7b0', 5, 'bigtruck');
    P.rect(g, 496, 130, 450, 50, '#d23c3c', 4, 'bigsign'); P.text(g, 'LAST STOP DINER', 721, 156, { size: 34, col: '#fff' });
    P.rect(g, 540, 200, 240, 130, '#ffe9a6', 3, 'bigwin');
    P.person(g, 640, 340, { tag: 'cook', coat: '#f6e9c9', hat: 'cap', hatCol: '#fff', hair: '#5a3a22', scale: 0.8, dir: -1, mouth: 'smile' });
    P.rect(g, 530, 320, 260, 20, '#b0a898', 3, 'sill');
    P.cat(g, 720, 322, { scale: 1.1, wag: Math.floor(t * 4) % 2 * 8, mean: this.bite > 0, dir: -1 });
    P.rect(g, 800, 200, 110, 130, '#2c1a2a', 3, 'board');
    P.text(g, 'MENU', 855, 218, { size: 20, col: '#ffd84a' });
    ['Hot dog', 'Pit Drizzle Soup', 'Comfort Burn', '(sold out)'].forEach((s, i) => P.text(g, s, 855, 244 + i * 22, { size: 14, col: '#f6e9c9', font: 'Nunito', weight: 800 }));
    P.oval(g, 580, 440, 34, 34, '#2c1a2a', 3, 'bwhl'); P.oval(g, 860, 440, 34, 34, '#2c1a2a', 3, 'bwhl');
  },
};

/* ---------- Odd Todd, the bookie ---------- */
export const QB = {
  raindrop: { name: 'Raindrop race', desc: 'Two raindrops race down the diner\u2019s window. Bigger drops are faster\u2026 usually. Pays 1:1.' },
  toast: { name: 'Toast drop', desc: 'Todd flips a slice of buttered toast. Butter side up pays 3:2, butter side down pays 1:2.' },
  crab: { name: 'Rock-paper-scissors vs. a crab', desc: 'Best of three against Pinchy. He always plays scissors. Until he doesn\u2019t. Pays 1:1.' },
  burp: { name: 'The Big Burp', desc: 'Drop a coin down the storm drain locals call the Gullet. Sometimes it burps it back up. Sometimes with interest.' },
};
export const toddMax = () => nice(chapter().max / 2);
scenes.todd = {
  enter() {
    const r = G.run; hud();
    const c = at(el('div', 'card', `<h2>Odd Todd</h2><p><small>\u201CI\u2019ll take a bet on anything, friend. Anything.\u201D Max bet ${cents(toddMax())}.</small></p>`), 30, 70, 520);
    c.style.setProperty('--r', '-1deg');
    const opts = el('div', 'opts', '', c);
    for (const k of r.today.todd) {
      const D = QB[k] || BETS[k];
      const o = el('div', 'opt', `<p><b>${D.name}</b><br><small>${D.desc}</small></p>`, opts);
      const b = btn(r.today.toddUsed.includes(k) ? 'Done' : 'Bet', () => go(QB[k] ? 'qb' : 'bet', { kind: k }), { cls: 'small green', parent: o });
      b.disabled = r.today.toddUsed.includes(k) || r.cash < 1;
    }
    at(btn('Leave', () => go('street'), { cls: 'dark' }), 830, 480);
  },
  draw(g, t) {
    P.daySky(g, G.run.weather[G.run.totalDay - 1]); P.skyline(g, '#b9d9ee', 360, 'tdsky');
    P.rect(g, 0, 420, 960, 120, '#c9c2b4', 3, 'twalk3');
    P.rect(g, 840, 120, 10, 300, '#2c1a2a', 2, 'tlamp'); P.oval(g, 845, 116, 18, 12, '#fff3b0', 2, 'tlampl');
    P.person(g, 720, 470, { tag: 'todd', coat: '#8a7a5a', hat: 'fedora', hatCol: '#4a3a2a', mustache: '#3a2a1a', scale: 1.3, dir: -1, arm: -1.0 - Math.abs(Math.sin(P.stopT(t) * 2)) * 0.5 });
    for (let i = 0; i < 6; i++) P.rect(g, 690 + (i % 3) * 14, 330 + Math.floor(i / 3) * 30, 10, 18, '#f6e9c9', 1, 'slip');
  },
};

scenes.qb = {
  enter({ kind }) {
    this.kind = kind; this.phase = 'bet'; this.t = 0; this.res = null; this.pickSide = null;
    hud();
    const panel = at(el('div', 'card'), 30, 380, 900); panel.style.setProperty('--r', '0deg');
    panel.innerHTML = `<h3>${QB[kind].name}</h3>`;
    this.panel = panel;
    const row = el('div', 'row', '', panel); row.style.justifyContent = 'space-between'; row.style.alignItems = 'center';
    this.bp = betPicker(row, { max: toddMax });
    const choices = el('div', 'row', '', row); choices.style.margin = '0';
    const choose = (label, val, cls = '') => btn(label, () => this.start(val), { cls: cls, parent: choices });
    if (kind === 'raindrop') { this.drops = [{ r: rand(7, 14), y: 90, stall: 0, x: 380 }, { r: rand(7, 14), y: 90, stall: 0, x: 580 }]; choose('Left drop', 0); choose('Right drop', 1); }
    if (kind === 'toast') { choose('Butter up (3:2)', 'up'); choose('Butter down (1:2)', 'down', 'cream'); }
    if (kind === 'crab') { choose('Play Pinchy', 'go'); }
    if (kind === 'burp') { choose('Drop the coin', 'go'); }
  },
  start(val) {
    const r = G.run, stake = this.bp.value;
    if (stake < 1) { toast('Pick a bet first', { cls: 'warn' }); return; }
    r.cash -= stake; this.stake = stake; this.pickSide = val; this.phase = 'play'; this.t = 0;
    G.run.today.toddUsed.push(this.kind);
    this.panel.querySelector('.row').style.visibility = 'hidden';
    if (this.kind === 'toast') this.res = chance(0.62) ? 'down' : 'up';
    if (this.kind === 'burp') { found('burp'); const x = Math.random(); this.res = x < 0.55 ? 0 : x < 0.83 ? 1 : x < 0.96 ? 3 : 8; }
    if (this.kind === 'crab') this.crabRound();
  },
  crabRound() {
    this.crab = this.crab || { me: 0, him: 0, last: null, lastWin: null, round: 0 };
    const box = at(el('div', 'card'), 70, 150, 330); box.innerHTML = `<h3>Round ${this.crab.round + 1}: you ${this.crab.me} \u2013 ${this.crab.him} Pinchy</h3>`;
    const row = el('div', 'row', '', box);
    ['rock', 'paper', 'scissors'].forEach(h => btn(h[0].toUpperCase() + h.slice(1), () => { box.remove(); this.throwCrab(h); }, { cls: 'small', parent: row }));
  },
  throwCrab(me) {
    const c = this.crab, beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' }, counter = { rock: 'paper', paper: 'scissors', scissors: 'rock' };
    let him;
    if (c.round === 0) him = chance(0.55) ? 'scissors' : pick(['rock', 'paper', 'scissors']);
    else if (c.lastWin === 'him' && chance(0.6)) him = c.lastHim;
    else if (c.lastWin === 'me' && chance(0.5)) him = counter[c.lastMe];
    else him = chance(0.4) ? 'scissors' : pick(['rock', 'paper', 'scissors']);
    c.round++; c.lastMe = me; c.lastHim = him; this.show = { me, him, t: 0 };
    if (beats[me] === him) { c.me++; c.lastWin = 'me'; sfx('coin'); } else if (beats[him] === me) { c.him++; c.lastWin = 'him'; sfx('hit'); } else c.lastWin = 'tie';
    setTimeout(() => {
      if (c.me >= 2 || c.him >= 2 || c.round >= 7) this.done(c.me >= 2);
      else this.crabRound();
    }, 1100);
  },
  done(win, mult = 1, note = '') {
    const r = G.run;
    let net = -this.stake;
    if (win) { const profit = Math.round(this.stake * mult * (has('pencil') ? 1.25 : 1)); earn(this.stake + profit); net = profit; r.streak++; } else r.streak = 0;
    juice.result({ net }, this.stake);
    if (net > r.stats.best) { r.stats.best = net; r.stats.bestWhat = QB[this.kind].name; }
    if (net < r.stats.worst) { r.stats.worst = net; r.stats.worstWhat = QB[this.kind].name; }
    this.phase = 'done'; save();
    modal(net > 0 ? 'You win!' : net === 0 ? 'Break even' : 'You lose', `<p class="price">${net >= 0 ? '+' : '\u2212'}${cents(Math.abs(net))}</p><p>${note}</p>`, [['Back to Todd', () => go('todd'), 'green']]);
  },
  update(dt) {
    if (this.phase !== 'play') return;
    this.t += dt;
    if (this.kind === 'raindrop') {
      for (const d of this.drops) {
        if (d.y >= 330) continue;
        if (d.stall > 0) { d.stall -= dt; continue; }
        if (chance(dt * (1.2 - d.r / 20))) d.stall = rand(0.2, 0.9);
        d.y += (20 + d.r * 4) * dt * rand(0.6, 1.6);
      }
      const fin = this.drops.findIndex(d => d.y >= 330);
      if (fin >= 0) { this.phase = 'wait'; setTimeout(() => this.done(fin === this.pickSide, 1, `The ${fin ? 'right' : 'left'} drop wins.`), 500); }
    }
    if (this.kind === 'toast' && this.t > 2.2) { this.phase = 'wait'; const win = this.pickSide === this.res; setTimeout(() => this.done(win, this.res === 'up' ? 1.5 : 0.5, `Butter side ${this.res}.`), 400); }
    if (this.kind === 'burp' && this.t > 2.6) {
      this.phase = 'wait'; const m = this.res;
      if (m > 0) sfx('burp');
      setTimeout(() => this.done(m >= 1, m - 1, m === 0 ? 'Gone. The Gullet keeps it.' : m === 1 ? 'BURP. Your coin comes back. Just your coin.' : m === 3 ? 'BURRRP! It burps back three coins!' : 'BUUURRRRP!! A whole handful of coins!'), 300);
    }
  },
  draw(g, t) {
    const k = this.kind;
    if (k === 'raindrop') {
      P.fill(g, '#2c4a7a'); P.grainOver(g, 0.15);
      P.rect(g, 280, 60, 400, 300, '#6f8fb8', 5, 'window'); P.text(g, 'LAST STOP DINER', 480, 110, { size: 30, col: 'rgba(255,120,140,.6)' });
      P.rect(g, 276, 330, 408, 20, '#7a5a3a', 3, 'wsill');
      this.drops.forEach((d, i) => { P.oval(g, d.x, d.y, d.r, d.r * 1.25, '#dff3ff', 2, 'drop' + Math.round(d.r)); P.text(g, i ? 'R' : 'L', d.x, 74, { size: 20, col: '#fff' }); if (this.pickSide === i) P.text(g, 'yours', d.x, 350, { size: 18, col: '#ffd84a' }); });
      P.rain(g, t, 0.25);
    } else if (k === 'toast') {
      P.fill(g, '#e9d9b0'); P.grainOver(g, 0.15); P.rect(g, 0, 330, 960, 210, '#a07a50', 3, 'floor');
      let y = 330, rot = 0;
      if (this.phase !== 'bet') { const u = Math.min(1, this.t / 2); y = 330 - Math.sin(u * Math.PI) * 220; rot = u < 1 ? this.t * 9 : (this.res === 'up' ? 0 : Math.PI); }
      g.save(); g.translate(480, y - 20); g.rotate(rot);
      P.rect(g, -50, -12, 100, 24, '#d9a066', 4, 'toast'); P.rect(g, -42, -12, 84, 8, '#ffe07a', 0, 'butter');
      g.restore();
      P.person(g, 300, 330, { tag: 'todd', coat: '#8a7a5a', hat: 'fedora', hatCol: '#4a3a2a', mustache: '#3a2a1a', scale: 1, arm: -2.4 });
    } else if (k === 'crab') {
      P.fill(g, '#e9c98a'); P.grainOver(g, 0.15);
      P.oval(g, 640, 300, 80, 50, '#e0503a', 4, 'crab');
      P.oval(g, 610, 240, 10, 10, '#fff', 2, 'ceye'); P.oval(g, 670, 240, 10, 10, '#fff', 2, 'ceye');
      g.fillStyle = P.INK; g.beginPath(); g.arc(610, 240, 4, 0, 7); g.arc(670, 240, 4, 0, 7); g.fill();
      const snip = Math.floor(t * 4) % 2 ? 0.3 : 0;
      [[540, 250, -1], [740, 250, 1]].forEach(([x, y, s]) => { g.save(); g.translate(x, y); g.scale(s, 1); P.poly(g, 0, 0, [[0, 0], [-40, -30 - snip * 30], [-10, -6]], '#c8402a', 3, 'claw1'); P.poly(g, 0, 0, [[0, 0], [-40, -6 + snip * 20], [-6, 6]], '#c8402a', 3, 'claw2'); g.restore(); });
      P.text(g, 'Pinchy', 640, 370, { size: 26, col: P.INK });
      if (this.show) { P.text(g, `You: ${this.show.me}`, 240, 300, { size: 34, col: P.INK }); P.text(g, `Pinchy: ${this.show.him}`, 640, 160, { size: 34, col: '#c8402a' }); }
    } else if (k === 'burp') {
      P.fill(g, '#8a8f98'); P.grainOver(g, 0.18);
      P.rect(g, 330, 250, 300, 90, '#3a3a44', 4, 'drain');
      for (let x = 345; x < 620; x += 26) P.rect(g, x, 262, 12, 66, '#1a1a22', 0, 'grate');
      P.text(g, 'THE GULLET', 480, 220, { size: 26, col: '#f6e9c9', rot: -0.03 });
      if (this.phase !== 'bet') {
        const u = Math.min(1, this.t / 0.8);
        if (u < 1) P.oval(g, 480, 120 + u * 170, 12, 12, '#ffd84a', 2, 'bcoin');
        if (this.t > 1 && this.t < 2.6) { const sh = Math.sin(this.t * 40) * 3; P.text(g, 'rumble\u2026', 480 + sh, 380, { size: 30, col: P.INK }); }
        if (this.t >= 2.6 && this.res > 0) for (let i = 0; i < Math.min(8, this.res); i++) P.oval(g, 420 + i * 18, 220 - Math.sin((this.t - 2.6) * 6 + i) * 40, 10, 10, '#ffd84a', 2, 'bcoin');
      }
    }
  },
};

/* ---------- street events ---------- */
const STRANGER = {
  trench: { who: { tag: 'trench', coat: '#5a5040', hat: 'fedora', hatCol: '#2a2420', mustache: '#2a2420' }, title: 'A man in a trench coat', text: 'He opens his coat. It\u2019s lined with junk. \u201CTake one. Free. No catch.\u201D There\u2019s definitely a catch.' },
  wallet: { who: null, title: 'A lost wallet', text: 'There\u2019s a wallet on the sidewalk with some cash in it and an ID: Mrs. Rosa Bianchi, the bouncer\u2019s mother.' },
  convention: { who: null, title: 'Pigeon convention', text: 'Dozens of pigeons have gathered around a bench, cooing importantly. They look hungry.' },
  magician: { who: { tag: 'mage', coat: '#3a2a6a', hat: 'fedora', hatCol: '#1a1430', mustache: '#1a1430' }, title: 'A street magician', text: '\u201CWant to learn a real trick? Small fee. Your hands will never be faster.\u201D' },
  dollar: { who: { tag: 'rich', coat: '#2c2c3a', hat: 'fedora', hatCol: '#111', mustache: '#ccc' }, title: 'A rich man drops a dollar', text: 'A man in a fur coat doesn\u2019t notice a bill blow out of his pocket. It\u2019s tumbling down the street!' },
  teller: { who: { tag: 'teller', coat: '#8a3a6a', hat: 'bun', hair: '#6a3a2a' }, title: 'The fortune teller\u2019s apprentice', text: '\u201CA small tip and I\u2019ll tell you tomorrow\u2019s omen. I\u2019m usually right. Sometimes.\u201D' },
  rival: { who: { tag: 'rick', coat: '#c84a2a', hat: 'fedora', hatCol: '#ffd84a', mustache: '#1a1010' }, title: 'Slick Rick, rival hustler', text: '\u201CYou\u2019re the new guy everyone\u2019s talking about? Coin flip. A tenth of your cash. Winner gets bragging rights and the loser\u2019s Heat.\u201D' },
  mint: { who: { tag: 'grader', coat: '#3a5a8a', hair: '#5a3a22', glasses: true }, title: 'A card grader on lunch break', text: 'A man in a Gemline Grading lanyard is eating a sandwich. \u201CWant to buy my old loupe? It makes small things very clear.\u201D' },
  basil: { who: { tag: 'fenwick', coat: '#5a8a5a', hat: 'bun', hair: '#c8c8c8', glasses: true }, title: 'Mrs. Fenwick needs a plant-sitter', text: '\u201CI\u2019m off to see my sister. Could you water Basil? He\u2019s a very sensitive fern. He likes to be told he\u2019s handsome.\u201D' },
};
scenes.event = {
  enter() {
    const r = G.run, id = r.today.event, E = STRANGER[id];
    this.id = id; hud();
    const c = at(el('div', 'card', `<h2>${E.title}</h2><p>${E.text}</p>`), 30, 70, 480); c.style.setProperty('--r', '-1deg');
    const row = el('div', 'row', '', c); row.style.justifyContent = 'flex-start';
    const k = ps(), C = cents;
    const done = (title, body) => { save(); modal(title, `<p>${body}</p>`, [['Back to the street', () => go('street'), 'green']]); };
    const choice = (label, fn, cls = '', dis = false) => { const b = btn(label, () => { row.remove(); fn(); }, { cls, parent: row }); b.disabled = dis; };
    if (id === 'trench') {
      const pool = Object.keys(RELICS).filter(k => RELICS[k].rar === 'cursed' && !has(k));
      const k = pick(pool.length ? pool : ['void']);
      choice('Take one', () => { if (has(k) || !addRelic(k)) done('No room', 'Your pockets are full. He shrugs and closes his coat. It jingles.'); else { sfx('coin'); done('You got: ' + RELICS[k].name, RELICS[k].desc); } }, 'red');
      choice('No thanks', () => done('Wise, maybe', 'He shrugs and closes his coat. It jingles.'), 'cream');
    } else if (id === 'wallet') {
      choice('Return it', () => { earn(25 * k); addHeat(-10); sfx('coin'); done('Good deed', `Mrs. Bianchi tips you ${C(25 * k)} and tells her son you\u2019re a nice boy. Your Heat cools by 10.`); }, 'green');
      choice('Keep it', () => { earn(60 * k); addHeat(15); sfx('coin'); done('+' + C(60 * k), 'The bouncer will hear about this. His mother tells him everything. +15 Heat.'); }, 'red');
    } else if (id === 'convention') {
      choice(`Feed them (${C(10 * k)})`, () => { r.cash -= 10 * k; if (!has('pigeon') && addRelic('pigeon')) done('A new friend', 'One pigeon decides you\u2019re its person. You got: Pigeon Friend.'); else done('Coo', 'They love you, but you have no room for a pigeon in your pockets.'); }, 'green', r.cash < 10 * k);
      choice('Walk away', () => done('Bye, birds', 'They watch you leave with deep disappointment.'), 'cream');
    } else if (id === 'magician') {
      choice(`Pay ${C(10 * k)}`, () => { r.cash -= 10 * k; r.sleights = Math.min(3, r.sleights + 1); done('Sleight of hand', 'He teaches you a palm and a distraction. Your cheats fumble 3% less for the rest of the run.'); }, 'green', r.cash < 10 * k || r.sleights >= 3);
      choice('Heckle him', () => { if (chance(0.5)) { earn(5 * k); done('Go away', `He pays you ${C(5 * k)} to leave his audience alone.`); } else { const l = Math.min(5 * k, r.cash); r.cash -= l; done('Abracadabra', `He makes ${cents(l)} vanish from your pocket. For real.`); } }, 'cream');
    } else if (id === 'dollar') {
      choice('Chase it (1 energy)', () => { r.energy = Math.max(0, r.energy - 1); if (chance(0.55)) { earn(100 * k); sfx('win'); done('Got it!', `You dive on the bill just before it reaches a storm drain. +${C(100 * k)}. The rich man never noticed.`); } else done('So close', 'The wind takes it down the Gullet. It does not get burped back.'); }, 'green', r.energy < 1);
      choice('Let it go', () => done('Easy come', 'Somewhere a pigeon is now a dollar richer.'), 'cream');
    } else if (id === 'teller') {
      choice(`Pay ${C(5 * k)}`, () => { r.cash -= 5 * k; const o = pick(OMENS); r.rumour = o.id; done('Tomorrow\u2019s omen', `\u201C${o.text}\u201D`); }, 'green', r.cash < 5 * k);
      choice('No thanks', () => done('Suit yourself', '\u201CI already knew you\u2019d say that.\u201D'), 'cream');
    } else if (id === 'rival') {
      const st = Math.max(k, Math.round(r.cash / 10));
      choice(`Flip for ${C(st)}`, () => { if (chance(0.5)) { earn(st); addHeat(-10); sfx('win'); done('Heads!', `You win ${C(st)}. Rick takes your Heat with him (\u221210 Heat). \u201CThis isn\u2019t over.\u201D`); } else { r.cash -= st; addHeat(10); sfx('lose'); done('Tails', `Rick pockets ${C(st)} and points you out to a passing cop. +10 Heat.`); } }, 'green', r.cash < st);
      choice('Walk away', () => done('Not today', '\u201CChicken!\u201D Rick yells. A real chicken looks up.'), 'cream');
    } else if (id === 'mint') {
      const price = Math.round(RELICS.loupe.price * k * 0.7);
      choice(`Buy the loupe (${C(price)})`, () => { if (has('loupe') || !addRelic('loupe')) done('No room', 'You have no room for it. He goes back to his sandwich.'); else { r.cash -= price; found('loupe'); sfx('coin'); done('You got: Jeweler\u2019s Loupe', RELICS.loupe.desc); } }, 'green', r.cash < price || has('loupe'));
      choice('Ask about grading', () => { found('apex'); done('Shop talk', '\u201CNever trust a slab from Apex Grading. Their 10s are 4s with confidence.\u201D'); }, 'cream');
    } else if (id === 'basil') {
      const pay = Math.round(30 * gigScale());
      choice('Water Basil (1 energy)', () => { r.energy = Math.max(0, r.energy - 1); earn(pay); found('basil'); sfx('coin'); done('A happy fern', `You water Basil and tell him he\u2019s handsome. He seems to stand up straighter. Mrs. Fenwick pays ${C(pay)}.`); }, 'green', r.energy < 1);
      choice('Sorry, busy', () => done('Basil wilts', 'Basil wilts a little. You feel bad about it all day.'), 'cream');
    }
  },
  draw(g, t) {
    P.daySky(g, G.run.weather[G.run.totalDay - 1]); P.skyline(g, '#b9d9ee', 360, 'evsky');
    P.rect(g, 0, 420, 960, 120, '#c9c2b4', 3, 'evwalk');
    const E = STRANGER[this.id];
    if (E.who) P.person(g, 720, 480, { ...E.who, scale: 1.4, dir: -1, arm: -1.2 + Math.sin(P.stopT(t) * 3) * 0.2 });
    if (this.id === 'wallet') { P.rect(g, 680, 430, 70, 44, '#6b4a2a', 4, 'wallet'); }
    if (this.id === 'convention') for (let i = 0; i < 12; i++) P.pigeon(g, 580 + (i % 6) * 60, 450 + Math.floor(i / 6) * 40, { dir: i % 2 ? 1 : -1, peck: Math.floor(t * 4 + i) % 3 === 0 });
    if (this.id === 'dollar') { const x = 600 + Math.sin(t * 2) * 120; g.save(); g.translate(x, 330 + Math.sin(t * 5) * 20); g.rotate(Math.sin(t * 3)); P.rect(g, -30, -14, 60, 28, '#9fd39a', 3, 'bill'); P.text(g, '$1', 0, 1, { size: 18, col: '#2a5a2a' }); g.restore(); }
    P.benny(g, 520, 490, { scale: 1.1, mouth: 'o' });
  },
};

/* ---------- Knuckles McGee, the loan shark (chapter 2 on) ---------- */
export const loanLimit = () => Math.max(chapter().max * 3, Math.round(G.run.cash * 3));
scenes.shark = {
  enter() { hud(); this.build(); },
  build() {
    const r = G.run;
    document.querySelectorAll('.shk').forEach(e => e.remove());
    const L = r.loan, rate = Math.round(loanRate() * 100);
    const c = at(el('div', 'card shk', `<h2>Knuckles McGee</h2><p><small>\u201CI lend to anybody. Once. ${rate}% a day, paid on the day I say. Miss it twice and you\u2019re wearing a barrel.\u201D</small></p>`), 30, 70, 520);
    c.style.setProperty('--r', '-1deg');
    if (L) {
      el('p', '', `You owe <b>${cents(L.owed)}</b>, due on day ${L.due - r.totalDay + r.day} of this chapter${L.misses ? ' (<b>last warning</b>)' : ''}.`, c);
      const row = el('div', 'row', '', c);
      btn(`Pay it all (${cents(L.owed)})`, () => { r.cash -= L.owed; r.loan = null; sfx('coin'); save(); modal('Square', '<p>\u201CPleasure doing business.\u201D He cracks his knuckles anyway.</p>', [['OK', () => this.build(), 'green']]); }, { cls: 'green', parent: row }).disabled = r.cash < L.owed;
      const half = Math.round(L.owed / 2);
      btn(`Pay half (${cents(half)})`, () => { r.cash -= half; L.owed -= half; sfx('coin'); save(); this.build(); }, { cls: 'cream', parent: row }).disabled = r.cash < half;
    } else {
      const lim = loanLimit(), amts = [...new Set([nice(lim / 10), nice(lim / 3), nice(lim)])];
      el('p', '', `He\u2019ll lend you up to <b>${cents(lim)}</b>, due in 3 days.`, c);
      const row = el('div', 'row', '', c);
      for (const a of amts) btn(`Borrow ${cents(a)}`, () => { earn(a); r.loan = { owed: a, due: r.totalDay + 3, misses: 0 }; sfx('coin'); save(); this.build(); }, { cls: 'green small', parent: row });
    }
    at(btn('Leave', () => go('street'), { cls: 'dark shk' }), 830, 480);
  },
  draw(g, t) {
    P.fill(g, '#2a2a34'); P.grainOver(g, 0.15);
    P.rect(g, 560, 100, 300, 320, '#1a1a22', 4, 'kdoor'); P.rect(g, 0, 420, 960, 120, '#4a4458', 3, 'kfloor');
    P.person(g, 710, 470, { tag: 'knuckles', coat: '#5a2a2a', hat: 'fedora', hatCol: '#1a1010', skin: '#c98a5a', mustache: '#1a1010', scale: 1.4, dir: -1, arm: -0.4, arm2: -0.4 });
    P.rect(g, 860, 340, 70, 80, '#8a5a2a', 3, 'barrel'); for (let y = 350; y < 420; y += 22) P.rect(g, 858, y, 74, 4, '#4a3a2a', 0, 'bhoop');
  },
};

/* ---------- Madame Zola, the fortune teller (chapter 2 on) ---------- */
scenes.teller = {
  enter() {
    const r = G.run; hud();
    const cost = Math.max(20 * ps(), Math.round(r.cash * 0.03));
    const opts = shuffle(OMENS.filter(o => o.id !== 'calm').slice()).slice(0, 3);
    const c = at(el('div', 'card', `<h2>Madame Zola</h2><p><small>\u201CI do not predict the future, darling. I <i>arrange</i> it. ${cents(cost)}.\u201D Pick tomorrow\u2019s omen.</small></p>`), 30, 70, 520);
    c.style.setProperty('--r', '1deg');
    const o2 = el('div', 'opts', '', c);
    if (r.rumour) el('p', '', `<b>Tomorrow is already arranged:</b> ${OMENS.find(o => o.id === r.rumour).text}`, c);
    for (const o of opts) {
      const row = el('div', 'opt', `<p>${o.text}</p>`, o2);
      btn('This one', () => { r.cash -= cost; r.rumour = o.id; sfx('coin'); save(); modal('It is written', `<p>\u201CTomorrow: ${o.text}\u201D She winks. \u201CAlso, Gus from the pawn shop keeps staring at me.\u201D</p>`, [['Back to the street', () => go('street'), 'green']]); }, { cls: 'small pink', parent: row }).disabled = r.cash < cost || !!r.rumour;
    }
    at(btn('Leave', () => go('street'), { cls: 'dark' }), 830, 480);
  },
  draw(g, t) {
    P.fill(g, '#3a1a4a'); P.grainOver(g, 0.15);
    for (let i = 0; i < 20; i++) P.star(g, (i * 137) % 960, (i * 71) % 300, 4, 2, 'rgba(255,216,74,.5)', 0);
    P.rect(g, 0, 400, 960, 140, '#5a2a4a', 3, 'zcloth');
    P.oval(g, 700, 360, 56, 56, 'rgba(200,230,255,.85)', 4, 'ball'); P.oval(g, 700 + Math.sin(t) * 10, 350, 20, 14, 'rgba(255,255,255,.6)', 0, 'ballg');
    P.person(g, 700, 300, { tag: 'zola', coat: '#8a3a6a', hat: 'bun', hair: '#2a1a2a', scale: 1.2, dir: -1, arm: -1.6 });
  },
};
