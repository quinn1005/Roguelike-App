# Bottom Dollar: design brainstorm (v0)

A gambling roguelike. You start in a cardboard box with $0.00. You do silly odd jobs for
pocket change, take it to the casino, and try to climb from **#8,104,221,993** to **#1 richest
person in the world**. Each run takes about 45–60 minutes. Most runs end in a funny
newspaper headline about how you failed.

**Look:** paper cutout (look test G). Torn construction-paper shapes, drop shadows,
choppy 12 fps stop-motion on the street. Casino games animate smoothly so they never feel laggy.

**Tone:** silly, not sad. The world is absurd and nobody is cruel to you. The rich are the joke.

**Pillars**
1. **Turn the house edge around.** Every casino game starts out stacked against you. Your
   relics slowly bend the odds until *you* are the house. That climb is the whole fantasy.
2. **Every bet is a decision.** How much to bet, when to walk away, and whether to cheat
   always matter. No game is just "press spin and hope".
3. **No two runs alike.** Characters, relics, house rules and boss gamblers change how you win.

---

## 1. The run at a glance

```
Pick a character ─▶ Chapter 1: The Gutter ─▶ … ─▶ Chapter 7: The Island ─▶ #1 (win)
                       │
                       ├─ Each chapter = 3–4 days on a branching city map
                       ├─ Each day:  Morning paper ─▶ 2 day stops ─▶ Casino night ─▶ Sleep
                       └─ Chapter end: Boss table + Buy-in to the next tier
```

### The ladder (chapters)

Money has to grow by about 12 orders of magnitude, so each chapter is its own world with its own
table limits. **Table maximums** stop you from betting everything at once. You only get bigger
bets by paying the **buy-in** to the next venue.

| # | Chapter | Venue | Cash range | Buy-in to leave | New games |
|---|---|---|---|---|---|
| 1 | The Gutter | Alleys, park, bus stop | 0¢ → $1 | $1 (cover charge at the bar) | Shell game, Alley dice, Pigeon races |
| 2 | The Backroom | Dive bar backroom | $1 → $100 | $100 | Scratch-offs, Video poker |
| 3 | Bingo Night | Church hall & bowling alley | $100 → $10K | $10K | Bingo, Lucky Lanes (bowling bets) |
| 4 | Lucky's | Small-town casino | $10K → $1M | $1M | Slots, Blackjack, Roulette, Craps |
| 5 | The Riverboat | Paddle steamer | $1M → $100M | $100M | Heads-up poker, Frog races |
| 6 | The Strip | Desert mega-resort | $100M → $10B | $10B | Big Wheel, Pachinko, Keno |
| 7 | The Riviera | Yacht casino | $10B → $100B | $100B | Baccarat, Private tables |
| ★ | The Island | Thaddeus Vault's private island | — | — | **Final boss:** the richest man alive |

Each chapter gets its own paper palette, so you can tell where you are at a glance:
brown cardboard, then dive-bar orange, church-hall pastels, casino red, riverboat teal,
neon pink, Riviera white and gold, and finally the island.

### How a run ends

- **You win** by beating Thaddeus Vault at his own table. You take his fortune and become #1.
- **You lose** if you miss a chapter's buy-in deadline. You "give up and get a real job", and the
  ending headline depends on where you stopped: *"LOCAL MAN NOW ASSISTANT MANAGER AT
  MATTRESS KING"*.
- **You lose** if the loan shark collects and you can't pay. The headline might be
  *"MAN SEEN LEAVING TOWN IN A BARREL"*.
- Going broke **doesn't** end the run. You're back in the box, back to gigs, and the clock is ticking.
  That's the real tension: the deadline, not $0.

The end screen is the **front page of The Daily Gamble** (look test D's newspaper, drawn
in paper cutout). It shows a headline, your peak net worth, your best and worst bets, and the relics you had.

---

## 2. A day

1. **Morning paper.** The day's **omens** and **house rules** (see §5): "Mercury in
   retrograde: dice roll low", "Lucky's: blackjack pays 2:1 tonight". This is where you plan.
2. **Day stops (2).** You move along the chapter's branching city map. Stop types:
   - **Gig:** a 20–40 second mini-game that pays a little cash, and sometimes a relic or consumable.
   - **Pawn shop:** buy and sell relics. Stock rerolls daily.
   - **Street event:** a weird stranger, a choice and a consequence (see §7).
   - **Soup kitchen / food truck:** restores energy, and later sells buff meals.
   - **Loan shark:** borrow money (see §6).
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
| Motel | 20% of cash | Full energy, +1 casino hour tomorrow |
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

**Tags** decide synergies: `Dice` `Cards` `Wheel` `Slots` `Races` `Street` `Cheat` `Pigeon` `Money`.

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

### Starter list (about 40)

**Street & general**
| Relic | Rarity | Effect |
|---|---|---|
| Lucky Sock | Trash | +1 casino hour every night. It smells. |
| Bottle Cap Collection | Trash | Each gig pays +1¢ per bottle cap you've found this run |
| Pigeon Friend | Trash | 10% chance a lost bet's chip is "retrieved" by a pigeon |
| Grandma's Purse | Pawned | Interest: +2% of your cash each morning |
| Fake Moustache | Pawned | Halves Heat (see §6) gained tonight; casinos don't recognise you |
| Rabbit's Foot (Plastic) | Trash | First losing bet each night is refunded |
| Four-Leaf Lettuce | Trash | +5% win chance on your first bet each night. Close enough. |
| Expired Coupon | Trash | Pawn shop prices −15% |
| The Velvet Rope | Heirloom | Buy-ins cost 25% less |
| Self-Help Tape | Pawned | After 3 losses in a row, your next bet's payout ×3 |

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

**Races** (Pigeon, Frog, Snail)
| Relic | Rarity | Effect |
|---|---|---|
| Birdseed | Trash | Your pigeon pick starts a nose ahead |
| Stopwatch | Pawned | See each racer's real speed before betting |
| Racing Form | Trash | Odds shown are always honest (bookies normally fib) |
| Whistle | Heirloom | Once a race, make one racer stop and look around |

### Build examples (to aim for)
- **The Card Counter:** Counting Pencil + Bent Corner + Dog-Eared Rulebook. Blackjack becomes a winning game.
- **Dice Smith:** Dice Bag + Chewed Die + Hot Hands. Your custom dice are your deck.
- **Pigeon King:** Pigeon Friend + Birdseed + pigeon events. Pigeons follow you everywhere and pay off.
- **The Cheat:** Sleeve Ace + Magnet Shoes + Fake Moustache. Huge wins, constant Heat management.
- **The Martyr:** Self-Help Tape + Penny Jar + Rabbit's Foot. Losing becomes a resource.
- **Compound Interest:** Grandma's Purse + motel sleeps. Do less, sleep well, let money grow.

### Consumables (one use, max 3 held)
Scratch-off tickets, fortune cookies (one-time small effect), free casino drinks (+1 hour,
but the screen wobbles), hot dogs (energy), a borrowed suit (skip one bouncer check).

---

## 5. Run variety

- **Characters.** One unlocked at the start, more earned over runs. Each has a starting relic and a quirk:

| Character | Starts with | Quirk |
|---|---|---|
| Lou (the default) | Lucky Sock | None. A regular broke guy. |
| The Retired Magician | Sleeve Ace | Cheating gains half Heat, but gigs pay half (he's a terrible employee) |
| Grandma Mae | Bingo dauber | Bingo and slots +odds; can't play poker (it's "rude") |
| The Ex-Stockbroker | $50 and $500 of debt | Loans have half interest; starts on a deadline |
| Pigeon Pete | Pigeon Friend ×2 | Pigeons are on his side; races at better odds |
| The Mathematician | Counting Pencil | Sees exact odds everywhere; can't use Cursed relics |

- **House rules** change per casino per night, announced in the morning paper:
  "Blackjack pays 2:1", "Double-zero wheel tonight", "Happy hour: first 3 wins pay double",
  "Slots running hot", "No pigeons allowed" (Pete is sad).
- **Omens** (daily, run-wide): "Full moon: all wheels spin twice", "Friday 13th:
  cursed relics have no downside", "Heatwave: gigs cost double energy".
- **Random city map** each chapter: different stops, events and shortcuts.
- **Boss gamblers** at the end of each chapter, drawn from a pool so you meet different ones:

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

## 6. Risk systems

- **Heat.** Cheating relics, big wins and long winning streaks raise Heat at a casino.
  At full Heat the bouncer (paper cutout, arms crossed) walks over. You're thrown out for
  the night, and you might lose a Cheat relic. Heat cools a little each day. This is the
  main lever against cheating builds.
- **Loan shark (Knuckles McGee).** Borrow up to 10× your cash. Interest compounds every day.
  Miss the payment date and he takes something: a pocket, your best relic, or your shoes
  (−1 energy for the rest of the run). Miss twice and the run ends. A desperate move that
  sometimes saves a run right before a buy-in.
- **The deadline.** Each chapter's buy-in has to be paid by the last day. Your pace is
  always visible as a bar: *"You need $82 in 2 days."*

---

## 7. Street events (examples)

- **A man in a trench coat** offers a relic for "just a little favour". You get a Cursed relic, or you refuse.
- **Lost wallet:** return it (get a reward, maybe a VIP wristband) or keep it (cash now, plus Heat at the next casino).
- **Pigeon convention:** feed them (−food) and gain a Pigeon Friend.
- **Street magician** challenges you to a card trick. Win and learn a trick (the next card relic is cheaper).
- **Rich guy drops a $100 bill** in Chapter 1, an absurd fortune. Chase it through a mini-game.
- **Fortune teller's apprentice:** a cheap reading, but the omen might be wrong.

---

## 8. Casino games

Each game takes 30–90 seconds. It has one or two real decisions, relic hooks, and a house edge
that's visible but beatable.

### Chapter 1: The Gutter
- **Shell game.** Watch the pea and pick a shell. The shuffle speeds up with higher bets.
  Skill-based, but the hustler sometimes palms the pea (Peek relics catch him).
  *Pays 2:1.*
- **Alley dice.** Simplified craps: roll 2 dice; 7 or 11 wins, 2/3/12 loses, anything else becomes
  your "point". Roll it again before a 7. **This is where your personal dice come from:**
  your dice stay with you all run and later chapters let you change their faces.
- **Pigeon races.** Six pigeons, posted odds, and a 15-second race of chaos (they get distracted
  by bread). Bet win, place or show.

### Chapter 2: The Backroom
- **Scratch-offs.** Cheap tickets; scratch with your finger. Pure luck, but relics change the cards
  (more panels, see one cell first). A good way to turn small change into a lot.
- **Video poker.** Five cards, hold some, redraw, and get paid by hand rank. Clear strategy,
  and a good home for card relics.

### Chapter 3: Bingo Night
- **Bingo.** Against a room of paper-cutout grandmas. Daub fast. You can buy extra cards
  (more chances, harder to track). The grandmas are aggressive.
- **Lucky Lanes.** Bet on a stranger's bowling frame: strike, spare or gutter. Some
  bowlers are good, some are drunk, and the paper says which.

### Chapter 4: Lucky's (the main casino)
- **Slots.** Three reels. **Your relics can modify the reels themselves** (stickers, holds,
  nudges). Spins can chain into bonus rounds. Over a run your slot machine becomes "yours".
- **Blackjack.** Classic 21: hit, stand, double, split. A visible shoe count. Card
  relics stack up well here.
- **Roulette.** Red/black, odd/even, dozens, numbers. The table is your playground:
  relics add pockets, change payouts, or nudge the ball.
- **Craps.** The grown-up version of alley dice. Your personal dice come with you.

### Chapter 5: The Riverboat
- **Heads-up poker.** Five-card draw against one character at a time. Each NPC has a
  personality and **tells** (paper puppet animations: a twitching moustache, a sweating forehead).
  Reading tells is the skill.
- **Frog races.** Like the pigeon races but with jumping, lily pads and the occasional heron.

### Chapter 6: The Strip
- **Big Wheel.** A giant upright wheel of money. Simple, loud and huge payouts. Bosses tamper with it.
- **Pachinko.** Drop balls through pins (real physics). You can tilt the machine (Heat).
- **Keno.** Pick up to 10 numbers and watch 20 be drawn. Long odds and enormous payouts.

### Chapter 7: The Riviera
- **Baccarat.** Bet on Player, Banker or Tie. Almost no decisions, so the relics
  *are* the game here. Built for high-roller builds that have already bent the odds.
- **Private tables.** Rich NPCs offer side bets on anything: "Bet $1B the waiter drops that tray?"

### Shared rules
- **Table min and max** per chapter keep the pacing in check.
- **Results are always shown first, then relics trigger one at a time** with a little paper
  animation and a sound. Watching your build go off is the satisfying part.
- **Odds are always readable** (with a toggle to hide them for purists).

---

## 9. Between runs (meta progression)

Light, mostly unlocks rather than raw power:
- **New characters** for reaching chapter milestones.
- **The relic pool grows.** New relics appear in pawn shops after you find them once, or by beating bosses.
- **Your cardboard box** is decorated with trophies from past runs (headline clippings, boss items).
- **Rock Bottom levels** (harder runs) after your first win: shorter deadlines, greedier loan shark, more Heat.
- **Hall of Headlines:** every run's front page is saved.

---

## 10. Scope suggestion for a first playable

Small enough to finish, big enough to feel like a roguelike:
- Chapters 1–4 (Gutter → Lucky's), with a placeholder boss at the end of 4.
- 6 gigs, 8 casino games (shell, alley dice, pigeon races, scratch-offs, video poker,
  slots, blackjack, roulette).
- 25 relics, 2 characters (Lou, Pigeon Pete), Heat, and the loan shark.
- The newspaper end screen.

Then add chapters 5–7 and the final boss.

**Store note:** simulated gambling with no real money is allowed on Google Play, but
it needs to be declared in the content rating questionnaire. No real-money purchases
of chips or relics, ever.

---

## Open questions

1. **Run length:** about 45–60 minutes as above, or shorter (about 20 min, fewer chapters)?
2. **Skill vs luck:** how much skill should matter? (Shell game, tells, mini-games vs pure dice.)
3. **Cheating:** is Heat-based cheating a core part of the game, or a side option?
4. **Deadline vs no deadline:** is the buy-in clock too stressful, or does it keep runs tight?
5. **Characters:** fine with the cast above, or do you want your own ideas in?
6. **Which casino games excite you most?** Those should be in the first playable.
