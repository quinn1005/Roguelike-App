// Run state, content tables (relics, omens, house rules, events, slow bets) and saving.
// Money is always kept in whole cents. A full run goes from 0¢ to tens of trillions of dollars,
// which still fits comfortably in a JavaScript number.
import { VERSION } from './version.js';
import { CHAPTERS, CHARS, TODD_POOL, GAMES, ROCK, ISLAND } from './chapters.js';
export { CHAPTERS, CHARS, TODD_POOL, GAMES, ROCK, ISLAND };

export const SAVE_KEY = 'bottom-dollar-save-v1';

/* ---------- money formatting ---------- */
const UNITS = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
export function fmt(c) {
  c = Math.round(c);
  const neg = c < 0, d = Math.abs(c) / 100;
  let s;
  if (d < 1000) s = d.toFixed(2);
  else if (d < 1e5) s = Math.round(d).toLocaleString('en-US');
  else {
    const [v, u] = UNITS.find(([v]) => d >= v), n = d / v;
    s = (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.round(n).toString()).replace(/\.0+$|(\.\d*[1-9])0+$/, '$1') + u;
  }
  return (neg ? '\u2212' : '') + '$' + s;
}
export const cents = c => { c = Math.round(c); return Math.abs(c) < 100 ? (c < 0 ? '\u2212' : '') + Math.abs(c) + '\u00A2' : fmt(c); };
/** Round down to a tidy amount: 1, 2 or 5 times a power of ten. */
export function nice(x) {
  if (x < 1) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p;
  return Math.max(1, Math.round((m >= 5 ? 5 : m >= 2 ? 2 : 1) * p));
}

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

