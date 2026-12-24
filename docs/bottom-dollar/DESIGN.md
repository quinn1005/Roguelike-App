# Bottom Dollar: design brainstorm (v0.3)

A gambling roguelike. You start in a cardboard box with $0.00. You do silly odd jobs for
pocket change, take it to the casino, and try to climb from **#8,104,221,993** to **#1 richest
person in the world**. Runs are long: about 60–90 minutes, saved at the start of every
day. Most runs end in a funny newspaper headline about how you failed.

**Look:** paper cutout (look test G). Torn construction-paper shapes, drop shadows,
choppy 12 fps stop-motion on the street. Casino games animate smoothly so they never feel laggy.

**Tone:** silly, not sad. The world is absurd and nobody is cruel to you. The rich are the joke.

**Pillars**
1. **Turn the house edge around.** Every casino game starts out stacked against you. Your
   relics slowly bend the odds until *you* are the house. That climb is the whole fantasy.
2. **Every bet is a decision.** How much to bet, when to walk away, and whether to cheat
   always matter.
3. **No two runs alike.** Characters, relics, house rules and boss gamblers change how you win.
4. **Cheating is half the game.** Every casino game has a way to cheat, and Heat is the
   price. Playing it straight is possible, but cheating with style is faster.
5. **Everything is a bet.** Beyond the casino tables, there are wacky bets on almost anything in town.

### Build status (v0.2.0)
All seven chapters, every casino game with its cheat, a boss per chapter and the Island are
playable. Knuckles McGee, Madame Zola, Harlan Pike, 8 characters, Rock Bottom 1–5, the
Scrapbook and the Hall of Headlines are in. What got built differs from this brainstorm in
places: the game list per chapter is in `dollar/README.md`, which is kept up to date.

### Decisions so far
| Question | Answer |
|---|---|
| Run length | Long: 60–90 minutes, with a save each morning |
| Skill vs luck | Varies by game. Some are pure luck; some take a lot of skill but still have plenty of luck (rated per game in §8) |
| Cheating and Heat | **Core mechanic** (§6) |
| Buy-in deadlines | Keep |
| Casino games | Keep all of them, plus wacky bets (§9) |
| References | All through the game, from tiny hidden ones to big obvious ones, to all four other games (§10) |
| Cheats | Never fully masterable: skill improves your odds a lot, but no cheat is ever guaranteed (§6) |
| Orientation | Landscape, like the other games |

---

## 1. The run at a glance

```
Pick a character ─▶ Chapter 1: The Gutter ─▶ … ─▶ Chapter 7: The Riviera ─▶ The Island (final boss)
                       │
                       ├─ Each chapter = 4–5 days on a branching city map
                       ├─ Each day:  Morning paper ─▶ 2 day stops ─▶ Casino night ─▶ Sleep
                       └─ Chapter end: Boss table + Buy-in to the next tier
```

### The ladder (chapters)

Money has to grow by about 12 orders of magnitude, so each chapter is its own world with its own
table limits. **Table maximums** stop you from betting everything at once. You only get bigger
bets by paying the **buy-in** to the next venue.

| # | Chapter | Venue | Cash range | Buy-in to leave | New games |
|---|---|---|---|---|---|
| 1 | The Gutter | Alleys, park, bus stop | 0¢ → $10 | $10 (cover charge and a clean shirt for the bar) | Shell game, Alley dice, Pigeon races |
| 2 | The Backroom | Dive bar backroom | $1 → $100 | $100 | Scratch-offs, Video poker |
| 3 | Bingo Night | Church hall & bowling alley | $100 → $10K | $10K | Bingo, Lucky Lanes (bowling bets) |
| 4 | Lucky's | Small-town casino | $10K → $1M | $1M | Slots, Blackjack, Roulette, Craps |
| 5 | The Riverboat | Paddle steamer | $1M → $100M | $100M | Heads-up poker, Frog races |
| 6 | The Strip | Desert mega-resort | $100M → $10B | $10B | Big Wheel, Pachinko, Keno |
| 7 | The Riviera | Yacht casino | $10B → $100B | $100B | Baccarat, Private tables |
| ★ | The Island | Thaddeus Vault's private island | — | — | **Final boss:** the richest man alive |

Each chapter gets its own paper palette: brown cardboard, then dive-bar orange,
church-hall pastels, casino red, riverboat teal, neon pink, Riviera white and gold, and
finally the island.

At 4–5 days a chapter, a full run is about 30 days. That's about 60–90 minutes, and the
deadlines leave room for a bad night or two.

### How a run ends

- **You win** by beating Thaddeus Vault at his own table. You take his fortune and become #1.
- **You lose** if you miss a chapter's buy-in deadline. You "give up and get a real job", and the
  ending headline depends on where you stopped: *"LOCAL MAN NOW ASSISTANT MANAGER AT
  MATTRESS KING"*.
- **You lose** if the loan shark collects twice and you can't pay. The headline might be
  *"MAN SEEN LEAVING TOWN IN A BARREL"*.
- Going broke **doesn't** end the run. You're back in the box, back to gigs, and the clock is ticking.

The end screen is the **front page of The Daily Gamble** (the newspaper from look test D,
redrawn in paper cutout). It shows a headline, your peak net worth, your best and worst
bets, your biggest cheat, and the relics you had.

---

## 2. A day

1. **Morning paper.** The day's **omens**, **house rules** and **wacky bets** (§9):
   "Mercury in retrograde: dice roll low", "Lucky's: blackjack pays 2:1 tonight". This is where you plan.
