// Layout and flow shared by every casino game: the bet strip along the bottom, results,
// the end of a round, boss rewards and rounds of the final boss's gauntlet.
import * as juice from './juice.js';
import { go, sfx } from './core.js';
import { G, RELICS, has, pick, tableMax, tableMin, save, chapter, cents } from './state.js';
import { el, btn, at, modal, toast, float, betPicker, holdBtn } from './ui.js';
import { hud } from './hud.js';
import { ensureNight, checkHeat, resultText, placeBet, settle, finishCheat, caught, anyLooking } from './casino.js';
import { M, saveMeta } from './meta.js';
import { venueBg } from './venues.js';

export { venueBg };

/** Watchers and the table along the top, the bet strip along the bottom. */
export function frame(scene, { title, minBet, maxBet, noBet = false } = {}) {
  ensureNight();
  hud({ heat: true, hours: true });
  const bar = at(el('div', 'card'), 14, 438, 932); bar.style.setProperty('--r', '0deg');
  // anchored at the bottom so a second row of buttons grows the strip upward
  bar.style.top = 'auto'; bar.style.bottom = '10px'; bar.style.minHeight = '92px'; bar.style.boxSizing = 'border-box';
  bar.style.cssText += 'display:flex;align-items:center;gap:14px;padding:10px 14px';
  scene.bar = bar;
  if (scene.vault) {
    el('div', 'stake', `<span>${title}</span><small>Round ${scene.vault.round + 1} of 3 \u00B7 everything on the line</small>`, bar);
    scene.bp = { value: 1, el: el('div', '', '', bar), refresh() {}, set() {} };
  } else if (!noBet) scene.bp = betPicker(bar, { max: maxBet || tableMax, min: minBet || tableMin() });
  else scene.bp = { value: 0, el: el('div', '', '', bar), refresh() {}, set() {} };
  scene.acts = el('div', 'row', '', bar); scene.acts.style.cssText += 'margin:0;flex:1;justify-content:flex-end;flex-wrap:wrap;gap:6px';
  const back = btn('\u2190 Leave', () => go(scene.vault ? 'island' : 'venue'), { cls: 'small dark' });
  at(back, 14, 386);
  if (scene.vault) back.style.display = 'none';
  scene.back = back;
  scene.titleText = title;
}
export function showResult(res, x = 480, y = 250) {
  // wins get their numbers from juice.js; losses and pushes still say so here
  if (res.net <= 0) float(resultText(res), x, y, res.net < 0 ? '#ff6b5a' : '#fff');
  res.notes.forEach((n, i) => setTimeout(() => toast(n, { cls: 'warn', ms: 1100 }), 300 + i * 500));
}
/** Check the stake before a round. Returns false (and says why) if it can't be bet. */
export function okStake(scene, min) {
  const v = scene.bp.value, m = min ?? scene.bp.min ?? 1;
  if (scene.vault) return true;
  if (G.run.cash < m) { toast(`You need at least ${cents(m)}`, { cls: 'warn' }); return false; }
  if (v < m) { toast(v ? `The minimum here is ${cents(m)}` : 'Pick a bet first', { cls: 'warn' }); return false; }
  return true;
}
/** After a round: Heat, the clock and your cash. Returns true if you had to leave the table. */
export function afterRound(scene) {
  save();
  if (scene.vault) return false;
  if (checkHeat()) return true;
  if (G.run.hours <= 0) { modal('Last call', '<p>You\u2019re out of time tonight.</p>', [['OK', () => go('venue')]]); return true; }
  if (G.run.cash < (scene.bp.min || 1)) { modal('Broke', '<p>You\u2019re out of cash for this table. Tomorrow\u2019s another day of gigs.</p>', [['Leave the table', () => go('venue')]]); return true; }
  scene.bp.refresh();
  return false;
}

/** You beat this chapter's boss: a relic (or an extra pocket) and bragging rights. */
export function bossVictory(line) {
  const r = G.run, C = chapter();
  if (r.bossBeaten[r.chapter]) return false;
  r.bossBeaten[r.chapter] = true; r.stats.bosses++;
  M.bosses[C.boss.name] = 1; saveMeta();
  const pool = Object.keys(RELICS).filter(k => !has(k) && RELICS[k].shop !== false && (RELICS[k].rar === 'heirloom' || RELICS[k].rar === 'pawned'));
  const k = pick(pool);
  let body = `<p>${line}</p>`;
  if (k) {
    if (r.relics.length >= r.pockets) { r.pockets++; body += `<p>You win a coat with an extra pocket, and their lucky charm: <b>${RELICS[k].name}</b>. ${RELICS[k].desc}</p>`; }
    else body += `<p>You win their lucky charm: <b>${RELICS[k].name}</b>. ${RELICS[k].desc}</p>`;
    r.relics.push(k);
  }
  save(); juice.boss();
  modal(`You beat ${C.boss.name}!`, body, [['Nice', () => go('venue'), 'green']]);
  return true;
}

/** A round of Thaddeus Vault's gauntlet is over. push replays the round. */
export function vaultDone(scene, win, push = false) {
  if (push) { toast('A tie. Play it again.', { cls: 'warn' }); return false; }
  juice.round(win);
  setTimeout(() => go('island', { result: win }), 1800);
  return true;
}

/** A row of choices above the bet strip (machines, bet types, symbols). */
export function chooser(scene) { const row = at(el('div', 'selrow'), 130, 392, 816); scene.selrow = row; return row; }
/** Start a round: check and take the stake (nothing is staked in the final gauntlet). */
export function beginRound(scene, hours = 1, table = '', min) {
  if (!okStake(scene, min)) return false;
  scene.stake = scene.vault ? 0 : placeBet(scene.bp.value, hours, table);
  return true;
}
/**
 * Finish a round: pay out, show it, then a boss win, the gauntlet, or back to betting (after()).
 * profit is the multiple of the stake won; push returns the stake.
 */