// price is in Chapter 1 cents; shops multiply it by the chapter's price scale. shop:false never appears in shops.
export const RELICS = {
  sock: { name: 'Lucky Sock', rar: 'trash', price: 40, icon: 'sock', desc: '+1 hour at the tables every night. It smells.' },
  caps: { name: 'Bottle Cap Collection', rar: 'trash', price: 30, icon: 'caps', desc: 'Item-grabbing gigs pay 20% more per item.' },
  pigeon: { name: 'Pigeon Friend', rar: 'trash', price: 60, icon: 'pigeon', desc: '10% of the time, a pigeon brings back the money from a lost bet.' },
  foot: { name: 'Rabbit\u2019s Foot (Plastic)', rar: 'trash', price: 50, icon: 'foot', desc: 'Your first losing bet each night is refunded.' },
  spoon: { name: 'Bent Spoon', rar: 'trash', price: 40, icon: 'spoon', desc: 'Shell game: the shells shuffle 20% slower.' },
  specs: { name: 'X-Ray Specs', rar: 'pawned', price: 120, icon: 'specs', desc: 'Shell game: once a night, see through one shell. Scratch-offs: one cell starts scratched. From a cereal box, somehow real.' },
  chewed: { name: 'Chewed Die', rar: 'trash', price: 50, icon: 'die', desc: 'Dice and craps: if your come-out roll is 2, 3 or 12, you roll again once.' },
  loaded: { name: 'Grandpa\u2019s Loaded Die', rar: 'pawned', price: 150, icon: 'dier', desc: 'Dice and craps: loaded dice last 2 rolls, and you fumble less.' },
  seed: { name: 'Birdseed', rar: 'trash', price: 40, icon: 'seed', desc: 'Races: your racer starts a nose ahead.' },
  form: { name: 'Racing Form', rar: 'trash', price: 60, icon: 'form', desc: 'Races: see every racer\u2019s real chance of winning. The bookie\u2019s odds fib.' },
  tache: { name: 'Fake Moustache', rar: 'pawned', price: 150, icon: 'tache', desc: 'You gain half as much Heat. Nobody recognises you.' },
  hat: { name: 'Newspaper Hat', rar: 'trash', price: 60, icon: 'hat', desc: 'Watchers take longer to turn towards you, so you get more warning.' },
  gloves: { name: 'Butterfingers Gloves', rar: 'trash', price: 50, icon: 'gloves', desc: 'Your first fumbled cheat each night goes unnoticed.' },
  piggy: { name: 'Credit Miner Piggy Bank', rar: 'pawned', price: 200, icon: 'piggy', desc: 'Every morning it pays out 5% of your cash. Hums like an arcade machine.' },
  pencil: { name: 'Odd Todd\u2019s Pencil', rar: 'trash', price: 60, icon: 'pencil', desc: 'Odd Todd\u2019s quick bets pay 25% more.' },
  rock: { name: 'Weather Rock', rar: 'trash', price: 40, icon: 'rock', desc: 'Wet rock: rain tomorrow. Dry rock: no rain. You always know tomorrow\u2019s weather.' },
  loupe: { name: 'Gemline Loupe', rar: 'heirloom', price: 300, icon: 'loupe', desc: 'A grader\u2019s loupe. You spot it when hustlers and bosses cheat, and your cheats are 4% less likely to fumble.' },
  void: { name: 'Void Shard', rar: 'cursed', price: 90, icon: 'shard', desc: 'Every win pays 50% more. But every 5th bet each night is doubled, like it or not. Fell out of an arcade machine. Hums.' },
  petcorp: { name: 'PetCorp Loyalty Card', rar: 'cursed', price: 20, icon: 'card', desc: '25% off at the pawn shop and the food truck. A "wellness fee" every morning that grows with every chapter.' },
  shoes: { name: 'Squeaky Shoes', rar: 'cursed', price: 60, icon: 'shoes', desc: 'Cheats are half as likely to fumble, but cost 50% more Heat. Everyone hears you coming.' },
  // money and general
  purse: { name: 'Grandma\u2019s Purse', rar: 'pawned', price: 150, icon: 'purse', desc: 'Interest: +2% of your cash every morning.' },
  lettuce: { name: 'Four-Leaf Lettuce', rar: 'trash', price: 40, icon: 'lettuce', desc: 'Your first win each night pays 50% more. Close enough.' },
  coupon: { name: 'Expired Coupon', rar: 'trash', price: 40, icon: 'coupon', desc: 'The pawn shop and the food truck charge 15% less.' },
  rope: { name: 'The Velvet Rope', rar: 'heirloom', price: 300, icon: 'rope', desc: 'Buy-ins cost 25% less.' },
  tape: { name: 'Self-Help Tape', rar: 'pawned', price: 100, icon: 'tape', desc: 'After 3 losses in a row, your next win pays triple. \u201CYou are a winner.\u201D' },
  hothands: { name: 'Hot Hands', rar: 'heirloom', price: 250, icon: 'hands', desc: 'Every win in a row adds 20% to your next win (up to +100%).' },
  // cheat support
  lens: { name: 'Gum on the Lens', rar: 'trash', price: 50, icon: 'lens', desc: 'The eye in the sky is blind for your first 3 bets each night.' },
  envelope: { name: 'Bribe Envelope', rar: 'pawned', price: 100, icon: 'envelope', desc: 'Bribes cost half. The pit boss at Lucky\u2019s takes envelopes.' },
  accomplice: { name: 'Pigeon Accomplice', rar: 'heirloom', price: 300, icon: 'pigeonhat', desc: 'A trained pigeon keeps one watcher at every table busy.' },
  // dice
  dicebag: { name: 'Dice Bag', rar: 'pawned', price: 120, icon: 'dicebag', desc: 'Dice and craps: once a night, re-roll any roll.' },
  snake: { name: 'Snake Eyes Charm', rar: 'cursed', price: 80, icon: 'snake', desc: 'Snake eyes pays 30:1 on any dice bet\u2026 but every other losing dice bet costs double.' },
  // cards
  bent: { name: 'Bent Corner', rar: 'trash', price: 60, icon: 'bent', desc: 'Blackjack: once a night, see the dealer\u2019s hole card.' },
  sleeve: { name: 'Sleeve Ace', rar: 'pawned', price: 150, icon: 'ace', desc: 'Once a night, swap a card in your hand for an ace (blackjack, video poker, poker). +15 Heat.' },
  counting: { name: 'Counting Pencil', rar: 'pawned', price: 150, icon: 'pencil2', desc: 'Blackjack: shows the count as a little face. Counting is legal-ish: +1 Heat a hand.' },
  rulebook: { name: 'Dog-Eared Rulebook', rar: 'trash', price: 50, icon: 'book', desc: 'Blackjack: surrender any time and keep half your bet.' },
  joker: { name: 'Joker\u2019s Grin', rar: 'heirloom', price: 300, icon: 'joker', desc: 'Every 10th card dealt to you is wild (blackjack and video poker).' },
  shades: { name: 'Mirror Shades', rar: 'cursed', price: 120, icon: 'shades', desc: 'Poker: you read your opponent perfectly\u2026 but you can\u2019t see your own suits.' },
  // wheels
  tattoo: { name: 'Lucky Number Tattoo', rar: 'trash', price: 60, icon: 'tattoo', desc: 'Roulette: straight bets on your lucky number pay 40:1.' },
  goldpocket: { name: 'Extra Pocket', rar: 'pawned', price: 150, icon: 'goldpocket', desc: 'Roulette wheels get a gold $ pocket. If the ball lands in it, your bet pays 5 times over.' },
  magnet: { name: 'Magnet Shoes', rar: 'pawned', price: 150, icon: 'magnet', desc: 'Once a night, nudge the roulette ball or the Big Wheel one space. +12 Heat.' },
  hymn: { name: 'Grandma\u2019s Hymnbook', rar: 'heirloom', price: 250, icon: 'hymn', desc: 'On Sundays (every 7th day), red pays double at roulette and every win pays 25% more.' },
  // slots
  gum: { name: 'Bubblegum', rar: 'trash', price: 40, icon: 'gum', desc: 'Slots: hold one reel per spin.' },
  stickers: { name: 'Reel Sticker Sheet', rar: 'pawned', price: 150, icon: 'stickers', desc: 'Slots: you stick extra jackpot symbols on the reels.' },
  jar: { name: 'Penny Jar', rar: 'trash', price: 50, icon: 'jar', desc: 'Losing slot spins fill a jar. Three of a kind pays out the jar times ten.' },
  wrench: { name: 'Wet Wrench', rar: 'cursed', price: 80, icon: 'wrench', desc: 'Slots: kick the machine. Random result, a 3% chance of a mega jackpot, and +15 Heat every time.' },
  // races and odd
  stopwatch: { name: 'Stopwatch', rar: 'pawned', price: 120, icon: 'stopwatch', desc: 'Races: your racer runs 8% faster.' },
  whistle: { name: 'Whistle', rar: 'heirloom', price: 250, icon: 'whistle', desc: 'Once a race, blow it: every other racer stops to look around.' },
  binoculars: { name: 'Nosy Neighbour\u2019s Binoculars', rar: 'pawned', price: 120, icon: 'binoculars', desc: 'Odd Todd\u2019s bets and private tables show the real odds.' },
  // character starters and quest items
  dauber: { name: 'Bingo Dauber', rar: 'trash', price: 60, icon: 'dauber', desc: 'Bingo: daubs called numbers on your cards for you.' },
  tesla: { name: 'Tesla Coil Keychain', rar: 'pawned', price: 150, icon: 'tesla', desc: 'Bets build up: the same bet again at the same table pays 5% more each time (up to +50%).' },
  grail: { name: 'Grail in a Slab', rar: 'heirloom', price: 0, shop: false, icon: 'slab', desc: 'A graded card in a plastic slab. Sell it at a pawn shop: if it\u2019s real it\u2019s worth three times this chapter\u2019s buy-in. If it\u2019s fake, about a dollar. The later you sell, the more it\u2019s worth.' },
  pebs: { name: 'Pebs the Pebblet', rar: 'heirloom', price: 0, shop: false, icon: 'pebs', desc: 'Hatched from Tobi\u2019s egg. Follows you everywhere. Every win pays 5% more.' },
};