2. **Day stops (2).** You move along the chapter's branching city map. Stop types:
   - **Gig:** a 20–40 second mini-game that pays a little cash, and sometimes a relic or consumable.
   - **Pawn shop:** buy and sell relics. Stock rerolls daily.
   - **Street event:** a weird stranger, a choice and a consequence.
   - **Food truck:** restores energy, and later sells buff meals.
   - **Bookie:** wacky bets (§9).
   - **Loan shark:** borrow money (§7).
   - **Fortune teller:** pay to see or change tomorrow's omens.
3. **Casino night.** You get **10 hours** on the clock. Each hand, spin or roll costs 1 hour,
   and slow games (poker, races, bingo) cost 2. Leave whenever you like. Relics and coffee
   can add hours. Limited time stops you from grinding a winning game forever.
4. **Sleep.** Pick where you sleep. This is a money sink that gives a buff:

| Spot | Cost | Effect |
|---|---|---|
| Park bench | free | −2 energy, 10% chance a pigeon steals a coin |
| Cardboard box | free | Normal sleep (your home, which you can decorate between runs) |
| Shelter | 5% of cash | Full energy, hear a rumour (reveals a map stop) |
| Motel | 20% of cash | Full energy, +1 casino hour tomorrow, −5 Heat everywhere |
| Penthouse (ch. 5+) | 40% of cash | Full energy, +2 hours, a random comp item |

**Energy** (5 pips) is spent on gigs and some events. At 0 you can still gamble, but no gigs.

---

## 3. Gigs (the odd jobs)

Short, silly mini-games. They matter most early on. In later chapters they turn into
"business ventures" with the same controls and much bigger numbers, and they also start
dropping relics.

| Gig | Mini-game | Pays | Can drop |
|---|---|---|---|
| Collect cans | Tap cans before the pigeons get them | 5¢ each | Bottle cap (relic) |
| Walk rich people's dogs | Keep three leashes untangled while dogs pull | 10¢ per dog | Dog hair (relic) |
| Spin the mattress sign | Rhythm taps; faster spins earn tips | 30¢/hr | |
| Busk on a tin can | Simple rhythm game; the crowd grows with combos | tips | Harmonica |
| Count pigeons for the city | Count the flock before it scatters; close counts pay | 3¢ per 100 | Pigeon friend |
| Human statue | Hold still while tourists poke you (resist the tickle meter) | coins in hat | |
| Stand in line for a rich guy | Keep your place in a queue as people try to cut in | $2 | VIP wristband |
| Fake mourner | Cry on cue at a funeral (timing), don't laugh | $5 | Black umbrella |
| Mattress tester | Lie still and rate comfort (a guessing game) | $3 | Memory foam |
| Golf ball diving | Fish balls out of a pond; avoid the gators | 25¢/ball | Lucky golf ball |
| Return shopping carts | Steer a growing train of carts round corners | 5¢/cart | |
| Squeegee windshields | Clean before the light turns green | 5¢/car | |
| Pet-sit for the clinic | Calm a crackling Static Cat without getting zapped (§10) | $4 | Static fur |
| Wash dishes at the diner | Scrub a stack against the clock; Meatball steals a plate (§10) | $3 | Fortune Mint |

**Later chapters (ventures):** Lemonade empire, Pitch to investors, Buy a racehorse,
Sell a "revolutionary" app, Host a yacht party. Same controls, bigger numbers.

---

## 4. Relics: "Pocket Junk"

Relics are odd objects you keep in your **coat pockets**. The coat *is* the inventory
screen: a paper cutout coat with pocket slots. You start with **4 pockets**. Better
coats (pawn shop, bosses) add more.

