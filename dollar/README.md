# Bottom Dollar

A gambling roguelike in a paper cutout style. You start in a cardboard box with $0. Do
silly gigs for pocket change, gamble it in the alley behind Lucky's, cheat when nobody's
looking, and climb your way toward becoming the richest man alive.

This is the **Chapter 1 prototype: the Gutter.** You have 5 days to raise the $10 cover
charge at Lucky's front door.

- Play in a browser: https://quinn1005.github.io/Roguelike-App/bottom-dollar/
- Design doc: [`docs/bottom-dollar/DESIGN.md`](../docs/bottom-dollar/DESIGN.md)
- Look tests: [`docs/bottom-dollar/look-tests.html`](../docs/bottom-dollar/look-tests.html)

## A day

1. **Morning paper.** Headlines about last night, today's omen (windy, full moon, payday,
   a cop on the beat...), tonight's house rule, and Odd Todd's slow bets: rain tomorrow,
   the mayoral race (a dog is running) and whether the richest man alive buys the moon.
2. **The street: pick 2 stops.**
   - Gigs (cost energy): collect cans before the pigeons do, count pigeons for the city,
     busk on a tin can. Some spots are closed; one may be hot (+50% pay).
   - Pawn shop: buy and sell pocket junk (relics) from Gus.
   - Last Stop Diner food truck: hot dogs, Fortune Mints, dishes to wash, and Meatball
     the cat, who bites.
   - Odd Todd: raindrop races, toast drops, rock-paper-scissors against a crab, and the
     Big Burp.
   - Sometimes a stranger: a trench coat full of cursed junk, a lost wallet, a street
     magician and others.
3. **Night in the alley (10 hours).** Shell game, alley dice, pigeon races. On night 5,
   Three-Shell Shelly plays with four shells.
4. **Sleep**: your box, the shelter or the Starlite Motel. Heat cools overnight.

## Cheating and Heat

Every alley game has a cheat: peek under a shell, slip in loaded dice, toss breadcrumbs
in front of the leading pigeon. You **hold** the cheat while no watcher is looking.

Cheating is a risk you manage, never a skill you master:

- watchers look around at random, with no rhythm to learn;
- their warning before turning varies, sometimes they fake it, and sometimes they look
  with no warning at all;
- every cheat can fumble, and that chance never goes below 5%;
- even a clean cheat adds a little Heat, and the more Heat you have, the sharper and
  faster the watchers get.

Get caught and you lose the bet and gain a lot of Heat. At 75 Heat you're escorted out
for the night; at 100 you're banned for the next night too.

## Pocket junk

20 relics in four rarities: trash, pawned, heirloom and cursed. Examples: Lucky Sock (+1
hour each night), Rabbit's Foot (first loss each night refunded), X-Ray Specs (see
through one shell a night), Loaded Dice, Fake Moustache (half Heat), Butterfingers
Gloves (hide your first fumble), and cursed things like the Void Shard (wins pay 50%
more, but every fifth bet doubles itself).

## Tech

Plain HTML5 canvas and JavaScript modules, no build step. The stage is a fixed 960x540
landscape view scaled to fit; the art is drawn in code as torn paper shapes with hard
shadows. Sound effects are synthesised with Web Audio. Your run saves in local storage
after every stop.

- `www/js/core.js`: stage, scenes, input, sound
- `www/js/paper.js`: the paper cutout drawing kit and characters
- `www/js/state.js`: the run, relics, omens, days and saving
- `www/js/casino.js`: watchers, cheats, Heat, bets and payouts
- `www/js/scenes/`: title and street, gigs, places, the alley games, night

To play locally, serve `dollar/www` with any static server (for example
`python3 -m http.server` inside it) and open it in a browser.

The Android build (`.github/workflows/build-dollar-apk.yml`) is landscape-only and is
released as `dollar-v<version>`.

Fonts: Chewy and Nunito, under the SIL Open Font License (`www/fonts/OFL-LICENSE.txt`).
