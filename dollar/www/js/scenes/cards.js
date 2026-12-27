// Card games: video poker, blackjack, heads-up five-card draw and baccarat.
// Every one has a cheat, and each has a boss or a final-gauntlet mode.
import * as juice from '../juice.js';
import * as fx from '../fx.js';
import { scenes, go, sfx } from '../core.js';
import { G, has, rule, chapter, cents, chance, pick, shuffle, rand, addHeat, save } from '../state.js';
import { btn, toast, modal } from '../ui.js';
import { watchers, ensureNight, caught, placeBet, settle } from '../casino.js';
import { frame, showResult, afterRound, okStake, beginRound, endRound, cheatBtn, bossVictory, vaultDone, venueBg, PEOPLE } from '../table.js';
import { found } from '../meta.js';
import { card, RANKS, SUITS } from '../art2.js';
import * as P from '../paper.js';

/* ---------- decks and hands ---------- */
export function deck(n = 1) { const d = []; for (let k = 0; k < n; k++) for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) d.push({ r, s }); return shuffle(d); }
export const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
export const HAND = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush', 'Royal flush'];
/** Rank a 5-card hand: [category, tiebreakers...]. A wild card becomes whatever is best. */
export function evalHand(cs) {
  const wi = cs.findIndex(c => c.wild);
  if (wi >= 0) { let best = null; for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) { const h = cs.slice(); h[wi] = { r, s }; const e = evalHand(h); if (!best || cmp(e, best) > 0) best = e; } return best; }
  const rs = cs.map(c => c.r).sort((a, b) => b - a);
  const cnt = {}; rs.forEach(r => cnt[r] = (cnt[r] || 0) + 1);
  const groups = Object.entries(cnt).map(([r, n]) => [n, +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const flush = cs.every(c => c.s === cs[0].s), uniq = [...new Set(rs)];
  let straight = false, top = 0;
  if (uniq.length === 5) { if (uniq[0] - uniq[4] === 4) { straight = true; top = uniq[0]; } else if (uniq[0] === 12 && uniq[1] === 3) { straight = true; top = 3; } }
  const tb = groups.map(g => g[1]);
  if (straight && flush) return [top === 12 ? 9 : 8, top];
  if (groups[0][0] === 4) return [7, ...tb];
  if (groups[0][0] === 3 && groups[1][0] === 2) return [6, ...tb];
  if (flush) return [5, ...rs];
  if (straight) return [4, top];
  if (groups[0][0] === 3) return [3, ...tb];
  if (groups[0][0] === 2 && groups[1][0] === 2) return [2, ...tb];
  if (groups[0][0] === 2) return [1, ...tb];
  return [0, ...rs];
}
/** Simple draw strategy for computer players: which cards to keep. */
function keepers(h) {
  const e = evalHand(h);
  if (e[0] >= 4) return [0, 1, 2, 3, 4];
  if (e[0] >= 1) { const cnt = {}; h.forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1); return h.map((c, i) => cnt[c.r] >= 2 || c.wild ? i : -1).filter(i => i >= 0); }
  for (let s = 0; s < 4; s++) { const f = h.map((c, i) => c.s === s ? i : -1).filter(i => i >= 0); if (f.length >= 4) return f; }
  return h.map((c, i) => c.r >= 9 ? i : -1).filter(i => i >= 0).slice(0, 2);
}
/** Every 10th card dealt to you is wild with the Joker's Grin. */
function dealMine(d) { const n = ensureNight(); n.dealt = (n.dealt || 0) + 1; const c = d.pop(); return has('joker') && n.dealt % 10 === 0 ? { wild: true, r: 12, s: 0 } : c; }
const staff = (byCh, fallback) => byCh[G.run.chapter] || fallback;

/* ======================= VIDEO POKER (Jacks or Better 9/6) ======================= */
const VP_PAY = { 9: 800, 8: 50, 7: 25, 6: 9, 5: 6, 4: 4, 3: 3, 2: 2, 1: 1 };
const vpPay = e => e[0] === 1 ? (e[1] >= 9 ? 1 : 0) : VP_PAY[e[0]] || 0;
scenes.vpoker = {
  enter({ boss = false, vault = null } = {}) {
    this.boss = boss; this.vault = vault; this.phase = 'bet'; this.hand = []; this.held = [false, false, false, false, false]; this.opp = null;
    const rival = vault ? { name: 'Thaddeus Vault', x: 820, y: 150, side: -1, spec: PEOPLE.vault, boss: true } : boss ? { name: 'Duke Dupree', x: 820, y: 150, side: -1, spec: PEOPLE.duke, boss: true } : null;
    this.ws = watchers([
      ...staff({ 1: [{ name: 'The barkeep', x: 140, y: 150, side: 1, spec: PEOPLE.barkeep, scale: 0.75 }, { name: 'A barfly', x: 820, y: 160, side: -1, spec: PEOPLE.barfly, scale: 0.7 }], 2: [{ name: 'Mrs. Abernathy', x: 140, y: 150, side: 1, spec: PEOPLE.abernathy, scale: 0.75 }, { name: 'The eye in the sky', x: 820, y: 100, side: -1, spec: PEOPLE.cam }] }, [{ name: 'The eye in the sky', x: 140, y: 100, side: 1, spec: PEOPLE.cam }]).filter(w => !rival || w.x !== 820),
      ...(rival ? [rival] : []),
    ]);
    if (G.run.chapter === 2) found('abernathy');
    frame(this, { title: 'Video poker', minBet: boss ? chapter().boss.min : undefined });
    this.dealBtn = btn('Deal', () => this.deal(), { cls: 'green', parent: this.acts });
    this.drawBtn = btn('Draw', () => this.doDraw(), { cls: 'green', parent: this.acts });
    this.collectBtn = btn('Collect', () => this.collect(), { cls: 'green', parent: this.acts });
    this.cheat = cheatBtn(this, 'Jiggle the machine (hold)', 0.9, { base: 0.12, heat: 7, ok: () => this.jiggle(), bust: () => this.lose('The machine tilts and locks up. Bet forfeited.') });
    if (has('sleeve')) this.sleeveBtn = btn('Sleeve Ace', () => { if (ensureNight().sleeveUsed) return; this.sleeving = true; toast('Tap a card to swap it for an ace', { cls: 'warn' }); }, { cls: 'small blue', parent: this.acts });
    this.msg = boss ? 'Duke Dupree takes the machine next to yours. Higher hand wins. Pays 2:1.' : vault ? 'Thaddeus Vault plays the machine next to you. Beat his hand.' : 'Jacks or Better. Deal, tap cards to hold, then draw.';
    this.sync();
  },
  sync() {
    const p = this.phase;
    this.dealBtn.style.display = p === 'bet' ? '' : 'none';
    this.drawBtn.style.display = p === 'hold' ? '' : 'none';
    this.collectBtn.style.display = p === 'judge' ? '' : 'none';
    this.cheat.show(p === 'judge');
    if (this.sleeveBtn) this.sleeveBtn.style.display = p === 'hold' && !ensureNight().sleeveUsed ? '' : 'none';
    this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet';
  },
  deal() {
    if (!beginRound(this, 1, 'vpoker')) return;
    this.d = deck(); this.hand = [0, 1, 2, 3, 4].map(() => dealMine(this.d)); this.held = [false, false, false, false, false];
    if (this.boss || this.vault) { this.opp = [0, 1, 2, 3, 4].map(() => this.d.pop()); }
    this.phase = 'hold'; for (let i = 0; i < 5; i++) sfx('card', { at: i * 0.07, pitch: 0.9 + i * 0.05 }); this.msg = 'Tap cards to hold them.'; this.sync();
  },
  doDraw() {
    this.hand = this.hand.map((c, i) => this.held[i] ? c : dealMine(this.d));
    if (this.opp) {
      const keep = keepers(this.opp); this.opp = this.opp.map((c, i) => keep.includes(i) ? c : this.d.pop());
      // Duke's machine likes him: one free redraw if he's behind
      if (this.boss && cmp(evalHand(this.opp), evalHand(this.hand)) < 0 && chance(0.35)) {
        const i = this.opp.findIndex((c, k) => !keepers(this.opp).includes(k)); if (i >= 0) { this.opp[i] = this.d.pop(); this.rigged = true; }
      }
    }
    this.phase = 'judge'; this.held.forEach((h, i) => { if (!h) sfx('card', { at: i * 0.07 }); });
    const e = evalHand(this.hand);
    if (vpPay(e) >= 2) { fx.text(480, 200, HAND[e[0]].toUpperCase() + '!', { col: vpPay(e) >= 9 ? '#ff5ab0' : '#ffd84a', size: 40 + Math.min(30, vpPay(e) * 2), life: 1.4, wob: 0.05 }); sfx('streak', { pitch: 0.8 + Math.min(0.6, vpPay(e) / 40) }); fx.burst(480, 330, { kind: 'spark', n: 12 }); }
    this.msg = `${HAND[e[0]]}${this.opp ? ` vs. ${HAND[evalHand(this.opp)[0]]}` : vpPay(e) ? `: pays ${vpPay(e)} for 1` : ''}. Collect?`;
    if (this.rigged && has('loupe')) this.msg = 'Loupe: Duke\u2019s machine redrew a card! ' + this.msg;
    this.sync();
  },
  jiggle() {
    // the jiggle redraws one card: the machine settles on whichever helps you most
    let best = null;
    for (let i = 0; i < 5; i++) for (let k = 1; k <= 3; k++) { const h = this.hand.slice(); h[i] = this.d[this.d.length - k]; const e = evalHand(h); if (!best || cmp(e, best.e) > 0) best = { h, e }; }
    this.hand = best.h; this.d.length -= 1; sfx('card'); sfx('card', { at: 0.08 });
    this.cheat.show(false);
    this.msg = `The screen flickers\u2026 ${HAND[best.e[0]]}!`;
  },
  lose(msg) { this.msg = msg; this.phase = 'done'; this.sync(); endRound(this, { win: false, what: 'Video poker', after: () => this.reset() }); },
  collect() {
    const e = evalHand(this.hand);
    this.phase = 'done'; this.sync();
    if (this.opp) {
      const c = cmp(e, evalHand(this.opp));
      this.msg = c > 0 ? 'You win the duel!' : c < 0 ? 'Your rival wins.' : 'Dead even.';
      endRound(this, { win: c > 0, push: c === 0, profit: 2, what: this.boss ? 'Beating Duke Dupree' : 'Video poker', after: () => this.reset(), bossLine: 'Duke Dupree pulls his plug out of the wall. \u201CThis machine is broken.\u201D' });
      return;
    }
    const pay = vpPay(e);
    let profit = pay - 1; if (profit > 0) profit *= (rule().shellPay || 1);
    this.msg = pay ? `${HAND[e[0]]}!` : 'Nothing.';
    endRound(this, { win: pay > 0, push: pay === 1, profit, what: `Video poker (${HAND[e[0]]})`, after: () => this.reset() });
  },
  reset() { this.phase = 'bet'; this.rigged = false; this.msg = 'Another hand?'; this.sync(); },
  update(dt) { this.ws.forEach(w => w.update(dt)); this.cheat.check(); },
  down(x, y) {
    if (this.phase !== 'hold') return;
    const i = Math.round((x - 240) / 120);
    if (i < 0 || i > 4 || Math.abs(y - 340) > 60) return;
    if (this.sleeving) { this.sleeving = false; ensureNight().sleeveUsed = true; this.hand[i] = { r: 12, s: 0 }; addHeat(15); sfx('tick'); this.sync(); return; }
    this.held[i] = !this.held[i]; sfx('pop');
  },
  draw(g, t) {
    venueBg(g, t, this.vault ? 'island' : null);
    this.ws.forEach(w => w.draw(g));
    P.rect(g, 170, 230, 620, 200, '#1a2a6a', 5, 'vpcab'); P.rect(g, 180, 240, 600, 30, '#2a3a8a', 0, 'vptop');
    P.text(g, 'JACKS OR BETTER', 480, 255, { size: 20, col: '#ffd84a' });
    this.hand.forEach((c, i) => card(g, 240 + i * 120, 340, c, { w: 70, held: this.held[i] && this.phase === 'hold', hideSuit: false }));
    if (this.opp) {
      P.text(g, this.vault ? 'VAULT' : 'DUKE', 860, 250, { size: 18, col: '#fff', stroke: P.INK, sw: 4 });
      this.opp.forEach((c, i) => card(g, 830 + (i % 3) * 30, 290 + Math.floor(i / 3) * 50, c, { w: 30, down: this.phase === 'hold' }));
    }
    P.text(g, this.msg, 480, 210, { size: 21, col: '#fff', stroke: P.INK, sw: 5 });
    // the pay table
    if (!this.opp) [[9, 'Royal 800'], [8, 'S.Flush 50'], [7, 'Quads 25'], [6, 'Full house 9'], [5, 'Flush 6'], [4, 'Straight 4'], [3, 'Trips 3'], [2, 'Two pair 2'], [1, 'Jacks+ 1']].forEach(([k, s], i) => P.text(g, s, 58, 222 + i * 18, { size: 13, col: '#ffd84a', font: 'Nunito', weight: 800, align: 'left' }));
  },
};
/* ======================= BLACKJACK ======================= */
const bjv = c => c.wild ? 0 : c.r === 12 ? 11 : c.r >= 8 ? 10 : c.r + 2;
function total(cs) {
  const wild = cs.filter(c => c.wild).length;
  let t = cs.reduce((a, c) => a + bjv(c), 0), aces = cs.filter(c => !c.wild && c.r === 12).length;
  while (t > 21 && aces) { t -= 10; aces--; }
  if (wild) { for (let w = 0; w < wild; w++) t += Math.max(1, Math.min(11, 21 - t)); }
  return { t, soft: aces > 0 };
}
const isBJ = cs => cs.length === 2 && total(cs).t === 21;
const hiLo = c => c.wild ? 0 : c.r <= 4 ? 1 : c.r >= 8 ? -1 : 0;
scenes.blackjack = {
  enter({ boss = false, vault = null } = {}) {
    this.boss = boss; this.vault = vault; this.phase = 'bet'; this.hands = []; this.dealer = []; this.cur = 0; this.handNo = 0;
    if (!this.shoe || this.shoe.length < 60) { this.shoe = deck(6); this.count = 0; }
    const dealer = vault ? { name: 'Thaddeus Vault', x: 480, y: 140, side: 1, spec: PEOPLE.vault, boss: true, scale: 0.7 } : boss ? { name: 'The Countess', x: 480, y: 140, side: 1, spec: PEOPLE.countess, boss: true, scale: 0.7 } : { name: 'The dealer', x: 480, y: 140, side: 1, spec: G.run.chapter === 4 ? PEOPLE.vince : PEOPLE.dealer, scale: 0.7 };
    const extra = G.run.chapter >= 3 && !vault ? [{ name: 'Harlan Pike', x: 140, y: 150, side: 1, spec: PEOPLE.pike, scale: 0.7 }, { name: 'The eye in the sky', x: 820, y: 100, side: -1, spec: PEOPLE.cam }] : [{ name: 'The eye in the sky', x: 820, y: 100, side: -1, spec: PEOPLE.cam }];
    this.ws = watchers([dealer, ...extra]);
    if (G.run.chapter >= 3) found('pike');
    frame(this, { title: 'Blackjack', minBet: boss ? chapter().boss.min : undefined });
    const a = this.acts;
    this.dealBtn = btn('Deal', () => this.deal(), { cls: 'green', parent: a });
    this.hitBtn = btn('Hit', () => this.hit(), { cls: 'green small', parent: a });
    this.standBtn = btn('Stand', () => this.stand(), { cls: 'small', parent: a });
    this.dblBtn = btn('Double', () => this.double(), { cls: 'small cream', parent: a });
    this.splitBtn = btn('Split', () => this.split(), { cls: 'small cream', parent: a });
    if (has('rulebook')) this.surBtn = btn('Surrender', () => this.surrender(), { cls: 'small cream', parent: a });
    if (has('bent')) this.peekBtn = btn('Peek', () => { ensureNight().bentUsed = true; this.peek = true; this.sync(); }, { cls: 'small blue', parent: a });
    if (this.boss) this.callBtn = btn('That\u2019s not my card!', () => this.callSwap(), { cls: 'small pink', parent: a });
    this.cheat = cheatBtn(this, 'Swap a card (hold)', 1.0, { base: 0.12, heat: 8, ok: () => this.swap(), bust: () => this.busted() });
    this.msg = boss ? 'The Countess deals. Watch your cards closely.' : vault ? 'Thaddeus Vault deals from a solid gold shoe.' : 'Blackjack pays ' + (rule().bj21 ? '2:1 tonight' : '3:2') + '. Dealer stands on 17.';
    this.sync();
  },
  sync() {
    const p = this.phase, h = this.hands[this.cur], n = ensureNight();
    const show = (b, on) => { if (b) b.style.display = on ? '' : 'none'; };
    show(this.dealBtn, p === 'bet');
    ['hitBtn', 'standBtn'].forEach(k => show(this[k], p === 'play'));
    show(this.dblBtn, p === 'play' && h && h.cards.length === 2 && !this.vault && G.run.cash >= h.stake);
    show(this.splitBtn, p === 'play' && h && this.hands.length === 1 && h.cards.length === 2 && bjv(h.cards[0]) === bjv(h.cards[1]) && !this.vault && !this.boss && G.run.cash >= h.stake);
    show(this.surBtn, p === 'play' && !this.vault && this.hands.length === 1);
    show(this.peekBtn, p === 'play' && !n.bentUsed);
    show(this.callBtn, p === 'play' && this.swapped);
    this.cheat.show(p === 'play');
    this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet';
  },
  card() { if (this.shoe.length < 20) { this.shoe = deck(6); this.count = 0; toast('New shoe', { ms: 700 }); } const c = this.shoe.pop(); this.count += hiLo(c); return c; },
  mine() { const n = ensureNight(); n.dealt = (n.dealt || 0) + 1; const c = this.card(); return has('joker') && n.dealt % 10 === 0 ? { wild: true, r: 12, s: 0 } : c; },
  deal() {
    if (!beginRound(this, 1, 'blackjack')) return;
    this.handNo++; this.peek = false; this.swapped = false;
    if (has('counting')) addHeat(1);
    this.hands = [{ cards: [this.mine(), this.mine()], stake: this.stake, done: false }];
    this.dealer = [this.card(), this.card()]; this.cur = 0;
    // the Countess swaps one of your cards every third hand
    if (this.boss && this.handNo % 3 === 0) { const h = this.hands[0].cards; const i = bjv(h[0]) >= bjv(h[1]) ? 0 : 1; h[i] = { r: pick([0, 1, 2, 3, 4]), s: h[i].s }; this.swapped = true; if (has('loupe')) toast('Loupe: the Countess just switched one of your cards!', { cls: 'warn', ms: 1600 }); }
    sfx('card');
    const pbj = isBJ(this.hands[0].cards), dbj = isBJ(this.dealer);
    if (pbj || dbj) { this.phase = 'done'; this.sync(); this.finish(); return; }
    this.phase = 'play'; this.msg = `${total(this.hands[0].cards).t}. Hit or stand?`; this.sync();
  },
  hit() { const h = this.hands[this.cur]; h.cards.push(this.mine()); sfx('card'); if (total(h.cards).t > 21) { this.msg = 'Bust!'; this.next(); } else { this.msg = `${total(h.cards).t}.`; this.sync(); } },
  stand() { this.next(); },
  double() { const h = this.hands[this.cur]; G.run.cash -= h.stake; h.stake *= 2; h.cards.push(this.mine()); sfx('chip'); this.next(); },
  split() { const h = this.hands[0]; G.run.cash -= h.stake; G.run.stats.bets++; const b = { cards: [h.cards.pop(), this.mine()], stake: h.stake, done: false }; h.cards.push(this.mine()); this.hands.push(b); sfx('chip'); this.msg = 'Playing hand 1.'; this.sync(); },
  surrender() { const h = this.hands[0]; this.phase = 'done'; this.sync(); G.run.cash += Math.floor(h.stake / 2); this.msg = 'You surrender half your bet.'; const res = { net: -Math.ceil(h.stake / 2), notes: [] }; showResult(res); G.run.night.net += res.net; setTimeout(() => { if (!afterRound(this)) this.reset(); }, 1200); },
  swap() {
    // trade your last card for the best of the next three in the shoe
    const h = this.hands[this.cur], base = h.cards.slice(0, -1);
    let best = null; for (let k = 1; k <= 3; k++) { const c = this.shoe[this.shoe.length - k]; const t = total([...base, c]).t; if (t <= 21 && (!best || t > best.t)) best = { c, t, k }; }
    if (!best) { toast('Nothing better in the shoe', { ms: 900 }); return; }
    h.cards[h.cards.length - 1] = best.c; this.shoe.splice(this.shoe.length - best.k, 1); sfx('card');
    this.msg = `Swapped. ${best.t}.`; this.sync();
  },
  busted() { this.phase = 'done'; this.sync(); this.msg = 'Caught switching cards. Bet forfeited.'; this.forfeit(); },
  callSwap() { this.phase = 'done'; this.sync(); this.msg = 'You call out the switch. The Countess smiles thinly and pays.'; this.payHands(this.hands.map(() => 'win')); },
  next() {
    this.hands[this.cur].done = true;
    if (this.cur < this.hands.length - 1) { this.cur++; this.msg = `Playing hand ${this.cur + 1}.`; this.sync(); return; }
    this.phase = 'dealer'; this.sync();
    const live = this.hands.some(h => total(h.cards).t <= 21);
    const step = () => {
      if (live && total(this.dealer).t < 17) { this.dealer.push(this.card()); sfx('card'); setTimeout(step, 450); }
      else this.finish();
    };
    setTimeout(step, 400);
  },
  finish() {
    this.phase = 'done'; this.sync();
    const d = total(this.dealer).t, dbj = isBJ(this.dealer);
    const outs = this.hands.map(h => {
      const p = total(h.cards).t, bj = isBJ(h.cards) && this.hands.length === 1;
      if (bj && dbj) return 'push'; if (bj) return 'bj'; if (dbj) return 'lose';
      if (p > 21) return 'lose'; if (d > 21 || p > d) return 'win'; if (p === d) return 'push'; return 'lose';
    });
    this.msg = `Dealer ${dbj ? 'blackjack' : d}. ` + outs.map(o => ({ bj: 'Blackjack!', win: 'You win.', push: 'Push.', lose: 'You lose.' })[o]).join(' ');
    this.payHands(outs);
  },
  payHands(outs) {
    if (this.vault) { const o = outs[0]; vaultDone(this, o === 'win' || o === 'bj', o === 'push'); if (o === 'push') setTimeout(() => this.reset(), 1300); return; }
    let net = 0; const notes = [];
    if (outs.includes('bj')) fx.text(480, 170, 'BLACKJACK!', { col: '#ffd84a', size: 58, life: 1.5, wob: 0.05 });
    outs.forEach((o, i) => { const h = this.hands[i]; const prof = o === 'bj' ? (rule().bj21 ? 2 : 1.5) : 1; const r = settle(h.stake, o !== 'lose', o === 'push' ? 0 : prof, o === 'bj' ? 'A blackjack' : 'Blackjack'); net += r.net; notes.push(...r.notes); });
    showResult({ net, notes });
    const won = outs.some(o => o === 'win' || o === 'bj');
    setTimeout(() => {
      if (this.boss && won && bossVictory('The Countess peels off one opera glove and drops it in front of you. \u201CKeep it. I have hundreds.\u201D')) return;
      if (!afterRound(this)) this.reset();
    }, 1500);
  },
  forfeit() { if (this.vault) { vaultDone(this, false); return; } let net = 0; this.hands.forEach(h => { net += settle(h.stake, false, 0, 'Caught at blackjack').net; }); showResult({ net, notes: [] }); setTimeout(() => { if (!afterRound(this)) this.reset(); }, 1300); },
  reset() { this.phase = 'bet'; this.hands = []; this.dealer = []; this.msg = 'Another hand?'; this.sync(); },
  update(dt) { this.ws.forEach(w => w.update(dt)); this.cheat.check(); },
  draw(g, t) {
    venueBg(g, t, this.vault ? 'island' : null);
    this.ws.forEach(w => w.draw(g));
    P.oval(g, 480, 330, 380, 120, '#1f6a3a', 5, 'bjfelt'); P.text(g, rule().bj21 ? 'BLACKJACK PAYS 2 TO 1' : 'BLACKJACK PAYS 3 TO 2', 480, 312, { size: 14, col: 'rgba(255,255,255,.5)' });
    const hide = this.phase === 'play' && !this.peek;
    this.dealer.forEach((c, i) => card(g, 440 + i * 46, 250, c, { w: 52, down: i === 1 && hide }));
    if (this.dealer.length && !hide) P.text(g, String(total(this.dealer).t), 380, 250, { size: 24, col: '#fff', stroke: P.INK, sw: 4 });
    this.hands.forEach((h, k) => {
      const ox = this.hands.length > 1 ? (k ? 600 : 300) : 450;
      h.cards.forEach((c, i) => card(g, ox + i * 36, 375 - i * 4, c, { w: 52, hl: this.hands.length > 1 && k === this.cur && this.phase === 'play' ? '#ffd84a' : null }));
      P.text(g, String(total(h.cards).t), ox - 50, 380, { size: 24, col: '#fff', stroke: P.INK, sw: 4 });
    });
    if (has('counting')) { const c = this.count; P.oval(g, 880, 260, 22, 22, c >= 4 ? '#5bbf6a' : c <= -4 ? '#d23c3c' : '#f2c94c', 3, 'cface'); P.text(g, c >= 4 ? ':D' : c <= -4 ? ':(' : ':|', 880, 262, { size: 18 }); P.text(g, 'count', 880, 292, { size: 13, col: '#fff' }); }
    P.text(g, this.msg, 480, 200, { size: 21, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= HEADS-UP FIVE-CARD DRAW ======================= */
const TELLS = { strong: ['sits very still', 'stacks his chips neatly', 'yawns, a little too loudly'], weak: ['taps the table', 'sips his drink twice', 'won\u2019t look at you'] };
scenes.poker = {
  enter({ boss = false, vault = null } = {}) {
    if (G.run.char === 'mae') { modal('Grandma Mae', '<p>Grandma Mae won\u2019t play poker. It\u2019s rude.</p>', [['Fair enough', () => go(vault ? 'island' : 'venue')]]); return; }
    this.boss = boss; this.vault = vault; this.phase = 'bet'; this.hand = []; this.opp = []; this.held = [false, false, false, false, false]; this.reveal = false;
    const oppSpec = vault ? PEOPLE.vault : boss ? PEOPLE.captain : G.run.chapter >= 6 ? PEOPLE.glimmer : PEOPLE.vince;
    this.oppName = vault ? 'Thaddeus Vault' : boss ? 'Captain Paddlewheel' : G.run.chapter >= 6 ? 'VP Glimmerstone' : 'Vince Carrow';
    this.ws = watchers([{ name: this.oppName, x: 480, y: 140, side: 1, spec: oppSpec, scale: 0.75, boss: boss || !!vault }, { name: 'The eye in the sky', x: 820, y: 100, side: -1, spec: PEOPLE.cam }, ...(vault ? [] : [{ name: 'A railbird', x: 140, y: 160, side: 1, spec: PEOPLE.lacewing, scale: 0.65 }])]);
    if (this.oppName === 'Vince Carrow') found('vince');
    if (this.oppName === 'VP Glimmerstone') found('glimmer');
    frame(this, { title: 'Heads-up poker', minBet: boss ? chapter().boss.min : undefined });
    const a = this.acts;
    this.anteBtn = btn('Ante up', () => this.ante(), { cls: 'green', parent: a });
    this.raiseBtn = btn('Raise', () => this.act('raise'), { cls: 'green small', parent: a });
    this.checkBtn = btn('Check', () => this.act('check'), { cls: 'small', parent: a });
    this.callBtn = btn('Call', () => this.act('call'), { cls: 'green small', parent: a });
    this.foldBtn = btn('Fold', () => this.act('fold'), { cls: 'small cream', parent: a });
    this.drawBtn = btn('Draw', () => this.doDraw(), { cls: 'green small', parent: a });
    this.bottomBtn = btn('He dealt from the bottom!', () => this.callBottom(), { cls: 'small pink', parent: a });
    if (has('sleeve')) this.sleeveBtn = btn('Sleeve Ace', () => { if (ensureNight().sleeveUsed) return; this.sleeving = true; toast('Tap a card to swap it for an ace', { cls: 'warn' }); }, { cls: 'small blue', parent: a });
    this.cheat = cheatBtn(this, 'Peek at the marked deck (hold)', 0.9, { base: 0.1, heat: 7, ok: () => { this.reveal = true; toast('You can read his cards', { cls: 'good' }); }, bust: () => { this.phase = 'done'; this.sync(); this.msg = 'Caught reading marked cards!'; endRound(this, { win: false, what: 'Caught at poker', after: () => this.reset() }); } });
    this.msg = boss ? 'Captain Paddlewheel. The best poker face on the river. No tells.' : `${this.oppName} shuffles. Ante up to play.`;
    this.sync();
  },
  sync() {
    const p = this.phase, show = (b, on) => { if (b) b.style.display = on ? '' : 'none'; };
    show(this.anteBtn, p === 'bet');
    show(this.raiseBtn, p === 'act' && G.run.cash >= this.stake); show(this.checkBtn, p === 'act');
    show(this.callBtn, p === 'facing' && (G.run.cash >= this.stake || this.vault)); show(this.foldBtn, p === 'act' || p === 'facing');
    show(this.drawBtn, p === 'draw');
    show(this.bottomBtn, (p === 'draw' || p === 'act') && this.bottomed);
    show(this.sleeveBtn, p === 'draw' && !ensureNight().sleeveUsed);
    this.cheat.show(p === 'draw' && !this.reveal);
    this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet';
  },
  ante() {
    if (!beginRound(this, 1, 'poker')) return;
    this.d = deck(); this.hand = [0, 1, 2, 3, 4].map(() => dealMine(this.d)); this.opp = [0, 1, 2, 3, 4].map(() => this.d.pop());
    this.held = [false, false, false, false, false]; this.reveal = false; this.bottomed = false; this.raised = false;
    // Vince Carrow sometimes deals himself from the bottom
    if (this.oppName === 'Vince Carrow' && chance(0.2)) { const k = keepers(this.opp); const i = [0, 1, 2, 3, 4].find(i => !k.includes(i)); if (i !== undefined) { this.opp[i] = { r: this.opp[k[0] ?? 0].r, s: (this.opp[k[0] ?? 0].s + 1) % 4 }; this.bottomed = true; if (has('loupe')) toast('Loupe: Vince just dealt himself a card from the bottom!', { cls: 'warn', ms: 1800 }); } }
    this.strength = evalHand(this.opp)[0] >= 2 || (evalHand(this.opp)[0] === 1 && evalHand(this.opp)[1] >= 9) ? 'strong' : 'weak';
    const honest = has('shades') || chance(0.75);
    this.tell = this.boss ? 'gives you nothing. Nothing at all.' : pick(TELLS[honest ? this.strength : this.strength === 'strong' ? 'weak' : 'strong']);
    this.phase = 'act'; sfx('card');
    this.msg = `${this.oppName} ${this.tell}`; this.sync();
  },
  act(a) {
    const r = G.run;
    if (a === 'fold') { this.phase = 'done'; this.sync(); this.msg = 'You fold.'; endRound(this, { win: false, what: 'Folding at poker', after: () => this.reset() }); return; }
    if (a === 'raise' || a === 'call') { if (!this.vault) { r.cash -= this.stake; this.stake *= 2; } this.raised = true; sfx('chip'); }
    if (a === 'raise') {
      // a weak hand often folds to a raise
      const weak = this.strength === 'weak';
      if (weak && chance(this.boss ? 0.3 : 0.45)) { this.phase = 'done'; this.sync(); this.msg = `${this.oppName} folds.`; endRound(this, { win: true, profit: 0.5, what: 'Poker (he folded)', after: () => this.reset() }); return; }
      this.msg = `${this.oppName} calls. Draw up to 3 cards.`;
    } else if (a === 'check') {
      if (this.strength === 'strong' && chance(0.7)) { this.phase = 'facing'; this.msg = `${this.oppName} raises. Call or fold?`; this.sync(); return; }
      this.msg = 'Checked. Draw up to 3 cards.';
    } else this.msg = 'You call. Draw up to 3 cards.';
    this.phase = 'draw'; this.sync();
  },
  doDraw() {
    if (this.held.filter(h => !h).length > 3) { toast('Hold at least 2 cards', { cls: 'warn' }); return; }
    this.hand = this.hand.map((c, i) => this.held[i] ? c : dealMine(this.d));
    const k = keepers(this.opp); let swaps = 0; this.opp = this.opp.map((c, i) => k.includes(i) || swaps >= 3 ? c : (swaps++, this.d.pop()));
    this.phase = 'done'; this.reveal = true; this.sync();
    const c = cmp(evalHand(this.hand), evalHand(this.opp));
    this.msg = `${HAND[evalHand(this.hand)[0]]} vs. ${HAND[evalHand(this.opp)[0]]}. ${c > 0 ? 'You win!' : c < 0 ? 'He wins.' : 'Split pot.'}`;
    endRound(this, { win: c > 0, push: c === 0, profit: 1, what: `Poker (${HAND[evalHand(this.hand)[0]]})`, after: () => this.reset(), bossLine: 'Captain Paddlewheel tips his cap. \u201CFirst time in thirty years anyone\u2019s read me.\u201D' });
  },
  callBottom() { this.phase = 'done'; this.sync(); this.msg = 'You call out Vince. The table goes quiet. He pays up.'; endRound(this, { win: true, profit: 1, what: 'Busting Vince Carrow', after: () => this.reset() }); },
  reset() { this.phase = 'bet'; this.hand = []; this.opp = []; this.msg = 'Another hand?'; this.sync(); },
  update(dt) { this.ws.forEach(w => w.update(dt)); this.cheat.check(); },
  down(x, y) {
    if (this.phase !== 'draw') return;
    const i = Math.round((x - 300) / 90);
    if (i < 0 || i > 4 || Math.abs(y - 370) > 50) return;
    if (this.sleeving) { this.sleeving = false; ensureNight().sleeveUsed = true; this.hand[i] = { r: 12, s: 3 }; addHeat(15); this.sync(); return; }
    this.held[i] = !this.held[i]; sfx('pop');
  },
  draw(g, t) {
    venueBg(g, t, this.vault ? 'island' : null);
    this.ws.forEach(w => w.draw(g));
    P.oval(g, 480, 330, 400, 120, '#1f5a3a', 5, 'pkfelt');
    this.opp.forEach((c, i) => card(g, 380 + i * 50, 255, c, { w: 46, down: !this.reveal }));
    this.hand.forEach((c, i) => card(g, 300 + i * 90, 370, c, { w: 60, held: this.held[i] && this.phase === 'draw', hideSuit: has('shades') }));
    if (this.stake && this.phase !== 'bet') P.text(g, `Pot ${cents(this.stake * 2)}`, 800, 330, { size: 20, col: '#ffd84a', stroke: P.INK, sw: 4 });
    P.text(g, this.msg, 480, 205, { size: 20, col: '#fff', stroke: P.INK, sw: 5 });
  },
};

/* ======================= BACCARAT (punto banco) ======================= */
const bv = c => c.r === 12 ? 1 : c.r <= 7 ? c.r + 2 : 0;
const bt = cs => cs.reduce((a, c) => a + bv(c), 0) % 10;
scenes.baccarat = {
  enter({ boss = false, vault = null } = {}) {
    this.boss = boss; this.vault = vault; this.phase = 'bet'; this.ph = []; this.bk = []; this.side = null; this.hint = null;
    this.ws = watchers([
      vault ? { name: 'Thaddeus Vault', x: 480, y: 140, side: 1, spec: PEOPLE.vault, boss: true, scale: 0.7 } : boss ? { name: 'VP Glimmerstone', x: 480, y: 140, side: 1, spec: PEOPLE.glimmer, boss: true, scale: 0.7 } : { name: 'The croupier', x: 480, y: 140, side: 1, spec: PEOPLE.croupier, scale: 0.7 },
      { name: 'The eye in the sky', x: 140, y: 100, side: 1, spec: PEOPLE.cam }, { name: 'The eye in the sky', x: 820, y: 100, side: -1, spec: PEOPLE.cam },
    ]);
    if (boss) found('glimmer');
    frame(this, { title: 'Baccarat', minBet: boss ? chapter().boss.min : undefined });
    const a = this.acts;
    this.pBtn = btn('Player (1:1)', () => this.play('p'), { cls: 'blue small', parent: a });
    this.bBtn = btn('Banker (19:20)', () => this.play('b'), { cls: 'red small', parent: a });
    this.tBtn = btn('Tie (8:1)', () => this.play('t'), { cls: 'green small', parent: a });
    this.cheat = cheatBtn(this, 'Edge-sort the shoe (hold)', 1.1, { base: 0.12, heat: 8, ok: () => this.edgeSort(), bust: () => { this.msg = 'The croupier spots the turned cards and reshuffles. +Heat.'; this.hint = null; } });
    this.msg = boss ? 'VP Glimmerstone slides an NDA across the table. You won\u2019t know what a win pays until it\u2019s settled.' : 'Bet on the Player, the Banker or a tie. Closest to 9 wins.';
    this.next = null; this.sync();
  },
  sync() {
    const p = this.phase;
    [this.pBtn, this.bBtn, this.tBtn].forEach(b => b.style.display = p === 'bet' ? '' : 'none');
    this.cheat.show(p === 'bet' && !this.hint);
    this.bp.el.style.visibility = p === 'bet' ? '' : 'hidden'; this.back.disabled = p !== 'bet';
  },
  dealHand() {
    const d = this.d && this.d.length > 12 ? this.d : (this.d = deck(8));
    const ph = [d.pop(), d.pop()], bk = [d.pop(), d.pop()];
    let p3 = null;
    if (bt(ph) < 8 && bt(bk) < 8) {
      if (bt(ph) <= 5) { p3 = d.pop(); ph.push(p3); }
      const b = bt(bk), v = p3 ? bv(p3) : null;
      const draw = p3 === null ? b <= 5 : b <= 2 || (b === 3 && v !== 8) || (b === 4 && v >= 2 && v <= 7) || (b === 5 && v >= 4 && v <= 7) || (b === 6 && v >= 6 && v <= 7);
      if (draw) bk.push(d.pop());
    }
    return { ph, bk, win: bt(ph) > bt(bk) ? 'p' : bt(bk) > bt(ph) ? 'b' : 't' };
  },
  edgeSort() {
    this.next = this.dealHand();
    const right = chance(0.8), w = right ? this.next.win : pick(['p', 'b', 't'].filter(x => x !== this.next.win));
    this.hint = { p: 'the Player', b: 'the Banker', t: 'a tie' }[w];
    this.msg = `The turned card backs say this hand favours ${this.hint}.`;
    this.sync();
  },
  play(side) {
    if (!beginRound(this, 1, 'baccarat')) return;
    this.side = side; const h = this.next || this.dealHand(); this.next = null; this.hint = null;
    this.ph = []; this.bk = []; this.phase = 'deal'; this.sync();
    const seq = [['ph', h.ph[0]], ['bk', h.bk[0]], ['ph', h.ph[1]], ['bk', h.bk[1]], ...(h.ph[2] ? [['ph', h.ph[2]]] : []), ...(h.bk[2] ? [['bk', h.bk[2]]] : [])];
    seq.forEach(([k, c], i) => setTimeout(() => { this[k].push(c); sfx('card'); }, 350 * (i + 1)));
    setTimeout(() => this.finish(h.win), 350 * (seq.length + 1) + 200);
  },
  finish(w) {
    this.phase = 'done'; this.sync();
    const side = this.side, win = side === w, push = w === 't' && side !== 't';
    let profit = side === 'p' ? 1 : side === 'b' ? 0.95 : 8;
    if (this.boss && win) { profit = Math.round(rand(0.5, 3) * 10) / 10; toast(`The NDA says this win pays ${profit}:1`, { cls: 'warn', ms: 1600 }); }
    this.msg = `${{ p: 'Player', b: 'Banker', t: 'Tie' }[w]} ${w === 't' ? '' : 'wins '}(${bt(this.ph)} to ${bt(this.bk)}).${push ? ' A tie: your bet comes back.' : ''}`;
    endRound(this, { win, push, profit, what: 'Baccarat', after: () => this.reset(), bossLine: 'VP Glimmerstone sighs and signs a cheque. \u201CThis meeting never happened.\u201D' });
  },
  reset() { this.phase = 'bet'; this.ph = []; this.bk = []; this.msg = this.hint ? this.msg : 'Next hand.'; this.sync(); },
  update(dt) { this.ws.forEach(w => w.update(dt)); this.cheat.check(); },
  draw(g, t) {
    venueBg(g, t, this.vault ? 'island' : null);
    this.ws.forEach(w => w.draw(g));
    P.oval(g, 480, 330, 400, 115, '#7a1a2a', 5, 'bcfelt');
    P.text(g, 'PLAYER', 330, 260, { size: 18, col: '#8fc8ff' }); P.text(g, 'BANKER', 630, 260, { size: 18, col: '#ff9a8a' });
    this.ph.forEach((c, i) => card(g, 290 + i * 44, 350, c, { w: 54 }));
    this.bk.forEach((c, i) => card(g, 590 + i * 44, 350, c, { w: 54 }));
    if (this.ph.length) P.text(g, String(bt(this.ph)), 330, 418, { size: 22, col: '#fff', stroke: P.INK, sw: 4 });
    if (this.bk.length) P.text(g, String(bt(this.bk)), 630, 418, { size: 22, col: '#fff', stroke: P.INK, sw: 4 });
    P.text(g, this.msg, 480, 210, { size: 19, col: '#fff', stroke: P.INK, sw: 5 });
  },
};
