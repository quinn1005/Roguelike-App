// Gigs: short mini-games that pay pocket change.
import { scenes, go, sfx } from '../core.js';
import { G, has, omen, earn, cents, rand, chance, pick, shuffle, gigEnergy, save } from '../state.js';
import { el, btn, at, modal, float, toast } from '../ui.js';
import { hud } from '../hud.js';
import * as P from '../paper.js';

function payMult(spot) { const r = G.run; let m = omen().gigPay || 1; if (spot && r.today.hot === spot) m *= 1.5; return m; }
function begin(scene, title, how, onGo) {
  G.run.energy = Math.max(0, G.run.energy - gigEnergy());
  hud();
  modal(title, `<p>${how}</p>`, [['Start!', onGo, 'green']]);
}
function finish(title, pay, line, back = 'street') {
  const r = G.run;
  pay = Math.max(0, Math.round(pay));
  earn(pay); r.stats.gigCash += pay; save();
  if (pay) sfx('coin');
  modal(title, `<p class="price">+${cents(pay)}</p><p>${line}</p>`, [['Back', () => go(back), 'green']]);
}
function timerBar(g, left, total) {
  P.rect(g, 330, 70, 300, 22, '#f6e9c9', 3, 'tbar');
  g.fillStyle = left / total < 0.25 ? '#d23c3c' : '#5bbf6a'; g.fillRect(336, 76, 288 * Math.max(0, left / total), 10);
}
function sidewalk(g, t, wet) {
  P.daySky(g, wet); P.skyline(g, wet ? '#6f7f96' : '#b9d9ee', 330, 'gsky');
  P.rect(g, 0, 330, 960, 210, '#c9c2b4', 3, 'gwalk');
  for (let x = 0; x < 960; x += 120) P.rect(g, x, 330, 3, 210, '#b0a898', 0, 'gseam');
  if (wet) P.rain(g, t);
}

/* ---------- collect cans ---------- */
scenes.gig_cans = {
  enter() {
    this.on = false; this.left = 20; this.cans = []; this.birds = []; this.got = 0; this.spawn = 0.3; this.bspawn = 1.5;
    begin(this, 'Collect cans', 'Tap cans to grab them. Pigeons will try to get there first. Tap a pigeon to shoo it.', () => { this.on = true; });
  },
  update(dt) {
    if (!this.on) return;
    this.left -= dt;
    if (this.left <= 0) { this.on = false; const each = 5 + (has('caps') ? 1 : 0); finish('Cans collected', this.got * each * payMult('alley'), `${this.got} cans at ${each}\u00A2 each.${this.got > 12 ? ' The recycling man is impressed.' : ''}`); return; }
    this.spawn -= dt;
    if (this.spawn <= 0) { this.spawn = rand(0.6, 1.2) / (omen().cans || 1); this.cans.push({ x: rand(70, 890), y: rand(380, 500), a: 1, spin: rand(-0.6, 0.6) }); }
    this.bspawn -= dt;
    if (this.bspawn <= 0) { this.bspawn = rand(1.2, 2.0); const left = chance(0.5); this.birds.push({ x: left ? -20 : 980, y: rand(400, 500), sp: rand(55, 85), fly: 0 }); }
    for (const b of this.birds) {
      if (b.fly) { b.x += b.dir * 260 * dt; b.y -= 200 * dt; continue; }
      let best = null, bd = 1e9;
      for (const c of this.cans) { const d = Math.hypot(c.x - b.x, c.y - b.y); if (d < bd) { bd = d; best = c; } }
      if (!best) { b.dir = b.x < 480 ? -1 : 1; b.x += b.dir * b.sp * 0.5 * dt; continue; }
      b.dir = best.x > b.x ? 1 : -1;
      const k = b.sp * dt / Math.max(1, bd); b.x += (best.x - b.x) * k; b.y += (best.y - b.y) * k;
      if (bd < 12) { this.cans.splice(this.cans.indexOf(best), 1); b.fly = 1; b.dir = b.x < 480 ? -1 : 1; sfx('coo'); }
    }
    this.birds = this.birds.filter(b => b.y > -40 && b.x > -60 && b.x < 1020);
  },
  down(x, y) {
    if (!this.on) return;
    const b = this.birds.find(b => !b.fly && Math.hypot(b.x - x, b.y - 14 - y) < 30);
    if (b) { b.fly = 1; b.dir = b.x < x ? -1 : 1; sfx('coo'); return; }
    const c = this.cans.find(c => Math.hypot(c.x - x, c.y - y) < 38);
    if (c) { this.cans.splice(this.cans.indexOf(c), 1); this.got++; sfx('coin'); float('+5\u00A2', c.x, c.y - 20); }
  },
  draw(g, t) {
    sidewalk(g, t, G.run.weather[G.run.day - 1]);
    P.rect(g, 40, 250, 70, 90, '#5f7a5a', 4, 'gbin');
    for (const c of this.cans) { g.save(); g.translate(c.x, c.y); g.rotate(c.spin); P.rect(g, -9, -16, 18, 30, '#d23c3c', 3, 'gcan'); P.rect(g, -9, -16, 18, 6, '#ddd', 0, 'gcant'); g.restore(); }
    for (const b of this.birds) P.pigeon(g, b.x, b.y, { dir: b.dir || 1, fly: !!b.fly, flap: Math.floor(t * 12) % 2, peck: !b.fly && Math.floor(t * 5) % 2 });
    P.benny(g, 480, 540, { scale: 0.9, arm: -0.9, mouth: 'smile' });
    P.rect(g, 520, 440, 40, 50, '#e9e4d8', 3, 'gbag');
    timerBar(g, this.left, 20);
    P.text(g, `${this.got} cans`, 480, 120, { size: 30, col: '#fff', stroke: P.INK });
  },
};

/* ---------- count pigeons ---------- */
scenes.gig_count = {
  enter() {
    this.n = Math.floor(rand(16, 36)); this.phase = 'wait'; this.t = 0;
    this.birds = [...Array(this.n)].map((_, i) => ({ tx: rand(80, 880), ty: rand(360, 500), x: rand(-200, 1160), y: rand(-80, 120), d: chance(0.5) ? 1 : -1, ph: rand(0, 6) }));
    begin(this, 'Count pigeons for the city', 'A flock will land for a few seconds. Count them before they scatter. Exact counts pay best.', () => { this.phase = 'land'; this.t = 0; });
  },
  update(dt) {
    if (this.phase === 'wait' || this.phase === 'ask') return;
    this.t += dt;
    const k = Math.min(1, dt * 3);
    for (const b of this.birds) {
      if (this.phase === 'land' || this.phase === 'sit') { b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k; if (this.phase === 'sit' && chance(dt * 0.25)) { b.tx = Math.max(60, Math.min(900, b.tx + rand(-40, 40))); b.d = b.tx > b.x ? 1 : -1; } }
      else { b.x += b.d * 400 * dt; b.y -= 300 * dt; }
    }
    if (this.phase === 'land' && this.t > 1.6) { this.phase = 'sit'; this.t = 0; }
    else if (this.phase === 'sit' && this.t > 5) { this.phase = 'go'; this.t = 0; sfx('coo'); }
    else if (this.phase === 'go' && this.t > 1.2) { this.phase = 'ask'; this.ask(); }
  },
  ask() {
    const n = this.n, opts = shuffle([n, n + 3, n - 3, n + (chance(0.5) ? 6 : -6)]);
    const box = at(el('div', 'card'), 280, 160, 400);
    box.innerHTML = '<h2>How many pigeons?</h2>';
    const row = el('div', 'row', '', box);
    for (const o of opts) btn(String(o), () => {
      box.remove();
      const off = Math.abs(o - n), base = off === 0 ? 40 : off <= 3 ? 10 : 2;
      finish(off === 0 ? 'Exactly right!' : 'Close enough?', base * payMult('park'), `There were ${n} pigeons. ${off === 0 ? 'The city thanks you for your service.' : off <= 3 ? 'The city rounds it off.' : 'The city questions your methods.'}`);
    }, { cls: 'big', parent: row });
  },
  draw(g, t) {
    sidewalk(g, t, G.run.weather[G.run.day - 1]);
    P.rect(g, 228, 210, 10, 130, '#7a4a2a', 2, 'trunk'); P.oval(g, 233, 180, 60, 50, '#4f9a4a', 4, 'ctree');
    P.rect(g, 640, 300, 120, 10, '#7a4a2a', 2, 'cbench');
    const fly = this.phase === 'land' || this.phase === 'go';
    for (const b of this.birds) P.pigeon(g, b.x, b.y, { dir: b.d, fly, flap: Math.floor(t * 12 + b.ph) % 2, peck: !fly && Math.floor(t * 3 + b.ph) % 3 === 0, scale: 0.9 });
    if (this.phase === 'sit') timerBar(g, 5 - this.t, 5);
  },
};

/* ---------- busk on a tin can ---------- */
scenes.gig_busk = {
  enter() {
    this.on = false; this.t = -1; this.notes = []; this.combo = 0; this.best = 0; this.tips = 0; this.flash = 0; this.coins = []; this.hits = 0;
    const beat = 0.6;
    for (let tt = 1.5; tt < 21; tt += beat) { if (chance(0.78)) this.notes.push({ t: tt, s: 0 }); if (chance(0.22)) this.notes.push({ t: tt + beat / 2, s: 0 }); }
    begin(this, 'Busk on a tin can', 'Tap anywhere when a note hits the can. Keep a streak going and the crowd grows.', () => { this.on = true; this.t = 0; });
  },
  update(dt) {
    if (!this.on) return;
    this.t += dt; this.flash = Math.max(0, this.flash - dt * 4);
    for (const n of this.notes) if (!n.s && this.t - n.t > 0.2) { n.s = -1; this.combo = 0; }
    for (const c of this.coins) { c.t += dt; }
    this.coins = this.coins.filter(c => c.t < 0.8);
    if (this.t > 22.5) { this.on = false; finish('Show\u2019s over', this.tips * payMult('busstop'), `${this.hits} good hits, best streak ${this.best}.${this.best >= 15 ? ' Someone asked for an encore!' : ''}`); }
  },
  down() {
    if (!this.on) return;
    let best = null, bd = 1;
    for (const n of this.notes) if (!n.s) { const d = Math.abs(n.t - this.t); if (d < bd) { bd = d; best = n; } }
    sfx('hit');
    if (best && bd < 0.18) {
      best.s = 1; this.combo++; this.hits++; this.best = Math.max(this.best, this.combo);
      const v = (bd < 0.09 ? 1.2 : 0.6) + (this.combo >= 10 ? 0.4 : 0);
      this.tips += v; this.flash = 1;
      if (bd < 0.09) this.coins.push({ t: 0, x: rand(200, 760) });
    } else { this.combo = 0; }
  },
  draw(g, t) {
    sidewalk(g, t, G.run.weather[G.run.day - 1]);
    P.rect(g, 640, 160, 160, 12, '#3e7bd8', 3, 'gshelt'); P.rect(g, 646, 172, 8, 168, '#2c3e66', 2, 'gpole'); P.rect(g, 786, 172, 8, 168, '#2c3e66', 2, 'gpole');
    const crowd = Math.min(8, Math.floor(this.combo / 3));
    const cols = ['#e05a6a', '#3e7bd8', '#5bbf6a', '#f2c94c', '#8a6a9a', '#e0903a', '#3fb7b0', '#c9a477'];
    for (let i = 0; i < crowd; i++) P.person(g, i % 2 ? 180 + i * 30 : 640 + i * 30, 470, { tag: 'cr' + (i % 3), coat: cols[i], scale: 0.5, dir: i % 2 ? 1 : -1, hair: '#3a2a1a', mouth: 'smile', arm: Math.sin(t * 6 + i) > 0 ? -2.6 : -0.2 });
    // the can drum
    P.oval(g, 480, 420, 46, 14, '#b9b2a2', 3, 'drumt'); P.rect(g, 434, 420, 92, 70, '#a39b88', 3, 'drum');
    P.oval(g, 480, 420, 46, 14, this.flash > 0.3 ? '#fff6c4' : '#d8d2c2', 0, 'drumtop');
    P.benny(g, 380, 520, { scale: 0.9, arm: this.flash > 0.3 ? -1.0 : -1.5, arm2: -1.2, mouth: this.combo > 5 ? 'smile' : null });
    P.oval(g, 600, 500, 34, 10, '#3b2d24', 3, 'hat');
    // hit target
    g.save(); g.setLineDash([6, 5]); g.strokeStyle = this.flash > 0.3 ? '#ffd84a' : '#fff'; g.lineWidth = 4; g.beginPath(); g.ellipse(480, 400, 26, 20, 0, 0, 7); g.stroke(); g.restore();
    // falling notes
    for (const n of this.notes) {
      if (n.s === 1) continue;
      const y = 400 - (n.t - this.t) / 1.6 * 300;
      if (y < 80 || y > 460) continue;
      P.oval(g, 480, y, 16, 12, n.s === -1 ? '#b9ad94' : '#ffd84a', 3, 'note');
      g.fillStyle = P.INK; g.fillRect(492, y - 34, 4, 34);
    }
    for (const c of this.coins) P.oval(g, c.x + (600 - c.x) * c.t / 0.8, 200 + 300 * c.t / 0.8 - Math.sin(c.t / 0.8 * 3.14) * 120, 8, 8, '#ffd84a', 2, 'coin');
    timerBar(g, 22 - Math.max(0, this.t), 22);
    P.text(g, this.combo > 2 ? `Streak ${this.combo}!` : 'Tap on the beat', 480, 120, { size: 30, col: '#fff', stroke: P.INK });
  },
};

