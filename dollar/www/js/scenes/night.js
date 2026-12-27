// Night: the chapter's venue, where to sleep, the buy-in, the next chapter's intro and the end-of-run front page.
import * as juice from '../juice.js';
import { scenes, go, sfx } from '../core.js';
import { G, RELICS, OMENS, CHAPTERS, GAMES, has, earn, addHeat, cents, fmt, pick, rollDay, morning, save, clearSave, chapter, character, enterChapter, buyInCost, tableMax } from '../state.js';
import { el, btn, at, modal, toast, hotspot } from '../ui.js';
import { hud } from '../hud.js';
import { ensureNight, endNight } from '../casino.js';
import { venueBg } from '../venues.js';
import { found, noteChapter, recordRun, crossover, M } from '../meta.js';
import * as P from '../paper.js';

export function alleyBg(g, t) { venueBg(g, t, 'gutter'); }

const SLOTS = [[60, 250], [300, 250], [560, 250], [60, 330], [300, 330], [560, 330]];

scenes.venue = {
  enter() {
    const r = G.run, C = chapter();
    if (r.bannedNights > 0 && (!r.night || r.night.day !== r.totalDay)) {
      r.bannedNights = 0; r.lastNight = { day: r.day, net: 0, caught: 0, cheats: 0, banned: true };
      modal('Still banned', `<p>The bouncer remembers your face. No ${C.night} for you tonight.</p>`, [['Find somewhere to sleep', () => endNight(), 'cream']]);
      return;
    }
    this.n = ensureNight();
    hud({ heat: true, hours: true });
    const title = at(el('div', 'pass', `${C.venue}`), 20, 196); title.style.cssText += 'color:#fff;font:400 30px Chewy,cursive;text-shadow:2px 2px 0 #000';
    C.games.forEach((id, i) => {
      const G2 = GAMES[id], [x, y] = SLOTS[i];
      const b = btn(`${G2.name} <small>(${G2.hours} h)</small>`, () => go(id), { cls: 'spot', r: (i % 3) - 1 });
      at(b, x, y); b.disabled = r.hours < G2.hours;
    });
    if (r.day === r.days && !r.bossBeaten[r.chapter]) {
      const b = btn(`Boss: ${C.boss.name}`, () => modal(C.boss.name, `<p>${C.boss.line}</p><p>Minimum bet ${cents(C.boss.min)}. Beat them once to win their lucky charm.</p>`, [['Take a seat', () => go(C.boss.game, { boss: true }), 'red'], ['Not yet', null, 'cream']]), { cls: 'spot red' });
      at(b, 60, 410); b.disabled = r.hours < 1 || r.cash < C.boss.min;
    }
    // Harlan Pike, the pit boss, can be bribed to look the other way
    if (r.chapter >= 3) {
      const cost = Math.round(tableMax() * (has('envelope') ? 0.25 : 0.5));
      const b = btn(`Bribe Harlan Pike <small>(${cents(cost)}, \u221230 Heat)</small>`, () => {
        if (r.cash < cost) return toast('Not enough for the envelope', { cls: 'warn' });
        r.cash -= cost; addHeat(-30); found('pike'); sfx('coin'); toast('Pike pockets the envelope and wanders off.', { cls: 'good' }); go('venue');
      }, { cls: 'small cream' });
      at(b, 330, 410); b.disabled = r.heat <= 0;
    }
    at(btn('Call it a night', () => endNight(), { cls: r.hours <= 0 ? 'big red' : 'dark' }), 760, 480);
    const tip = el('div', 'pass', r.hours <= 0 ? 'You\u2019re out of time tonight.' : `Every game has a cheat. Watch the watchers. Heat cools by day.`);
    at(tip, 20, 494); tip.style.cssText += 'color:#f6e9c9;font-size:17px;text-shadow:1px 1px 0 #000';
    // hidden references
    if (r.chapter === 0) hotspot(840, 310, 120, 40, () => found('auto3x'));
    if (r.chapter === 1) hotspot(830, 160, 90, 220, () => { found('jukebox'); toast('The jukebox plays a song nobody chose.', { ms: 1600 }); });
    if (r.chapter === 3) hotspot(900, 250, 50, 130, () => { found('basement'); toast('The staff door creaks open on stairs going down. You hear\u2026 purring?', { ms: 2000 }); });
    if (r.chapter === 5) hotspot(300, 40, 360, 60, () => found('neonlights'));
    if (r.hours <= 0) setTimeout(() => endNight(), 900);
  },
  draw(g, t) {
    venueBg(g, t);
    const r = G.run;
    if (r.chapter === 0) {
      P.rect(g, 420, 150, 120, 230, '#d23c3c', 4, 'bdoor'); P.rect(g, 432, 162, 96, 40, '#ffe9a6', 0, 'bdwin');
      P.text(g, "LUCKY'S \u00B7 STAFF", 480, 140, { size: 18, col: '#ffd84a' });
      P.rect(g, 120, 400, 160, 50, '#c9965b', 4, 'stab'); [160, 200, 240].forEach(x => P.oval(g, x, 392, 14, 14, '#f6e9c9', 2, 'scup'));
      P.rect(g, 330, 420, 170, 50, '#3e7bd8', 3, 'blank'); P.rect(g, 390, 430, 18, 18, '#fbf8ef', 2, 'd'); P.rect(g, 420, 436, 18, 18, '#fbf8ef', 2, 'd');
      for (let i = 0; i < 3; i++) P.rect(g, 560, 410 + i * 20, 200, 3, '#f6e9c9', 0, 'lane');
      P.pigeon(g, 580 + (t * 30) % 160, 428, { scale: 0.8 });
    }
    P.person(g, r.chapter === 0 ? 600 : 790, 400, { tag: 'bouncer', coat: '#1e1a22', skin: '#a8734f', glasses: true, scale: 1.0, dir: -1, arm: -0.5, arm2: -0.5 });
    P.benny(g, 690, 470, { scale: 0.8, ...character().look });
  },
};
scenes.alley = { enter() { go('venue'); } }; // old saves

/* ---------- sleep ---------- */
function wrapNight() {
  const r = G.run, n = r.night && r.night.day === r.totalDay ? r.night : null;
  if (!r.lastNight || r.lastNight.day !== r.day) r.lastNight = n ? { day: r.day, net: n.net, caught: n.caught, cheats: n.cheats, banned: r.bannedNights > 0 } : null;
}
scenes.sleep = {
  enter() {
    const r = G.run, C = chapter(); wrapNight(); hud();
    const c = at(el('div', 'card', '<h2>Where are you sleeping?</h2><p><small>Overnight your Heat cools by 15.</small></p>'), 250, 70, 460);
    c.style.setProperty('--r', '-1deg');
    const opts = el('div', 'opts', '', c);
    const opt = (text, label, cost, fn, cls = '') => { const o = el('div', 'opt', `<p>${text}</p>`, opts); const b = btn(label, () => { r.cash -= cost; fn(); this.next(); }, { cls: 'small ' + cls, parent: o }); b.disabled = r.cash < cost; };
    const shelter = Math.max(10 * C.priceScale, Math.round(r.cash * 0.05)), motel = Math.max(100 * C.priceScale, Math.round(r.cash * 0.2));
    opt('<b>Your cardboard box</b><br><small>Energy back up to 4.</small>', 'Free', 0, () => { r.energy = Math.max(r.energy, 4); }, 'cream');
    opt('<b>The shelter</b><br><small>Full energy, \u221210 Heat, and you overhear tomorrow\u2019s omen.</small>', cents(shelter), shelter, () => { r.energy = r.maxEnergy; addHeat(-10); r.rumour = pick(OMENS).id; });
    opt(`<b>${r.chapter >= 3 ? 'A nice hotel' : 'The Starlite Motel'}</b><br><small>Full energy, \u221225 Heat, +2 hours at the tables tomorrow.</small>`, cents(motel), motel, () => { r.energy = r.maxEnergy; addHeat(-25); r.bonusHours = 2; }, 'green');
    if (r.chapter >= 4) { const pent = Math.round(r.cash * 0.4); opt('<b>The penthouse</b><br><small>Full energy +1, \u221240 Heat, +3 hours tomorrow. Costs 40% of your cash.</small>', cents(pent), pent, () => { r.energy = r.maxEnergy + 1; addHeat(-40); r.bonusHours = 3; }, 'pink'); }
  },
  next() {
    const r = G.run;
    r.heat = Math.max(0, r.heat - 15);
    r.day++; r.totalDay++;
    rollDay();
    morning();
    save();
    if (r.ended === 'barrel') { go('end', { barrel: true }); return; }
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
    const r = G.run, C = chapter(); wrapNight(); hud();
    const cost = buyInCost(), ok = r.cash >= cost;
    const line = C.doorLine.replace('{buyIn}', `<b>${fmt(cost)}</b>`);
    const c = at(el('div', 'card', `<h2>${C.door}</h2><p>${line}</p>${has('rope') ? '<p><small>Your velvet rope gets you 25% off.</small></p>' : ''}
      <p>You have <b>${fmt(r.cash)}</b>.${ok ? '' : ` You\u2019re <b>${fmt(cost - r.cash)}</b> short.`}</p>`), 40, 90, 440);
    c.style.setProperty('--r', '-1deg');
    const row = el('div', 'row', '', c);
    if (ok) btn(`Pay ${fmt(cost)}`, () => {
      r.cash -= cost; sfx('register');
      if (r.chapter >= CHAPTERS.length - 1) { save(); go('island'); return; }
      const fresh = noteChapter(r.chapter + 1);
      enterChapter(r.chapter + 1);
      r.totalDay++; rollDay(); morning(); save();
      go('chapter', { fresh });
    }, { cls: 'big green', parent: row });
    else btn('Walk away', () => { sfx('lose'); go('end', { win: false }); }, { cls: 'big red', parent: row });
  },
  draw(g, t) {
    const r = G.run, n = CHAPTERS[Math.min(r.chapter + 1, CHAPTERS.length - 1)];
    P.nightSky(g, t); P.skyline(g, '#1e325a', 400, 'bsky');
    P.rect(g, 520, 140, 440, 280, n.pal.night, 5, 'bcas' + r.chapter); P.rect(g, 560, 170, 360, 60, '#ffd84a', 4, 'bban');
    P.text(g, chapter().door.toUpperCase(), 740, 200, { size: chapter().door.length > 12 ? 30 : 44 });
    for (let i = 0; i < 13; i++) P.oval(g, 566 + i * 28, 244, 6, 6, (i + Math.floor(t * 5)) % 2 ? '#fff6c4' : '#e58a3a', 2, 'tb');
    P.rect(g, 690, 280, 100, 140, '#ffe9a6', 3, 'fdoor');
    P.rect(g, 0, 420, 960, 120, '#8a8f98', 3, 'bwalk');
    P.person(g, 840, 440, { tag: 'bouncer', coat: '#1e1a22', skin: '#a8734f', glasses: true, scale: 1.3, dir: -1, arm: -0.5, arm2: -0.5 });
    P.benny(g, 600, 450, { scale: 1.1, mouth: r.cash >= buyInCost() ? 'smile' : 'o', ...character().look });
  },
};

/* ---------- a new chapter ---------- */
scenes.chapter = {
  enter({ fresh = [] } = {}) {
    const r = G.run, C = chapter();
    const names = C.games.map(id => GAMES[id].name).join(', ');
    const c = at(el('div', 'card', `<h3 style="margin:0">Chapter ${r.chapter + 1}</h3><h1 style="margin:4px 0 8px">${C.name}</h1>
      <p>${C.venue}. Tonight\u2019s games: <b>${names}</b>.</p>
      <p>Bets from <b>${cents(C.min)}</b> to <b>${cents(C.max)}</b>. The way out costs <b>${fmt(r.buyIn)}</b> in ${r.days} days.</p>
      <p><small>Boss: ${C.boss.line}</small></p>
      ${r.chapter === 1 ? '<p><small>New on the street: Knuckles McGee lends money, and Madame Zola sells tomorrow\u2019s omen.</small></p>' : ''}
      ${fresh.length ? `<p><b>Unlocked:</b> ${fresh.join(', ')}</p>` : ''}`), 200, 70, 560);
    c.style.setProperty('--r', '1deg');
    if (r.chapter > 0) setTimeout(() => juice.levelUp(`CHAPTER ${r.chapter + 1}!`), 150);
    const row = el('div', 'row', '', c);
    btn('Read the morning paper', () => { sfx('paper'); go('morning'); }, { cls: 'big green', parent: row });
  },
  draw(g, t) { venueBg(g, t); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 960, 540); },
};

/* ---------- the end: tomorrow's front page ---------- */
const WIN_HEAD = ['FROM CARDBOARD BOX TO RICHEST MAN ALIVE', 'VAULT DETHRONED BY MAN WHO STARTED WITH NOTHING', 'LOCAL MAN BUYS ISLAND, KEEPS THE BOX'];
scenes.end = {
  enter({ win = false, barrel = false } = {}) {
    const r = G.run, s = r.stats, C = chapter();
    const moon = r.slow.find(b => b.type === 'moon');
    let moonLine = '';
    if (moon) { if (r.moon) { const pay = moon.stake * 101; earn(pay); moonLine = `<p><b>THADDEUS VAULT BUYS THE MOON.</b> Your long shot pays ${cents(pay)}!</p>`; } else moonLine = '<p>Thaddeus Vault did not buy the moon. Yet. Your moon bet is lost.</p>'; }
    const isl = !win && r.island && r.island.losses >= 2;
    const head = win ? pick(WIN_HEAD) : isl ? 'SO CLOSE: VAULT SENDS FRUIT BASKET' : barrel ? 'MAN FOUND WEARING ONLY A BARREL. \u201CKNUCKLES SAYS HI\u201D' : pick(C.lose);
    const story = win ? `After ${r.totalDay} day${r.totalDay === 1 ? '' : 's'}, ${s.cheats ? `${s.cheats} very questionable card tricks` : 'surprising honesty'} and ${s.bosses} bosses beaten, the man from the cardboard box is the richest person alive. Thaddeus Vault has been seen \u201Cfeeling some kind of way\u201D.`
      : barrel ? `He borrowed from Knuckles McGee and didn\u2019t pay. Twice. His coat, his shoes and everything in his pockets are now Knuckles\u2019s. He kept the barrel.`
      : isl ? `He made it all the way to Thaddeus Vault\u2019s island, then lost ${r.island.wins ? 'two rounds to one' : 'two straight rounds'}. Vault paid for the ferry home and kept the bathrobe on the whole time.`
      : `He made it to ${C.name} and came up ${fmt(Math.max(0, buyInCost() - r.cash))} short. Friends say he \u201Calmost had it\u201D.`;
    const fresh = recordRun({ headline: head, win });
    if (win) setTimeout(() => juice.crowned(), 300);
    const cross = crossover();
    clearSave();
    const p = el('div', 'paper');
    p.innerHTML = `<div class="mast">The Daily Gamble</div>
      <div class="dateline"><span>SPECIAL EDITION</span><span>${win ? 'RICHEST MAN ALIVE' : `RUN OVER \u00B7 CHAPTER ${r.chapter + 1}`}</span><span>PEAK CASH: ${fmt(r.peak)}</span></div>
      <div class="cols">
        <div><h1>${head}</h1><p class="byline">By June Okafor, staff reporter</p>
          <p>${story}</p>${moonLine}
          ${cross ? '<p><b>Odd sighting:</b> a cat, a cactus, a cabinet and a card dealer were seen sharing a booth at the diner.</p>' : ''}
          ${fresh.length ? `<p><b>Unlocked:</b> ${fresh.join(', ')}</p>` : ''}
          ${win ? `<p><b>Rock Bottom ${M.rb} unlocked.</b> Harder runs are waiting.</p>` : ''}</div>
        <div><h4>The numbers</h4>
          <p>Biggest win: ${s.best > 0 ? `${cents(s.best)} (${s.bestWhat})` : 'none'}</p>
          <p>Worst loss: ${s.worst < 0 ? `${cents(-s.worst)} (${s.worstWhat})` : 'none'}</p>
          <p>Earned at gigs: ${cents(s.gigCash)}</p>
          <p>Bets placed: ${s.bets} (${s.wins} won)</p>
          <p>Cheats pulled off: ${s.cheats}</p><p>Times caught: ${s.caught}</p><p>Bosses beaten: ${s.bosses}</p></div>
        <div><h4>In his pockets</h4>${r.relics.map(id => `<p>\u2022 ${RELICS[id].name}</p>`).join('') || '<p>Lint.</p>'}
          <p><small>Scrapbook finds this run: ${r.found.length}</small></p></div>
      </div>`;
    const row = at(el('div', 'row'), 560, 470); row.style.margin = '0';
    btn('New run', () => { go('title'); }, { cls: 'big green', parent: row });
    sfx(win ? 'win' : 'paper');
  },
  draw(g, t) { P.fill(g, '#8a8f98'); P.grainOver(g, 0.18); },
};
