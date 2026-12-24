// The morning paper and the street map.
import { scenes, go, sfx } from '../core.js';
import { G, SLOW, STOP_INFO, has, omen, rule, cents, fmt, pick, nice, gigEnergy, gigScale, closedReason, save, chapter, stopsFor, buyInCost, priceScale } from '../state.js';
import { el, btn, at, modal, toast, hotspot } from '../ui.js';
import { hud } from '../hud.js';
import { found } from '../meta.js';
import * as P from '../paper.js';

function headline(r) {
  const C = chapter(), k = C.priceScale;
  if (r.totalDay === 1) return pick(['LOCAL MAN WAKES UP IN BOX, VOWS TO BECOME RICHEST MAN ALIVE', 'MAN WITH 0\u00A2 ANNOUNCES PLAN TO BUY THE WORLD']);
  if (r.day === 1) return pick([`HUSTLER ARRIVES AT ${C.name.toUpperCase()}, ASKS WHERE THE FREE SNACKS ARE`, `\u201CI BELONG HERE\u201D SAYS MAN AT ${C.name.toUpperCase()}`]);
  const n = r.lastNight;
  if (!n) return 'LOCAL MAN SKIPS NIGHT OUT, SAVES 0\u00A2';
  if (n.banned) return `MAN BANNED FROM ${C.night.toUpperCase()}, CALLS IT \u201CA MISUNDERSTANDING\u201D`;
  if (n.caught >= 2) return 'HUSTLER CAUGHT RED-HANDED TWICE, ASKS FOR A THIRD CHANCE';
  if (n.net >= 100 * k) return `LOCAL MAN WINS ${cents(n.net)}, IMMEDIATELY BECOMES INSUFFERABLE`;
  if (n.net > 0) return `MAN UP ${cents(n.net)} ON THE NIGHT: \u201CI\u2019M BASICALLY A BANK NOW\u201D`;
  if (n.net <= -100 * k) return `MAN LOSES ${cents(-n.net)}, BLAMES PIGEONS`;
  if (n.net < 0) return `LOCAL MAN DOWN ${cents(-n.net)}, CALLS IT \u201CAN INVESTMENT\u201D`;
  return 'QUIET NIGHT AS MAN BREAKS EXACTLY EVEN';
}
const odds = m => { const p = m - 1; if (p >= 1) return `pays ${Math.round(p * 10) / 10}:1`; return `pays 1:${Math.round(1 / p * 10) / 10}`; };

