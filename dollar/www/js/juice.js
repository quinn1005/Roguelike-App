// Game feel: what a win, a loss, a bet, a cheat or getting caught looks and sounds like.
// Bigger wins (compared to the stake, and to the buy-in) get bigger celebrations.
import { sfx, music } from './audio.js';
import * as fx from './fx.js';
import { G, fmt } from './state.js';

const ORIGIN = { x: 480, y: 290 };
/** Where the next result's coins come from (the table, the reels...). Reset after each result. */
export function from(x, y) { ORIGIN.x = x; ORIGIN.y = y; }

const TIERS = [
  { min: 0, name: 'small' },
  { min: 1, name: 'win' },
  { min: 3, name: 'big', title: 'BIG WIN!', dur: 2.0, snd: 'bigwin', col: '#ffd84a' },
  { min: 10, name: 'huge', title: 'HUGE WIN!', dur: 2.6, snd: 'mega', col: '#ff8a3d' },
  { min: 40, name: 'jackpot', title: 'JACKPOT!!', dur: 3.4, snd: 'jackpot', col: '#ff5ab0' },
];
function tierFor(net, stake, jackpot) {
  if (jackpot) return TIERS.length - 1;
  const ratio = stake > 0 ? net / stake : 1;
  let i = 0; TIERS.forEach((T, k) => { if (ratio >= T.min) i = k; });
  // a win that's a big chunk of what you need also counts as big
  const r = G.run, buy = r && r.buyIn ? r.buyIn : 0;
  if (buy && net >= buy * 0.25 && i < 2) i = 2;
  if (buy && net >= buy && i < 3) i = 3;
  return i;
}
const streakPitch = s => 2 ** (Math.min(Math.max(0, s - 1), 8) * 2 / 12);

/** Coins fly from the table into your cash, each one going "ding" a little higher. */
export function coinsHome(n, x = ORIGIN.x, y = ORIGIN.y, base = 1) {
  let k = 0;
  fx.burst(x, y, { kind: 'coin', n, to: fx.HUD_CASH, delay: 0.035, land: () => { sfx('coin', { pitch: base * (1 + Math.min(k++, 14) * 0.035), vol: 0.6 }); popCash(); } });
}
function popCash() { const c = document.querySelector('.hud .cash'); if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } }

/** A bet has been settled. res: { net }. */
export function result(res, stake, { jackpot = false } = {}) {
  const r = G.run, net = res.net, { x, y } = ORIGIN;
  ORIGIN.x = 480; ORIGIN.y = 290;
  if (net < 0) {
    sfx('lose'); fx.shake(0.12); fx.burst(x, y, { kind: 'puff', n: 6 });
    if (r && r.lastStreak >= 3) fx.text(480, 200, `${r.lastStreak}-win streak over`, { col: '#ff9e8a', size: 30 });
    music.excite(-0.1);
    if (r) r.lastStreak = 0;
    return;
  }
  if (net === 0) { sfx('click'); return; }
  const s = r ? r.streak : 0, p = streakPitch(s), ti = tierFor(net, stake, jackpot), T = TIERS[ti];
  if (r) r.lastStreak = s;
  fx.burst(x, y, { kind: 'spark', n: 10 + ti * 6 });
  if (ti <= 1) {
    sfx(ti === 0 ? 'coin' : 'win', { pitch: p });
    coinsHome(ti === 0 ? 5 : 10, x, y, p);
    if (ti === 1) { fx.burst(x, y, { kind: 'confetti', n: 18 }); fx.shake(0.18); }
    fx.text(x, y - 30, '+' + fmt(net), { col: '#ffd84a', size: ti ? 46 : 36 });
  } else {
    sfx(T.snd, { pitch: Math.min(p, 1.26) });
    music.duck(T.dur); fx.hitstop(0.09); fx.flash('#fff6c0', 0.35, 0.3); fx.shake(0.3 + ti * 0.12);
    fx.burst(x, y, { kind: 'confetti', n: 30 + ti * 12, power: 1.3 });
    fx.burst(x, y, { kind: 'coin', n: 14 + ti * 6, power: 1.2 });
    if (ti >= 3) fx.rain(ti === 4 ? 60 : 30, 'bill');
    fx.bigWin({ title: T.title, amount: net, fmt, dur: T.dur, col: T.col, fountain: ti,
      onCount: u => { if (u < 1) sfx('count', { pitch: 1 + u * 1.4 }); else { sfx('register'); coinsHome(14, 480, 300); } } });
  }
  if (s >= 2) {
    const big = s === 3 || s === 5 || s === 7 || s >= 10;
    fx.text(480, 130, `${s} IN A ROW!`, { col: s >= 5 ? '#ff5ab0' : '#ff9e3d', size: big ? 44 : 32, wob: 0.06, life: 1.4 });
    if (big) sfx('streak', { pitch: p, at: 0.35 });
  }
  music.excite(0.08 + ti * 0.1 + Math.min(0.2, s * 0.04));
}

