// Night: the alley behind Lucky's, where to sleep, the buy-in and the end-of-run front page.
import { scenes, go, sfx } from '../core.js';
import { G, RELICS, OMENS, has, earn, addHeat, cents, fmt, pick, rollDay, morning, save, clearSave } from '../state.js';
import { el, btn, at, modal, toast } from '../ui.js';
import { hud } from '../hud.js';
import { ensureNight, endNight } from '../casino.js';
import * as P from '../paper.js';

export function alleyBg(g, t) {
  P.fill(g, '#2a2440'); P.grainOver(g, 0.12);
  for (let y = 40; y < 380; y += 26) for (let x = (y / 26) % 2 ? -30 : 0; x < 960; x += 60) P.rect(g, x + 2, y + 2, 56, 22, '#6a3a3a', 0, 'brick');
  P.rect(g, 0, 0, 960, 36, '#1e1830', 0, 'roof');
  // string lights
  g.strokeStyle = '#1a1420'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 60); g.quadraticCurveTo(480, 130, 960, 60); g.stroke();
  for (let i = 1; i < 16; i++) { const x = i * 60, y = 60 + Math.sin(i / 16 * Math.PI) * 35; P.oval(g, x, y + 6, 6, 7, (i + Math.floor(t * 2)) % 3 ? '#ffd84a' : '#ff8fb1', 1, 'bulb'); }
  // graffiti
  P.text(g, 'AUTO 3x', 900, 330, { size: 18, col: 'rgba(120,255,200,.45)', rot: -0.15 });
  P.rect(g, 0, 380, 960, 160, '#4a4458', 3, 'aground');
}

scenes.alley = {
  enter() {
    const r = G.run;
    if (r.bannedNights > 0 && (!r.night || r.night.day !== r.day)) {
      r.bannedNights = 0; r.lastNight = { day: r.day, net: 0, caught: 0, cheats: 0, banned: true };
      modal('Still banned', '<p>The bouncer remembers your face. No alley for you tonight.</p>', [['Find somewhere to sleep', () => endNight(), 'cream']]);
      return;
    }
    const n = ensureNight();
    hud({ heat: true, hours: true });
    const tbl = (label, x, y, scene, hours, cls = '') => { const b = btn(`${label} <small>(${hours} h)</small>`, () => go(scene), { cls: 'spot ' + cls, r: (x % 3) - 1 }); at(b, x, y); b.disabled = r.hours < hours; return b; };
    tbl('Shell game', 110, 250, 'shell', 1);
    tbl('Alley dice', 300, 400, 'dice', 1);
    tbl('Pigeon races', 690, 330, 'race', 2);
    if (r.day === r.days && !r.shellyBeaten) { const b = tbl('Boss: Three-Shell Shelly', 60, 380, 'shell', 1, 'red'); b.onclick = () => go('shell', { boss: true }); }
    at(btn('Call it a night', () => endNight(), { cls: r.hours <= 0 ? 'big red' : 'dark' }), 760, 480);
    const tip = el('div', 'pass', r.hours <= 0 ? 'You\u2019re out of time tonight.' : `Every game has a cheat. Watch the watchers. Heat cools by day.`);
    at(tip, 20, 494); tip.style.cssText += 'color:#f6e9c9;font-size:17px;text-shadow:1px 1px 0 #000';
    if (r.hours <= 0) setTimeout(() => endNight(), 900);
    this.n = n;
  },
  draw(g, t) {
    alleyBg(g, t);
    // Lucky's back door and the bouncer
    P.rect(g, 420, 150, 120, 230, '#d23c3c', 4, 'bdoor'); P.rect(g, 432, 162, 96, 40, '#ffe9a6', 0, 'bdwin');
    P.text(g, "LUCKY'S \u00B7 STAFF", 480, 140, { size: 18, col: '#ffd84a' });
    P.person(g, 590, 390, { tag: 'bouncer', coat: '#1e1a22', skin: '#a8734f', glasses: true, scale: 1.05, dir: -1, arm: -0.5, arm2: -0.5 });
    // shell table: a box on crates
    P.rect(g, 120, 330, 160, 60, '#c9965b', 4, 'stab'); [160, 200, 240].forEach(x => P.oval(g, x, 322, 14, 14, '#f6e9c9', 2, 'scup'));
    // dice: a blanket on the ground
    P.rect(g, 400, 400, 170, 60, '#3e7bd8', 3, 'blank'); P.rect(g, 460, 412, 18, 18, '#fbf8ef', 2, 'd'); P.rect(g, 490, 420, 18, 18, '#fbf8ef', 2, 'd');
    // race track: chalk lanes
    for (let i = 0; i < 4; i++) P.rect(g, 680, 396 + i * 22, 260, 3, '#f6e9c9', 0, 'lane');
    P.pigeon(g, 720 + (t * 30) % 180, 418, { scale: 0.8 });
    P.benny(g, 330, 470, { scale: 0.8 });
  },
};

