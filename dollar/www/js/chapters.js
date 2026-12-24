// The ladder: seven chapters and the island, the characters, Rock Bottom levels and the game list.
// Money is in cents. Every chapter's numbers are about 10 to 100 times the last one's.

export const CHAPTERS = [
  {
    id: 'gutter', name: 'The Gutter', venue: 'The alley behind Lucky\u2019s', night: 'the alley',
    buyIn: 1000, max: 200, min: 1, gigScale: 1, priceScale: 1,
    games: ['shell', 'dice', 'race'],
    boss: { game: 'shell', name: 'Three-Shell Shelly', min: 100, line: 'Three-Shell Shelly plays with four shells. Nobody\u2019s beaten her in eleven years.' },
    gigs: [['cans', 'Collect cans', 'Alley'], ['count', 'Count pigeons', 'Park'], ['busk', 'Busk on a tin can', 'Bus stop']],
    door: 'The Rusty Nail', doorLine: 'Cover charge for the Rusty Nail\u2019s backroom is {buyIn}. Plus a clean shirt.',
    pal: { sky: '#8fd0f0', city: '#b9d9ee', walk: '#c9c2b4', road: '#5b5f6b', night: '#2a2440' },
    lose: ['LOCAL MAN NOW ASSISTANT MANAGER AT MATTRESS KING', 'MAN GIVES UP, GETS \u201CA REAL JOB\u201D, HATES IT', 'DREAMS OF RICHES END AT A DIVE BAR\u2019S DOOR'],
  },
  {
    id: 'backroom', name: 'The Backroom', venue: 'The backroom of the Rusty Nail', night: 'the backroom',
    buyIn: 10000, max: 1000, min: 5, gigScale: 6, priceScale: 10,
    games: ['scratch', 'vpoker', 'dice', 'race'],
    boss: { game: 'vpoker', name: 'Duke Dupree', min: 500, line: 'Duke Dupree, king of the backroom, challenges you to a video poker duel. His machine likes him.' },
    gigs: [['busk', 'Play the backroom piano', 'Piano bar'], ['squeegee', 'Squeegee windshields', 'Traffic light'], ['statue', 'Human statue', 'Plaza']],
    door: 'Bingo Night', doorLine: 'Bingo Night at St. Lucy\u2019s costs {buyIn} for a seat and a lucky dauber.',
    pal: { sky: '#f0b070', city: '#e8c090', walk: '#c2b19a', road: '#5a4a44', night: '#3a2418' },
    lose: ['BARFLY HANGS UP HAT, BECOMES REGULAR BARFLY', 'MAN WHO \u201CALMOST HAD IT\u201D NOW TENDS THE BAR HE LOST AT', 'BACKROOM DREAMS FIZZLE LIKE FLAT LAGER'],
  },
  {
    id: 'bingo', name: 'Bingo Night', venue: 'St. Lucy\u2019s church hall and the Lucky Lanes', night: 'the church hall',
    buyIn: 1e6, max: 1e5, min: 500, gigScale: 600, priceScale: 1000,
    games: ['bingo', 'lanes', 'scratch', 'vpoker'],
    boss: { game: 'bingo', name: 'Bingo Queen Bernadette', min: 20000, line: 'Bingo Queen Bernadette has won every Thursday since 1987. Her card gets a free space every 5 calls.' },
    gigs: [['petsit', 'Pet-sit for the clinic', 'Pet clinic'], ['cans', 'Church bottle drive', 'Church steps'], ['statue', 'Human statue at the fair', 'County fair']],
    door: 'Lucky\u2019s', doorLine: 'Lucky\u2019s wants {buyIn} to open a high-roller account. Harlan Pike will see you in.',
    pal: { sky: '#bde3d0', city: '#f0d4e0', walk: '#d9cfc0', road: '#6a6470', night: '#5a4a6a' },
    lose: ['MAN BANNED FROM BINGO, CLAIMS GRANDMAS WERE \u201CORGANISED\u201D', 'LOCAL MAN NOW BINGO CALLER, SNEEZES INTO MICROPHONE', 'CHURCH HALL HUSTLER RETIRES TO SELL RAFFLE TICKETS'],
  },
  {
    id: 'luckys', name: 'Lucky\u2019s', venue: 'Lucky\u2019s Casino', night: 'Lucky\u2019s',
    buyIn: 1e8, max: 1e7, min: 50000, gigScale: 6e4, priceScale: 1e5,
    games: ['slots', 'blackjack', 'roulette', 'craps', 'arcade'],
    boss: { game: 'blackjack', name: 'The Countess', min: 2e6, line: 'The Countess plays blackjack in opera gloves. Every third hand, one of your cards is not the card you were dealt.' },
    gigs: [['cans', 'Chip runner', 'Casino floor'], ['squeegee', 'Limo detailing', 'Valet stand'], ['busk', 'Lounge singer', 'Piano lounge']],
    door: 'The Riverboat', doorLine: 'A seat on the Belle of the Bayou costs {buyIn}. The captain doesn\u2019t take checks.',
    pal: { sky: '#e07070', city: '#f0a0a0', walk: '#d0b8a8', road: '#4a2a2a', night: '#4a1420' },
    lose: ['HIGH ROLLER\u2019S LUCK RUNS OUT AT LUCKY\u2019S', 'MAN NOW WORKS LUCKY\u2019S BUFFET, GUARDS THE SHRIMP', 'FORMER WHALE SPOTTED RETURNING SHOPPING CARTS'],
  },
  {
    id: 'river', name: 'The Riverboat', venue: 'The Belle of the Bayou', night: 'the riverboat',
    buyIn: 1e10, max: 1e9, min: 5e6, gigScale: 6e6, priceScale: 1e7,
    games: ['poker', 'frogs', 'blackjack', 'craps', 'dumbwaiter'],
    boss: { game: 'poker', name: 'Captain Paddlewheel', min: 2e8, line: 'Captain Paddlewheel has the best poker face on the river. He has no tells at all.' },
    gigs: [['cans', 'Dive for coins', 'The levee'], ['count', 'Count seagulls for the captain', 'The dock'], ['busk', 'Riverboat jazz band', 'Bandstand']],
    door: 'The Strip', doorLine: 'A suite at the Strip costs {buyIn} a night. Mister Spin is expecting you.',
    pal: { sky: '#7fc8c0', city: '#a8dcd4', walk: '#b8a890', road: '#3a5a58', night: '#123a40' },
    lose: ['MAN THROWN OFF RIVERBOAT, SWIMS HOME', 'RIVERBOAT GAMBLER NOW GIVES PADDLEWHEEL TOURS', 'BAYOU BUST: \u201CTHE FROGS WERE IN ON IT\u201D'],
  },
  {
    id: 'strip', name: 'The Strip', venue: 'The Strip', night: 'the Strip',
    buyIn: 1e12, max: 1e11, min: 5e8, gigScale: 6e8, priceScale: 1e9,
    games: ['wheel', 'pachinko', 'keno', 'creatures', 'roulette', 'slots'],
    boss: { game: 'wheel', name: 'Mister Spin', min: 2e10, line: 'Mister Spin decides where the Big Wheel starts. He has never lost a spin he cared about.' },
    gigs: [['count', 'Count flamingos at the resort', 'Resort pool'], ['squeegee', 'Wash supercars', 'Supercar lot'], ['statue', 'Living art installation', 'Art gallery']],
    door: 'The Riviera', doorLine: 'The yacht casino on the Riviera asks for {buyIn} just to come aboard.',
    pal: { sky: '#3a1a5a', city: '#ff5ab0', walk: '#5a4a6a', road: '#1a1028', night: '#1a0a2a' },
    lose: ['STRIP DREAMER NOW WEARS A GIANT FOAM DIE FOR TIPS', 'LIGHTS GO OUT ON LOCAL MAN\u2019S BIG SHOT', 'MAN LOSES FORTUNE TO WHEEL, BLAMES WHEEL'],
  },
  {
    id: 'riviera', name: 'The Riviera', venue: 'The yacht casino', night: 'the yacht',
    buyIn: 1e13, max: 1e12, min: 5e9, gigScale: 6e9, priceScale: 1e10,
    games: ['baccarat', 'private', 'blackjack', 'roulette', 'poker'],
    boss: { game: 'baccarat', name: 'VP Glimmerstone', min: 2e11, line: 'VP Glimmerstone makes you sign an NDA before every hand. You won\u2019t know what a win pays until it\u2019s settled.' },
    gigs: [['cans', 'Pick up dropped diamonds', 'Yacht party'], ['petsit', 'Pet-sit Duchess for Mr. Vance', 'Mr. Vance\u2019s villa'], ['busk', 'Serenade billionaires', 'Marina']],
    door: 'The Island', doorLine: 'Thaddeus Vault will see you on his island. The ferry costs {buyIn}. He insists.',
    pal: { sky: '#bfe8ff', city: '#f4f0e0', walk: '#e8dcc0', road: '#c9a85a', night: '#0e2a48' },
    lose: ['MAN COMES WITHIN ONE CHAPTER OF RICHEST MAN, SETTLES FOR SECOND YACHT', 'RIVIERA HIGH ROLLER SELLS YACHT, BUYS BOX', 'SO CLOSE: VAULT SENDS FRUIT BASKET'],
  },
];
export const ISLAND = { name: 'The Island', vaultFortune: 5e13 };

