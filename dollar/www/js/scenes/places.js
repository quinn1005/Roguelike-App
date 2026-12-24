// Daytime places: the pawn shop, the Last Stop Diner food truck, Odd Todd's quick bets and street events.
import { scenes, go, sfx } from '../core.js';
import { G, RELICS, OMENS, has, earn, addHeat, cents, fmt, rand, chance, pick, discount, gigEnergy, save } from '../state.js';
import { el, btn, at, modal, toast, float, relicHTML, betPicker } from '../ui.js';
import { hud } from '../hud.js';
import * as P from '../paper.js';

const sellPrice = id => Math.max(1, Math.floor(RELICS[id].price / 2));
const buyPrice = id => Math.round(RELICS[id].price * discount());
function addRelic(id) { const r = G.run; if (r.relics.length >= r.pockets) return false; r.relics.push(id); return true; }

/* ---------- pawn shop ---------- */
scenes.pawn = {
  enter() { hud(); this.box = el('div', 'pass'); at(this.box, 0, 0, 960, 540); this.build(); },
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
        r.cash -= buyPrice(id); r.today.pawn[i] = null; sfx('coin'); save(); this.build();
      }, { cls: 'green small', parent: row });
      b.disabled = r.cash < buyPrice(id) || r.relics.length >= r.pockets;
    });
    const sell = at(el('div', 'card', '<h3>Sell to Gus</h3>', box), 30, 360, 560);
    sell.style.setProperty('--r', '0.5deg');
    if (!r.relics.length) el('p', '', 'Your pockets are empty.', sell);
    const row = el('div', 'row', '', sell); row.style.justifyContent = 'flex-start';
    for (const id of r.relics) btn(`${RELICS[id].name} \u2192 ${cents(sellPrice(id))}`, () => modal('Sell it?', `<p>Sell your ${RELICS[id].name} for ${cents(sellPrice(id))}?</p>`, [['Sell', () => { r.relics.splice(r.relics.indexOf(id), 1); earn(sellPrice(id)); sfx('coin'); save(); this.build(); }, 'red'], ['Keep', null, 'cream']]), { cls: 'small cream', parent: row, r: 0 });
    at(btn('Leave', () => go('street'), { cls: 'dark', parent: box }), 830, 480);
  },
  draw(g, t) {
    P.fill(g, '#5a4a6a'); P.grainOver(g, 0.15);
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
  enter() { hud(); this.bite = 0; this.box = el('div', 'pass'); at(this.box, 0, 0, 960, 540); this.build(); },
  build() {
    const r = G.run, box = this.box, d = discount();
    box.innerHTML = '';
    const c = at(el('div', 'card', '<h2>Last Stop Diner</h2><p><small>Dolores\u2019 recipes, served from a truck. Meatball the cat comes with it.</small></p>', box), 30, 70, 450);
    c.style.setProperty('--r', '-1deg');
    const opts = el('div', 'opts', '', c);
    const opt = (text, label, cls, fn, dis) => { const o = el('div', 'opt', `<p>${text}</p>`, opts); const b = btn(label, fn, { cls: 'small ' + cls, parent: o }); b.disabled = !!dis; };
    const dog = Math.round(25 * d), mint = Math.round(30 * d);
    opt('<b>Hot dog</b>: +2 energy', cents(dog), '', () => { r.cash -= dog; r.energy = Math.min(r.maxEnergy, r.energy + 2); sfx('coin'); save(); this.build(); }, r.cash < dog || r.energy >= r.maxEnergy);
    opt('<b>Fortune Mint</b>: cancels your next losing bet (max 3)', cents(mint), '', () => { r.cash -= mint; r.mints++; sfx('coin'); save(); this.build(); }, r.cash < mint || r.mints >= 3);
    opt('<b>Pet Meatball</b>: he bites. Usually.', 'Pet', 'pink', () => {
      r.today.petted = true;
      if (chance(0.5)) { r.energy = Math.max(0, r.energy - 1); this.bite = 1; sfx('lose'); modal('Ow!', '<p>Meatball bites you. \u22121 energy. He looks pleased with himself.</p>'); }
      else { r.mints = Math.min(3, r.mints + 1); sfx('coin'); modal('Purr', '<p>Meatball purrs and coughs up a Fortune Mint. Gross, but useful.</p>'); }
      save(); this.build();
    }, r.today.petted);
    opt(`<b>Wash dishes</b>: a gig, ${gigEnergy()} energy, 4\u00A2 a plate`, 'Work', 'green', () => { r.today.dishes = true; save(); go('gig_dishes'); }, r.today.dishes || r.energy < gigEnergy());
    at(btn('Leave', () => go('street'), { cls: 'dark', parent: box }), 830, 480);
  },
  draw(g, t) {
    P.daySky(g, G.run.weather[G.run.day - 1]);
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
const QB = {
  raindrop: { name: 'Raindrop race', desc: 'Two raindrops race down the diner\u2019s window. Bigger drops are faster\u2026 usually. Pays 1:1.' },
  toast: { name: 'Toast drop', desc: 'Todd flips a slice of buttered toast. Butter side up pays 3:2, butter side down pays 1:2.' },
  crab: { name: 'Rock-paper-scissors vs. a crab', desc: 'Best of three against Pinchy. He always plays scissors. Until he doesn\u2019t. Pays 1:1.' },
  burp: { name: 'The Big Burp', desc: 'Drop a coin down the storm drain locals call the Gullet. Sometimes it burps it back up. Sometimes with interest.' },
};
scenes.todd = {
  enter() {
    const r = G.run; hud();
    const c = at(el('div', 'card', '<h2>Odd Todd</h2><p><small>\u201CI\u2019ll take a bet on anything, friend. Anything.\u201D Max bet $1.</small></p>'), 30, 70, 520);
    c.style.setProperty('--r', '-1deg');
    const opts = el('div', 'opts', '', c);
    for (const k of r.today.todd) {
      const o = el('div', 'opt', `<p><b>${QB[k].name}</b><br><small>${QB[k].desc}</small></p>`, opts);
      const b = btn(r.today.toddUsed.includes(k) ? 'Done' : 'Bet', () => go('qb', { kind: k }), { cls: 'small green', parent: o });
      b.disabled = r.today.toddUsed.includes(k) || r.cash < 1;
    }
    at(btn('Leave', () => go('street'), { cls: 'dark' }), 830, 480);
  },
  draw(g, t) {
    P.daySky(g, G.run.weather[G.run.day - 1]); P.skyline(g, '#b9d9ee', 360, 'tdsky');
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
    this.bp = betPicker(row, { max: () => 100, start: 5 });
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
    if (this.kind === 'burp') { const x = Math.random(); this.res = x < 0.55 ? 0 : x < 0.83 ? 1 : x < 0.96 ? 3 : 8; }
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
    if (win) { const profit = Math.round(this.stake * mult * (has('pencil') ? 1.25 : 1)); earn(this.stake + profit); net = profit; sfx(profit >= 50 ? 'win' : 'coin'); }
    else sfx('lose');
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
  wallet: { who: null, title: 'A lost wallet', text: 'There\u2019s a wallet on the sidewalk with 60\u00A2 in it and an ID: Mrs. Rosa Bianchi, the bouncer\u2019s mother.' },
  convention: { who: null, title: 'Pigeon convention', text: 'Dozens of pigeons have gathered around a bench, cooing importantly. They look hungry.' },
  magician: { who: { tag: 'mage', coat: '#3a2a6a', hat: 'fedora', hatCol: '#1a1430', mustache: '#1a1430' }, title: 'A street magician', text: '\u201CWant to learn a real trick? Ten cents. Your hands will never be faster.\u201D' },
  dollar: { who: { tag: 'rich', coat: '#2c2c3a', hat: 'fedora', hatCol: '#111', mustache: '#ccc' }, title: 'A rich man drops a dollar', text: 'A man in a fur coat doesn\u2019t notice a $1 bill blow out of his pocket. It\u2019s tumbling down the street!' },
  teller: { who: { tag: 'teller', coat: '#8a3a6a', hat: 'bun', hair: '#6a3a2a' }, title: 'The fortune teller\u2019s apprentice', text: '\u201CFive cents and I\u2019ll tell you tomorrow\u2019s omen. I\u2019m usually right. Sometimes.\u201D' },
};
scenes.event = {
  enter() {
    const r = G.run, id = r.today.event, E = STRANGER[id];
    this.id = id; hud();
    const c = at(el('div', 'card', `<h2>${E.title}</h2><p>${E.text}</p>`), 30, 70, 480); c.style.setProperty('--r', '-1deg');
    const row = el('div', 'row', '', c); row.style.justifyContent = 'flex-start';
    const done = (title, body) => { save(); modal(title, `<p>${body}</p>`, [['Back to the street', () => go('street'), 'green']]); };
    const choice = (label, fn, cls = '', dis = false) => { const b = btn(label, () => { row.remove(); fn(); }, { cls, parent: row }); b.disabled = dis; };
    if (id === 'trench') {
      const pool = Object.keys(RELICS).filter(k => RELICS[k].rar === 'cursed' && !has(k));
      const k = pick(pool.length ? pool : ['void']);
      choice('Take one', () => { if (has(k) || !addRelic(k)) done('No room', 'Your pockets are full. He shrugs and closes his coat. It jingles.'); else { sfx('coin'); done('You got: ' + RELICS[k].name, RELICS[k].desc); } }, 'red');
      choice('No thanks', () => done('Wise, maybe', 'He shrugs and closes his coat. It jingles.'), 'cream');
    } else if (id === 'wallet') {
      choice('Return it', () => { earn(25); addHeat(-10); sfx('coin'); done('Good deed', 'Mrs. Bianchi tips you 25\u00A2 and tells her son you\u2019re a nice boy. Your Heat cools by 10.'); }, 'green');
      choice('Keep it', () => { earn(60); addHeat(15); sfx('coin'); done('+60\u00A2', 'The bouncer will hear about this. His mother tells him everything. +15 Heat.'); }, 'red');
    } else if (id === 'convention') {
      choice('Feed them (10\u00A2)', () => { r.cash -= 10; if (!has('pigeon') && addRelic('pigeon')) done('A new friend', 'One pigeon decides you\u2019re its person. You got: Pigeon Friend.'); else done('Coo', 'They love you, but you have no room for a pigeon in your pockets.'); }, 'green', r.cash < 10);
      choice('Walk away', () => done('Bye, birds', 'They watch you leave with deep disappointment.'), 'cream');
    } else if (id === 'magician') {
      choice('Pay 10\u00A2', () => { r.cash -= 10; r.sleights = Math.min(3, r.sleights + 1); done('Sleight of hand', 'He teaches you a palm and a distraction. Your cheats fumble 3% less for the rest of the run.'); }, 'green', r.cash < 10 || r.sleights >= 3);
      choice('Heckle him', () => { if (chance(0.5)) { earn(5); done('Go away', 'He pays you 5\u00A2 to leave his audience alone.'); } else { const l = Math.min(5, r.cash); r.cash -= l; done('Abracadabra', `He makes ${cents(l)} vanish from your pocket. For real.`); } }, 'cream');
    } else if (id === 'dollar') {
      choice('Chase it (1 energy)', () => { r.energy = Math.max(0, r.energy - 1); if (chance(0.55)) { earn(100); sfx('win'); done('Got it!', 'You dive on the bill just before it reaches a storm drain. +$1.00. The rich man never noticed.'); } else done('So close', 'The wind takes it down the Gullet. It does not get burped back.'); }, 'green', r.energy < 1);
      choice('Let it go', () => done('Easy come', 'Somewhere a pigeon is now a dollar richer.'), 'cream');
    } else if (id === 'teller') {
      choice('Pay 5\u00A2', () => { r.cash -= 5; const o = pick(OMENS); r.rumour = o.id; done('Tomorrow\u2019s omen', `\u201C${o.text}\u201D`); }, 'green', r.cash < 5);
      choice('No thanks', () => done('Suit yourself', '\u201CI already knew you\u2019d say that.\u201D'), 'cream');
    }
  },
  draw(g, t) {
    P.daySky(g, G.run.weather[G.run.day - 1]); P.skyline(g, '#b9d9ee', 360, 'evsky');
    P.rect(g, 0, 420, 960, 120, '#c9c2b4', 3, 'evwalk');
    const E = STRANGER[this.id];
    if (E.who) P.person(g, 720, 480, { ...E.who, scale: 1.4, dir: -1, arm: -1.2 + Math.sin(P.stopT(t) * 3) * 0.2 });
    if (this.id === 'wallet') { P.rect(g, 680, 430, 70, 44, '#6b4a2a', 4, 'wallet'); }
    if (this.id === 'convention') for (let i = 0; i < 12; i++) P.pigeon(g, 580 + (i % 6) * 60, 450 + Math.floor(i / 6) * 40, { dir: i % 2 ? 1 : -1, peck: Math.floor(t * 4 + i) % 3 === 0 });
    if (this.id === 'dollar') { const x = 600 + Math.sin(t * 2) * 120; g.save(); g.translate(x, 330 + Math.sin(t * 5) * 20); g.rotate(Math.sin(t * 3)); P.rect(g, -30, -14, 60, 28, '#9fd39a', 3, 'bill'); P.text(g, '$1', 0, 1, { size: 18, col: '#2a5a2a' }); g.restore(); }
    P.benny(g, 520, 490, { scale: 1.1, mouth: 'o' });
  },
};