/* ---------- sleep ---------- */
function wrapNight() {
  const r = G.run, n = r.night && r.night.day === r.day ? r.night : null;
  if (!r.lastNight || r.lastNight.day !== r.day) r.lastNight = n ? { day: r.day, net: n.net, caught: n.caught, cheats: n.cheats, banned: r.bannedNights > 0 } : null;
}
scenes.sleep = {
  enter() {
    const r = G.run; wrapNight(); hud();
    const c = at(el('div', 'card', '<h2>Where are you sleeping?</h2><p><small>Overnight your Heat cools by 15.</small></p>'), 250, 90, 460);
    c.style.setProperty('--r', '-1deg');
    const opts = el('div', 'opts', '', c);
    const opt = (text, label, cost, fn, cls = '') => { const o = el('div', 'opt', `<p>${text}</p>`, opts); const b = btn(label, () => { r.cash -= cost; fn(); this.next(); }, { cls: 'small ' + cls, parent: o }); b.disabled = r.cash < cost; };
    opt('<b>Your cardboard box</b><br><small>Energy back up to 4.</small>', 'Free', 0, () => { r.energy = Math.max(r.energy, 4); }, 'cream');
    opt('<b>The shelter</b><br><small>Full energy, \u221210 Heat, and you overhear tomorrow\u2019s omen.</small>', '10\u00A2', 10, () => { r.energy = r.maxEnergy; addHeat(-10); r.rumour = pick(OMENS).id; });
    opt('<b>The Starlite Motel</b><br><small>Full energy, \u221225 Heat, +2 hours in the alley tomorrow.</small>', '$1.00', 100, () => { r.energy = r.maxEnergy; addHeat(-25); r.bonusHours = 2; }, 'green');
  },
  next() {
    const r = G.run;
    r.heat = Math.max(0, r.heat - 15);
    r.day++;
    rollDay();
    morning();
    save();
    sfx('paper');
    go('morning');
  },
  draw(g, t) {
    P.nightSky(g, t, '#1e2f52'); P.skyline(g, '#14223e', 400, 'ssky');
    P.rect(g, 0, 400, 960, 140, '#5b5f6b', 3, 'swalk4');
    P.rect(g, 90, 330, 160, 80, '#c9965b', 4, 'sbox'); P.text(g, 'HOME', 170, 370, { size: 22, col: '#6b4a2a' });
    P.rect(g, 720, 200, 200, 200, '#8a6a9a', 4, 'motel'); P.rect(g, 730, 160, 180, 40, '#ff8fb1', 3, 'msign'); P.text(g, 'STARLITE', 820, 180, { size: 24, col: '#fff' });
    if (Math.floor(t * 2) % 2) P.text(g, 'VACANCY', 820, 230, { size: 18, col: '#ffd84a' });
    P.text(g, 'z', 200 + Math.sin(t * 2) * 6, 300 - (t * 20) % 40, { size: 30, col: '#f6e9c9' });
  },
};