// Wacky bets Odd Todd offers in each chapter (see scenes/bets.js and the four classics in places.js)
export const TODD_POOL = [
  ['raindrop', 'toast', 'crab', 'burp', 'pigeondefense', 'roach'],
  ['raindrop', 'toast', 'crab', 'burp', 'socks', 'spotfake', 'hotdog', 'goldfish'],
  ['gradeguess', 'bestinshow', 'socks', 'balloon', 'hotdog', 'duckpond', 'mime'],
  ['highscore', 'spotfake', 'goldfish', 'mime', 'burp', 'balloon', 'duckpond'],
  ['duckpond', 'mime', 'roach', 'goldfish', 'toast', 'gradeguess'],
  ['waiter', 'socks', 'mime', 'balloon', 'bestinshow', 'goldfish'],
  ['elevator', 'waiter', 'dog', 'mime', 'raindrop', 'gradeguess'],
];

export const GAMES = {
  shell: { name: 'Shell game', hours: 1 },
  dice: { name: 'Alley dice', hours: 1 },
  race: { name: 'Pigeon races', hours: 2 },
  scratch: { name: 'Scratch-offs', hours: 1 },
  vpoker: { name: 'Video poker', hours: 1 },
  bingo: { name: 'Bingo', hours: 2 },
  lanes: { name: 'Lucky Lanes', hours: 1 },
  slots: { name: 'Slots', hours: 1 },
  blackjack: { name: 'Blackjack', hours: 1 },
  roulette: { name: 'Roulette', hours: 1 },
  craps: { name: 'Craps', hours: 1 },
  arcade: { name: 'High Score Watch', hours: 1 },
  poker: { name: 'Heads-up poker', hours: 2 },
  frogs: { name: 'Frog races', hours: 2 },
  dumbwaiter: { name: 'Dumbwaiter Drop', hours: 1 },
  wheel: { name: 'Big Wheel', hours: 1 },
  pachinko: { name: 'Pachinko', hours: 1 },
  keno: { name: 'Keno', hours: 2 },
  creatures: { name: 'Creature races', hours: 2 },
  baccarat: { name: 'Baccarat', hours: 1 },
  private: { name: 'Private tables', hours: 2 },
};

