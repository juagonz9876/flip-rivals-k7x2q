# Flip Rivals: game spec

**Status: M1a, M1b and M2 are built, pushed and live, with Julz and the pastel look. M3 (ranks, upgrades, daily listings, shop card) is built and committed but not pushed. Do not push or start the next milestone until the owner says so.**

Flip Rivals is a free browser game. You run a figure skating pro-shop and memorabilia dealer, starting from a folding table outside a small local rink. You buy, fix and resell gear, costumes and collectibles. Later the shop grows into a rink-side shop, then a boutique near the big arenas. It is made for two players, "Player 1" and "Player 2", and solo play must be fully fun on its own. The repository is public, so keep real names out of it.

**Look:** soft pastel "cozy coquette": blush pink, cream, champagne gold, pale lavender, mint and ice blue. A pastel rainbow gradient sits behind every screen, the title and the Special reveal. Small bows, knit edges, ribbons and sparkles are the trimmings, and the rink sign has a fuzzy trim. Tokens are in `css/theme.css`. Text must keep a contrast of 4.5 or more on every colour of the rainbow, in light and dark, and tier icons 3 or more. `tests/look.test.js` checks this.

**Tone:** cozy rink-town, friendly and funny, with glamorous spotlights for rare finds.

## How to resume

1. Read this file, then the **Progress log** at the bottom. It says which milestone is next.
2. Run the game from the project folder with `python3 -m http.server 8000`, then open `http://localhost:8000`. Opening `index.html` directly will not work, because browsers block JavaScript modules on `file://`.
3. Run `node --test` before changing anything. Do not write `node --test tests/`: it fails on Node 22.
4. Build only the next milestone. Stop at its "Done when" list.
5. Change balance only in `js/config.js`. If a number changes there, change it in this file too.
6. Update the Progress log, then tell the owner what to try.

**Which commands work where**

- **Build machine (Claude's cloud computer), checked 2026-12-26:** Python 3.13.18 as `python3` or `python`, and Node 22.24.0 as `node`. The commands above were run there.
- **The owner's own PC: not checked.** Playing needs neither tool, only the link. To run the files there, install Python. On Windows the command is usually `py -m http.server 8000`, and on a Mac `python3 -m http.server 8000`. Node is needed only for the tests.

## Fixed decisions

- Plain HTML, CSS and JavaScript modules. No build step, no frameworks, no npm packages in the game.
- $0 to run. Static hosting now, a free-tier backend from milestone 4.
- Phone first (360 px wide and up), touch targets at least 44 px, dark mode, works on PC.
- No purchases, cheat menus, chat, personal data, analytics or tracking.
- Progress comes only from time and skill. Sessions last 10 to 15 minutes, with fresh listings every day.
- Theme: figure skating, since 2026-12-26. It replaced cars and electronics.
- Everything is invented: no real skaters or likenesses, no real competitions, logos or brands, and nothing from Roblox (names, art, music, code).
- Everything is free: no paid services or assets. Every asset is listed in `ASSETS.md`.

---

# 1. Design

## 1.1 Core loop

One flip should take about 75 seconds of attention, so a session holds about 10 flips. Several can overlap: one item is on sale while you inspect the next.

1. **Browse** the listings. Each has a picture, price, condition tag, estimated value and seller. Its tier stays hidden until you meet the seller.
2. **Meet** the seller. A spotlight reveals the tier. Spend a limited number of checks inspecting the item.
3. **Haggle**, using any damage you found as leverage, or walk away for free.
4. **Workbench** reveals every remaining fault. Repair it, or sell as is.
5. **List** the item at a price you choose.
6. **Pick an offer**, or hold out for a better one.
7. **Receipt** shows price paid, repairs, fee, profit and XP.

The three skills to master are reading a listing, knowing when to walk away, and pricing the sale.

## 1.2 Listing generator

- The feed shows 12 listings. A bought or dismissed one is replaced after 45 seconds of play.
- Later: the whole feed refreshes at local midnight. Three **Daily Deals** use the date as their seed, so both players see the same three. The other nine differ, which gives the two players different things to trade.
- In half of the listings, tiers that suit your current cash are 2.2 times as likely. When a listing is created, the generator makes sure at least 4 of the 12 cost no more than your cash.
- Everything about a listing, including its hidden damage and every dice roll, comes from its seed. Reloading cannot change an outcome.

**Condition tags**

| Tag | Value multiplier | Share of listings | Base damage odds |
|---|---|---|---|
| Mint | 1.00 | 12% | 12% |
| Fine | 0.85 | 32% | 25% |
| Worn | 0.66 | 34% | 40% |
| Rusty | 0.42 | 22% | 62% |

**Tiers**

| Tier | Colour, shape | Share of listings | Base value | Spotlight |
|---|---|---|---|---|
| Common | gray circle | 46% | $30 to $60 | 0.5 s |
| Uncommon | green triangle | 26% | $80 to $175 | 0.7 s |
| Rare | blue diamond | 14.5% | $180 to $420 | 0.95 s |
| Epic | purple pentagon | 7.5% | $450 to $800 | 1.7 s, full screen |
| Legendary | gold star | 3.5% | $1,200 to $2,200 | 2.1 s, adds rays |
| Mythic | red flame | 1.7% | $2,500 to $6,000 | 2.5 s, bigger |
| Exotic | rainbow snowflake | 0.8% | $7,000 to $15,000 | 3 s, rainbow rays |
| Special | pink-white glowing heart | never listed | not for sale | 3.2 s, its own effect |

**Special items** never appear in listings and cannot be sold. They come only from events, milestones, finished collections and couple goals, through `awardSpecial()` in `state.js`. Two are awarded by milestones today, see 1.7a. An item can limit its reasons with `awardedBy`.

**Kinds of seller.** 11 invented characters share these 5 kinds. Each character has a look, a voice and two gestures.

| Kind | Share | Asking price vs estimate | Will drop | Damage risk | Patience |
|---|---|---|---|---|---|
| Casual | 34% | 80 to 100% | 8 to 18% | x1.0 | 4 |
| In a rush | 16% | 68 to 86% | 10 to 25% | x1.1 | 3 |
| Collector | 18% | 92 to 112% | 4 to 12% | x0.5 | 5 |
| Reseller | 18% | 88 to 108% | 8 to 20% | x1.0 | 4 |
| Sketchy | 14% | 55 to 80% | 10 to 30% | x1.9 | 3 |

**Tells.** When price talk starts, the seller shows one of two gestures. One means they would drop at least as much as the middle of their range, the other means less. The meaning is explained after you have finished one meeting with that character.

**Categories (12):** boots, blades, guards, costumes, pins, trading cards, programs, medals, posters, warm-ups, trophies, rink life.

**Catalog.** 40 base types make 103 items: 86 regular, 11 story items (Epic and up, hand written) and 6 Special. The 97 that can be listed count for the Flipdex total. A copy of an item is base type + maker + era + condition + quirk, with its own unique id, so thousands of different copies exist and trading can be added later. To grow the catalog, add keys to a type in `js/data/items.js` or add a new file of types. **Never change or reuse an item id**, because saves and the Flipdex use them.

## 1.3 Hidden damage and inspection

- Every item has **5 inspection spots**. Boots have leather, ankle, tongue, eyelets and sole. Blades have edge, toe picks, plate, chrome and screws.
- A damaged item has 1, 2 or 3 faults (65%, 27%, 8%), each on a different spot.
- You get **3 checks** per meeting. Checking a faulty spot finds the fault 70% of the time. Lighting and some ranks raise both numbers.
- **Clues:** each fault has a 60% chance of leaving a hint in the description, such as "I ironed it back on. Twice." for a patch. 20% of listings also carry a misleading hint. Clues tell a good player where to spend checks.
- A suspiciously low price raises the damage odds, so bargains are a real gamble.
- Beginner protection: the first 3 purchases cannot have a critical fault.

| Severity | Share of faults | Value lost | Feel |
|---|---|---|---|
| Minor | 55% | 5 to 10% | Shrug and fix it |
| Major | 33% | 14 to 24% | Changes the deal |
| Critical | 12% | 30 to 45% | Walk away or price it in |

## 1.4 Haggling

- Set an offer with a slider and send it. A patience meter shows how the seller feels.
- The seller has a hidden lowest price. At or above it, they may accept or counter. Below it, they lose patience. An insulting offer costs double.
- Pointing out damage you **found** always lowers the asking price at once, by at least $1, and lowers the hidden price too. A seller who already knew about the damage drops more than one who did not. How likely they knew depends on the seller: casual 30%, in a rush 40%, collector 50%, reseller 60%, sketchy 90%. Their answer shows which it was. Undiscovered damage gives no leverage.
- Three one-use tactics per meeting: **Point out damage**, **Cash right now** (better acceptance for one offer) and **Bluff a walk-away** (45% chance of a final price, otherwise the item is lost). Simply going back to the market is always free.
- When patience reaches zero, the seller leaves and the listing is gone.

## 1.5 Repairs

After purchase the workbench shows every fault, its value loss and its repair quote. Some repairs are not worth doing, and spotting those is part of the skill.

| Choice | Cost | Result |
|---|---|---|
| Shop repair | 100% of quote | Always works |
| Do it yourself | 55% of quote | 80% success on minor, 60% on major, not possible on critical. A failure loses the money and leaves the fault |
| Sell as is | Free | Faults are shown to buyers and priced in |

The Repair bench upgrade makes both cheaper and DIY safer. Trade levels come with the mini-games.

## 1.6 Selling and offers

- The game shows a recommended price based on true current value. You choose the real one.
- Listing within 5% of the recommendation gets the most offers. Interest falls to nothing at 35% above it. Pricing low brings no extra buyers, it only loses money.
- At a fair price about 4 offers arrive per minute of play. Up to 4 are held, each for 2 minutes of play. 
- Buyers are lowballers (25%), fair (45%), keen (25%) and fans (5%, may pay over your price).
- Local buyers cost a 5% fee. Selling to the other player has no fee.
- An offer keeps its place on screen until it leaves. Declining one makes room for another buyer.
- Changing the price means taking the item down, which clears its offers. Items on sale cannot be repaired.
- Offers while you are away are not built yet. The game pauses when it is closed or hidden.
- The **shelf** has 24 more spaces for doubles and favourites. Items there cannot be repaired or sold until they move back to the table. Special items do not use shelf space.
- You start with 4 table spaces and can earn up to 12 (later).

## 1.7 Flipdex

- A collection book of every item. Undiscovered items show a dark silhouette and a hint. Discovered ones show name, tier, maker, first-found date, best flip and number sold.
- An item is discovered when you buy it, not when you look at it.
- Filters for category and tier, with completion bars per category and overall. Special items are counted apart, so the book can be finished without them.

## 1.7a Julz, the guide

- **Julz** is the shop guide: adorable, welcoming, smart and a huge figure skating superfan. She cheers players on, gives real appraisal tips, celebrates rare finds and teases gently after a bad deal. **She never scolds.**
- **Look:** long, straight, centre-parted champagne-blonde hair with a pink bow, a blush-pink strapless jumpsuit, chunky white knit leg warmers and fuzzy tan boots with small pink bows. Her **skating look** swaps the boots for ice skates and adds a champagne-gold striped scarf. Moods: happy, excited, teasing, surprised. She is an original drawing in `js/ui/julz.js`, in the same flat style as the other characters.
- The name is only a code name. Never add real names, photos or likenesses, and never copy a game avatar or catalog item.
- **To change her words:** edit `js/data/julz.js` only. Each moment has 5 to 10 lines, under 130 characters. Tests check this. The tutorial steps are instructions, so each has one clear line.

| Moment | Where it shows |
|---|---|
| title, welcomeBack | title screen. Returning players meet the skating look, and 1 greeting in 4 is about Aurelia |
| lessons, firstFlip | the tutorial bubble, then the first receipt |
| goodHaggle | a deal at 85% of the first asking price or less |
| badDeal | the receipt of a sale at a loss |
| reveals | Rare in the bubble, Epic and up in the spotlight. She skates in for Exotic and Special |
| appraisal | under the inspection list, one tip per category |
| milestones | the one-time tips below |
| rankUp | the message for new ranks |
| newDay, missedYou | the first visit of a day, and after a longer break. `{name}` becomes the player's name |

- **Tips** show once each, the first time they fit, never during a deal or the tutorial. After one is read, the next waits for another purchase or sale. The save remembers which were read.
- Dot still runs the snack bar, as a background detail.

**Aurelia Frost** is Julz's favourite skater, an invented champion known for jumps nobody else can land and for her signature jump, the **Snowloop**. Items with `fan: 'aurelia'` make Julz talk about her.

| Item | Tier | How to get it |
|---|---|---|
| Aurelia Frost's Signed Program | Legendary | listings |
| The Snowloop Medal | Special | finish any one category (or a couple goal, later) |
| The Golden Skate Guard | Special | find half of the Flipdex (or a couple goal, later) |

The Golden Skate Guard hides a dedication. Tapping its picture in the Flipdex shows it. The numbers are in `awards` in `config.js`, the rule is in `js/systems/awards.js`.

| Tip | When (numbers in `config.js`) |
|---|---|
| loss | first sale at a loss |
| tableFull, double | table is full, two copies of one item |
| bigFind | an Epic or better item on the table |
| flipsFew, flipsSome, flipsMany | 5, 15 and 40 flips |
| cashSome, cashMany | $1,500 and $10,000 in cash |
| canUpgrade | $700 in cash after a first flip, and no upgrade bought yet |
| dexSome, dexMany, dexCategory | 10 items, half the Flipdex, one full category |

## 1.7b Ranks, upgrades and the shop card (built in M3)

The **Shop** tab holds the shop card, the rank and the upgrades.

**Ranks** are open-ended. XP comes from flips, the XP for each rank comes from a formula, and `js/data/ranks.js` lists what each rank gives. There are 50 to start. Every rank gives exactly one small thing: a title, a ribbon colour for the shop card, a cash gift, or a small bonus. At the last rank XP keeps counting, so new ranks added later are reached at once.

- **To add a rank:** add a line to the bottom of `RANKS`. Nothing else. A test does exactly this.
- Several ranks at once come in one message from Julz. Gifts are paid once (`rankSeen` in the save).
- Shop stages by rank: 1 Folding table, 10 Rink-side shop, 20 Cozy boutique, 35 Grand boutique. For now they only change the name on the card.
- Tiers are not locked behind ranks. Your cash already decides what you can buy.

**Upgrades** are bought with cash. `js/data/upgrades.js` holds the tracks, 12 levels each to start.

| Track | First, 6th and 12th price | Each level | At level 12, without ranks |
|---|---|---|---|
| Table space | $150, $1,850, $37,000 | 1 more space | 16 spaces |
| Lighting | $100, $1,050, $17,500 | find bonus 0.07 | checks find 83.7% |
| Repair bench | $110, $1,150, $19,500 | repair bonus 0.025, DIY bonus 0.05 | shop at 76.9% of the quote, minor DIY 87.5% |
| Appraisal | $90, $945, $16,000 | point-out bonus 0.10 | an honest seller takes off 49.1% of the repair, up from 36% |
| Buyer reach | $120, $1,250, $21,000 | buyer bonus 0.06 | up to 6.9 offers a minute, up from 4 |

- **To add a level:** raise `levels`. **To add a track:** add a block. The Shop tab, the save and the price follow.
- Bonuses can grow forever without breaking the game. Chances close part of the gap to 100% and prices are divided, so no level is wasted and nothing becomes certain or free.
- `bonuses(state)` in `js/systems/growth.js` adds everything up. Every rule that can be improved asks it.

**Shop card:** player name (20 characters), shop name (26), title and ribbon. It is kept only in the save on this device. The form says a nickname is perfect. Titles and ribbons must be earned.

## 1.7c Plan: move to a bigger rink (NOT built, needs the owner's yes)

A reset you choose, for when the current rink feels small. It replaces the old "New Season" idea.

- **When:** from rank 25, about 13,000 XP. A button appears in the Shop tab. It shows what stays and what goes, and asks twice.
- **Starts again:** cash (back to $500 plus $250 for each star), rank and XP, upgrades, the table, listings, and shelf items that can be sold.
- **Stays:** the Flipdex, Special items, up to 3 shelf keepsakes you pick (they can no longer be sold), the shop card, every title and ribbon ever earned, the day streak, records and Julz.
- **Permanent bonus:** each move earns stars. `stars = floor(sqrt(XP this time / 1,500))`, so rank 25 gives 2, rank 35 gives 4 and rank 50 gives 6. Waiting longer always gives more, but moving earlier is never wrong.
- **What a star does:** 5% more XP, 3% faster offers and a slightly better chance to find damage (0.02). You keep all of it at every later rink. The total is open-ended for the same reason as above.
- **Rinks:** a list in `js/data/rinks.js`, such as Puddle Rink, Lantern Lake Rink, Old Mill Ice Hall, The Glass Pavilion. Each has its own title picture colours, two or three new sellers and one house rule, such as "collectors visit more". Past the end of the list the last rink repeats, with stars still counting.
- **How it fits the code:** `state.rink = { index, stars, keepsakes }` with a save step, a pure `moveRink(state)` in `js/systems/rinks.js`, and stars as a third source in `bonuses()`. Titles and ribbons need an `earned` list, because today they follow from the rank.
- **Tests it needs:** nothing on the "stays" list changes; more XP never gives fewer stars; moving twice in a row gives nothing; a backup is kept before the move; the contest ignores stars.
- **Open question for then:** whether both players see each other's rink on the shared page (M4).

## 1.8 Side jobs

Each job is a skill minigame of 30 to 60 seconds with its own trade level from 1 to 10. Jobs are always available, so a player who runs out of money can always recover.

| Job | Minigame | Helps with |
|---|---|---|
| Blade sharpening | Trace the edge with steady pressure | Blades, guards |
| Costume mending | Place crystals and stitches before the music ends | Costumes, warm-ups |
| Card grading | Spot flaws and assign the right grade | Cards, programs, posters, pins |
| Boot polishing | Clean every patch without over-polishing | Boots, medals, trophies |

Each trade level gives +2% DIY success and 2% cheaper shop repair in its categories. Trade level 3 unlocks the matching business.

## 1.9 Passive income businesses

| Business | Needs trade level 3 in | Cost | Income per minute |
|---|---|---|---|
| Card stall | Card grading | $600 | $0.75 |
| Sharpening hut | Blade sharpening | $4,000 | $3 |
| Costume rental | Costume mending | $18,000 | $10 |
| Skate counter | Boot polishing | $60,000 | $30 |

- Each has 5 levels. Upgrade cost grows x1.8 per level and income x1.4.
- Income keeps building for up to **4 hours** while away, then waits to be collected.
- Goal: passive income stays under about 35% of a daily player's earnings, so flipping is always the main game.
- Passive income gives no XP and never counts in the contest.

## 1.10 Random events

At most one event per 4 minutes of play. None can take cash the player already has.

1. **Locker clear-out:** bid on a mystery lot after seeing only 2 of its 5 items.
2. **Rink swap meet:** 5 cheap items, 60 seconds to choose.
3. **Buyer rush:** double offers in one category for 3 minutes.
4. **Price crash:** one category drops 20% until tomorrow. Good time to buy.
5. **Attic find:** a high-tier item with very high damage odds.
6. **Swap offer:** someone offers an item instead of cash.
7. **Impatient seller:** one listing gets cheaper every 10 seconds until someone takes it.
8. **Expert visit:** free full inspection of one item.
9. **Double or nothing buyer:** a quick pricing puzzle for a better offer.
10. **Curb find:** a free, badly damaged item. This is already built as the safety net: with an empty table and shelf and under $30, a free Worn or Rusty item worth $40 to $120 is always on offer, with no critical faults.

## 1.11 Daily and weekly rotation

| When | What changes |
|---|---|
| Daily | New feed, 3 shared Daily Deals, 3 goals, 1 modifier, 2 wanted orders |
| Weekly (Monday 00:00 UTC) | Market theme, category price trends, a collection set, a new contest |

- **Daily modifiers:** Rainy Day (sellers drop further), Picky Buyers (repaired items +8%), Fast Market (double offer speed), Honest Day (no misleading clues), and more.
- **Wanted orders:** "Needs Fine or better boots, pays 110% of estimate, no fee."
- **Weekly themes:** Sequin Week, Retro Week, Winter Cup Week, Card Craze.
- **Collection sets:** keep 5 themed items instead of selling them, for a permanent trophy and small perk.
- **Built in M3:** new listings at local midnight and three **Daily Deals**. The deals come from the date alone, so both players see the same ones. They ask at most $120, $400 and $1,500, always 85% of the estimate or less, and never hide a critical fault. A deal you are already talking about stays. Nothing changes while you are with a seller or at the workbench.
- **Day streak, gentle:** each new day gives $15 plus $5 for each day in the streak, up to $50. One or two missed days change nothing. A longer break halves the streak, never clears it, and Julz never mentions what was missed. Changing the clock earns nothing extra.

## 1.12 Two players

- One player creates a room and gets a long random room code. The other enters it once. No email, no password.
- Players use nicknames and pick an avatar from a list.
- The shared page shows both players' rank, total profit, best flip, Flipdex and recent flips.
- **Player sales:** offer an item at 50 to 150% of its recommended price. Known faults are always shown. No fee. It gives half XP and can happen once per item per day, so passing an item back and forth earns nothing.
- Both can play at different times. Nobody has to be online for a sale to finish.

## 1.13 Weekly contest

- **Contest Run:** both players start with $1,000 and get the same listings for 10 flips. Highest profit wins the week.
- Rank, tools, perks and passive income do not apply, so whoever has played more has no advantage.
- 3 attempts per week, best one counts. Your main save is not touched.
- The winner gets a trophy for the garage. A win history is kept.

---

# 2. Formula sheet

Every number here lives in `js/config.js`, except era and quirk multipliers, which sit with their names in `js/data/traits.js`. `U(a, b)` is a seeded random number between a and b.

## Pricing

```
fullValue   = base * eraMult * quirkMult * conditionMult * marketTrend
estimate    = fullValue * U(0.94, 1.06)
askPrice    = estimate * U(seller.askLow, seller.askHigh)
sellerFloor = askPrice * (1 - U(seller.dropLow, seller.dropHigh))
eraMult     = 1950s 1.20, 1970s 1.10, 1980s 1.05, 1990s 1.00, 2000s 0.95, Modern 1.00
quirkMult   = 0.95 to 1.22, see js/data/traits.js   (30% of copies have none)
marketTrend = 1 for now, later 0.85 to 1.15, set weekly
```

## Damage

```
askRatio     = askPrice / estimate
damageChance = min(0.92, baseOdds[tag] * seller.risk * (1 + max(0, 0.85 - askRatio)))
valueLoss    = fullValue * severityLoss
repairQuote  = valueLoss * U(0.35, 1.05)
currentValue = fullValue * max(0.15, 1 - sum of unrepaired severityLoss)
findChance   = 1 - 0.30 / (1 + findBonus)
```

A repair is worth doing when `repairQuote < valueLoss * 0.95`.

## Haggling

```
leverage     = 0.6 * sum of repairQuote for faults you FOUND
hiddenFloor  = max(askPrice * 0.5, sellerFloor - leverage)

pointing out damage:    seller knew:     drop = max($1, leverage * share, ask * 5%)     share 0.60
                        did not know:    drop = max($1, leverage * share, ask * 3%)     share 0.35
                        share grows with the bonus: 1 - (1 - share) / (1 + pointOutBonus)
                        ask = ask - drop, and hiddenFloor = lower of (hiddenFloor, new ask)
cash right now:         +0.20 accept chance on the next offer, if it is at or above hiddenFloor
bluffed walk-away:      45%: final price = hiddenFloor + 0.35 * (ask - hiddenFloor), otherwise the item is lost

offer >= current ask:   accepted
offer >= hiddenFloor:   accept chance = 0.35 + 0.65 * (offer - hiddenFloor) / (ask - hiddenFloor)
                        if refused: patience -1, ask drops by 40% of the gap to your offer
offer <  hiddenFloor:   patience -1 (or -2 if below 80% of it), ask drops by 25% of the gap to the floor
```

## Offers

```
recommended = currentValue
r           = yourPrice / recommended

demand(r)   = 1                              when 0.95 <= r <= 1.05
            = max(0, 1 - (r - 1.05) / 0.30) ^ 1.5     when r > 1.05
            = max(0.6, 1 - (0.95 - r) * 1.5)          when r < 0.95

offersPerMinute = 4 * (1 + buyerBonus) * demand(r)      eventMult comes later
offersPerHourAway = 6 * demand(r)
offer       = min(yourPrice * U(buyer.low, buyer.high), recommended * 1.12)
```

| Buyer | Share | Pays (of your price) |
|---|---|---|
| Lowballer | 25% | 72 to 84% |
| Fair | 45% | 88 to 97% |
| Keen | 25% | 98 to 100% |
| Fan | 5% | 103 to 110% |

Demand at a glance: 100% at the recommended price, 76% at +10%, 35% at +20%, 7% at +30%, zero at +35%.

## Profit and progress

```
fee       = round(salePrice * 0.05)     local buyer
          = 0                           other player
profit    = salePrice - fee - pricePaid - repairs
flipXP    = (profit > 0 ? 12 + 2 * sqrt(profit) : 5) * (1 + xpBonus)
xpToNext  = round(25 * rank ^ 1.2)      rank 5 at 307 XP, 10 at 1,604, 25 at 12,926, 50 at 60,759
upgrade   = base * growth ^ level, rounded to $5, $50 or $500
repair    = quote / (1 + repairBonus)
diyChance = 1 - (1 - base) / (1 + diyBonus)
dayGift   = min($50, $15 + $5 * streak)
income    = baseIncome * 1.4 ^ (level - 1)
business  = baseCost * 1.8 ^ (level - 1)
```

**Reference test:** paid $3,520, sold for $4,400, fee $220, profit **+$660**.

## Balance check

A simulation that plays the real game code with the M2 items, one flip at a time, starting with $500. Middle result of 15 games each:

| Player | Margin on a typical flip | Flips that lose money | Cash after 50 flips | After 100 | After 200 |
|---|---|---|---|---|---|
| Careless (pays asking price, no checks) | -4% | 55% | $340 | $200 | $90 |
| Average | +13% | 20% | $1,100 | $2,500 | $6,000 |
| Skilled | +38% | 4% | $2,000 | $4,600 | $16,700 |

(Run before the Aurelia program was added, when 96 items could be listed.) All three had about 55 of the 96 Flipdex items after 100 flips, and about 80 of 96 after 200 for the two that make money. The first tutorial listing always leaves room for a profit.

With ranks and upgrades (M3), buying an upgrade whenever it costs less than 15% of the cash:

| Player | Rank after 50, 100 and 200 flips | Upgrade levels after 200 flips |
|---|---|---|
| Careless | 6, 8, 10 | none |
| Average | 7, 10, 13 | 3, 3, 3, 3, 2 |
| Skilled | 8, 11, 15 | 5, 5, 5, 4, 4 |

Margins stay within 2 points of the table above, so upgrades add comfort and speed, not free money. Daily gifts are not in the simulation.

What it does **not** cover: home repairs, holding out for the best offer on several items at once, or how long a flip takes a real person. Retune with real play.

---

# 3. Technical plan

## File structure

```
flip-rivals/
  index.html            one page: title screen, frame, message if the game cannot start
  CLAUDE.md  README.md  ASSETS.md  package.json  .gitignore  .nojekyll
  fonts/                Fredoka (display) and Figtree (text), with their licenses
  css/
    theme.css           design tokens: colours, tiers, spacing, corners, shadows, speeds
    app.css             layout and components
    effects.css         all movement, and the reduced-motion rules
  js/
    main.js             screens, buttons, autosave, settings, bubble for Julz
    config.js           ALL balance numbers
    rng.js              seeded random numbers
    state.js            game state and the only functions that change it
    save.js             save format, migrations, checks, backup
    data/               words and items only, no logic
      items.js  stories.js  makers.js  traits.js  characters.js  text.js
      julz.js           everything the guide says, the one file to edit
      ranks.js  upgrades.js   the rank table and upgrade tracks, made to be extended
    systems/            pure logic, no page access, testable in Node
      listings.js  damage.js  haggle.js  repair.js  offers.js  dex.js  tutorial.js  tips.js  awards.js
      growth.js         ranks, upgrades and the bonuses they add up to
      daily.js  profile.js
    ui/
      art.js  julz.js  sound.js  fx.js  dom.js              shared drawing, sound, motion
      feed.js  meet.js  garage.js  workbench.js  selling.js  receipt.js  flipdex.js  menu.js  shop.js
  tests/                Node's built-in test runner, no packages
```

Planned later: `systems/rinks.js`, `jobs.js`, `business.js`, `events.js`, `rotation.js`, `contest.js`, and `net/backend.js` with `firestore.rules`.

Rules for the code: `systems/` never touches the page. `ui/` never does maths. Item art is original inline SVG. Everything from a save is checked on load and escaped when shown. Every word the guide says is in `js/data/julz.js`, and a test checks that no line is missing or unused.

## Saves

- `fliprivals.save` holds `{ app, version, savedAt, state }`. The version is now **4**.
- Saved after every action that changes the game, every 10 seconds of play, and when the page is hidden or closed. Mute and appearance are kept apart in `fliprivals.settings`.
- On each good load, the save is copied to `fliprivals.save.backup`. If the main save is damaged, that backup loads and the title screen says so. The damaged text is kept in `fliprivals.save.broken`.
- `decode()` checks every field, so a damaged or edited save is refused instead of breaking the game.
- **To change the format:** raise `SAVE_VERSION`, add one step to `MIGRATIONS`, never edit an old step, and add a test. Step 1 to 2 pays back items from the old theme and keeps cash, profit, XP and flips. Step 2 to 3 adds the list of tips already read. Step 3 to 4 adds upgrades, the last rank seen, the day and the shop card. XP was already counted, so an older game gets its ranks and gifts on the next visit.
- **Export and import** in the menu: a file or text. Import shows both games side by side first, and keeps the current one as the backup.
- If a second tab starts playing, the first one stops saving and says so.
- Later: time away counts only forwards. If the device clock moves back, no income is given.

## Hosting

- **GitHub Pages** by default. On a free GitHub account it needs a public repository. **Cloudflare Pages** is the alternative if the code should stay private.
- Because the code may be public, it must never contain secrets or real names.

## Backend (milestone 4)

- **Cloud Firestore on Firebase's free Spark plan**, with anonymous sign-in. The free daily quota is 50,000 reads and 20,000 writes. Two players should use a few hundred.
- Chosen over Supabase because free Supabase projects pause after about a week of low activity, which would break the game after a holiday.
- No Cloud Functions, because they need a paid plan. No Analytics.
- Loaded from Google's CDN as a module, so there is still no build step. Google necessarily sees the players' IP addresses, as any host does.

```
rooms/{roomCode}              created, contest history
rooms/{roomCode}/players/{A|B}   nickname, avatar, rank, profit, garage summary
rooms/{roomCode}/trades/{id}     item, price, seller, buyer, status
rooms/{roomCode}/contests/{week} best score per player
```

- The room code is long and random and works as the key. Rules allow opening a room by exact code and forbid listing rooms.
- A sale uses a Firestore transaction, so an item sells only once. Each device records which trade ids it has applied, so a lost connection cannot duplicate or lose money.
- If the backend is unreachable, solo play carries on and syncs later.
- **Known limit:** saves live on the players' devices, so a determined person could edit their own. That is acceptable for two people who trust each other. It is not built for public leaderboards.

---

# 4. Milestones

Each is meant to fit in one session. Milestone 1 is split at the owner's request, and milestone 3 is split in two because jobs and businesses together would be too big.

### M1a: Find, inspect, haggle, buy (built)
Feed, meeting, inspection, haggling and buying. Three categories (cards, electronics, car parts) with 8 items each. Dark and light phone-style interface. A simple garage list shows what you bought.
**Done when:**
- [x] You can go from the feed to owning an item by touch at 360 px and by mouse on PC.
- [x] The same seed gives the same listing, checks and seller answers.
- [x] Tests for pricing and haggling pass.
- [x] A seller leaving, a price above your cash and a full garage are all handled.

Progress is lost on reload until M2.

### M1b: Repair, sell, profit (built)
Workbench, repairs, listing an item, offers and receipt. A free curb find if the player is broke.
**Done when:**
- [x] A full flip works by touch at 360 px and by mouse on PC.
- [x] The $660 reference test passes on the real sale code.
- [x] A broke player can recover.

### M2: Foundation and skating theme (built)
Replaced the old M2 at the owner's request. Saves, design system, title screen, sound, reveals, tutorial, item data with 8 tiers, Flipdex, shelf, credits.
**Done when:**
- [x] A reload in the middle of a deal or a sale carries on with the same outcome.
- [x] Save, load, migration and damaged saves are tested. A damaged save falls back to the backup.
- [x] A full flip works at 360 px by touch and at 1280 px by mouse, in light and dark, with no console errors.
- [x] Special items never show up in listings.
- [x] Reduced motion turns every animation off.

Moved out of the old M2: ranks, perks, tools, extra table spaces, Daily Deals, midnight refresh and offers while away.

### M3: Ranks, upgrades, daily listings and the shop card (built)
See 1.7b and 1.11.
**Done when:**
- [x] 50 ranks and 5 upgrade tracks come from data files, and the curves always rise.
- [x] Adding a rank, a level or a track needs only a data change.
- [x] Unlocks, upgrades and the shop card survive a reload. Version 1, 2 and 3 saves still load.
- [x] The next day gives new listings, and both players get the same three deals.
- [ ] The owner has tried it on a real phone.

Moved on: offers while away (M3c), perk choices and special tools.
**Then:** both players play for a few days and balance is retuned.

### M3b: Repair mini-games
The four jobs in 1.8, trade levels and DIY bonuses.
**Done when:** each job works by touch and mouse, pays out, and improves the matching repairs.

### M3c: Passive income and variety
Businesses, random events, wanted orders, daily modifiers, weekly themes and collection sets. More Special items are awarded here.
**Done when:** income builds while away and stops at 4 hours; all 10 events can be triggered in tests; passive income stays under about 35% in a simulated week.

### M4: Two-player shared page
Room code, shared profiles and Flipdex, fee-free player sales and trades, couple goals.
**Needs from the owner:** a free Firebase project (step-by-step instructions will be given).
**Done when:** two browsers can join a room; a sale completes with the seller offline; buying the same item twice is impossible; solo play works with the network off.

### M5: Weekly profit contest
Contest Run, shared seed, 3 attempts, results, trophies and win history.
**Done when:** both players get identical listings; attempts are limited; the week closes correctly for players in different time zones.

### M6: Polish and phone controls
Swipe to dismiss, haptics where supported, add to home screen, offline loading. Sound, tutorial and reduced motion were built in M2.
**Done when:** a new player finishes a first flip without help; it runs smoothly on both real phones; text contrast is readable in light and dark mode.

---

# 5. Decisions from approval

The owner approved all three defaults on 2026-12-26.

1. **How much should a bad deal hurt?** Default: about 1 careless purchase in 20 loses close to 40% of what you paid or more, but you can never be stuck, because jobs and free finds always exist.
2. **How is the weekly contest scored?** Default: Contest Run, same start and same listings for both. Alternative: total profit from the normal game, which favours whoever plays more.
3. **Can the code be public on GitHub?** Default: yes, on GitHub Pages, with no real names in it. Alternative: private code on Cloudflare Pages.

# Progress log

- 2026-12-26: Spec v1 written and approved with all three defaults. M1 split into M1a and M1b.
- 2026-12-26: **M1a built.** Tests cover pricing, damage odds, haggling and buying. Played through in Chrome at 360 px, 390 px and 1280 px wide. The owner tried it and reported the haggling bug below.
- 2026-12-26: **Haggling fix.** Pointing out damage could leave the price unchanged, because on cheap items the discount rounded to $0 (15% of finds on cards), or because the ask was already at the hidden price. The rule now guarantees a drop. Tested on thousands of generated listings.
- 2026-12-26: **M1b built.** Workbench, shop and home repairs, pricing, offers, receipt, curb find. Choices made: declining an offer frees its place; changing the price clears offers; a failed home repair can be retried; XP is counted but ranks start in M2; offers pause while the tab is hidden. **Next: M2, after the owner has tried M1b.**
- 2026-12-26: Prepared for GitHub: README, .gitignore, .nojekyll, and a test that every file path is relative. Played at a `/flip-rivals-k7x2q/` subpath. `index.html` asks search engines not to list the page. No game changes.
- 2026-12-26: Pushed to GitHub and live on GitHub Pages. **Next: M2, when the owner says go.**

- 2026-12-26: **Theme changed to figure skating and M2 built.** Choices made: a listing's tier is hidden until you meet the seller; buying discovers an item; Special items cannot be sold; the shelf has 24 spaces; the cash boost for listings is 2.2, because 4 made Rare more common than Uncommon for a player with $5,000; items from the old theme are paid back. The pricing tests now use the new condition names and values. 

- 2026-12-26: **Julz replaced Dot as the guide.** Title screen welcome, tutorial and 12 milestone tips, all in `js/data/julz.js`. Dot keeps the snack bar, now drawn beside the rink. Saves are version 3. The title screen also got layouts for small and sideways phones.

- 2026-12-26: **Julz redesigned and the game restyled.** New look, 4 moods, a skating look and 179 lines. Pastel "cozy coquette" style. Three Aurelia Frost items. Choices made: the two Aurelia Specials are awarded now, for one finished category and for half the Flipdex, because couple goals do not exist yet; her scarf stays on the skating look; rank-up lines wait for ranks. The save format did not change.

- 2026-12-26: The owner approved, and everything above was pushed. The live page has it.

- 2026-12-26: **M3 built,** not pushed. 100 tests. Choices made: upgrades use a formula that never reaches 100%, so tracks can grow forever; XP per rank is a little lower than first proposed (25 x rank ^ 1.2), so sessions of 10 to 15 minutes bring ranks; perk choices and tools became simple bonuses and upgrade tracks; the feed also refreshes for a game that was already running; the day changes at local midnight; Dot's snack bar moved into the rink wall, so its sign fits on every phone; "Everything" has its own row in the Flipdex, so "Rink life" no longer sits alone. **Next: the owner tries it and approves the push, then the next milestone is agreed.**

## How to deploy

- **Repository:** `flip-rivals-k7x2q`, public, on the owner's GitHub account. The name differs from the project folder on purpose. Show the owner what will be pushed and wait for approval. Never force-push.
- **Live URL:** https://juagonz9876.github.io/flip-rivals-k7x2q/ (live since 2026-12-26).
- **Setup:** GitHub Pages, "Deploy from a branch", branch `main`, folder `/ (root)`. There is no build and no workflow file. `.nojekyll` tells GitHub to serve the files as they are.
- **To deploy:** run `node --test`, commit, push to `main`. Allow a few minutes, then reload the live page.
- **Before each push:** check that no real names, emails, keys or private links are in the files, the commit notes or the commit author. Commits are made as "Claude".
- **Live version right now:** M2 with Julz and the pastel look, pushed on 2026-12-26 up to commit 6a9dee5.
- **All paths must stay relative.** A path starting with `/` breaks at the subpath. `tests/paths.test.js` checks this.