/* ---------- the buy-in, on the last night ---------- */
scenes.buyin = {
  enter() {
    const r = G.run; wrapNight(); hud();
    const ok = r.cash >= r.buyIn;
    const c = at(el('div', 'card', `<h2>Lucky\u2019s front door</h2><p>The bouncer looks you up and down. \u201CCover charge is ${fmt(r.buyIn)}. Plus you need a clean shirt. We sell those inside.\u201D</p>
      <p>You have <b>${fmt(r.cash)}</b>.${ok ? '' : ` You\u2019re <b>${fmt(r.buyIn - r.cash)}</b> short.`}</p>`), 40, 90, 440);
    c.style.setProperty('--r', '-1deg');
    const row = el('div', 'row', '', c);
    if (ok) btn(`Pay ${fmt(r.buyIn)}`, () => { r.cash -= r.buyIn; sfx('win'); go('end', { win: true }); }, { cls: 'big green', parent: row });
    else btn('Walk away', () => { sfx('lose'); go('end', { win: false }); }, { cls: 'big red', parent: row });
  },
  draw(g, t) {
    P.nightSky(g, t); P.skyline(g, '#1e325a', 400, 'bsky');
    P.rect(g, 520, 140, 440, 280, '#d23c3c', 5, 'bcas'); P.rect(g, 560, 170, 360, 60, '#ffd84a', 4, 'bban'); P.text(g, "LUCKY'S", 740, 200, { size: 50 });
    for (let i = 0; i < 13; i++) P.oval(g, 566 + i * 28, 244, 6, 6, (i + Math.floor(t * 5)) % 2 ? '#fff6c4' : '#e58a3a', 2, 'tb');
    P.rect(g, 690, 280, 100, 140, '#ffe9a6', 3, 'fdoor');
    P.rect(g, 0, 420, 960, 120, '#8a8f98', 3, 'bwalk');
    P.person(g, 840, 440, { tag: 'bouncer', coat: '#1e1a22', skin: '#a8734f', glasses: true, scale: 1.3, dir: -1, arm: -0.5, arm2: -0.5 });
    P.benny(g, 600, 450, { scale: 1.1, mouth: G.run.cash >= G.run.buyIn ? 'smile' : 'o' });
  },
};

/* ---------- the end: tomorrow's front page ---------- */
const WIN_HEAD = ['LOCAL MAN GETS PAST BOUNCER, ORDERS TAP WATER', 'FROM CARDBOARD BOX TO BAR STOOL: \u201CTHIS IS JUST THE BEGINNING\u201D'];
const LOSE_HEAD = ['LOCAL MAN NOW ASSISTANT MANAGER AT MATTRESS KING', 'MAN GIVES UP, GETS \u201CA REAL JOB\u201D, HATES IT', 'DREAMS OF RICHES END AT LUCKY\u2019S FRONT DOOR'];
scenes.end = {
  enter({ win }) {
    const r = G.run, s = r.stats;
    const moon = r.slow.find(b => b.type === 'moon');
    let moonLine = '';
    if (moon) { if (r.moon) { const pay = moon.stake * 101; earn(pay); moonLine = `<p><b>THADDEUS VAULT BUYS THE MOON.</b> Your long shot pays ${cents(pay)}!</p>`; } else moonLine = '<p>Thaddeus Vault did not buy the moon. Yet. Your moon bet is lost.</p>'; }
    clearSave();
    const p = el('div', 'paper');
    p.innerHTML = `<div class="mast">The Daily Gamble</div>
      <div class="dateline"><span>SPECIAL EDITION</span><span>${win ? 'CHAPTER 1 COMPLETE' : 'RUN OVER'}</span><span>PEAK CASH: ${fmt(r.peak)}</span></div>
      <div class="cols">
        <div><h1>${pick(win ? WIN_HEAD : LOSE_HEAD)}</h1><p class="byline">By June Okafor, staff reporter</p>
          <p>${win ? `After ${r.days} days of gigs, gambling and ${s.cheats ? 'some very questionable card work' : 'surprising honesty'}, the man from the cardboard box walked into Lucky\u2019s with ${fmt(r.cash)} to spare.` : `He came up ${fmt(Math.max(0, r.buyIn - r.cash))} short of the cover charge. Friends say he \u201Calmost had it\u201D.`}</p>
          ${moonLine}
          ${win ? '<p><b>Coming soon: Chapter 2, The Backroom.</b> Scratch-offs, video poker and a $100 buy-in.</p>' : ''}</div>
        <div><h4>The numbers</h4>
          <p>Biggest win: ${s.best > 0 ? `${cents(s.best)} (${s.bestWhat})` : 'none'}</p>
          <p>Worst loss: ${s.worst < 0 ? `${cents(-s.worst)} (${s.worstWhat})` : 'none'}</p>
          <p>Earned at gigs: ${cents(s.gigCash)}</p>
          <p>Bets placed: ${s.bets} (${s.wins} won)</p>
          <p>Cheats pulled off: ${s.cheats}</p><p>Times caught: ${s.caught}</p><p>Notoriety: ${r.notoriety}</p></div>
        <div><h4>In his pockets</h4>${r.relics.map(id => `<p>\u2022 ${RELICS[id].name}</p>`).join('') || '<p>Lint.</p>'}</div>
      </div>`;
    const row = at(el('div', 'row'), 560, 470); row.style.margin = '0';
    btn('New run', () => { go('title'); }, { cls: 'big green', parent: row });
  },
  draw(g, t) { P.fill(g, '#8a8f98'); P.grainOver(g, 0.18); },
};