export function endRound(scene, { win, profit = 1, push = false, what, delay = 1300, after, bossLine, jackpot = false }) {
  if (scene.vault) { if (!vaultDone(scene, win, push) && after) setTimeout(after, delay); return null; }
  const res = settle(scene.stake, win || push, push ? 0 : profit, what || scene.titleText, { jackpot });
  showResult(res);
  setTimeout(() => {
    if (scene.boss && win && !push && bossVictory(bossLine || `${chapter().boss.name} pushes back from the table. \u201CWell played.\u201D`)) return;
    if (!afterRound(scene) && after) after();
  }, delay);
  return res;
}
/** A hold-to-cheat button. ok() runs on a clean cheat; bust() on a fumble or being seen. Call .check() every frame. */
export function cheatBtn(scene, label, dur, { base = 0.1, heat = 6, ok, bust, parent }) {
  const h = holdBtn(label, dur, {
    parent: parent || scene.acts, cls: 'small',
    onDone: () => { const res = finishCheat(base, heat); if (res === 'ok') ok(); else if (res === 'fumble') bust('fumble'); },
  });
  h.check = () => { if (h.holding() && anyLooking(scene.ws)) { h.stop(); caught('SPOTTED!'); bust('seen'); } };
  h.show = on => { h.el.style.display = on ? '' : 'none'; };
  return h;
}

/* ---------- puppets for the tables ---------- */
export const PEOPLE = {
  terry: { tag: 'terry', coat: '#6a3a2a', hat: 'cap', hatCol: '#3a6a3a', skin: '#e8b48a', mustache: '#3a2a1a' },
  nan: { tag: 'nan', coat: '#8a6aa0', hat: 'bun', hair: '#d8d8d8', skin: '#f0c8a8' },
  shelly: { tag: 'shelly', coat: '#2f8a6a', hat: 'bun', hair: '#c84a2a', skin: '#f0c09a' },
  sal: { tag: 'sal', coat: '#3a3a4a', hat: 'fedora', hatCol: '#222', skin: '#d8a07a', beard: '#2a2020' },
  lefty: { tag: 'lefty', coat: '#a85a3a', hair: '#2a1a10', skin: '#c98a5a' },
  coop: { tag: 'coop', coat: '#5a7a4a', hat: 'cap', hatCol: '#d23c3c', skin: '#e8b48a', mustache: '#7a5a3a' },
  pat: { tag: 'pat', coat: '#4a6a8a', hat: 'beanie', hatCol: '#e0903a', skin: '#f0c8a8' },
  barkeep: { tag: 'barkeep', coat: '#2a2a2a', hair: '#5a3a22', skin: '#e8b48a', mustache: '#3a2a1a' },
  barfly: { tag: 'barfly', coat: '#7a5a3a', hat: 'cap', hatCol: '#5a5a5a', skin: '#d8a07a', beard: '#6a5a4a' },
  duke: { tag: 'duke', coat: '#6a2a6a', hat: 'fedora', hatCol: '#3a1a3a', skin: '#c98a5a', mustache: '#1a1010' },
  abernathy: { tag: 'aber', coat: '#c86a8a', hat: 'bun', hair: '#e8e8e8', skin: '#f0c8a8', glasses: true },
  gran2: { tag: 'gran2', coat: '#6aa0c8', hat: 'bun', hair: '#b8b8b8', skin: '#e8b48a' },
  bernadette: { tag: 'bern', coat: '#d23c8a', hat: 'bun', hair: '#f2f2f2', skin: '#f0c09a', glasses: true },
  manager: { tag: 'mgr', coat: '#3a6a3a', hair: '#2a2a2a', skin: '#c98a5a' },
  dealer: { tag: 'dealer', coat: '#1a1a1a', hair: '#2a1a10', skin: '#e8b48a' },
  pike: { tag: 'pike', coat: '#3a3a4a', hair: '#8a8a8a', skin: '#e8c0a0', mustache: '#8a8a8a', glasses: true },
  countess: { tag: 'countess', coat: '#5a1a3a', hat: 'bun', hair: '#1a1010', skin: '#f4d8c8' },
  vince: { tag: 'vince', coat: '#2a3a2a', hair: '#1a1a1a', skin: '#d8a07a', mustache: '#1a1a1a' },
  captain: { tag: 'capt', coat: '#f4f0e0', hat: 'cap', hatCol: '#1a2a4a', skin: '#e8b48a', beard: '#e8e8e8' },
  lacewing: { tag: 'lace', coat: '#3a8a8a', hat: 'bun', hair: '#e0a040', skin: '#f0c8a8' },
  tex: { tag: 'tex', coat: '#8a5a2a', hat: 'fedora', hatCol: '#d8c090', skin: '#e8a880', mustache: '#6a4a2a' },
  spin: { tag: 'spin', coat: '#ff5ab0', hat: 'fedora', hatCol: '#1a0a2a', skin: '#e8b48a', mustache: '#1a0a2a' },
  showgirl: { tag: 'show', coat: '#9a5cff', hat: 'bun', hair: '#ffd84a', skin: '#e8b48a' },
  glimmer: { tag: 'glim', coat: '#c9a85a', hair: '#f2f2f2', skin: '#f4d8c8', glasses: true },
  croupier: { tag: 'crou', coat: '#1a1a1a', hair: '#c9a85a', skin: '#f0c8a8' },
  vault: { tag: 'vault', coat: '#f2c94c', hat: 'fedora', hatCol: '#1a1a1a', skin: '#f0c8a8', mustache: '#d8d8d8' },
  cam: { cam: true, tag: 'cam' },
};