export const OMENS = [
  { id: 'windy', text: 'Windy day. Racers go every which way.', race: 1.8 },
  { id: 'moon', text: 'Full moon tonight. Dice love sevens.', seven: true },
  { id: 'cold', text: 'Everyone at the tables has a cold. They blink a lot.', watch: 0.75 },
  { id: 'cop', text: 'Officer Doyle is walking the beat tonight. One more pair of eyes.', cop: true },
  { id: 'payday', text: 'Payday downtown. Gigs pay 50% more.', gigPay: 1.5 },
  { id: 'heatwave', text: 'Heatwave. Gigs cost 3 energy.', gigEnergy: 3 },
  { id: 'strike', text: 'Garbage strike. Stuff everywhere to pick up.', cans: 1.7 },
  { id: 'fog', text: 'Fog rolls in. Watchers look around less.', watch: 0.85 },
  { id: 'friday', text: 'Friday the 13th. Cursed relics have no downside today.', friday: true },
  { id: 'calm', text: 'Nothing in the stars today. Suspiciously calm.' },
];
export const RULES = [
  { id: 'shell32', text: 'Shell games and video poker pay 50% more on wins tonight.', shellPay: 1.5 },
  { id: 'happy', text: 'Happy hour: your first 3 wins tonight pay double.', happy: true },
  { id: 'max3', text: 'High rollers welcome: table max is 50% higher tonight.', maxMult: 1.5 },
  { id: 'long', text: 'Races: long shots (5:1 or more) pay double tonight.', longshot: true },
  { id: 'bj21', text: 'Blackjack pays 2:1 tonight.', bj21: true },
  { id: 'hotslots', text: 'The slots are running hot tonight.', hotslots: true },
  { id: 'newboss', text: 'New pit boss tonight: watchers are extra alert.', alert: 1.35 },
  { id: 'doublezero', text: 'Double-zero roulette tonight. Ouch.', doublezero: true },
  { id: 'vibes', text: 'No special rule tonight. Just vibes.' },
];

/* ---------- street stops ---------- */
export const STOP_INFO = {
  pawn: { name: 'Pawn shop', blurb: 'Buy and sell pocket junk.' },
  truck: { name: 'Food truck', blurb: 'The Last Stop Diner truck. Food, Fortune Mints, dishes to wash and a cat.' },
  todd: { name: 'Odd Todd', blurb: 'The bookie. Bets on anything.' },
  shark: { name: 'Knuckles McGee', blurb: 'The loan shark. Borrow now, worry later. He\u2019ll find you.' },
  teller: { name: 'Madame Zola', blurb: 'The fortune teller. Pay to choose tomorrow\u2019s omen.' },
};
const CLOSED = { gig: 'Closed today. Nobody\u2019s hiring.', pawn: 'Pawn shop closed for "inventory".', truck: 'The food truck is out on a delivery.', todd: 'Odd Todd is "out of town".', shark: 'Knuckles is "visiting a client".', teller: 'Madame Zola foresaw a day off.' };
const GIG_CLOSED = { cans: 'The street sweepers got here first.', count: 'Closed for a census of the census.', busk: 'Someone else has the spot today. He has a tuba.', squeegee: 'The lights are broken. Everyone\u2019s just going.', statue: 'A real statue is standing there today.', petsit: 'The clinic is closed for a basement inspection.' };

export const EVENTS = ['trench', 'wallet', 'convention', 'magician', 'dollar', 'teller', 'rival', 'mint', 'basil'];

export const G = { run: null };
export const has = id => !!G.run && G.run.relics.includes(id);
export const chapter = () => CHAPTERS[G.run.chapter];
export const character = () => CHARS[G.run.char] || CHARS.benny;
/** A cursed relic's downside is skipped on Friday the 13th. */
export const curse = id => has(id) && !(G.run.today && omen().friday);

export function buyInFor(ch, rb = 0) { return Math.round(CHAPTERS[ch].buyIn * (rb >= 1 ? 1.25 : 1)); }
export function daysFor(rb = 0) { return rb >= 2 ? 4 : 5; }

export function newRun({ char = 'benny', rb = 0 } = {}) {
  const C = CHARS[char] || CHARS.benny;
  G.run = {
    v: 2, ver: VERSION, char, rb, chapter: 0, day: 1, totalDay: 1, days: daysFor(rb), buyIn: buyInFor(0, rb),
    cash: C.cash || 0, peak: C.cash || 0, energy: 5, maxEnergy: 5, pockets: 4, relics: rb >= 5 ? [] : C.relics.slice(), mints: 0,
    heat: 0, notoriety: 0, stops: 2, hours: 10, bonusHours: 0, bannedNights: 0,
    weather: [...Array(60)].map(() => chance(0.35)), mayorDog: chance(0.4), moon: chance(0.01), egg: pick(['Gloop', 'Pebblet', 'Static Cat', 'Fernling', 'Mothhound']),
    grailReal: chance(0.35), luckyNum: 1 + Math.floor(Math.random() * 36), jar: 0, streak: 0, losses: 0, build: null,
    slow: [], sleights: char === 'magician' ? 1 : 0, today: null, night: null, lastNight: null, news: [], rumour: null,
    bossBeaten: {}, loan: null, found: [], tobi: 0, ended: null,
    stats: { best: 0, bestWhat: '', worst: 0, worstWhat: '', cheats: 0, caught: 0, gigCash: 0, bets: 0, wins: 0, biggestCheat: 0, bosses: 0 },
  };
  if (char === 'broker') G.run.loan = { owed: 1500, due: 4, misses: 0 };
  rollDay();
  save();
  return G.run;
}

/** Move to a new chapter after paying its buy-in. */
export function enterChapter(n) {
  const r = G.run;
  r.chapter = n; r.day = 1; r.days = daysFor(r.rb); r.buyIn = buyInFor(n, r.rb);
  r.heat = 0; r.bannedNights = 0; r.night = null; r.lastNight = null;
  r.slow = r.slow.filter(b => b.type === 'moon');
}

function stockPawn() {
  const pool = Object.keys(RELICS).filter(id => !has(id) && RELICS[id].shop !== false && !(G.run.char === 'math' && RELICS[id].rar === 'cursed'));
  const w = { trash: 60, pawned: 30, heirloom: 7 + G.run.chapter, cursed: 9 };
  const out = [];
  while (out.length < 3 && pool.length) {
    let tot = pool.reduce((s, id) => s + w[RELICS[id].rar], 0), x = Math.random() * tot;
    const i = pool.findIndex(id => (x -= w[RELICS[id].rar]) < 0);
    out.push(pool.splice(i < 0 ? 0 : i, 1)[0]);
  }
  return out;
}

/** This chapter's street stops, left to right. Gigs first, then the shops. */
export function stopsFor(chIdx) {
  const C = CHAPTERS[chIdx];
  const list = C.gigs.map(([gig, title, place], i) => ({ id: 'gig' + i, kind: 'gig', gig, name: place, title }));
  list.push({ id: 'pawn', kind: 'pawn', name: chIdx >= 5 ? 'Auction house' : chIdx >= 3 ? 'Antiques' : 'Pawn shop' });
  list.push({ id: 'truck', kind: 'truck', name: 'Food truck' });
  list.push({ id: 'todd', kind: 'todd', name: 'Odd Todd' });
  if (chIdx >= 1) { list.push({ id: 'shark', kind: 'shark', name: 'Knuckles' }); list.push({ id: 'teller', kind: 'teller', name: 'Madame Zola' }); }
  return list;
}

/** Set up a new day: omen, house rule, open stops, shop stock, Todd's bets and a possible stranger. */
export function rollDay() {
  const r = G.run, C = chapter();
  const om = r.rumour ? OMENS.find(o => o.id === r.rumour) : pick(OMENS);
  r.rumour = null;
  const stops = stopsFor(r.chapter);
  const closed = shuffle(stops.slice()).slice(0, chance(0.5) ? 1 : 2).filter(s => !(r.totalDay === 1 && s.kind === 'gig'));
  const gigs = stops.filter(s => s.kind === 'gig' && !closed.includes(s));
  const hot = r.rb >= 4 ? null : pick(gigs.concat([null]));
  r.today = {
    omen: om.id, rule: pick(RULES).id, closed: Object.fromEntries(closed.map(s => [s.id, s.kind === 'gig' ? GIG_CLOSED[s.gig] : CLOSED[s.kind]])), hot: hot ? hot.id : null,
    used: [], pawn: stockPawn(), todd: shuffle(TODD_POOL[r.chapter].slice()).slice(0, 3), toddUsed: [],
    event: chance(0.65) ? pick(EVENTS) : null, eventSpot: rand(150, 820), petted: false, dishes: false, meal: false,
  };
  r.stops = 2;
  r.hours = 10 + (has('sock') ? 1 : 0) + r.bonusHours;
  r.bonusHours = 0;
}
export const omen = () => OMENS.find(o => o.id === G.run.today.omen);
export const rule = () => RULES.find(o => o.id === G.run.today.rule);

/* ---------- slow bets in the morning paper ---------- */
export const SLOW = [
  { type: 'rain', ch: [0, 1, 2, 3, 4, 5, 6], q: () => 'Will it rain tomorrow?', picks: [[true, 'Rain', 3], [false, 'No rain', 1.5]], when: r => r.totalDay + 1, settle: r => r.weather[r.totalDay - 1], news: (r, v) => v ? 'It\u2019s raining.' : 'Dry as a bone today.' },
  { type: 'mayor', ch: [0], q: r => `Mayor, decided day ${r.days}: Biscuit the dog vs. Councilman Pratt.`, picks: [['dog', 'Biscuit', 3], ['pratt', 'Pratt', 1.5]], when: r => r.totalDay + r.days - r.day, settle: r => r.mayorDog ? 'dog' : 'pratt', news: (r, v) => v === 'dog' ? 'ELECTION: Biscuit the dog is the new mayor!' : 'ELECTION: Councilman Pratt wins. Biscuit concedes with a bark.' },
  { type: 'egg', ch: [0, 1], q: () => 'Tobi\u2019s egg at the bus stop hatches in 3 days. What\u2019s inside?', picks: [['Gloop', 'Gloop', 4.5], ['Pebblet', 'Pebblet', 4.5], ['Static Cat', 'Static Cat', 4.5], ['Fernling', 'Fernling', 4.5], ['Mothhound', 'Mothhound', 4.5]], when: r => r.totalDay + 3, settle: r => r.egg, news: (r, v) => `Tobi\u2019s egg hatched: it\u2019s a ${v}!`, compact: true },
  { type: 'propose', ch: [1, 2, 3, 4, 5, 6], q: () => 'Will Gus from the pawn shop propose to Madame Zola in the next 3 days?', picks: [[true, 'He will', 4], [false, 'He won\u2019t', 1.2]], when: r => r.totalDay + 3, settle: () => chance(0.2), news: (r, v) => v ? 'Gus proposed to Madame Zola. She said she saw it coming.' : 'Gus still hasn\u2019t proposed. Zola is \u201Cnot surprised\u201D.' },
  { type: 'pumpkin', ch: [2], q: () => 'County fair giant pumpkin, weighed on the last day: over 800 lbs?', picks: [[true, 'Over', 1.9], [false, 'Under', 1.9]], when: r => r.totalDay + r.days - r.day, settle: () => chance(0.5), news: (r, v) => v ? 'The giant pumpkin weighs 861 lbs! A new record.' : 'The giant pumpkin weighs a disappointing 640 lbs.' },
  { type: 'yacht', ch: [3, 4], q: () => 'Will the Countess\u2019s yacht sink before the end of the chapter?', picks: [[true, 'Sinks', 5], [false, 'Floats', 1.15]], when: r => r.totalDay + r.days - r.day, settle: () => chance(0.17), news: (r, v) => v ? 'The Countess\u2019s yacht sank in the harbour. Everyone is fine. The yacht is not.' : 'The Countess\u2019s yacht is still afloat.' },
  { type: 'critic', ch: [0, 1, 2, 3, 4, 5, 6], q: () => 'Cook-off at the food truck tomorrow: whose dish does the critic call \u201Cmid\u201D?', picks: [['a', 'Basil', 2.7], ['b', 'Dolores', 2.7], ['c', 'Rando', 2.7]], when: r => r.totalDay + 1, settle: () => pick(['a', 'b', 'c']), news: (r, v) => `The critic called ${{ a: 'Basil', b: 'Dolores', c: 'a random drifter' }[v]}\u2019s dish \u201Cmid\u201D.` },
  { type: 'moon', ch: [0, 1, 2, 3, 4, 5, 6], q: () => 'Will Thaddeus Vault, richest man alive, buy the moon? Settled at run\u2019s end.', picks: [['yes', 'He will', 101]], when: () => 9999 },
];

/** Morning: interest, fees, the loan shark and slow bets. Fills r.news. */
export function morning() {
  const r = G.run, news = [], C = chapter();
  if (has('piggy') && r.cash > 0) { const c = Math.max(1, Math.round(r.cash * 0.05)); earn(c); news.push(`Your piggy bank hums and pays out ${cents(c)}.`); }
  if (has('purse') && r.cash > 0) { const c = Math.max(1, Math.round(r.cash * 0.02)); earn(c); news.push(`Grandma\u2019s purse earned ${cents(c)} in interest.`); }
  if (curse('petcorp')) { const c = Math.min(r.cash, 3 * C.priceScale); r.cash -= c; news.push(`PetCorp charged you a ${cents(c)} wellness fee.`); }
  for (const b of r.slow.filter(b => b.resolve === r.totalDay)) {
    const S = SLOW.find(s => s.type === b.type);
    const v = S.settle(r);
    news.push(S.news(r, v));
    if (v === b.pick) { const pay = Math.round(b.stake * b.mult); earn(pay); news.push(`Your ${b.label} bet paid ${cents(pay)}.`); }
    if (b.type === 'egg' && v === b.pick && v === 'Pebblet' && !has('pebs') && r.relics.length < r.pockets) { r.relics.push('pebs'); news.push('Tobi says the Pebblet likes you better. It hops into your pocket. You got: Pebs the Pebblet.'); }
    else news.push(`Your ${b.label} bet lost.`);
  }
  r.slow = r.slow.filter(b => b.resolve !== r.totalDay);
  // Knuckles McGee
  if (r.loan) {
    const L = r.loan;
    L.owed = Math.round(L.owed * (1 + loanRate()));
    if (r.totalDay >= L.due) {
      if (r.cash >= L.owed) { r.cash -= L.owed; news.push(`Knuckles McGee collected the ${cents(L.owed)} you owed. You\u2019re square.`); r.loan = null; }
      else {
        L.misses++;
        if (L.misses >= 2) { r.ended = 'barrel'; news.push('Knuckles McGee came to collect. Twice.'); }
        else {
          const took = loanPenalty();
          L.due = r.totalDay + 3;
          news.push(`You couldn\u2019t pay Knuckles. He took ${took}. You owe ${cents(L.owed)} by day ${L.due}, or else.`);
        }
      }
    }
  }
  r.news = news;
  return news;
}
export function loanRate() { const r = G.run; let p = r.rb >= 4 ? 0.2 : 0.1; if (r.char === 'broker') p /= 2; return p; }
function loanPenalty() {
  const r = G.run;
  const best = r.relics.filter(id => RELICS[id].price > 0).sort((a, b) => RELICS[b].price - RELICS[a].price)[0];
  if (best && chance(0.6)) { r.relics.splice(r.relics.indexOf(best), 1); return `your ${RELICS[best].name}`; }
  if (r.pockets > 2 && chance(0.5)) { r.pockets--; if (r.relics.length > r.pockets) r.relics.length = r.pockets; return 'a pocket off your coat'; }
  r.maxEnergy = Math.max(3, r.maxEnergy - 1); r.energy = Math.min(r.energy, r.maxEnergy);
  return 'your shoes (\u22121 max energy)';
}

export function earn(c) { const r = G.run; r.cash += c; if (r.cash > r.peak) r.peak = r.cash; }
export function heatLevel(h) { return h < 25 ? 'Cool' : h < 50 ? 'Watched' : h < 75 ? 'Suspicious' : h < 100 ? 'Escorted' : 'Banned'; }
export function addHeat(n) {
  const r = G.run; let m = 1;
  if (n > 0 && has('tache')) m *= 0.5;
  if (n > 0 && curse('shoes')) m *= 1.5;
  r.heat = Math.max(0, Math.min(100, r.heat + n * m));
  return r.heat;
}
export function tableMax() { const r = G.run; let m = chapter().max * (rule().maxMult || 1); if (r.heat >= 50) m = m / 2; return Math.round(m); }
export const tableMin = () => chapter().min;
export const priceScale = () => chapter().priceScale;
export const discount = () => (has('petcorp') ? 0.75 : 1) * (has('coupon') ? 0.85 : 1);
export function gigEnergy() { return omen().gigEnergy || 2; }
export function gigScale() { return chapter().gigScale * (G.run.char === 'magician' ? 0.5 : 1) * (omen().gigPay || 1); }
export function closedReason(id) { return G.run.today.closed[id]; }
export function buyInCost() { return Math.round(G.run.buyIn * (has('rope') ? 0.75 : 1)); }

/* ---------- saving ---------- */
export function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.run)); } catch (e) { /* storage may be blocked */ } }
export function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
export function load() {
  try {
    const r = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!r) return false;
    if (r.v === 1) migrate(r);
    if (r.v === 2) { G.run = r; return true; }
  } catch (e) { /* ignore */ }
  return false;
}
/** Bring a v0.1 (Chapter 1 only) save up to date. */
function migrate(r) {
  Object.assign(r, {
    v: 2, char: 'benny', rb: 0, chapter: 0, totalDay: r.day, grailReal: false, luckyNum: 7, jar: 0, streak: 0, losses: 0,
    bossBeaten: r.shellyBeaten ? { 0: true } : {}, loan: null, found: [], tobi: 0, ended: null, egg: 'Pebblet',
  });
  while (r.weather.length < 60) r.weather.push(chance(0.35));
  r.slow.forEach(b => { b.mult = b.type === 'moon' ? 101 : b.pick === true || b.pick === 'dog' ? 3 : 1.5; });
  r.stats.bosses = r.stats.bosses || 0;
  // the old street used different stop ids; start the day's stops fresh
  r.today.used = []; r.today.closed = {}; r.today.hot = null;
}
export function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }
