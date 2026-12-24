// The morning paper and the street map.
import { scenes, go, sfx } from '../core.js';
import { G, SPOTS, has, omen, rule, cents, fmt, pick, gigEnergy, closedReason, save } from '../state.js';
import { el, btn, at, modal, toast } from '../ui.js';
import { hud } from '../hud.js';
import * as P from '../paper.js';

function headline(r) {
  if (r.day === 1) return pick(['LOCAL MAN WAKES UP IN BOX, VOWS TO BECOME RICHEST MAN ALIVE', 'MAN WITH 0\u00A2 ANNOUNCES PLAN TO BUY THE WORLD']);
  const n = r.lastNight;
  if (!n) return 'LOCAL MAN SKIPS NIGHT OUT, SAVES 0\u00A2';
  if (n.banned) return 'MAN BANNED FROM ALLEY, CALLS IT \u201CA MISUNDERSTANDING\u201D';
  if (n.caught >= 2) return 'HUSTLER CAUGHT RED-HANDED TWICE, ASKS FOR A THIRD CHANCE';
  if (n.net >= 100) return `LOCAL MAN WINS ${cents(n.net)}, IMMEDIATELY BECOMES INSUFFERABLE`;
  if (n.net > 0) return `MAN UP ${cents(n.net)} ON THE NIGHT: \u201CI\u2019M BASICALLY A BANK NOW\u201D`;
  if (n.net <= -100) return `MAN LOSES ${cents(-n.net)} IN ALLEY, BLAMES PIGEONS`;
  if (n.net < 0) return `LOCAL MAN DOWN ${cents(-n.net)}, CALLS IT \u201CAN INVESTMENT\u201D`;
  return 'ALLEY QUIET AS MAN BREAKS EXACTLY EVEN';
}

scenes.morning = {
  enter() {
    sfx('paper');
    this.build();
  },
  build() {
    const r = G.run;
    const old = document.querySelector('.paper'); if (old) old.remove();
    const p = el('div', 'paper');
    const left = r.days - r.day;
    p.innerHTML = `<div class="mast">The Daily Gamble</div>
      <div class="dateline"><span>VOL. I · DAY ${r.day} OF ${r.days}</span><span>PRICE 2\u00A2 (YOU CAN\u2019T AFFORD IT)</span><span>YOUR CASH: ${fmt(r.cash)}</span></div>
      <div class="cols">
        <div><h1>${headline(r)}</h1><p class="byline">By June Okafor, staff reporter</p>
          ${r.news.map(n => `<p>\u2022 ${n}</p>`).join('')}
          <p><b>${left > 0 ? `${left} day${left > 1 ? 's' : ''} until` : 'Tonight is'} the buy-in.</b> The bar wants ${fmt(r.buyIn)} for the cover charge and a clean shirt, ${left > 0 ? `on night ${r.days}` : 'tonight'}.</p></div>
        <div><h4>Today\u2019s omen</h4><p>${omen().text}</p>
          <h4>Tonight in the alley</h4><p>${rule().text}</p>
          ${r.bannedNights > 0 ? '<p><b>You\u2019re banned from the alley tonight.</b></p>' : ''}
          <h4>Heat</h4><p>${r.heat < 1 ? 'Nobody\u2019s looking for you.' : `The alley still remembers you (Heat ${Math.round(r.heat)}).`}</p>
          ${has('rock') ? `<h4>Weather Rock</h4><p>The rock is ${r.weather[r.day] ? '<b>wet</b>: rain tomorrow' : '<b>dry</b>: no rain tomorrow'}.</p>` : ''}</div>
        <div class="sb"><h4>Odd Todd\u2019s slow bets</h4></div>
      </div>`;
    const sb = p.querySelector('.sb');
    const stakes = [5, 25, 100];
    const placed = type => r.slow.find(b => b.type === type);
    const offer = (type, label, q, picks, resolve) => {
      const box = el('div', 'sbet', `<p>${q}</p>`, sb);
      const b = placed(type);
      if (b) { el('p', '', `<i>Your bet: ${cents(b.stake)} on ${b.pickLabel}.</i>`, box); return; }
      for (const [pk, pl, odds] of picks) {
        const row = el('div', 'row', `<p>${pl} <small>${odds}</small></p>`, box);
        for (const s of stakes) {
          btn(cents(s), () => {
            if (r.cash < s) { toast('Not enough cash', { cls: 'warn' }); return; }
            r.cash -= s; r.slow.push({ type, label, pick: pk, pickLabel: pl, stake: s, resolve }); sfx('coin'); this.build();
          }, { cls: 'small cream', parent: row, r: 0 }).disabled = r.cash < s;
        }
      }
    };
    if (r.day < r.days) offer('rain', 'rain', `Will it rain tomorrow?`, [[true, 'Rain', 'pays 2:1'], [false, 'No rain', 'pays 1:2']], r.day + 1);
    if (r.day < r.days) offer('mayor', 'mayoral race', `Mayor, decided day ${r.days}: Biscuit the dog vs. Councilman Pratt.`, [['dog', 'Biscuit', 'pays 2:1'], ['pratt', 'Pratt', 'pays 1:2']], r.days);
    offer('moon', 'moon', 'Will Thaddeus Vault, richest man alive, buy the moon? Settled at run\u2019s end.', [['yes', 'He will', 'pays 100:1']], 99);
    const go1 = btn('Hit the streets \u2192', () => go('street'), { cls: 'big green' });
    at(go1, 690, 466);
  },
  draw(g, t) {
    P.fill(g, '#8a8f98'); P.grainOver(g, 0.18);
    P.rect(g, 0, 470, 960, 70, '#5b5f6b', 3, 'mcurb');
    P.rect(g, 20, 470, 140, 60, '#c9965b', 4, 'mbox');
  },
};

