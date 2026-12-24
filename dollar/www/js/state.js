// Run state, content tables (relics, omens, house rules, events) and saving.
// Money is always kept in whole cents.
import { VERSION } from './version.js';

export const SAVE_KEY = 'bottom-dollar-save-v1';
export const fmt = c => { c = Math.round(c); return (c < 0 ? '−' : '') + '$' + (Math.abs(c) / 100).toFixed(2); };
export const cents = c => { c = Math.round(c); return Math.abs(c) < 100 ? (c < 0 ? '−' : '') + Math.abs(c) + '¢' : fmt(c); };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const rand = (a, b) => a + Math.random() * (b - a);
export const chance = p => Math.random() < p;
export const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const RARITY = {
  trash: { name: 'Trash', note: 'common' },
  pawned: { name: 'Pawned', note: 'uncommon' },
  heirloom: { name: 'Heirloom', note: 'rare' },
  cursed: { name: 'Cursed', note: 'strong, with a catch' },
};

export const RELICS = {
  sock: { name: 'Lucky Sock', rar: 'trash', price: 40, icon: 'sock', desc: '+1 hour in the alley every night. It smells.' },
  caps: { name: 'Bottle Cap Collection', rar: 'trash', price: 30, icon: 'caps', desc: 'Every can you collect pays +1¢.' },
  pigeon: { name: 'Pigeon Friend', rar: 'trash', price: 60, icon: 'pigeon', desc: '10% of the time, a pigeon brings back the money from a lost bet.' },
  foot: { name: 'Rabbit\u2019s Foot (Plastic)', rar: 'trash', price: 50, icon: 'foot', desc: 'Your first losing bet each night is refunded.' },
  spoon: { name: 'Bent Spoon', rar: 'trash', price: 40, icon: 'spoon', desc: 'Shell game: the shells shuffle 20% slower.' },
  specs: { name: 'X-Ray Specs', rar: 'pawned', price: 120, icon: 'specs', desc: 'Shell game: once a night, see through one shell. No Heat. From a cereal box, somehow real.' },
  chewed: { name: 'Chewed Die', rar: 'trash', price: 50, icon: 'die', desc: 'Alley dice: if your first roll is 2, 3 or 12, you roll again once.' },
  loaded: { name: 'Grandpa\u2019s Loaded Die', rar: 'pawned', price: 150, icon: 'dier', desc: 'Alley dice: swapped-in loaded dice last 2 rolls, and you fumble less.' },
  seed: { name: 'Birdseed', rar: 'trash', price: 40, icon: 'seed', desc: 'Pigeon races: your pigeon starts a nose ahead.' },
  form: { name: 'Racing Form', rar: 'trash', price: 60, icon: 'form', desc: 'Pigeon races: see each pigeon\u2019s real chance of winning. The bookie\u2019s odds fib.' },
  tache: { name: 'Fake Moustache', rar: 'pawned', price: 150, icon: 'tache', desc: 'You gain half as much Heat. Nobody recognises you.' },
  hat: { name: 'Newspaper Hat', rar: 'trash', price: 60, icon: 'hat', desc: 'Watchers take longer to turn towards you, so you get more warning.' },
  gloves: { name: 'Butterfingers Gloves', rar: 'trash', price: 50, icon: 'gloves', desc: 'Your first fumbled cheat each night goes unnoticed.' },
  piggy: { name: 'Credit Miner Piggy Bank', rar: 'pawned', price: 200, icon: 'piggy', desc: 'Every morning it pays out 5% of your cash. Hums like an arcade machine.' },
  pencil: { name: 'Odd Todd\u2019s Pencil', rar: 'trash', price: 60, icon: 'pencil', desc: 'Odd Todd\u2019s quick bets pay 25% more.' },
  rock: { name: 'Weather Rock', rar: 'trash', price: 40, icon: 'rock', desc: 'Wet rock: rain tomorrow. Dry rock: no rain. You always know tomorrow\u2019s weather.' },
  loupe: { name: 'Gemline Loupe', rar: 'heirloom', price: 300, icon: 'loupe', desc: 'A grader\u2019s loupe. You spot it when a hustler palms the pea, and cheats are 4% less likely to fumble.' },
  void: { name: 'Void Shard', rar: 'cursed', price: 90, icon: 'shard', desc: 'Every win pays 50% more. But every 5th bet each night is doubled, like it or not. Fell out of an arcade machine.' },
  petcorp: { name: 'PetCorp Loyalty Card', rar: 'cursed', price: 20, icon: 'card', desc: '25% off at the pawn shop and the food truck. A 3¢ "wellness fee" every morning.' },
  shoes: { name: 'Squeaky Shoes', rar: 'cursed', price: 60, icon: 'shoes', desc: 'Cheats are half as likely to fumble, but cost 50% more Heat. Everyone hears you coming.' },
};