/** Chips leave your hand when you bet. */
export function bet(stake) {
  sfx('chip');
  fx.burst(150, 470, { kind: 'chip', n: Math.min(6, 2 + Math.floor(Math.log10(Math.max(10, stake)))), to: { x: ORIGIN.x, y: ORIGIN.y + 20 }, delay: 0.05, land: () => sfx('chip', { vol: 0.5, pitch: 1.2 }), cols: ['#d23c3c', '#3e9bd8', '#5bbf6a', '#111', '#b07aff'] });
  music.excite(0.04);
}
export function cheatOk() { sfx('cheat'); fx.burst(800, 470, { kind: 'spark', n: 16 }); fx.text(800, 430, 'Smooth.', { col: '#9fe8ff', size: 30 }); music.excite(0.06); }
export function fumble() { sfx('thud'); fx.shake(0.3); fx.text(480, 230, 'FUMBLE!', { col: '#ffb347', size: 40, wob: 0.1 }); }
export function busted() { sfx('caught'); fx.flash('#ff3b30', 0.35, 0.4); fx.shake(0.65); music.duck(1); music.excite(-0.2); }
/** Suspense before a reveal (a third reel, the last card...). */
export function suspense(sec = 1) { sfx('riser', { vol: sec }); fx.shake(0.05); music.excite(0.1); }
export function nearMiss(x = 480, y = 300) { sfx('nearmiss'); fx.text(x, y - 40, 'SO CLOSE!', { col: '#ff9e8a', size: 38, wob: 0.08 }); }
/** Money from a gig or a sale, without the big show. */
export function paid(net, x = 480, y = 300) { if (net <= 0) return; sfx('register'); coinsHome(Math.min(10, 3 + Math.floor(Math.log10(Math.max(1, net)))), x, y); fx.text(x, y - 30, '+' + fmt(net), { col: '#ffd84a', size: 34 }); }
/** A round of Thaddeus Vault's gauntlet. */
export function round(win) {
  if (win) { sfx('bigwin'); music.duck(2); fx.flash('#fff6c0', 0.3, 0.3); fx.shake(0.4); fx.burst(480, 300, { kind: 'confetti', n: 50, power: 1.3 }); fx.text(480, 200, 'ROUND WON!', { col: '#ffd84a', size: 70, life: 1.6, wob: 0.05 }); }
  else { sfx('lose'); fx.shake(0.25); fx.text(480, 200, 'Vault takes the round', { col: '#ff9e8a', size: 44, life: 1.6 }); }
}
/** You beat a chapter boss. */
export function boss() {
  sfx('mega'); music.duck(3); fx.hitstop(0.12); fx.flash('#fff', 0.4, 0.35); fx.shake(0.6);
  fx.burst(480, 300, { kind: 'confetti', n: 70, power: 1.5 }); fx.burst(480, 300, { kind: 'coin', n: 30, power: 1.3 }); fx.rain(30, 'bill');
  fx.text(480, 120, 'BOSS BEATEN!', { col: '#ff5ab0', size: 64, life: 2.2, wob: 0.05 });
}
/** The end of the game: richest man alive. */
export function crowned() {
  sfx('jackpot'); music.duck(4); fx.flash('#fff', 0.45, 0.5); fx.shake(0.5);
  for (let i = 0; i < 6; i++) setTimeout(() => { fx.burst(160 + i * 130, 540, { kind: i % 2 ? 'confetti' : 'coin', n: 25, power: 1.7, up: 1.3 }); fx.rain(20, 'bill'); }, i * 320);
}
/** Cash went over this chapter's buy-in. */
export function buyInReady() { sfx('streak'); sfx('register', { at: 0.2 }); fx.text(480, 110, 'BUY-IN READY!', { col: '#5bbf6a', size: 46, life: 1.8, wob: 0.05 }); fx.burst(300, 30, { kind: 'spark', n: 18 }); }
/** You moved up a chapter. */
export function levelUp(title) {
  sfx('bigwin'); fx.flash('#fff6c0', 0.3, 0.4); fx.shake(0.3);
  fx.burst(480, 540, { kind: 'confetti', n: 60, power: 1.8, up: 1.2 }); fx.burst(480, 540, { kind: 'coin', n: 20, power: 1.6 });
  fx.text(480, 40 + 0, title, { col: '#ffd84a', size: 56, life: 2, rise: -40, wob: 0.04 });
}