/* ---------- the street ---------- */
const ORDER = ['alley', 'park', 'busstop', 'pawn', 'truck', 'corner'];
const SCENE_FOR = { cans: 'gig_cans', count: 'gig_count', busk: 'gig_busk' };

scenes.street = {
  enter() {
    const r = G.run;
    hud({ stops: true });
    for (const id of ORDER) {
      const S = SPOTS[id], closed = closedReason(id), used = r.today.used.includes(id);
      const b = btn(S.name, () => this.visit(id), { cls: 'spot ' + (closed ? 'closed' : used ? 'cream' : r.today.hot === id ? 'hot' : ''), r: (ORDER.indexOf(id) % 2 ? 2 : -2) });
      at(b, S.x - 60, 352, 120);
    }
    if (r.today.event && !r.today.used.includes('event')) {
      const b = btn('A stranger', () => this.visit('event'), { cls: 'spot pink', r: 3 });
      at(b, r.today.eventSpot - 50, 436, 100);
    }
    const night = btn('Head to the alley \u2192', () => {
      if (r.stops > 0) modal('Skip the day?', `<p>You still have ${r.stops} stop${r.stops > 1 ? 's' : ''} left today.</p>`, [['Go to the alley', () => go('alley'), 'red'], ['Stay', null, 'cream']]);
      else go('alley');
    }, { cls: r.stops > 0 ? 'dark' : 'big red', r: -1 });
    at(night, r.stops > 0 ? 720 : 660, 478);
    const tip = el('div', 'pass', r.stops > 0 ? 'Pick a stop. Each one uses up one of your 2 stops for the day.' : 'Out of stops. The alley opens at dark.');
    at(tip, 20, 490); tip.style.cssText += 'color:#fff;font-size:17px;text-shadow:1px 1px 0 #2c1a2a';
  },
  visit(id) {
    const r = G.run;
    if (id !== 'event' && closedReason(id)) { modal(SPOTS[id].name, `<p>${closedReason(id)}</p>`); return; }
    if (r.today.used.includes(id)) { modal('Been there', '<p>You\u2019ve already been there today.</p>'); return; }
    if (r.stops <= 0) { modal('Out of stops', '<p>The day\u2019s gone. Head to the alley.</p>'); return; }
    const goTo = () => {
      r.stops--; r.today.used.push(id); save();
      if (id === 'event') go('event');
      else { const S = SPOTS[id]; go(S.kind === 'gig' ? SCENE_FOR[S.gig] : S.kind); }
    };
    if (id === 'event') { modal('A stranger', '<p>Someone\u2019s waving you over. Could be trouble, could be an opportunity.</p>', [['Go see', goTo, 'green'], ['Not now', null, 'cream']]); return; }
    const S = SPOTS[id], cost = gigEnergy();
    let body = `<p>${S.blurb}</p>`;
    if (S.kind === 'gig') body += `<p><b>Costs ${cost} energy.</b>${r.today.hot === id ? ' It\u2019s a hot spot today: pay +50%.' : ''}</p>`;
    modal(S.name, body, [['Go', () => {
      if (S.kind === 'gig' && r.energy < cost) { toast('Too tired!', { cls: 'warn' }); return false; }
      goTo();
    }, 'green'], ['Not now', null, 'cream']]);
  },
  draw(g, t) {
    const r = G.run, wet = r.weather[r.day - 1];
    P.daySky(g, wet);
    P.skyline(g, wet ? '#6f7f96' : '#b9d9ee', 340, 'dsky');
    // alley: two brick walls and a gap
    P.rect(g, 0, 160, 50, 220, '#a8553f', 3, 'ab1'); P.rect(g, 110, 140, 50, 240, '#b0674a', 3, 'ab2');
    P.rect(g, 50, 200, 60, 180, '#3a2540', 0, 'agap'); P.rect(g, 58, 320, 44, 50, '#5f7a5a', 3, 'adump');
    for (let i = 0; i < 3; i++) P.rect(g, 64 + i * 12, 368, 6, 10, '#d23c3c', 1, 'acan');
    // park
    P.rect(g, 228, 290, 10, 90, '#7a4a2a', 2, 'trunk'); P.oval(g, 233, 260, 52, 44, '#4f9a4a', 4, 'tree');
    P.oval(g, 290, 300, 30, 26, '#5fae55', 3, 'bush'); P.rect(g, 170, 350, 60, 8, '#7a4a2a', 2, 'bench');
    // bus stop
    P.rect(g, 350, 250, 100, 10, '#3e7bd8', 3, 'bshelt'); P.rect(g, 354, 260, 6, 120, '#2c3e66', 2, 'bpole'); P.rect(g, 440, 260, 6, 120, '#2c3e66', 2, 'bpole');
    P.oval(g, 400, 214, 22, 22, '#ffd84a', 3, 'bsign'); P.text(g, 'BUS', 400, 215, { size: 16 });
    // pawn shop
    P.rect(g, 490, 170, 140, 210, '#8a6a9a', 4, 'pawnb'); P.rect(g, 500, 184, 120, 34, '#2c1a2a', 3, 'pawns');
    P.text(g, 'PAWN', 560, 202, { size: 28, col: '#ffd84a' });
    [530, 560, 590].forEach((x, i) => P.oval(g, x, 236 + (i === 1 ? -6 : 0), 9, 9, '#f2c94c', 2, 'ball'));
    P.rect(g, 510, 260, 100, 70, '#bfe6f5', 3, 'pwin');
    // food truck
    P.rect(g, 650, 250, 150, 110, '#3fb7b0', 4, 'truck'); P.rect(g, 662, 270, 80, 46, '#ffe9a6', 3, 'twin');
    P.rect(g, 640, 226, 160, 30, '#d23c3c', 3, 'tsign'); P.text(g, 'LAST STOP DINER', 720, 242, { size: 18, col: '#fff' });
    P.oval(g, 680, 362, 16, 16, '#2c1a2a', 2, 'whl'); P.oval(g, 772, 362, 16, 16, '#2c1a2a', 2, 'whl');
    // corner: newsstand and lamp
    P.rect(g, 912, 180, 8, 200, '#2c1a2a', 2, 'lamp'); P.oval(g, 916, 176, 14, 10, '#fff3b0', 2, 'lampl');
    P.rect(g, 830, 290, 80, 90, '#5b8a4a', 3, 'stand'); P.text(g, 'NEWS', 870, 306, { size: 16, col: '#fff' });
    if (!closedReason('corner')) P.person(g, 860, 384, { tag: 'todd', coat: '#8a7a5a', hat: 'fedora', hatCol: '#4a3a2a', mustache: '#3a2a1a', scale: 0.62, dir: -1 });
    // street
    P.rect(g, 0, 380, 960, 50, '#c9c2b4', 3, 'swalk'); P.rect(g, 0, 430, 960, 110, '#5b5f6b', 3, 'sroad');
    for (let x = 30; x < 960; x += 120) P.rect(g, x, 480, 60, 8, '#f6e9c9', 0, 'dash');
    // closed signs
    for (const id of ORDER) if (closedReason(id)) { g.save(); g.translate(SPOTS[id].x, 300); g.rotate(-0.12); P.rect(g, -44, -14, 88, 28, '#f6e9c9', 3, 'cls'); P.text(g, 'CLOSED', 0, 1, { size: 20, col: '#d23c3c' }); g.restore(); }
    // a stranger
    if (r.today.event && !r.today.used.includes('event')) P.person(g, r.today.eventSpot, 396, { tag: 'str', coat: '#4a4060', hat: 'fedora', hatCol: '#2a2430', scale: 0.55, arm: -2.6 + Math.sin(t * 6) * 0.3 });
    // Benny
    const bx = 470 + Math.sin(P.stopT(t) * 0.8) * 40;
    P.benny(g, bx, 420, { walk: true, step: Math.floor(t * 4) % 2, scale: 0.6, dir: Math.cos(P.stopT(t) * 0.8) > 0 ? 1 : -1 });
    P.pigeon(g, 300 + Math.sin(t * 0.7) * 30, 420, { scale: 0.8, peck: Math.floor(t * 3) % 2 === 0 });
    // rare: a kid with an egg at the bus stop
    if (r.day === 3) { P.person(g, 420, 380, { tag: 'tobi', coat: '#e8a03a', scale: 0.38, hair: '#3a2a1a', arm: -1.2 }); P.oval(g, 432, 330, 7, 9, '#d8c9a8', 2, 'egg'); }
    if (wet) P.rain(g, t);
  },
};