export const OMENS = [
  { id: 'windy', text: 'Windy day. Pigeons fly every which way.', race: 1.8 },
  { id: 'moon', text: 'Full moon tonight. Dice love sevens.', seven: true },
  { id: 'cold', text: 'The alley hustlers have colds. They blink a lot.', watch: 0.75 },
  { id: 'cop', text: 'Officer Doyle is walking the beat tonight. One more pair of eyes.', cop: true },
  { id: 'payday', text: 'Payday downtown. Gigs pay 50% more.', gigPay: 1.5 },
  { id: 'heatwave', text: 'Heatwave. Gigs cost 3 energy.', gigEnergy: 3 },
  { id: 'strike', text: 'Garbage strike. Cans everywhere.', cans: 1.7 },
  { id: 'calm', text: 'Nothing in the stars today. Suspiciously calm.' },
];
export const RULES = [
  { id: 'shell32', text: 'Shell game pays 3:2 tonight.', shellPay: 1.5 },
  { id: 'happy', text: 'Happy hour: your first 3 wins tonight pay double.', happy: true },
  { id: 'max3', text: 'High rollers welcome: table max is $3 tonight.', max: 300 },
  { id: 'long', text: 'Pigeon races: long shots (5:1 or more) pay double.', longshot: true },
  { id: 'vibes', text: 'No special rule tonight. Just vibes.' },
];

export const SPOTS = {
  alley: { name: 'Alley', x: 80, kind: 'gig', gig: 'cans', blurb: 'Collect cans before the pigeons get them. 5¢ a can.' },
  park: { name: 'Park', x: 240, kind: 'gig', gig: 'count', blurb: 'Count pigeons for the city. Exact counts pay best.' },
  busstop: { name: 'Bus stop', x: 400, kind: 'gig', gig: 'busk', blurb: 'Busk on a tin can for the commuters. Keep the beat.' },
  pawn: { name: 'Pawn shop', x: 560, kind: 'pawn', blurb: 'Buy and sell pocket junk.' },
  truck: { name: 'Food truck', x: 720, kind: 'truck', blurb: 'The Last Stop Diner truck. Food, Fortune Mints, dishes to wash and a cat.' },
  corner: { name: 'Odd Todd', x: 880, kind: 'todd', blurb: 'The bookie. Bets on anything.' },
};
const CLOSED = { alley: 'The alley is being power-washed.', park: 'The park is closed for a pigeon census. Ironic.', busstop: 'The bus stop moved. Nobody knows where.', pawn: 'Pawn shop closed for "inventory".', truck: 'The food truck is out on a delivery.', corner: 'Odd Todd is "out of town".' };

export const EVENTS = ['trench', 'wallet', 'convention', 'magician', 'dollar', 'teller'];
export const TODD_BETS = ['raindrop', 'toast', 'crab', 'burp'];

export const G = { run: null };
export const has = id => !!G.run && G.run.relics.includes(id);

export function newRun() {
  G.run = {
    v: 1, ver: VERSION, day: 1, days: 5, buyIn: 1000, cash: 0, peak: 0,
    energy: 5, maxEnergy: 5, pockets: 4, relics: ['sock'], mints: 0,
    heat: 0, notoriety: 0, stops: 2, hours: 10, bonusHours: 0, bannedNights: 0,
    weather: [...Array(8)].map(() => chance(0.35)), mayorDog: chance(0.4), moon: chance(0.01),
    slow: [], sleights: 0, today: null, night: null, lastNight: null, news: [], rumour: null, shellyBeaten: false,
    stats: { best: 0, bestWhat: '', worst: 0, worstWhat: '', cheats: 0, caught: 0, gigCash: 0, bets: 0, wins: 0, biggestCheat: 0 },
  };
  rollDay();
  save();
  return G.run;
}

