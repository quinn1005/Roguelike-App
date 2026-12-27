// Shared rules for every table: watchers and cheating, Heat, bets and payouts.
//
// Cheating can never be fully mastered (design doc §6):
//  - watchers look around at random, with no fixed rhythm;
//  - their warning before looking varies, sometimes they fake it, and now and then they look with no warning;
//  - every cheat has a fumble chance that never drops below 5%;
//  - even a clean cheat adds a little Heat, and more Heat makes watchers sharper.
import { G, has, curse, rand, chance, omen, rule, addHeat, earn, cents, save, chapter } from './state.js';
import { sfx, go } from './core.js';
import * as juice from './juice.js';
import { toast, modal } from './ui.js';
import { watcherFace, camera } from './paper.js';
import { noteCheat, noteWin } from './meta.js';

export const COP = { name: 'Officer Doyle', tag: 'cop', coat: '#22305a', hat: 'police', mustache: '#5a3a22', skin: '#f0c09a' };

export class Watcher {
  constructor(o) {
    Object.assign(this, { name: '', x: 0, y: 0, side: 1, spec: {}, scale: 0.8, busy: false }, o);
    this.state = 'away'; this.t = rand(1.2, 3); this.prog = 0; this.warn = 0.5;
  }
  alert() {
    const r = G.run;
    return (1 + r.heat / 55) * (omen().watch || 1) * (rule().alert || 1) * (r.rb >= 3 ? 1.25 : 1) * (r.island ? 1.2 : 1) * (this.sharp || 1);
  }
  update(dt) {
    if (this.busy) { this.state = 'away'; return; }
    if (this.state === 'turn' || this.state === 'fake') this.prog = Math.min(1, this.prog + dt / this.warn);
    this.t -= dt;
    if (this.t > 0) return;
    const a = this.alert(), warnMul = (has('hat') ? 1.5 : 1) / Math.sqrt(a);
    if (this.state === 'away') {
      const roll = Math.random();
      if (roll < 0.05 + 0.05 * (a - 1)) { this.state = 'look'; this.t = rand(0.7, 1.5); this.prog = 1; } // no warning at all
      else if (roll < 0.27) { this.state = 'fake'; this.warn = rand(0.25, 0.7) * warnMul; this.t = this.warn; this.prog = 0; }
      else { this.state = 'turn'; this.warn = rand(0.3, 1.0) * warnMul; this.t = this.warn; this.prog = 0; }
    } else if (this.state === 'turn') { this.state = 'look'; this.t = rand(0.8, 1.8) * Math.sqrt(a); this.prog = 1; }
    else if (this.state === 'fake') { this.state = 'back'; this.t = 0.3; }
    else { this.state = 'away'; this.t = rand(1.4, 4.2) / a; this.prog = 0; }
  }
  blind() { return this.spec.cam && has('lens') && G.run.night && G.run.night.bets < 3; }
  sees() { return this.state === 'look' && !this.busy && !this.blind(); }
  gaze() { return this.state === 'look' ? 1 : this.state === 'turn' ? this.prog * 0.85 : this.state === 'fake' ? this.prog * 0.6 : this.state === 'back' ? 0.25 : 0; }
  draw(g) {
    if (this.spec.cam) camera(g, this.x, this.y, this.gaze(), this.side, this.state, this.blind());
    else watcherFace(g, this.x, this.y, { ...this.spec, scale: this.scale }, this.gaze(), this.side, this.state);
    if (this.busy) { g.save(); g.translate(this.x + 40 * this.scale, this.y - 70 * this.scale); g.fillStyle = '#8a8fa0'; g.beginPath(); g.ellipse(0, 0, 14, 9, 0, 0, 7); g.fill(); g.restore(); }
  }
}
/** The table's watchers, plus Officer Doyle when the omen says he's about. */
export function watchers(list) {
  const ws = list.map(o => new Watcher(o));
  if (omen().cop) ws.push(new Watcher({ name: 'Officer Doyle', x: 660, y: 150, side: -1, spec: COP, scale: 0.62 }));
  if (has('accomplice')) { const w = ws.find(w => !w.spec.cam && !w.boss); if (w) w.busy = true; }
  return ws;
}
export const anyLooking = ws => ws.some(w => w.sees());

export function fumbleChance(base) {
  const r = G.run;
  let p = base - r.sleights * 0.03 - (has('loupe') ? 0.04 : 0) - (r.char === 'magician' ? 0.05 : 0);
  if (has('shoes')) p *= 0.5;
  return Math.max(0.05, p);
}

/** Begin a night at the tables (once per night). */
export function ensureNight() {
  const r = G.run;
  if (!r.night || r.night.day !== r.totalDay) r.night = { day: r.totalDay, bets: 0, wins: 0, footUsed: false, specsUsed: false, glovesUsed: false, sleeveUsed: false, bentUsed: false, magnetUsed: false, bagUsed: false, net: 0, cheats: 0, caught: 0, last: null };
  return r.night;
}

/**
 * Settle a finished cheat that nobody saw. Returns 'ok', 'fumble', or 'hidden'
 * (a fumble the gloves covered). A fumble counts as being caught.
 */
export function finishCheat(base, heat = 6) {
  const r = G.run, n = ensureNight();
  if (chance(fumbleChance(base))) {
    if (has('gloves') && !n.glovesUsed) { n.glovesUsed = true; juice.fumble(); toast('Fumbled! The gloves hid it.', { cls: 'warn' }); return 'hidden'; }
    juice.fumble(); caught('You fumbled it!');
    return 'fumble';
  }
  addHeat(heat); r.notoriety++; r.stats.cheats++; n.cheats++; noteCheat();
  juice.cheatOk();
  return 'ok';
}
export function caught(msg = 'SPOTTED!') {
  const r = G.run, n = ensureNight();
  addHeat(30); r.stats.caught++; n.caught++;
  juice.busted(); toast(msg, { cls: 'bad', ms: 1400 });
}
/** After a round: escorted out at 75 Heat, banned at 100. Returns true if the night is over. */
export function checkHeat() {
  const r = G.run;
  if (r.heat >= 100) {
    r.bannedNights = 1; r.heat = 80;
    modal('Banned!', `<p>Security has had enough. You\u2019re out of ${chapter().night} tonight <b>and tomorrow night</b>.</p>`, [['Walk away', () => endNight()]]);
    return true;
  }
  if (r.heat >= 75) {
    modal('Escorted out', '<p>A large man taps your shoulder and walks you to the door. That\u2019s it for tonight. Let things cool off.</p>', [['Fine', () => endNight()]]);
    return true;
  }
  return false;
}
export function endNight() { go(G.run.day >= G.run.days ? 'buyin' : 'sleep'); }

/** Take a stake off your cash. Applies the Void Shard's forced doubling. Returns the real stake. */
export function placeBet(stake, hours = 1, table = '') {
  const r = G.run, n = ensureNight();
  n.bets++; r.stats.bets++;
  if (has('void') && n.bets % 5 === 0 && r.cash >= stake * 2 && !omen().friday) { stake *= 2; toast('The Void Shard doubles your bet!', { cls: 'warn' }); }
  // the Commander's bets build up when you repeat the same bet at the same table
  if (n.last && n.last.table === table && n.last.stake === stake) n.last.run++; else n.last = { table, stake, run: 0 };
  r.cash -= stake; r.hours = Math.max(0, r.hours - hours);
  juice.bet(stake);
  return stake;
}
/**
 * Pay out a bet. profit is the multiple of the stake you win (1 for even money; 0 for a push).
 * Relics trigger one at a time and are listed in notes. Returns { net, notes }.
 */
export function settle(stake, win, profit, what, { jackpot = false, quiet = false } = {}) {
  const r = G.run, n = ensureNight(), notes = [];
  let net;
  if (win) {
    let p = stake * profit, m = 1;
    if (has('void')) m *= 1.5;
    if (rule().happy && n.wins < 3) { m *= 2; notes.push('Happy hour: double!'); }
    if (p > 0) {
      if (has('lettuce') && n.wins === 0) { m *= 1.5; notes.push('Four-Leaf Lettuce: +50%'); }
      if (has('tape') && r.losses >= 3) { m *= 3; notes.push('Self-Help Tape: triple!'); }
      if (has('hothands') && r.streak > 0) { m *= 1 + Math.min(1, r.streak * 0.2); notes.push(`Hot Hands: +${Math.min(100, r.streak * 20)}%`); }
      if (has('tesla') && n.last && n.last.run > 0) { const k = Math.min(0.5, n.last.run * 0.05); m *= 1 + k; notes.push(`Tesla Coil: +${Math.round(k * 100)}%`); }
      if (has('hymn') && r.totalDay % 7 === 0) { m *= 1.25; notes.push('Sunday hymnbook: +25%'); }
      if (has('pebs')) m *= 1.05;
    }
    p = Math.round(p * m);
    n.wins++; r.stats.wins++; noteWin();
    if (p > 0) { r.streak++; r.losses = 0; }
    earn(stake + p); net = p;
  } else {
    net = -stake; r.streak = 0; r.losses++;
    const pigeonOdds = has('pigeon') ? (r.char === 'pete' ? 0.2 : 0.1) : 0;
    if (stake > 0 && has('foot') && !n.footUsed) { n.footUsed = true; earn(stake); net = 0; notes.push('Rabbit\u2019s Foot: refunded!'); }
    else if (stake > 0 && r.mints > 0) { r.mints--; earn(stake); net = 0; notes.push('Fortune Mint: refunded!'); }
    else if (stake > 0 && chance(pigeonOdds)) { earn(stake); net = 0; notes.push('A pigeon brought your money back!'); sfx('coo'); }
  }
  n.net += net;
  if (net > r.stats.best) { r.stats.best = net; r.stats.bestWhat = what; }
  if (net < r.stats.worst) { r.stats.worst = net; r.stats.worstWhat = what; }
  const res = { net, notes };
  if (!quiet) juice.result(res, stake, { jackpot });
  return res;
}
export function resultText(res) { return res.net > 0 ? `+${cents(res.net)}` : res.net < 0 ? `\u2212${cents(-res.net)}` : 'Push'; }
export { save };
