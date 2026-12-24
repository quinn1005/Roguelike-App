// Progress kept between runs: characters, the Scrapbook of references, the Hall of Headlines,
// bosses beaten and Rock Bottom levels.
import { G } from './state.js';
import { CHARS } from './chapters.js';

const KEY = 'bottom-dollar-meta-v1';
export const M = load();

function load() {
  let m = null;
  try { m = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* ignore */ }
  return Object.assign({ runs: 0, wins: 0, bestCh: 0, cheats: 0, betsWon: 0, unlocked: ['benny'], scrap: {}, bosses: {}, headlines: [], rb: 0 }, m || {});
}
export function saveMeta() { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { /* ignore */ } }

/** Check every character's unlock rule. Returns the names of newly unlocked characters. */
export function checkUnlocks() {
  const out = [];
  for (const [id, C] of Object.entries(CHARS)) if (C.test && !M.unlocked.includes(id) && C.test(M)) { M.unlocked.push(id); out.push(C.name); }
  if (out.length) saveMeta();
  return out;
}
export function noteChapter(ch) { if (ch > M.bestCh) { M.bestCh = ch; saveMeta(); } return checkUnlocks(); }
export function noteCheat() { M.cheats++; }
export function noteWin() { M.betsWon++; }

/* ---------- the Scrapbook: references to the other games ---------- */
export const GAMES_REF = { neon: 'Neon Bastion', diner: 'Last Stop Diner', mint: 'Mint Condition', clinic: 'Pixel Pet Clinic' };
export const REFS = {
  // Neon Bastion
  auto3x: { game: 'neon', tier: 'hidden', name: '\u201CAUTO 3x\u201D graffiti in the alley' },
  handheld: { game: 'neon', tier: 'hidden', name: 'A kid playing a neon tower game on a handheld' },
  neonlights: { game: 'neon', tier: 'hidden', name: 'The Strip\u2019s lights change sector colours' },
  cabinet: { game: 'neon', tier: 'obvious', name: 'The Neon Bastion cabinet at Lucky\u2019s' },
  sector: { game: 'neon', tier: 'obvious', name: 'Sector Slots: three Leviathans is the jackpot' },
  railgun: { game: 'neon', tier: 'medium', name: 'Railgun, the favourite pigeon' },
  voidshard: { game: 'neon', tier: 'medium', name: 'The Void Shard. Hums.' },
  pigeondef: { game: 'neon', tier: 'obvious', name: 'Pigeon Defense: boss pigeon every 10th' },
  // Last Stop Diner
  truck: { game: 'diner', tier: 'obvious', name: 'The Last Stop Diner food truck' },
  meatball: { game: 'diner', tier: 'obvious', name: 'Petting Meatball the cat' },
  burp: { game: 'diner', tier: 'obvious', name: 'The Big Burp in the Gullet' },
  cactus: { game: 'diner', tier: 'hidden', name: 'A cactus with a cracked phone. It never speaks.' },
  comfort: { game: 'diner', tier: 'hidden', name: '\u201CComfort Burn\u201D and \u201CEmotional Support Butter\u201D' },
  jukebox: { game: 'diner', tier: 'hidden', name: 'The haunted jukebox in the backroom' },
  gullet: { game: 'diner', tier: 'medium', name: 'Gullet Gold: the jackpot burps' },
  glimmer: { game: 'diner', tier: 'medium', name: 'VP Glimmerstone and his NDAs' },
  colossus: { game: 'diner', tier: 'medium', name: 'The Rock Candy Colossus: diamond hands' },
  // Mint Condition
  june: { game: 'mint', tier: 'obvious', name: 'June Okafor\u2019s byline on the paper' },
  loupe: { game: 'mint', tier: 'medium', name: 'A Gemline loupe' },
  pike: { game: 'mint', tier: 'medium', name: 'Harlan Pike takes an envelope' },
  abernathy: { game: 'mint', tier: 'medium', name: 'Mrs. Abernathy at bingo, keeping it fair' },
  vince: { game: 'mint', tier: 'medium', name: 'Vince Carrow deals from the bottom' },
  ghostprint: { game: 'mint', tier: 'hidden', name: 'The Ghost Print, in the trash' },
  apex: { game: 'mint', tier: 'hidden', name: '\u201CGraded 10 by Apex Grading\u201D in the fine print' },
  lou: { game: 'mint', tier: 'obvious', name: 'Lou and his slab' },
  spotfake: { game: 'mint', tier: 'obvious', name: 'Spot the Fake' },
  // Pixel Pet Clinic
  petsit: { game: 'clinic', tier: 'obvious', name: 'Pet-sitting a Static Cat for Dr. Okafor' },
  tobi: { game: 'clinic', tier: 'hidden', name: 'Tobi and his egg at the bus stop' },
  basement: { game: 'clinic', tier: 'hidden', name: 'The basement door opened' },
  petcorp: { game: 'clinic', tier: 'medium', name: 'A PetCorp Loyalty Card' },
  creatures: { game: 'clinic', tier: 'obvious', name: 'Creature races at the Strip' },
  gloopdrop: { game: 'clinic', tier: 'obvious', name: 'Gloop Drop: the reels jiggle' },
  vance: { game: 'clinic', tier: 'medium', name: 'Mr. Vance and Duchess' },
  basil: { game: 'clinic', tier: 'medium', name: 'Plant-sitting Basil for Mrs. Fenwick' },
};

let toaster = null;
/** ui.js registers how to announce a find (kept separate so this module has no DOM code). */
export function onFind(fn) { toaster = fn; }
/** Record a found reference for this run and forever. */
export function found(id) {
  const R = REFS[id], r = G.run;
  if (!R) return;
  if (r && !r.found.includes(id)) r.found.push(id);
  if (!M.scrap[id]) { M.scrap[id] = 1; saveMeta(); if (toaster) toaster(`Scrapbook: ${R.name}`); }
}
/** One hidden reference from each of the four games found in this run. */
export function crossover() {
  const r = G.run;
  return Object.keys(GAMES_REF).every(gm => r.found.some(id => REFS[id].game === gm && REFS[id].tier === 'hidden'));
}

/* ---------- the end of a run ---------- */
export function recordRun({ headline, win }) {
  const r = G.run;
  M.runs++;
  if (win) { M.wins++; M.rb = Math.max(M.rb, Math.min(5, (r.rb || 0) + 1)); }
  M.headlines.unshift({ h: headline, ch: r.chapter, peak: r.peak, char: r.char, rb: r.rb, win: !!win, day: r.totalDay });
  M.headlines = M.headlines.slice(0, 40);
  saveMeta();
  return checkUnlocks();
}