/* ---------- characters ---------- */
export const CHARS = {
  benny: { name: 'Benny', relics: ['sock'], quirk: 'A regular broke guy with a beanie. No quirks.', look: {} },
  pete: { name: 'Pigeon Pete', relics: ['pigeon'], quirk: 'Pigeons are on his side: his Pigeon Friend works twice as often, and races are posted at fair odds.', look: { coat: '#6f7380', hat: 'cap', hatCol: '#8a8fa0', beard: null, mustache: '#7a7a7a' }, unlock: 'Reach Chapter 2', test: m => m.bestCh >= 1 },
  magician: { name: 'The Retired Magician', relics: ['sleeve'], quirk: 'Cheats fumble 5% less and he starts with a sleight of hand, but gigs pay half. He\u2019s a terrible employee.', look: { coat: '#3a2a6a', hat: 'fedora', hatCol: '#1a1430', beard: null, mustache: '#1a1430' }, unlock: 'Get away with 25 cheats (all runs)', test: m => m.cheats >= 25 },
  mae: { name: 'Grandma Mae', relics: ['dauber'], quirk: 'Bingo pays 5:2 (not 2:1) and slots are kinder to her. She won\u2019t play poker. It\u2019s rude.', look: { coat: '#8a6aa0', hat: 'bun', hair: '#d8d8d8', beard: null, skin: '#f0c8a8' }, unlock: 'Reach Chapter 3', test: m => m.bestCh >= 2 },
  broker: { name: 'The Ex-Stockbroker', relics: ['sock'], cash: 500, quirk: 'Starts with $5 and a $15 loan from Knuckles due on day 4. Loans cost him half the interest.', look: { coat: '#2c2c3a', hat: null, hair: '#3a2a1a', beard: null, glasses: true }, unlock: 'Reach Chapter 4', test: m => m.bestCh >= 3 },
  math: { name: 'The Mathematician', relics: ['form'], quirk: 'Sees the real odds everywhere, but can\u2019t use Cursed relics.', look: { coat: '#4a6a4a', hat: null, hair: '#6a4a2a', beard: null, glasses: true }, unlock: 'Win 150 bets (all runs)', test: m => m.betsWon >= 150 },
  lou: { name: 'Lou', relics: ['grail'], quirk: 'Ran a card shop until it closed. His one slabbed card might be worth a fortune\u2026 if it\u2019s real.', look: { coat: '#a85a3a', hat: 'cap', hatCol: '#2a4a8a', beard: '#8a8a8a' }, unlock: 'Reach Chapter 5', test: m => m.bestCh >= 4 },
  commander: { name: 'The Commander', relics: ['tesla'], quirk: 'A retired arcade champion. Bets build up: the same bet again at the same table pays 5% more each time.', look: { coat: '#1a3a5a', hat: 'cap', hatCol: '#00d0ff', beard: null, mustache: '#5a3a22' }, unlock: 'Reach Chapter 6', test: m => m.bestCh >= 5 },
};

/* ---------- Rock Bottom: harder runs after your first win ---------- */
export const ROCK = [
  'Normal',
  'Rock Bottom 1: buy-ins cost 25% more',
  'Rock Bottom 2: plus 4 days per chapter instead of 5',
  'Rock Bottom 3: plus sharper watchers',
  'Rock Bottom 4: plus Knuckles charges 20% a day',
  'Rock Bottom 5: plus you start with empty pockets',
];