**Rarity** (shown by the paper they're cut from):
- **Trash** (newsprint): common, small effects
- **Pawned** (brown kraft): uncommon
- **Heirloom** (gold foil): rare, changes how you play
- **Cursed** (black paper): strong but with a real downside

**Tags** decide synergies: `Dice` `Cards` `Wheel` `Slots` `Races` `Street` `Cheat` `Pigeon` `Money` `Odd`.

### What relics can do (the effect toolkit)
- **Peek:** see hidden information (the dealer's card, the next reel).
- **Reroll / Nudge:** change a result after you see it.
- **Shift odds:** weight dice, add your own roulette pocket, put extra 7s on a reel.
- **Pay more:** better payouts on certain results.
- **Insure:** get part of a losing bet back.
- **Streak:** wins in a row multiply.
- **Loser's luck:** losses fill a meter that pays out later.
- **Chain:** one result triggers another relic.
- **Economy:** interest, discounts, more gig pay.
- **Cheat support:** slower watchers, easier cheat mini-games, less Heat.

### Starter list

**Street & general**
| Relic | Rarity | Effect |
|---|---|---|
| Lucky Sock | Trash | +1 casino hour every night. It smells. |
| Bottle Cap Collection | Trash | Each gig pays +1¢ per bottle cap you've found this run |
| Pigeon Friend | Trash | 10% chance a lost bet's chip is "retrieved" by a pigeon |
| Grandma's Purse | Pawned | Interest: +2% of your cash each morning |
| Rabbit's Foot (Plastic) | Trash | First losing bet each night is refunded |
| Four-Leaf Lettuce | Trash | +5% win chance on your first bet each night. Close enough. |
| Expired Coupon | Trash | Pawn shop prices −15% |
| The Velvet Rope | Heirloom | Buy-ins cost 25% less |
| Self-Help Tape | Pawned | After 3 losses in a row, your next bet's payout ×3 |
| Credit Miner Piggy Bank | Pawned | Every night you don't gamble, it pays 5% of your cash (§10) |

**Cheat**
| Relic | Rarity | Effect |
|---|---|---|
| Fake Moustache | Pawned | Halves Heat gained tonight; casinos don't recognise you |
| Gum on the Lens | Trash | The eye in the sky is blind for your first 3 hands |
| Butterfingers Gloves | Trash | Your first fumbled cheat each night isn't noticed |
| Squeaky Shoes | Cursed | Cheat mini-games are much slower and easier… everyone hears you coming (+20% Heat) |
| Bribe Envelope | Pawned | The pit boss accepts bribes at half price |
| Pigeon Accomplice | Heirloom | A trained pigeon distracts one watcher per hand |

**Dice** (Alley dice, Craps)
| Relic | Rarity | Effect |
|---|---|---|
| Chewed Die | Trash | Your dice can never roll a 1 on the first roll |
| Grandpa's Loaded Die | Pawned | Choose one face; that face comes up twice as often. +Heat |
| Dice Bag | Pawned | **Dice building:** at pawn shops you can buy new faces for your dice |
| Snake Eyes Charm | Cursed | Snake eyes pays 30:1 for you… and doubles your losses on any other craps |
| Hot Hands | Heirloom | Each win in a row adds +1 to your next roll's total (choose to use it) |

**Cards** (Blackjack, Video poker, Poker, Baccarat)
| Relic | Rarity | Effect |
|---|---|---|
| Bent Corner | Trash | Once a night, see the dealer's hole card |
| Sleeve Ace | Pawned | Once a night, swap a card in your hand for an ace. Big Heat |
| Counting Pencil | Pawned | Shows the running count; true count shown as a little face |
| Dog-Eared Rulebook | Trash | Blackjack: you may surrender after hitting |
| Joker's Grin | Heirloom | Every 10th card dealt to you is wild |
| Mirror Shades | Cursed | Read opponents' tells perfectly in poker… you can't read your own cards' suits |
| Gemline Loupe | Heirloom | Spot marked cards and loaded dice; catch bosses cheating (§10) |

**Wheel** (Roulette, Big Wheel)
| Relic | Rarity | Effect |
|---|---|---|
| Lucky Number Tattoo | Trash | Pick a number at the start of the run; straight-up bets on it pay 40:1 |
| Extra Pocket | Pawned | Roulette wheels get a gold "00$" pocket that pays out ×5 everything on the table |
| Magnet Shoes | Pawned | Once a night, nudge the ball one pocket. +Heat |
| Grandma's Hymnbook | Heirloom | Red pays double on Sundays (every 7th day) |

**Slots**
| Relic | Rarity | Effect |
|---|---|---|
| Bubblegum | Trash | Hold one reel per spin |
| Reel Sticker Sheet | Pawned | **Reel building:** add stickers (symbols) to your personal slot reels |
| Penny Jar | Trash | Every losing spin adds 1¢ to a jar; the jar pays ×10 on a jackpot |
| Wet Wrench | Cursed | Kick the machine: random result, small chance of a mega jackpot, guaranteed Heat |

**Races** (Pigeon, Frog, Creature)
| Relic | Rarity | Effect |
|---|---|---|
| Birdseed | Trash | Your pigeon pick starts a nose ahead |
| Stopwatch | Pawned | See each racer's real speed before betting |
| Racing Form | Trash | Odds shown are always honest (bookies normally fib) |
| Whistle | Heirloom | Once a race, make one racer stop and look around |

**Odd** (wacky bets, §9)
| Relic | Rarity | Effect |
|---|---|---|
| Weather Rock | Trash | Shows tomorrow's weather, so weather bets are easier |
| Nosy Neighbour's Binoculars | Pawned | See one hidden detail of a wacky bet (the contestant's form, a pigeon's mood) |
| Void Shard | Cursed | Every 10th bet is a forced "boss wave": all-in at ×5 payout (§10) |

### Build examples (to aim for)
- **The Card Counter:** Counting Pencil + Bent Corner + Dog-Eared Rulebook. Blackjack becomes a winning game.
- **Dice Smith:** Dice Bag + Chewed Die + Hot Hands. Your custom dice are your deck.
- **Pigeon King:** Pigeon Friend + Birdseed + Pigeon Accomplice. Pigeons follow you everywhere and pay off.
- **The Grifter:** Sleeve Ace + Magnet Shoes + Fake Moustache + Gum on the Lens. Huge wins, constant Heat management.
- **The Martyr:** Self-Help Tape + Penny Jar + Rabbit's Foot. Losing becomes a resource.
- **Compound Interest:** Grandma's Purse + Credit Miner Piggy Bank + motel sleeps. Do less, sleep well, let money grow.
- **The Oddball:** Weather Rock + Binoculars + bookie relics. Ignore the casino and bet on the town.

### Consumables (one use, max 3 held)
Scratch-off tickets, fortune cookies (one-time small effect), free casino drinks (+1 hour,
but the screen wobbles), hot dogs (energy), a borrowed suit (skip one bouncer check),
Fortune Mints (cancel one losing bet, §10), Gross Goop (feed it to a stray cat for a random reward, §10).

---

## 5. Run variety

**Characters.** One unlocked at the start; the rest are earned over runs. Each has a starting relic and a quirk:

| Character | Starts with | Quirk |
|---|---|---|
| Benny (the default) | Lucky Sock | None. A regular broke guy with a beanie. |
| The Retired Magician | Sleeve Ace | Cheat mini-games are easier, but gigs pay half (he's a terrible employee) |
| Grandma Mae | Bingo dauber | Bingo and slots get better odds; can't play poker (it's "rude") |
| The Ex-Stockbroker | $50 and $500 of debt | Loans have half interest; starts on a deadline |
| Pigeon Pete | Pigeon Friend ×2 | Pigeons are on his side; races at better odds |
| The Mathematician | Counting Pencil | Sees exact odds everywhere; can't use Cursed relics |
| Lou | Grail in a Slab | Ran a card shop until it closed (§10). His one slabbed card is worth a fortune… if it's real |
| The Commander | Tesla Coil Keychain | A retired arcade champion. Bets placed before a round "build up": +5% payout for each round you leave them untouched (§10) |

**House rules** change per casino per night, announced in the morning paper:
"Blackjack pays 2:1", "Double-zero wheel tonight", "Happy hour: first 3 wins pay double",
"Slots running hot", "New pit boss: watchers are twice as alert", "No pigeons allowed" (Pete is sad).

**Omens** (daily, run-wide): "Full moon: all wheels spin twice", "Friday 13th: cursed
relics have no downside", "Heatwave: gigs cost double energy", "Fog: watchers see half as far".

**A random city map** each chapter, with different stops, events and shortcuts.

**Boss gamblers** at the end of each chapter, drawn from a pool so you meet different ones.
Every boss cheats in their own way, and a sharp eye can catch them at it.

| Boss | Where | Game | Their trick |
|---|---|---|---|
| Three-Shell Shelly | Gutter | Shell game | Shuffles faster every round and sometimes uses a 4th shell |
| Bingo Queen Bernadette | Bingo Night | Bingo | Her card gets a free space every 5 calls |
| The Countess | Lucky's | Blackjack | Every 3rd hand she swaps one of your cards |
| Captain Paddlewheel | Riverboat | Poker | Bluffs with a perfect poker face; only Mirror Shades see through it |
| Mister Spin | The Strip | Big Wheel | Chooses where the wheel starts; bet before he does |
| **Thaddeus Vault** | The Island | All of them | A gauntlet of 3 games he picks. He bets his whole fortune and has 3 relics of his own |

Beating a boss gives one of their relics or a coat upgrade, plus the buy-in money they lose.

---

## 6. Cheating and Heat (core)

Every casino game has at least one **cheat move**. Cheating is a skill check, not a
button: you do it while the **watchers** aren't looking.

### Watchers
Paper cutout heads around the table that turn and look at you:
- **The dealer:** looks at the table, glances up when you act.
- **The pit boss:** wanders. His route changes each night.
- **The eye in the sky:** a ceiling camera that sweeps back and forth.
- **Other players:** nosy grandmas, bored tourists and rival hustlers. They may snitch, or
  want a cut to keep quiet.

A cheat move is a short timing or dexterity mini-game (palm the card, swap the dice, slide
the chip). Doing it while nobody watches costs little Heat. Being seen costs a lot, and a
fumble is always noticed.

### Why cheating can never be mastered
Skill makes cheating much safer, but never safe. A great player gets caught less, not never.
- **No fixed rhythm.** Watchers look around at random. You can read their mood, not memorise a pattern.
- **Warnings vary.** A watcher usually starts to turn before looking at you, but the warning can
  be long or short. Sometimes it's a fake-out (they turn and look away again), and now and then
  a watcher glances with no warning at all.
- **Fumbles.** Every cheat move has a fumble chance that relics and practice lower but never
  remove. It never drops below 5%.
- **Clean cheats still cost.** Even an unseen cheat adds a little Heat, so you can't cheat every hand.
- **Heat feeds back.** The more Heat you have, the more often watchers look and the shorter their
  warnings get. Each cheat makes the next one riskier.

### Cheat moves by game
| Game | Cheat move | How it plays |
|---|---|---|
| Shell game | Lift a shell early | Flick a shell up for one frame while the hustler blinks |
| Alley dice | Swap in loaded dice | Drag your loaded pair in while the crowd watches a passing limo |
| Pigeon / frog / creature races | Toss breadcrumbs / spike the water with coffee | Aim a throw at your racer's lane |
| Scratch-offs | Hold the ticket to the light | Tilt to read through the foil before buying |
| Video poker | Jiggle the machine | Shake at the right moment to redraw one card |
| Bingo | Daub a number that wasn't called | The grandmas are the watchers, and they are vicious |
| Lucky Lanes | Grease the lane | Wipe oil onto one bowler's lane between frames |
| Slots | Coin on a string / kick it | Yank the string on the beat; kicking is loud |
| Blackjack | Count cards, mark cards, swap a card | Counting is "legal" but raises Heat slowly; marking and swapping are mini-games |
| Roulette | Past-posting | Slide a chip onto the winning number after the ball lands, before the dealer looks back |
| Craps | Controlled throw / dice slide | Release-timing mini-game |
| Heads-up poker | Marked deck, signals with an accomplice | Your accomplice can be a pigeon |
| Big Wheel | Brake with your foot | Hold, then release at the right segment |
| Pachinko | Tilt / magnet | Nudge the machine mid-drop |
| Keno | Bribe the caller | Costs money, no mini-game, big Heat if he talks |
| Baccarat | Edge sorting | Spot the tiny flaw on card backs (a find-the-difference) |
| Wacky bets | Varies | Fix the contest: trip a racer, swap the hot dogs, bribe the judge |

### Heat
Heat is tracked **per casino** (0–100) and shown as a paper thermometer.

| Heat | Level | What happens |
|---|---|---|
| 0–24 | Cool | Nothing |
| 25–49 | Watched | The pit boss hovers; watchers look more often |
| 50–74 | Suspicious | Table max halved for you; cheat moves get harder |
| 75–99 | Escorted | The bouncer walks you out for the night |
| 100 | Banned | Banned from that casino for the rest of the chapter; you may lose a Cheat relic |

**Cooling down:** Heat drops a little each day, and faster if you stay away. You can also
wear disguises (Fake Moustache, the borrowed suit), tip the dealer, lose a few hands on
purpose, sleep at a motel, or bribe the pit boss. The pit boss at Lucky's takes envelopes (§10).

### Notoriety (run-wide)
Every cheat you get away with adds **Notoriety**. It is both a reward and a danger:
- **Unlocks:** back-room games only hustlers know about, a crooked fence who buys Cheat
  relics at full price, and rival hustlers who offer team-ups.
- **Costs:** bosses know your face. With high Notoriety, every boss table starts with the
  boss already watching closely.
- **Bosses cheat too.** With a Gemline Loupe or a sharp eye you can catch them. Calling a
  cheat correctly wins you the pot; calling it wrongly costs you Heat.

---

## 7. Other risks

- **Loan shark (Knuckles McGee).** Borrow up to 10× your cash. Interest compounds every day.
  Miss the payment date and he takes something: a pocket, your best relic, or your shoes
  (−1 energy for the rest of the run). Miss twice and the run ends. A desperate move that
  can save a run right before a buy-in.
- **The deadline.** Each chapter's buy-in has to be paid by the last day. Your pace is
  always visible as a bar: *"You need $82 in 2 days."*

### Street events (examples)
- **A man in a trench coat** offers a relic for "just a little favour". You get a Cursed relic, or you refuse.
- **Lost wallet:** return it (get a reward, maybe a VIP wristband) or keep it (cash now, plus Heat at the next casino).
- **Pigeon convention:** feed them (−food) and gain a Pigeon Friend.
- **A street magician** challenges you to a card trick. Win and learn a trick (cheat mini-games get easier).
- **A rich guy drops a $100 bill** in Chapter 1, an absurd fortune. Chase it through a mini-game.
- **A fortune teller's apprentice** offers a cheap reading, but the omen might be wrong.
- **A rival hustler** offers to team up for one night: you split winnings and Heat.

---

## 8. Casino games

Each game takes 30–90 seconds. It has one or two real decisions, relic hooks, a cheat
move (§6), and a house edge that's visible but beatable.

**Skill vs luck** is rated per game, as you asked. *Luck* means the result is mostly out
of your hands, and your build and bet size are what matter. *Skill* means good play
clearly beats bad play, though luck still swings it.

| Game | Chapter | Luck | Skill | Where the skill is |
|---|---|---|---|---|
| Shell game | 1 | ●●○○○ | ●●●●○ | Following the pea; spotting the palm |
| Alley dice | 1 | ●●●●● | ○○○○○ | None at the table. Your dice build is the skill |
| Pigeon races | 1 | ●●●●○ | ●○○○○ | Reading the racing form |
| Scratch-offs | 2 | ●●●●● | ○○○○○ | Pure luck |
| Video poker | 2 | ●●●○○ | ●●●○○ | Which cards to hold |
| Bingo | 3 | ●●●○○ | ●●●○○ | Daubing fast across several cards |
| Lucky Lanes | 3 | ●●●●○ | ●●○○○ | Reading the bowlers |
| Slots | 4 | ●●●●● | ○○○○○ | Pure luck. Your reel build is the skill |
| Blackjack | 4 | ●●●○○ | ●●●●○ | Basic strategy, counting |
| Roulette | 4 | ●●●●● | ○○○○○ | Pure luck. Bet spread is the only choice |
| Craps | 4 | ●●●●○ | ●○○○○ | Choosing bets; your dice build |
| Heads-up poker | 5 | ●●○○○ | ●●●●● | Reading tells, bluffing, betting |
| Frog races | 5 | ●●●●○ | ●○○○○ | Reading the racing form |
| Big Wheel | 6 | ●●●●● | ○○○○○ | Pure luck |
| Pachinko | 6 | ●●●○○ | ●●●○○ | Launch strength and timing |
| Keno | 6 | ●●●●● | ○○○○○ | Pure luck |
| Baccarat | 7 | ●●●●● | ○○○○○ | Pure luck. Here the relics *are* the game |
| Private tables | 7 | varies | varies | Depends on the bet |

Even in pure-luck games, the cheat moves are always skill.

### Chapter 1: The Gutter
- **Shell game.** Watch the pea and pick a shell. The shuffle speeds up with higher bets.
  The hustler sometimes palms the pea (Peek relics catch him). *Pays 2:1.*
- **Alley dice.** Simplified craps: roll 2 dice. 7 or 11 wins, 2/3/12 loses, anything else becomes
  your "point", which you must roll again before a 7. **This is where your personal dice come
  from:** they stay with you all run, and later chapters let you change their faces.
- **Pigeon races.** Six pigeons, posted odds, and a 15-second race of chaos (they get distracted
  by bread). Bet win, place or show.

### Chapter 2: The Backroom
- **Scratch-offs.** Cheap tickets; scratch with your finger. Relics change the cards (more
  panels, see one cell first). Each chapter has its own themed tickets.
- **Video poker.** Five cards, hold some, redraw, and get paid by hand rank.

### Chapter 3: Bingo Night
- **Bingo.** Against a room of paper-cutout grandmas. Daub fast. You can buy extra cards
  (more chances, harder to track). The grandmas are aggressive.
- **Lucky Lanes.** Bet on a stranger's bowling frame: strike, spare or gutter. Some
  bowlers are good, some are drunk, and the paper says which.

### Chapter 4: Lucky's (the main casino)
- **Slots.** Three reels. **Your relics can modify the reels themselves** (stickers, holds,
  nudges). Spins can chain into bonus rounds. Lucky's has themed machines (§10).
- **Blackjack.** Classic 21: hit, stand, double, split. A visible shoe count.
- **Roulette.** Red/black, odd/even, dozens, numbers. Relics add pockets, change payouts, or nudge the ball.
- **Craps.** The grown-up version of alley dice. Your personal dice come with you.

### Chapter 5: The Riverboat
- **Heads-up poker.** Five-card draw against one character at a time. Each NPC has a
  personality and **tells** (paper puppet animations: a twitching moustache, a sweating
  forehead). Reading tells is the skill.
- **Frog races.** Like the pigeon races but with jumping, lily pads and the occasional heron.

### Chapter 6: The Strip
- **Big Wheel.** A giant upright wheel of money. Simple, loud, with huge payouts.
- **Pachinko.** Drop balls through pins (real physics). Tilting the machine is a cheat move.
- **Keno.** Pick up to 10 numbers and watch 20 be drawn. Long odds, enormous payouts.

### Chapter 7: The Riviera
- **Baccarat.** Bet on Player, Banker or Tie. Built for high-roller builds that have already bent the odds.
- **Private tables.** Rich NPCs offer side bets on anything (see §9).

### Shared rules
- **Table min and max** per chapter keep the pacing in check.
- **Results are always shown first, then relics trigger one at a time** with a little paper
  animation and a sound. Watching your build go off is the satisfying part.
- **Odds are always readable** (with a toggle to hide them for purists).

---

## 9. Wacky bets

The bookie, **Odd Todd** (a man in a trench coat lined with betting slips), takes bets on
anything happening in town. They show up three ways:

1. **Quick bets** at the bookie's stop: settled on the spot as a short, funny scene.
2. **Slow bets** in the morning paper: settled days later in the run, so you plan around them.
3. **Spot bets:** strangers challenge you mid-event ("Bet you $5 I can eat this whole thing").

Most have **odds that can be read** with the right relic or a sharp eye, and
**a way to fix them** (cheating counts here too, with Heat going to Odd Todd).

### Quick bets
| Bet | Scene | Skill angle |
|---|---|---|
| Raindrop race | Two raindrops race down the diner window. Pick one. | Bigger drops are faster… usually |
| Toast drop | Will the buttered toast land butter-side down? | Watch the spin |
| Pigeon vs statue | Which pigeon lands on the mayor's statue's head first? | Pigeon moods (Pete knows) |
| Cockroach derby | Shelter-floor roach race on a cardboard track | Read the form; one roach is clearly sick |
| Thumb war | Against a bodybuilder. You will lose. Bet on how long you last | A real mini-game |
| Staring contest | Against a pigeon. Pigeons never blink. Or do they? | Timing mini-game |
| Hot dog contest | How many hot dogs will Big Sal eat in 3 minutes? Bet over/under | His shirt size is a clue |
| Rock-paper-scissors | Best of 5 against a crab. The crab always plays scissors… | Until it doesn't |
| Squirrel crossing | Will the squirrel make it across the road? (It always does. Bet on *how*) | |
| Balloon pop | Which kid's balloon pops first at the park? | Look for the kid with the stick |
| Which elevator | At the Riviera: which of 6 gold elevators arrives first? | Listen for the ding |
| Musical chairs | Grandmas at Bingo Night play musical chairs. Pick the winner | Bernadette cheats |

### Slow bets (in the paper)
- **"Will it rain on Thursday?"** The Weather Rock helps.
- **"Will the pawn shop owner propose to the fortune teller?"** There are hints if you visit both.
- **"Which mayoral candidate wins?"** One is a dog. The dog is polling well.
- **"Will the Countess's yacht sink?"** You can make it more likely.
- **"How much will the giant pumpkin at the county fair weigh?"** Over/under.
- **"Will Thaddeus Vault buy the moon?"** A long shot that runs the whole run. If it hits, it pays ×1,000.

### Rich-people bets (chapters 6–7)
- **Bathtub yacht race:** billionaires race rubber ducks in a champagne fountain.
- **Waiter roulette:** will the waiter drop the tower of glasses?
- **Polo with goats.**
- **"Guess the weight of my dog":** a tiny dog in a diamond collar. It's heavier than it looks.

---

### Games and bets that reference your other games
These come as wacky bets, back-room games and casino attractions. The references section below lists where each one appears.

| Bet or game | Where | Nod to | How it plays |
|---|---|---|---|
| **Pigeon Defense** | Gutter (quick bet) | Neon Bastion | Pigeons march along a path towards a loaf of bread while a kid "defends" it with water pistols on boxes. Bet how many pigeons get through. Boss pigeon every 10th |
| **High Score Watch** | Lucky's arcade corner | Neon Bastion | A kid is going for the high score on the *Neon Bastion* cabinet. Bet over/under on his wave. You can "accidentally" bump his elbow |
| **The Big Burp** | Gutter storm drain | Last Stop Diner | Drop a coin down the storm drain (locals call it the Gullet). Bet whether it gets burped back up, and how far. Sometimes it comes back with interest |
| **Cook-off Critic** | Food truck (slow bet) | Last Stop Diner | Three drifters cook for a bored food critic. Bet which dish gets called "mid" |
| **Dumbwaiter Drop** | Riverboat | Last Stop Diner | The galley dumbwaiter goes down with a tray. Bet which floor it stops at, and whether the tray comes back with loot |
| **Grade Guess** | Bingo Night pop-up booth | Mint Condition | A Gemline grader grades a stranger's card. Bet over/under on the grade. Peek with a loupe to spot a crease |
| **Spot the Fake** | Pawn shop back room | Mint Condition | Three "identical" cards, one counterfeit. Bet on which. Tells are the real ones from Mint Condition (smeared print, wrong back, flat holo) |
| **Bidding War** | Riviera auction | Mint Condition | Two collectors fight over a slab. Bet on the final price band |
| **Best in Show** | Bingo Night county fair | Pixel Pet Clinic | Gloop, Pebblet, Static Cat, Fernling and Mothhound compete in a pet show. Bet on the winner; the judges have biases you can learn each run |
| **Static Sock Sweep** | Laundromat (quick bet) | Pixel Pet Clinic | A Static Cat rolls through a pile of laundry. Bet over/under on how many socks stick to it |
| **What's in the Egg?** | Bus stop (slow bet) | Pixel Pet Clinic | Tobi's egg hatches in a few days. Bet on the species |

### More wacky bets
- **Goldfish sumo:** two goldfish, one tiny ring of water.
- **Will the mime talk?** He never has. The odds are very generous.
- **Fortune cookie duel:** you and a stranger each open one; the best fortune (judged by the cook) wins.
- **Sneeze count:** over/under on how often the bingo caller sneezes tonight.
- **Parking meter roulette:** will the meter maid come round before the rich guy's meter runs out?
- **Duck pond derby:** ducks race for a thrown crust. One duck is clearly a decoy.

---

## 10. References to your other games

References run all through the game in three tiers. Every one works as a joke on its own,
so a player who has never seen the other games just sees something funny. Players who
know the games get more.

- **Obvious:** set pieces, playable things and named characters you can't miss.
- **Medium:** named relics, NPCs and items, with a nod in their description.
- **Hidden:** background details, one-frame gags, deep cuts. Some are 1-in-100-run surprises.

Found references go in a **Scrapbook** (meta progression, §11). Finding all the hidden ones
for a game unlocks a cosmetic for your cardboard box.

### Neon Bastion
| Tier | Reference |
|---|---|
| Obvious | **The *Neon Bastion* arcade cabinet** in the corner of Lucky's. A wacky bet: watch the attract-mode AI defend its core and bet which wave it falls on. Boss waves every 10 pay ×10 |
| Obvious | **The Commander** (playable): a retired arcade champion whose bets "build up" like towers |
| Obvious | **Pigeon Defense** and **High Score Watch** bets (§9) |
| Obvious | **Sector Slots** at Lucky's: a sci-fi slot machine whose symbols are the five bosses. Three Leviathans is the jackpot |
| Medium | **Void Shard** (Cursed relic): "Fell out of an arcade machine. Hums." Forces a boss-wave bet every 10th bet |
| Medium | **Credit Miner Piggy Bank** and **Tesla Coil Keychain** relics |
| Medium | Pigeon race names include Pulse, Cryo, Tesla and Railgun; Railgun is always the favourite |
| Hidden | Graffiti in the Gutter alley: **AUTO 3x** |
| Hidden | A kid at the bus stop plays a handheld with neon towers on its screen |
| Hidden | The Strip's light show cycles through neon palettes that change every 10 minutes, just like the sectors |

### Last Stop Diner
| Tier | Reference |
|---|---|
| Obvious | **The Last Stop Diner food truck** is the food stop on the city map, with Dolores' recipes on the menu |
| Obvious | **Meatball the cat** sits on the counter. Pet him: 50% he bites (−1 energy), 50% he drops a Fortune Mint |
| Obvious | **Wash dishes at the diner** gig |
| Obvious | **The Big Burp** storm drain bet, **Cook-off Critic** and **Dumbwaiter Drop** (§9) |
| Medium | **Fortune Mint** (consumable): cancel one losing bet. "Nobody really loses."; **Gross Goop** (consumable): feed it to a stray cat |
| Medium | **Raindrop race** wacky bet, on the diner's window ("Pit drizzle" on the menu board) |
| Medium | **Gullet Gold** slot machine; its jackpot sound is a burp |
| Medium | **VP Glimmerstone** at the Riviera's private tables: he casts NDAs on your bets (you can't see the payout until it's settled) |
| Medium | **The Rock Candy Colossus** (a crypto bro with diamond hands) offers a side bet: "will the market dip?" |
| Hidden | A cactus with a cracked phone sits on the pawn shop counter. It never speaks |
| Hidden | The dive bar's jukebox is haunted. Tip it and it plays you a ghostly omen |
| Hidden | The food truck's menu board lists "Comfort Burn" and "Emotional Support Butter" |

### Mint Condition
| Tier | Reference |
|---|---|
| Obvious | **Lou** (playable): the card-shop owner whose shop closed. Starts with **Grail in a Slab**, a slabbed card that might be fake |
| Obvious | **Mystery pack rips** (wacky bet): a sketchy dealer sells sealed packs of Neon Saints and Bloomlings. Tear the seam too fast and you crease the chase card. Some packs are resealed (check the weight) |
| Obvious | **The Daily Gamble's** headlines are bylined **June Okafor**, the reporter who never stopped chasing a story |
| Obvious | **Grade Guess**, **Spot the Fake** and **Bidding War** bets (§9) |
| Medium | **Gemline Loupe** (Heirloom relic): catches marked cards and loaded dice, so you can call out cheating bosses |
| Medium | **The pit boss at Lucky's is Harlan Pike.** He takes bribe envelopes, just like at Gemline |
| Medium | **Vince Carrow** sits at the Riverboat poker table. He deals from the bottom of the deck |
| Medium | **Mrs. Abernathy** is one of the Bingo Night grandmas. She only accepts "fair" bets |
| Medium | **Bloomlings Bonanza** slot machine |
| Hidden | 1 run in 500, a card in the Gutter trash is the **Ghost Print**. Selling it pays for chapter 1's buy-in outright |
| Hidden | A scratch-off ticket's fine print: "Graded 10 by Apex Grading" |
| Hidden | Thursday is trade night at the food truck: a stranger offers two face-down cards for one of yours |

### Pixel Pet Clinic
| Tier | Reference |
|---|---|
| Obvious | **Creature races** at the Strip: Gloop, Pebblet, Static Cat, Fernling and Mothhound race each other. The Gloop wobbles, the Static Cat zaps the others |
| Obvious | **Pet-sit for the clinic** gig: calm a Static Cat for Dr. Okafor |
| Obvious | **Gloop Drop** slot machine: the reels jiggle instead of spinning |
| Obvious | **Best in Show**, **Static Sock Sweep** and **What's in the Egg?** bets (§9) |
| Medium | **Mrs. Fenwick** asks you to plant-sit Basil. Wacky bet: "Will Basil survive the week?" (Don't water him every hour) |
| Medium | **PetCorp Loyalty Card** (Cursed relic): 20% off everything, but a $1 "wellness fee" every morning that scales with your chapter |
| Medium | **Mr. Vance** is a rich regular at the Riviera, always paying cash and in a hurry. His pet Duchess sits on his lap |
| Hidden | A kid (Tobi) at the bus stop holds an egg. Talk to him over 5 days and it hatches into a Pebblet that follows you (+1 luck) |
| Hidden | The casino has a "Staff only" basement door that never opens… except 1 run in 200 |
| Hidden | Static fur makes your hair stand up on the character screen |

### Cross-over Easter egg
If you find one hidden reference from each of the four games in a single run, Thaddeus
Vault's island has a fifth guest at the final table: a ghost, a cat, a reporter and a
Commander playing cards together in the corner. They'll back one of your bets.

---

## 11. Between runs (meta progression)

Light, mostly unlocks rather than raw power:
- **New characters** for reaching chapter milestones (Lou, the Commander and others).
- **The relic pool grows.** New relics appear in pawn shops after you find them once or beat bosses.
- **Your cardboard box** gets decorated with trophies from past runs (headline clippings, boss items, Scrapbook cosmetics).
- **The Scrapbook** collects found references, wacky bets you've won and boss portraits.
- **Rock Bottom levels** (harder runs) after your first win: shorter deadlines, greedier loan shark, sharper watchers.
- **Hall of Headlines:** every run's front page is saved.

---

## 12. Scope suggestion for a first playable

Small enough to finish, big enough to feel like a roguelike:
- Chapters 1–4 (Gutter → Lucky's), with a placeholder boss at the end of 4.
- 6 gigs, 8 casino games (shell, alley dice, pigeon races, scratch-offs, video poker,
  slots, blackjack, roulette), with cheat moves for each.
- Watchers, Heat and Notoriety.
- Odd Todd with 6 quick bets and 2 slow bets.
- 30 relics, 2 characters (Benny, Pigeon Pete), the loan shark.
- The first batch of references: the Last Stop Diner food truck, Meatball, the Neon Bastion
  cabinet, Harlan Pike, Sector Slots, and a few hidden ones.
- The newspaper end screen.

Then add chapters 5–7, the remaining games and characters, and the final boss.

**Store note:** simulated gambling with no real money is allowed on Google Play, but it
needs to be declared in the content rating questionnaire. No real-money purchases of
chips or relics, ever.

---

## 13. The Chapter 1 prototype

Playable in the browser (landscape), in `dollar/`. It covers:
- A 5-day run in the Gutter, starting from $0.00, with a $10 buy-in due on night 5.
- Morning paper with an omen, a house rule and slow bets (rain, the mayoral race, the moon).
- Street map with 2 stops a day: 4 gigs (cans, busking, pigeon counting, dishes at the
  Last Stop Diner food truck), the pawn shop, Odd Todd, street events and the food truck.
- Night in the alley behind Lucky's: shell game, alley dice and pigeon races, each with a
  cheat move, watchers, Heat and Notoriety. Three-Shell Shelly is the boss on night 5.
- About 20 relics, Fortune Mints, sleep choices, a save each morning, and the newspaper end screen.

## Open questions

1. After playing the prototype: is the pace right (gig pay, $10 buy-in, 5 days)?
2. Does cheating feel risky enough, or too risky?
3. Which wacky bets should come next?
