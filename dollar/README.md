# Bottom Dollar

A gambling roguelike in a paper cutout style. You start in a cardboard box with $0. Do
silly gigs for pocket change, gamble it, cheat when nobody's looking, and climb from the
alley behind Lucky's to Thaddeus Vault's private island, to become the richest man alive.

- Play in a browser: https://quinn1005.github.io/Roguelike-App/bottom-dollar/
- Design doc: [`docs/bottom-dollar/DESIGN.md`](../docs/bottom-dollar/DESIGN.md)
- Look tests: [`docs/bottom-dollar/look-tests.html`](../docs/bottom-dollar/look-tests.html)

## The run

Seven chapters of five days each, then the Island. Each chapter ends with a buy-in: pay it
on the last night to move up, or the run is over. Each buy-in is about a hundred times the
last one.

| # | Chapter | Where you gamble | Buy-in | Games | Boss (last night) |
|---|---------|------------------|--------|-------|-------------------|
| 1 | The Gutter | the alley behind Lucky's | $10 | shell game, alley dice, pigeon races | Three-Shell Shelly |
| 2 | The Backroom | the Rusty Nail's backroom | $100 | scratch-offs, video poker, dice, races | Duke Dupree |
| 3 | Bingo Night | St. Lucy's hall and the Lucky Lanes | $10K | bingo, bowling bets, scratch-offs, video poker | Bingo Queen Bernadette |
| 4 | Lucky's | Lucky's Casino | $1M | slots, blackjack, roulette, craps, High Score Watch | The Countess |
| 5 | The Riverboat | the Belle of the Bayou | $100M | poker, frog races, blackjack, craps, the Dumbwaiter Drop | Captain Paddlewheel |
| 6 | The Strip | the Strip | $10B | the Big Wheel, pachinko, keno, creature races, roulette, slots | Mister Spin |
| 7 | The Riviera | the yacht casino | $100B | baccarat, the private tables, blackjack, roulette, poker | VP Glimmerstone |
| ★ | The Island | Thaddeus Vault's beach | all of it | three rounds from his favourite games: win two | Thaddeus Vault |

Gig pay and shop prices scale with each chapter, so washing dishes at the Riviera pays
like a real job does there.

## A day

1. **Morning paper.** Headlines, today's omen, tonight's house rule, and Odd Todd's slow
   bets: rain tomorrow, the mayoral race (a dog is running), Tobi's egg at the bus stop,
   and whether Thaddeus Vault buys the moon.
2. **The street: pick 2 stops.** Gigs (collect cans, count pigeons, busk, squeegee
   windscreens, be a human statue, pet-sit, wash dishes), Gus's pawn shop, the Last Stop
   Diner food truck, Odd Todd's wacky bets, and from Chapter 2 Knuckles McGee (loans with
   daily interest: miss two payments and you leave in a barrel) and Madame Zola (pick
   tomorrow's omen).
3. **Night at the venue.** Every game has a cheat. On the last night the chapter boss is
   waiting, with a relic for whoever beats them. From Lucky's on, Harlan Pike takes bribes
   to forget your Heat.
4. **Sleep.** Box, shelter, motel, and later a penthouse. Heat cools overnight.

## Cheating and Heat

Every game has a cheat: peek under a shell, jiggle the video poker machine, past-post at
roulette, set the dice at craps, mark the deck, edge-sort the baccarat shoe, grease the
dumbwaiter pulley. You **hold** the cheat while no watcher is looking.

Cheating is a risk you manage, never a skill you master:

- watchers and cameras look around at random, with no rhythm to learn;
- their warning before turning varies, sometimes they fake it, and sometimes they look
  with no warning at all;
- every cheat can fumble, and that chance never goes below 5%;
- even a clean cheat adds a little Heat, and the more Heat you have, the sharper and
  faster the watchers get;
- some bosses cheat back: Duke's machine redraws, the Countess swaps your cards, Mister
  Spin rigs the wheel.

## Wacky bets

Odd Todd will take a bet on anything: raindrop races, toast drops, a crab at
rock-paper-scissors, the Big Burp, pigeons defending a bread fort, roach races, the sock
in the dryer, spot-the-fake, a hot dog eating contest, a goldfish's choice, a balloon
popping, a mime's invisible box, a waiter's champagne tower, a billionaire's elevator. On
the Riviera, Mr. Vance and friends bet table stakes on yacht duck regattas, polo goats,
the closing bell and whether Duchess the Static Cat zaps him.

## Pocket junk, characters and progress

- **52 relics** in four rarities (trash, pawned, heirloom, cursed), from the Lucky Sock to
  the Void Shard.
- **8 characters**: Benny, Pigeon Pete, the Retired Magician, Grandma Mae, the
  Ex-Stockbroker, the Mathematician, Lou and the Commander, each unlocked by how far or
  how well you play.
- **Rock Bottom 1–5**: harder runs unlocked by winning.
- **The Scrapbook** collects 34 hidden references to Neon Bastion, Last Stop Diner, Mint
  Condition and Pixel Pet Clinic. Find one from each game in a single run and some old
  friends turn up on the Island.
- **The Hall of Headlines** keeps the front page from every run.

## Tech

Plain HTML5 canvas and JavaScript modules, no build step. The stage is a fixed 960x540
landscape view scaled to fit; the art is drawn in code as torn paper shapes with hard
shadows. Music and sound effects are synthesised with Web Audio: no audio files. Your run saves in local storage
after every stop; unlocks and the scrapbook are kept separately.

- `www/js/core.js`: stage, scenes, input and the main loop
- `www/js/audio.js`: sound effects and the music sequencer, with a song per venue
- `www/js/fx.js`, `juice.js`: particles, shake, flashes and win banners, and when to use them
- `www/js/paper.js`, `art2.js`: the paper cutout drawing kit, characters, cards, chips,
  creatures and slot symbols
- `www/js/chapters.js`: chapters, bosses, characters, Rock Bottom
- `www/js/state.js`: the run, relics, omens, days, loans and saving
- `www/js/meta.js`: unlocks, the scrapbook and the hall of headlines
- `www/js/casino.js`: watchers, cheats, Heat, bets and payouts
- `www/js/table.js`, `venues.js`: the shared game table layout and venue backgrounds
- `www/js/scenes/`: title, street, gigs, places, bets, each venue's games, the island

To play locally, serve `dollar/www` with any static server (for example
`python3 -m http.server` inside it) and open it in a browser.

The Android build (`.github/workflows/build-dollar-apk.yml`) is landscape-only and is
released as `dollar-v<version>`.

Fonts: Chewy and Nunito, under the SIL Open Font License (`www/fonts/OFL-LICENSE.txt`).