/* ---------- wash dishes at the Last Stop Diner truck ---------- */
scenes.gig_dishes = {
  enter() {
    this.on = false; this.left = 20; this.dirt = 100; this.clean = 0; this.stolen = 0; this.last = null;
    this.cat = { t: rand(3, 5), out: 0 };
    begin(this, 'Wash dishes', 'Scrub back and forth over the plate to clean it. Meatball the cat steals clean plates: tap him to shoo him off.', () => { this.on = true; });
  },
  update(dt) {
    if (!this.on) return;
    this.left -= dt;
    const c = this.cat;
    if (c.out > 0) { c.out += dt; if (c.out > 1.5) { if (this.clean > 0) { this.clean--; this.stolen++; sfx('lose'); toast('Meatball stole a plate!', { cls: 'warn', ms: 900 }); } c.out = 0; c.t = rand(3, 6); } }
    else { c.t -= dt; if (c.t <= 0 && this.clean > 0) { c.out = 0.01; sfx('coo'); } }
    if (this.left <= 0) { this.on = false; finish('Shift over', this.clean * 4 * payMult(), `${this.clean} clean plates at 4\u00A2.${this.stolen ? ` Meatball took ${this.stolen}.` : ''} The cook slips you a Fortune Mint for the road.`, 'truck'); G.run.mints = Math.min(3, G.run.mints + 1); }
  },
  down(x, y) {
    if (!this.on) return;
    if (this.cat.out > 0 && Math.hypot(x - 790, y - 300) < 80) { this.cat.out = 0; this.cat.t = rand(3, 6); sfx('coo'); float('Shoo!', 790, 260, '#fff'); return; }
    this.last = [x, y];
  },
  move(x, y) {
    if (!this.on || !this.last) return;
    if (Math.hypot(x - 420, y - 330) < 150) {
      this.dirt -= Math.hypot(x - this.last[0], y - this.last[1]) * 0.18;
      if (this.dirt <= 0) { this.clean++; this.dirt = 100; sfx('coin'); float('+4\u00A2', 420, 220); }
    }
    this.last = [x, y];
  },
  up() { this.last = null; },
  draw(g, t) {
    P.fill(g, '#3fb7b0'); P.grainOver(g, 0.14);
    P.rect(g, 0, 380, 960, 160, '#c9c2b4', 3, 'dcount');
    P.rect(g, 250, 250, 340, 180, '#8aa0b0', 4, 'sink'); P.rect(g, 264, 262, 312, 156, '#bfe0ee', 0, 'water');
    P.oval(g, 420, 330, 120, 70, '#fbf8ef', 4, 'plate');
    g.save(); g.globalAlpha = Math.max(0, this.dirt / 100);
    [[-50, -20, 30], [30, 10, 40], [-10, 30, 26], [50, -30, 22]].forEach(([dx, dy, r], i) => P.oval(g, 420 + dx, 330 + dy, r, r * 0.7, '#8a6a3a', 0, 'dirt' + i));
    g.restore();
    for (let i = 0; i < this.clean; i++) P.oval(g, 700, 400 - i * 8, 50, 14, '#fbf8ef', 2, 'stack');
    if (this.cat.out > 0) P.cat(g, 760, 340, { scale: 1.6, mean: true, wag: Math.floor(t * 6) % 2 * 8 });
    P.rect(g, 40, 60, 200, 120, '#2c1a2a', 4, 'menu');
    P.text(g, 'TODAY', 140, 82, { size: 22, col: '#ffd84a' });
    P.text(g, 'Pit Drizzle Soup  40\u00A2', 140, 112, { size: 16, col: '#f6e9c9', font: 'Nunito', weight: 800 });
    P.text(g, 'Comfort Burn: sold out', 140, 138, { size: 16, col: '#f6e9c9', font: 'Nunito', weight: 800 });
    timerBar(g, this.left, 20);
    P.text(g, 'Scrub!', 420, 200, { size: 28, col: '#fff', stroke: P.INK });
  },
};