function stockPawn() {
  const pool = Object.keys(RELICS).filter(id => !has(id));
  const w = { trash: 60, pawned: 30, heirloom: 7, cursed: 9 };
  const out = [];
  while (out.length < 3 && pool.length) {
    let tot = pool.reduce((s, id) => s + w[RELICS[id].rar], 0), r = Math.random() * tot;
    const i = pool.findIndex(id => (r -= w[RELICS[id].rar]) < 0);
    out.push(pool.splice(i < 0 ? 0 : i, 1)[0]);
  }
  return out;
}

/** Set up a new day: omen, house rule, open stops, shop stock, Todd's bets and a possible stranger. */
export function rollDay() {
  const r = G.run;
  const omen = r.rumour ? OMENS.find(o => o.id === r.rumour) : pick(OMENS);
  r.rumour = null;
  const spots = Object.keys(SPOTS);
  const closed = shuffle(spots.slice()).slice(0, chance(0.5) ? 1 : 2).filter(id => !(r.day === 1 && SPOTS[id].kind === 'gig' && id === 'alley'));
  const open = spots.filter(id => !closed.includes(id));
  const hot = pick(open.filter(id => SPOTS[id].kind === 'gig').concat(['none']));
  r.today = {
    omen: omen.id, rule: pick(RULES).id, closed: Object.fromEntries(closed.map(id => [id, CLOSED[id]])), hot: hot === 'none' ? null : hot,
    used: [], pawn: stockPawn(), todd: shuffle(TODD_BETS.slice()).slice(0, 3), toddUsed: [],
    event: chance(0.65) ? pick(EVENTS) : null, eventSpot: rand(150, 820), petted: false,
  };
  r.stops = 2;
  r.hours = 10 + (has('sock') ? 1 : 0) + r.bonusHours;
  r.bonusHours = 0;
}
export const omen = () => OMENS.find(o => o.id === G.run.today.omen);
export const rule = () => RULES.find(o => o.id === G.run.today.rule);

/** Morning: interest, fees and slow bets. Returns lines for the paper. */
export function morning() {
  const r = G.run, news = [];
  if (has('piggy') && r.cash > 0) { const c = Math.max(1, Math.round(r.cash * 0.05)); earn(c); news.push(`Your piggy bank hums and pays out ${cents(c)}.`); }
  if (has('petcorp')) { const c = Math.min(r.cash, 3); r.cash -= c; news.push(`PetCorp charged you a ${cents(c)} wellness fee.`); }
  for (const b of r.slow.filter(b => b.resolve === r.day)) {
    let won = false, mult = 0;
    if (b.type === 'rain') { const rained = r.weather[r.day - 1]; won = b.pick === rained; mult = b.pick ? 3 : 1.5; news.push(rained ? 'It\u2019s raining.' : 'Dry as a bone today.'); }
    if (b.type === 'mayor') { won = (b.pick === 'dog') === r.mayorDog; mult = b.pick === 'dog' ? 3 : 1.5; news.push(r.mayorDog ? 'ELECTION: Biscuit the dog is the new mayor!' : 'ELECTION: Councilman Pratt wins. Biscuit concedes with a bark.'); }
    if (won) { const pay = Math.round(b.stake * mult); earn(pay); news.push(`Your ${b.label} bet paid ${cents(pay)}.`); }
    else news.push(`Your ${b.label} bet lost.`);
  }
  r.slow = r.slow.filter(b => b.resolve !== r.day);
  r.news = news;
  return news;
}

export function earn(c) { const r = G.run; r.cash += c; if (r.cash > r.peak) r.peak = r.cash; }
export function heatLevel(h) { return h < 25 ? 'Cool' : h < 50 ? 'Watched' : h < 75 ? 'Suspicious' : h < 100 ? 'Escorted' : 'Banned'; }
export function addHeat(n) {
  const r = G.run; let m = 1;
  if (has('tache')) m *= 0.5;
  if (has('shoes')) m *= 1.5;
  r.heat = Math.max(0, Math.min(100, r.heat + n * m));
  return r.heat;
}
export function tableMax() { const r = G.run; let m = rule().max || 200; if (r.heat >= 50) m = Math.round(m / 2); return m; }
export const discount = () => has('petcorp') ? 0.75 : 1;
export function gigEnergy() { return omen().gigEnergy || 2; }

export function closedReason(id) { return G.run.today.closed[id]; }

/* ---------- saving ---------- */
export function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.run)); } catch (e) { /* storage may be blocked */ } }
export function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
export function load() {
  try { const r = JSON.parse(localStorage.getItem(SAVE_KEY)); if (r && r.v === 1) { G.run = r; return true; } } catch (e) { /* ignore */ }
  return false;
}
export function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }
