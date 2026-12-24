// Shared rules for the alley games: watchers and cheating, Heat, bets and payouts.
//
// Cheating can never be fully mastered (design doc §6):
//  - watchers look around at random, with no fixed rhythm;
//  - their warning before looking varies, sometimes they fake it, and now and then they look with no warning;
//  - every cheat has a fumble chance that never drops below 5%;
//  - even a clean cheat adds a little Heat, and more Heat makes watchers sharper.
import { G, has, rand, chance, omen, rule, addHeat, earn, cents, save } from './state.js';
import { sfx, go } from './core.js';
import { toast, modal } from './ui.js';
import { watcherFace } from './paper.js';

export const COP = { name: 'Officer Doyle', tag: 'cop', coat: '#22305a', hat: 'police', mustache: '#5a3a22', skin: '#f0c09a' };

export class Watcher {
  constructor(o) {
    Object.assign(this, { name: '', x: 0, y: 0, side: 1, spec: {}, scale: 0.8 }, o);
    this.state = 'away'; this.t = rand(1.2, 3); this.prog = 0; this.warn = 0.5;
  }
  alert() { const r = G.run; return (1 + r.heat / 55) * (omen().watch || 1); }
  update(dt) {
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
  sees() { return this.state === 'look'; }
  gaze() { return this.state === 'look' ? 1 : this.state === 'turn' ? this.prog * 0.85 : this.state === 'fake' ? this.prog * 0.6 : this.state === 'back' ? 0.25 : 0; }
  draw(g) { watcherFace(g, this.x, this.y, { ...this.spec, scale: this.scale }, this.gaze(), this.side, this.state); }
}
/** The table's watchers, plus Officer Doyle when the omen says he's about. */
export function watchers(list) {
  const ws = list.map(o => new Watcher(o));
  if (omen().cop) ws.push(new Watcher({ name: 'Officer Doyle', x: 880, y: 150, side: -1, spec: COP }));
  return ws;
}

export function fumbleChance(base) {
  const r = G.run;
  let p = base - r.sleights * 0.03 - (has('loupe') ? 0.04 : 0);
  if (has('shoes')) p *= 0.5;
  return Math.max(0.05, p);
}

/** Begin a night in the alley (once per night). */
export function ensureNight() {
  const r = G.run;
  if (!r.night || r.night.day !== r.day) r.night = { day: r.day, bets: 0, wins: 0, footUsed: false, specsUsed: false, glovesUsed: false, net: 0, cheats: 0, caught: 0 };
  return r.night;
}

/**
 * Settle a finished cheat that nobody saw. Returns 'ok' or 'fumble'.
 * A fumble is treated as being caught, unless the gloves cover it.
 */
export function finishCheat(base, heat = 6) {
  const r = G.run, n = ensureNight();
  if (chance(fumbleChance(base))) {
    if (has('gloves') && !n.glovesUsed) { n.glovesUsed = true; toast('Fumbled! The gloves hid it.', { cls: 'warn' }); return 'hidden'; }
    caught('You fumbled it!');
    return 'fumble';
  }
  addHeat(heat); r.notoriety++; r.stats.cheats++; n.cheats++;
  return 'ok';
}
export function caught(msg = 'SPOTTED!') {
  const r = G.run, n = ensureNight();
  addHeat(30); r.stats.caught++; n.caught++;
  sfx('caught'); toast(msg, { cls: 'bad', ms: 1400 });
}
/** After a round: escorted out at 75 Heat, banned at 100. Returns true if the night is over. */
export function checkHeat() {
  const r = G.run;
  if (r.heat >= 100) {
    r.bannedNights = 1; r.heat = 80;
    modal('Banned!', '<p>The bouncer has had enough. You\u2019re banned from the alley tonight <b>and tomorrow night</b>.</p>', [['Walk away', () => endNight()]]);
    return true;
  }
  if (r.heat >= 75) {
    modal('Escorted out', '<p>The bouncer taps your shoulder and walks you to the end of the alley. That\u2019s it for tonight. Let things cool off.</p>', [['Fine', () => endNight()]]);
    return true;
  }
  return false;
}
export function endNight() { go(G.run.day >= G.run.days ? 'buyin' : 'sleep'); }

/** Take a stake off your cash. Applies the Void Shard's forced doubling. Returns the real stake. */
export function placeBet(stake, hours = 1) {
  const r = G.run, n = ensureNight();
  n.bets++; r.stats.bets++;
  if (has('void') && n.bets % 5 === 0 && r.cash >= stake * 2) { stake *= 2; toast('The Void Shard doubles your bet!', { cls: 'warn' }); }
  r.cash -= stake; r.hours = Math.max(0, r.hours - hours);
  return stake;
}
/**
 * Pay out a bet. profit is the multiple of the stake you win (1 for even money).
 * Returns the net change (+profit, -stake, or 0 if refunded) and a list of notes.
 */
export function settle(stake, win, profit, what) {
  const r = G.run, n = ensureNight(), notes = [];
  let net;
  if (win) {
    let p = stake * profit;
    if (has('void')) p *= 1.5;
    if (rule().happy && n.wins < 3) { p *= 2; notes.push('Happy hour: double!'); }
    p = Math.round(p);
    n.wins++; r.stats.wins++;
    earn(stake + p); net = p;
    sfx(p >= 50 ? 'win' : 'coin');
  } else {
    net = -stake;
    if (stake > 0 && has('foot') && !n.footUsed) { n.footUsed = true; earn(stake); net = 0; notes.push('Rabbit\u2019s Foot: refunded!'); }
    else if (stake > 0 && r.mints > 0) { r.mints--; earn(stake); net = 0; notes.push('Fortune Mint: refunded!'); }
    else if (stake > 0 && has('pigeon') && chance(0.1)) { earn(stake); net = 0; notes.push('A pigeon brought your money back!'); sfx('coo'); }
    else sfx('lose');
  }
  n.net += net;
  if (net > r.stats.best) { r.stats.best = net; r.stats.bestWhat = what; }
  if (net < r.stats.worst) { r.stats.worst = net; r.stats.worstWhat = what; }
  return { net, notes };
}
export function resultText(res) { return res.net > 0 ? `+${cents(res.net)}` : res.net < 0 ? `−${cents(-res.net)}` : 'Refunded'; }
export { save };