scenes.morning = {
  enter() {
    sfx('paper'); found('june');
    this.build();
  },
  build() {
    const r = G.run, C = chapter();
    const old = document.querySelector('.paper'); if (old) old.remove();
    const p = el('div', 'paper');
    const left = r.days - r.day, cost = buyInCost();
    p.innerHTML = `<div class="mast">The Daily Gamble</div>
      <div class="dateline"><span>CH. ${r.chapter + 1} \u00B7 DAY ${r.day} OF ${r.days}</span><span>${C.name.toUpperCase()}</span><span>YOUR CASH: ${fmt(r.cash)}</span></div>
      <div class="cols">
        <div><h1>${headline(r)}</h1><p class="byline">By June Okafor, staff reporter</p>
          ${r.news.map(n => `<p>\u2022 ${n}</p>`).join('')}
          <p><b>${left > 0 ? `${left} day${left > 1 ? 's' : ''} until` : 'Tonight is'} the buy-in.</b> ${C.door} wants ${fmt(cost)}, ${left > 0 ? `on night ${r.days}` : 'tonight'}.</p>
          ${r.loan ? `<p><b>You owe Knuckles ${cents(r.loan.owed)}</b>, due ${r.loan.due === r.totalDay ? 'TODAY' : `in ${r.loan.due - r.totalDay} day${r.loan.due - r.totalDay > 1 ? 's' : ''}`}. It grows every morning.</p>` : ''}</div>
        <div><h4>Today\u2019s omen</h4><p>${omen().text}</p>
          <h4>Tonight at ${C.night}</h4><p>${rule().text}</p>
          ${r.bannedNights > 0 ? `<p><b>You\u2019re banned from ${C.night} tonight.</b></p>` : ''}
          <h4>Heat</h4><p>${r.heat < 1 ? 'Nobody\u2019s looking for you.' : `They still remember you (Heat ${Math.round(r.heat)}).`}</p>
          ${has('rock') ? `<h4>Weather Rock</h4><p>The rock is ${r.weather[r.totalDay] ? '<b>wet</b>: rain tomorrow' : '<b>dry</b>: no rain tomorrow'}.</p>` : ''}</div>
        <div class="sb"><h4>Odd Todd\u2019s slow bets</h4></div>
      </div>`;
    const sb = p.querySelector('.sb');
    const b0 = nice(r.buyIn / 200), stakes = [b0, nice(r.buyIn / 40), nice(r.buyIn / 10)];
    const lastDay = r.totalDay + left;
    const offers = SLOW.filter(S => S.ch.includes(r.chapter) && (S.type === 'moon' || S.when(r) <= lastDay) && (S.type !== 'egg' || r.totalDay <= 2));
    // room for about three bets in the column: the egg's five picks count double
    let room = 3; const shown = [];
    for (const S of offers.sort((a, b) => (a.type === 'moon') - (b.type === 'moon'))) { const cost = S.picks.length > 2 ? 2 : 1; if (cost <= room) { shown.push(S); room -= cost; } }
    for (const S of shown) {
      const box = el('div', 'sbet', `<p>${S.q(r)}</p>`, sb);
      const b = r.slow.find(b => b.type === S.type);
      if (b) { el('p', '', `<i>Your bet: ${cents(b.stake)} on ${b.pickLabel}.</i>`, box); continue; }
      for (const [pk, pl, m] of S.picks) {
        const row = el('div', 'row', `<p>${pl} <small>${odds(m)}</small></p>`, box);
        for (const s of S.compact ? [stakes[1]] : stakes) {
          btn(cents(s), () => {
            if (r.cash < s) { toast('Not enough cash', { cls: 'warn' }); return; }
            r.cash -= s; r.slow.push({ type: S.type, label: S.type === 'moon' ? 'moon' : S.type, pick: pk, pickLabel: pl, stake: s, mult: m, resolve: S.when(r) });
            if (S.type === 'egg') found('tobi');
            sfx('coin'); save(); this.build();
          }, { cls: 'small cream', parent: row, r: 0 }).disabled = r.cash < s;
        }
      }
    }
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
const SCENE_FOR = { cans: 'gig_cans', count: 'gig_count', busk: 'gig_busk', squeegee: 'gig_squeegee', statue: 'gig_statue', petsit: 'gig_petsit' };
const GIG_BLURB = {
  cans: 'Grab what\u2019s lying around before the pigeons do.',
  count: 'The city pays for a headcount. Count fast.',
  busk: 'Keep the beat and the crowd tips.',
  squeegee: 'Scrub a windshield before the light turns green.',
  statue: 'Stand perfectly still for tips. Harder than it sounds.',
  petsit: 'Keep a Static Cat happy. Or get zapped.',
};
const xs = n => [...Array(n)].map((_, i) => Math.round(80 + i * (800 / (n - 1))));

/* the street drawings, one per kind of stop, centred on x */
const ART = {
  cans(g, x) { P.rect(g, x - 55, 170, 40, 210, '#a8553f', 3, 'ab1'); P.rect(g, x + 15, 150, 40, 230, '#b0674a', 3, 'ab2'); P.rect(g, x - 15, 210, 30, 170, '#3a2540', 0, 'agap'); P.rect(g, x - 26, 320, 52, 50, '#5f7a5a', 3, 'adump'); },
  count(g, x) { P.rect(g, x - 5, 290, 10, 90, '#7a4a2a', 2, 'trunk'); P.oval(g, x, 260, 52, 44, '#4f9a4a', 4, 'tree'); P.rect(g, x - 50, 350, 60, 8, '#7a4a2a', 2, 'bench'); },
  busk(g, x) { P.rect(g, x - 50, 250, 100, 10, '#3e7bd8', 3, 'bshelt'); P.rect(g, x - 46, 260, 6, 120, '#2c3e66', 2, 'bpole'); P.rect(g, x + 40, 260, 6, 120, '#2c3e66', 2, 'bpole'); P.oval(g, x, 214, 22, 22, '#ffd84a', 3, 'bsign'); P.text(g, '\u266B', x, 215, { size: 20 }); },
  squeegee(g, x) { P.rect(g, x - 4, 200, 8, 180, '#2c2c36', 2, 'tpole'); P.rect(g, x - 16, 180, 32, 70, '#2c2c36', 3, 'tbox'); P.oval(g, x, 198, 9, 9, '#ff3b3b', 0, 'tr'); P.oval(g, x, 230, 9, 9, '#5bbf6a', 0, 'tg'); },
  statue(g, x) { P.rect(g, x - 40, 320, 80, 60, '#b8b0a0', 3, 'plin'); P.person(g, x, 322, { tag: 'statue', coat: '#a8b0a0', skin: '#b8c0b0', hat: 'fedora', hatCol: '#98a090', scale: 0.55, arm: -2.6 }); },
  petsit(g, x) { P.rect(g, x - 55, 220, 110, 160, '#f4f0e0', 4, 'clinic'); P.rect(g, x - 50, 200, 100, 26, '#5bbf6a', 3, 'csign'); P.text(g, 'PET CLINIC', x, 213, { size: 14, col: '#fff' }); P.rect(g, x - 12, 300, 24, 32, '#d23c3c', 0, 'ccross'); P.rect(g, x - 24, 310, 48, 12, '#d23c3c', 0, 'ccross2'); },
  pawn(g, x, ch) { P.rect(g, x - 60, 170, 120, 210, ch >= 5 ? '#c9a85a' : '#8a6a9a', 4, 'pawnb'); P.rect(g, x - 50, 184, 100, 34, '#2c1a2a', 3, 'pawns'); P.text(g, ch >= 5 ? 'AUCTION' : ch >= 3 ? 'ANTIQUES' : 'PAWN', x, 202, { size: 22, col: '#ffd84a' }); [x - 25, x, x + 25].forEach((bx, i) => P.oval(g, bx, 236 + (i === 1 ? -6 : 0), 8, 8, '#f2c94c', 2, 'ball')); P.rect(g, x - 45, 260, 90, 70, '#bfe6f5', 3, 'pwin'); },
  truck(g, x) { P.rect(g, x - 70, 250, 140, 110, '#3fb7b0', 4, 'truck'); P.rect(g, x - 60, 270, 76, 46, '#ffe9a6', 3, 'twin'); P.rect(g, x - 78, 226, 156, 30, '#d23c3c', 3, 'tsign'); P.text(g, 'LAST STOP DINER', x, 242, { size: 15, col: '#fff' }); P.oval(g, x - 42, 362, 16, 16, '#2c1a2a', 2, 'whl'); P.oval(g, x + 42, 362, 16, 16, '#2c1a2a', 2, 'whl'); },
  todd(g, x, ch, closed) { P.rect(g, x - 40, 290, 80, 90, '#5b8a4a', 3, 'stand'); P.text(g, 'NEWS', x, 306, { size: 16, col: '#fff' }); if (!closed) P.person(g, x - 10, 384, { tag: 'todd', coat: '#8a7a5a', hat: 'fedora', hatCol: '#4a3a2a', mustache: '#3a2a1a', scale: 0.62, dir: -1 }); },
  shark(g, x, ch, closed) { P.rect(g, x - 45, 210, 90, 170, '#2a2a34', 4, 'sdoor'); P.rect(g, x - 40, 190, 80, 24, '#5a2a2a', 3, 'ssign'); P.text(g, 'LOANS', x, 202, { size: 16, col: '#ffd84a' }); if (!closed) P.person(g, x, 384, { tag: 'knuckles', coat: '#5a2a2a', hat: 'fedora', hatCol: '#1a1010', skin: '#c98a5a', mustache: '#1a1010', scale: 0.62, dir: -1, arm: -0.4 }); },
  teller(g, x) { P.poly(g, x, 200, [[-60, 180], [0, 0], [60, 180]], '#8a3a6a', 4, 'tent'); P.poly(g, x, 200, [[-14, 180], [0, 60], [14, 180]], '#2a1a2a', 0, 'tentd'); P.star(g, x, 190, 10, 4, '#ffd84a', 2); },
};

scenes.street = {
  enter() {
    const r = G.run;
    hud({ stops: true });
    this.stops = stopsFor(r.chapter);
    const X = xs(this.stops.length);
    this.stops.forEach((S, i) => {
      const closed = closedReason(S.id), used = r.today.used.includes(S.id);
      const b = btn(S.name, () => this.visit(S), { cls: 'spot small ' + (closed ? 'closed' : used ? 'cream' : r.today.hot === S.id ? 'hot' : ''), r: (i % 2 ? 2 : -2) });
      at(b, X[i] - 56, 352, 112);
    });
    if (r.today.event && !r.today.used.includes('event')) {
      const b = btn('A stranger', () => this.visit({ id: 'event', kind: 'event' }), { cls: 'spot pink', r: 3 });
      at(b, r.today.eventSpot - 50, 436, 100);
    }
    const C = chapter();
    const night = btn(`Head to ${C.night} \u2192`, () => {
      if (r.stops > 0) modal('Skip the day?', `<p>You still have ${r.stops} stop${r.stops > 1 ? 's' : ''} left today.</p>`, [[`Go to ${C.night}`, () => go('venue'), 'red'], ['Stay', null, 'cream']]);
      else go('venue');
    }, { cls: r.stops > 0 ? 'dark' : 'big red', r: -1 });
    at(night, r.stops > 0 ? 700 : 640, 478);
    const tip = el('div', 'pass', r.stops > 0 ? 'Pick a stop. Each one uses up one of your 2 stops for the day.' : `Out of stops. ${C.night[0].toUpperCase() + C.night.slice(1)} opens at dark.`);
    at(tip, 20, 490); tip.style.cssText += 'color:#fff;font-size:17px;text-shadow:1px 1px 0 #2c1a2a';
    // hidden: the Ghost Print, now and then, in the first gig\u2019s trash
    if (!r.today.trash) hotspot(X[0] - 30, 310, 60, 60, () => {
      r.today.trash = true;
      if (Math.random() < 0.02 && !r.found.includes('ghostprint')) { const v = Math.round(r.buyIn * 0.1); r.cash += v; found('ghostprint'); modal('The Ghost Print', `<p>Under the banana peels: a misprinted card with no ink on one side. Collectors would kill for it. You sell it on the spot for <b>${cents(v)}</b>.</p>`); }
      else toast('Just trash. Smelly trash.', { ms: 900 });
      save();
    });
    if (r.chapter <= 1) hotspot(560, 360, 40, 40, () => found('handheld'));
    if (r.day === 3 && r.chapter <= 1) hotspot(400, 320, 60, 70, () => { found('tobi'); toast('\u201CIt\u2019s going to hatch soon!\u201D says the kid with the egg.', { ms: 1600 }); });
  },
  visit(S) {
    const r = G.run, id = S.id;
    if (id !== 'event' && closedReason(id)) { modal(S.name, `<p>${closedReason(id)}</p>`); return; }
    if (r.today.used.includes(id)) { modal('Been there', '<p>You\u2019ve already been there today.</p>'); return; }
    if (r.stops <= 0) { modal('Out of stops', `<p>The day\u2019s gone. Head to ${chapter().night}.</p>`); return; }
    const goTo = () => {
      r.stops--; r.today.used.push(id); r.today.cur = S; save();
      if (id === 'event') go('event');
      else go(S.kind === 'gig' ? SCENE_FOR[S.gig] : S.kind);
    };
    if (id === 'event') { modal('A stranger', '<p>Someone\u2019s waving you over. Could be trouble, could be an opportunity.</p>', [['Go see', goTo, 'green'], ['Not now', null, 'cream']]); return; }
    const cost = gigEnergy();
    let body = `<p>${S.kind === 'gig' ? GIG_BLURB[S.gig] : STOP_INFO[S.kind].blurb}</p>`;
    if (S.kind === 'gig') body += `<p><b>Costs ${cost} energy.</b>${r.today.hot === id ? ' It\u2019s a hot spot today: pay +50%.' : ''}</p>`;
    modal(S.kind === 'gig' ? S.title : S.name, body, [['Go', () => {
      if (S.kind === 'gig' && r.energy < cost) { toast('Too tired!', { cls: 'warn' }); return false; }
      goTo();
    }, 'green'], ['Not now', null, 'cream']]);
  },
  draw(g, t) {
    const r = G.run, C = chapter(), wet = r.weather[r.totalDay - 1], pal = C.pal;
    P.daySky(g, wet);
    if (!wet && r.chapter > 0) { g.save(); g.globalAlpha = 0.45; P.fill(g, pal.sky); g.restore(); }
    P.skyline(g, wet ? '#6f7f96' : pal.city, 340, 'dsky' + r.chapter);
    const X = xs(this.stops.length);
    this.stops.forEach((S, i) => (ART[S.kind === 'gig' ? S.gig : S.kind] || (() => {}))(g, X[i], r.chapter, !!closedReason(S.id)));
    P.rect(g, 0, 380, 960, 50, pal.walk, 3, 'swalk' + r.chapter); P.rect(g, 0, 430, 960, 110, pal.road, 3, 'sroad' + r.chapter);
    for (let x = 30; x < 960; x += 120) P.rect(g, x, 480, 60, 8, '#f6e9c9', 0, 'dash');
    this.stops.forEach((S, i) => { if (closedReason(S.id)) { g.save(); g.translate(X[i], 300); g.rotate(-0.12); P.rect(g, -44, -14, 88, 28, '#f6e9c9', 3, 'cls'); P.text(g, 'CLOSED', 0, 1, { size: 20, col: '#d23c3c' }); g.restore(); } });
    if (r.today.event && !r.today.used.includes('event')) P.person(g, r.today.eventSpot, 396, { tag: 'str', coat: '#4a4060', hat: 'fedora', hatCol: '#2a2430', scale: 0.55, arm: -2.6 + Math.sin(t * 6) * 0.3 });
    const bx = 470 + Math.sin(P.stopT(t) * 0.8) * 40;
    P.benny(g, bx, 420, { walk: true, step: Math.floor(t * 4) % 2, scale: 0.6, dir: Math.cos(P.stopT(t) * 0.8) > 0 ? 1 : -1 });
    P.pigeon(g, 300 + Math.sin(t * 0.7) * 30, 420, { scale: 0.8, peck: Math.floor(t * 3) % 2 === 0 });
    if (r.chapter <= 1) { P.person(g, 580, 396, { tag: 'kid', coat: '#3e7bd8', scale: 0.36, hair: '#2a1a10', arm: -1.4 }); P.rect(g, 584, 362, 14, 9, '#00d0ff', 1, 'handheld'); }
    if (r.day === 3 && r.chapter <= 1) { P.person(g, 430, 380, { tag: 'tobi', coat: '#e8a03a', scale: 0.38, hair: '#3a2a1a', arm: -1.2 }); P.oval(g, 442, 330, 7, 9, '#d8c9a8', 2, 'egg'); }
    if (wet) P.rain(g, t);
  },
};
