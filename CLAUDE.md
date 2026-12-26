# Flip Rivals: game spec

**Status: spec approved on 2026-12-26 with all three defaults. M1a and M1b are built. Do not start the next milestone until the owner says so.**

Flip Rivals is a free browser game about buying, fixing and reselling things. It is made for two players, "Player 1" and "Player 2", and solo play must be fully fun on its own. This file may end up in a public repository, so keep real names out of it.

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
- Theme: trading cards, electronics, car parts, consoles, wheels and cars. All names, brands, art and code are original. No real brands or logos.

---

# 1. Design

## 1.1 Core loop

One flip should take about 75 seconds of attention, so a session holds about 10 flips. Several can overlap: one item is on sale while you inspect the next.

1. **Browse** the market feed. Each listing has a picture, price, condition tag, estimated value, seller and description.
2. **Meet** the seller and spend a limited number of checks inspecting the item.
3. **Haggle**, using any damage you found as leverage, or walk away for free.
4. **Workbench** reveals every remaining fault. Repair it, or sell as is.
5. **List** the item at a price you choose.
6. **Pick an offer**, or hold out for a better one.
7. **Receipt** shows price paid, repairs, fee, profit and XP.

The three skills to master are reading a listing, knowing when to walk away, and pricing the sale.

## 1.2 Listing generator

- The feed shows 12 listings. A bought or dismissed one is replaced after 45 seconds of play.
- The whole feed refreshes at local midnight. Three **Daily Deals** use the date as their seed, so both players see the same three. The other nine differ, which gives the two players different things to trade.
- Half of the listings are drawn from categories that suit your current cash. When a listing is created, the generator makes sure at least 4 of the 12 cost no more than your cash.
- Everything about a listing, including its hidden damage and every dice roll, comes from its seed. Reloading cannot change an outcome.

**Condition tags**

| Tag | Value multiplier | Share of listings | Base damage odds |
|---|---|---|---|
| Like New | 1.00 | 12% | 12% |
| Good | 0.85 | 30% | 25% |
| Fair | 0.68 | 32% | 40% |
| Rough | 0.48 | 19% | 58% |
| For Parts | 0.28 | 7% | 80% |

**Seller types** (the player learns to recognise them from name, photo and wording)

| Seller | Share | Asking price vs estimate | Will drop | Damage risk | Patience |
|---|---|---|---|---|---|
| Casual | 34% | 80 to 100% | 8 to 18% | x1.0 | 4 |
| In a rush | 16% | 68 to 86% | 10 to 25% | x1.1 | 3 |
| Collector | 18% | 92 to 112% | 4 to 12% | x0.5 | 5 |
| Reseller | 18% | 88 to 108% | 8 to 20% | x1.0 | 4 |
| Sketchy | 14% | 55 to 80% | 10 to 30% | x1.9 | 3 |

**Categories**

| Category | Unlocks at rank | Base value |
|---|---|---|
| Trading cards | 1 | $20 to $400 |
| Electronics | 1 | $40 to $900 |
| Car parts | 1 | $60 to $1,200 |
| Consoles | 2 | $120 to $1,500 |
| Wheels | 4 | $200 to $3,500 |
| Project cars | 6 | $1,800 to $9,000 |
| Street cars | 11 | $9,000 to $35,000 |
| Dream cars | 17 | $35,000 to $120,000 |

Each category launches with 8 items, each with a common, uncommon and rare variant.

## 1.3 Hidden damage and inspection

- Every item has **5 inspection spots**. A wheel has lip, spokes, barrel, tire and balance. A console has shell, ports, disc drive, fan and storage.
- A damaged item has 1, 2 or 3 faults (65%, 27%, 8%), each on a different spot.
- You get **3 checks** per meeting. Checking a faulty spot finds the fault 70% of the time. Tools raise both numbers.
- **Clues:** each fault has a 60% chance of leaving a hint in the description or photo, such as "runs a little warm" for a fan. 20% of listings also carry a misleading hint. Clues tell a good player where to spend checks.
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

From milestone 3, trade levels improve DIY odds and make shop repair cheaper.

## 1.6 Selling and offers

- The game shows a recommended price based on true current value. You choose the real one.
- Listing within 5% of the recommendation gets the most offers. Interest falls to nothing at 35% above it. Pricing low brings no extra buyers, it only loses money.
- At a fair price about 4 offers arrive per minute of play. Up to 4 are held, each for 2 minutes of play. They keep arriving slowly while you are away and do not expire then.
- Buyers are lowballers (25%), fair (45%), keen (25%) and fans (5%, may pay over your price).
- Local buyers cost a 5% fee. Selling to the other player has no fee.
- An offer keeps its place on screen until it leaves. Declining one makes room for another buyer.
- Changing the price means taking the item down, which clears its offers. Items on sale cannot be repaired.
- Offers while you are away need saves, so they arrive with M2.
- You start with 4 garage slots and can buy up to 12.

## 1.7 Flip Rank

- 30 ranks. Each flip gives XP based on profit. A losing flip still gives a little.
- Every rank gives something: a category, a tool, a garage slot, a cosmetic or a perk choice.
- At ranks 5, 10, 15, 20 and 25 choose 1 of 3 perks, such as "+1 check on wheels", "sellers have +1 patience" or "first offer is never a lowball".
- **Tools** bought with cash: flashlight (+5% detection), multimeter (+10% on electronics and consoles), OBD scanner (+15% on cars), pro kit (+1 check).
- **New Garage** (optional, from rank 30): restart rank and cash, keep the collection and cosmetics, and earn a permanent perk slot.

## 1.8 Side jobs

Each job is a skill minigame of 30 to 60 seconds with its own trade level from 1 to 10. Jobs are always available, so a player who runs out of money can always recover.

| Job | Minigame | Helps with |
|---|---|---|
| Wheel refinishing | Trace the rim with steady pressure | Wheels, car parts |
| Console repair | Match and seat components before time runs out | Consoles, electronics |
| Card grading | Spot flaws and assign the right grade | Trading cards |
| Detailing | Clean every patch without over-polishing | All cars |

Each trade level gives +2% DIY success and 2% cheaper shop repair in its categories. Trade level 3 unlocks the matching business.

## 1.9 Passive income businesses

| Business | Needs trade level 3 in | Cost | Income per minute |
|---|---|---|---|
| Card stall | Card grading | $600 | $0.75 |
| Repair bench | Console repair | $4,000 | $3 |
| Wheel shop | Wheel refinishing | $18,000 | $10 |
| Detail van | Detailing | $60,000 | $30 |

- Each has 5 levels. Upgrade cost grows x1.8 per level and income x1.4.
- Income keeps building for up to **4 hours** while away, then waits to be collected.
- Goal: passive income stays under about 35% of a daily player's earnings, so flipping is always the main game.
- Passive income gives no XP and never counts in the contest.

## 1.10 Random events

At most one event per 4 minutes of play. None can take cash the player already has.

1. **Storage unit:** bid on a mystery lot after seeing only 2 of its 5 items.
2. **Garage sale:** 5 cheap items, 60 seconds to choose.
3. **Buyer rush:** double offers in one category for 3 minutes.
4. **Price crash:** one category drops 20% until tomorrow. Good time to buy.
5. **Barn find:** a rare car part or car with very high damage odds.
6. **Swap offer:** someone offers an item instead of cash.
7. **Impatient seller:** one listing gets cheaper every 10 seconds until someone takes it.
8. **Expert visit:** free full inspection of one item.
9. **Double or nothing buyer:** a quick pricing puzzle for a better offer.
10. **Curb find:** a free, badly damaged item. From M1b this is also the safety net: with an empty garage and under $30, a free Rough or For Parts item worth $40 to $120 is always on offer, with no critical faults.

## 1.11 Daily and weekly rotation

| When | What changes |
|---|---|
| Daily | New feed, 3 shared Daily Deals, 3 goals, 1 modifier, 2 wanted orders |
| Weekly (Monday 00:00 UTC) | Market theme, category price trends, a collection set, a new contest |

- **Daily modifiers:** Rainy Day (sellers drop further), Picky Buyers (repaired items +8%), Fast Market (double offer speed), Honest Day (no misleading clues), and more.
- **Wanted orders:** "Needs a Good or better console, pays 110% of estimate, no fee."
- **Weekly themes:** Wheel Week, Retro Week, Project Car Week, Card Craze.
- **Collection sets:** keep 5 themed items instead of selling them, for a permanent trophy and small perk.
- There are no login streaks. Missing a day never costs anything.

## 1.12 Two players

- One player creates a room and gets a long random room code. The other enters it once. No email, no password.
- Players use nicknames and pick an avatar from a list.
- The shared page shows both players' rank, total profit, best flip, garage and recent flips.
- **Player sales:** offer an item at 50 to 150% of its recommended price. Known faults are always shown. No fee. It gives half XP and can happen once per item per day, so passing an item back and forth earns nothing.
- Both can play at different times. Nobody has to be online for a sale to finish.

## 1.13 Weekly contest

- **Contest Run:** both players start with $1,000 and get the same listings for 10 flips. Highest profit wins the week.
- Rank, tools, perks and passive income do not apply, so whoever has played more has no advantage.
- 3 attempts per week, best one counts. Your main save is not touched.
- The winner gets a trophy for the garage. A win history is kept.

---

# 2. Formula sheet

Every number here lives in `js/config.js`. `U(a, b)` is a seeded random number between a and b.

## Pricing

```
fullValue   = basePrice * variantMult * conditionMult * marketTrend
estimate    = fullValue * U(0.94, 1.06)
askPrice    = estimate * U(seller.askLow, seller.askHigh)
sellerFloor = askPrice * (1 - U(seller.dropLow, seller.dropHigh))
variantMult = common 1.0, uncommon 1.4, rare 2.5   (share 75%, 20%, 5%)
marketTrend = 0.85 to 1.15, set weekly
```

## Damage

```
askRatio     = askPrice / estimate
damageChance = min(0.92, baseOdds[tag] * seller.risk * (1 + max(0, 0.85 - askRatio)))
valueLoss    = fullValue * severityLoss
repairQuote  = valueLoss * U(0.35, 1.05)
currentValue = fullValue * max(0.15, 1 - sum of unrepaired severityLoss)
findChance   = min(0.95, 0.70 + toolBonus + perkBonus)
```

A repair is worth doing when `repairQuote < valueLoss * 0.95`.

## Haggling

```
leverage     = 0.6 * sum of repairQuote for faults you FOUND
hiddenFloor  = max(askPrice * 0.5, sellerFloor - leverage)

pointing out damage:    seller knew:     drop = max($1, leverage * 0.60, ask * 5%)
                        did not know:    drop = max($1, leverage * 0.35, ask * 3%)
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

offersPerMinute = 4 * demand(r) * eventMult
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
flipXP    = profit > 0 ? round(12 + 2 * sqrt(profit)) : 5
xpToNext  = round(40 * rank ^ 1.35)
income    = baseIncome * 1.4 ^ (level - 1)
upgrade   = baseCost * 1.8 ^ (level - 1)
```

**Reference test:** paid $3,520, sold for $4,400, fee $220, profit **+$660**.

## Balance check

A simulation of these flip formulas, 10 flips per session, starting with $500:

| Player | Margin on a typical flip | Flips that lose money | After 5 sessions | After 10 | After 20 |
|---|---|---|---|---|---|
| Careless (pays asking price, no checks) | -4% | 59% | $260, rank 4 | $100, rank 6 | $70, rank 8 |
| Average | +15% | 17% | $2,000, rank 6 | $5,700, rank 8 | $26,500, rank 11 |
| Skilled | +31% | 4% | $4,000, rank 6 | $15,700, rank 9 | $131,000, rank 15 |

What it does **not** cover: variants, tools, upgrade spending, garage slots, DIY repairs, jobs, businesses, events, or how long a flip takes a real person. Those numbers are starting guesses. Late-game cash grows fast for a skilled player, so retune after milestone 2 with real play.

---

# 3. Technical plan

## File structure

```
flip-rivals/
  index.html            one page, all screens
  CLAUDE.md             this file
  package.json          marks the code as modules, lists no packages
  css/
    theme.css           colours, dark mode, spacing
    app.css             layout and components
  js/
    main.js             starts the game, screen switching
    config.js           ALL balance numbers
    rng.js              seeded random numbers
    state.js            game state and the only functions that change it
    save.js             localStorage, versions, export and import   (M2)
    data/
      items.js          item catalog and inspection spots
      text.js           descriptions, clues, seller lines
    systems/            pure logic, no page access, testable in Node
      listings.js  damage.js  haggle.js
      repair.js  offers.js
      ranks.js                                                 (M2)
      jobs.js  business.js  events.js  rotation.js              (M3)
      contest.js                                               (M5)
    ui/
      art.js  dom.js  feed.js  meet.js  garage.js
      workbench.js  selling.js  receipt.js
      profile.js  jobs.js  rivals.js                           (later)
    net/
      backend.js        the only file that knows Firebase       (M4)
  firestore.rules                                              (M4)
  README.md  .gitignore  .nojekyll
  tests/                Node's built-in test runner, no packages
```

Rules for the code: `systems/` never touches the page. `ui/` never does maths. Item art is original inline SVG. User-entered nicknames are always inserted as text, never as HTML.

## Saves

- One localStorage key, `fliprivals.save`, with a `version` number and a step-by-step upgrade path.
- Saves after each action. A backup of the previous save is kept in case one is corrupted.
- **Export and import code** in settings, because clearing browser data deletes the save.
- Time away counts only forwards. If the device clock moves back, no income is given.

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

### M2: Saves and ranks
Saving, export and import, ranks, perks, tools and garage slots. Adds consoles, wheels and project cars. Daily refresh and Daily Deals.
**Done when:** a reload in the middle of a deal resumes with the same outcome; a corrupted save falls back to the backup; rank unlocks work; the next day gives a new feed.
**Then:** both players play for a few days and balance is retuned.

### M3a: Jobs
Four job minigames, trade levels and DIY bonuses.
**Done when:** each job works by touch and mouse, pays out, and improves the matching repairs.

### M3b: Passive income and variety
Four businesses, random events, wanted orders, daily modifiers, weekly themes and collection sets. Adds street cars and dream cars.
**Done when:** income builds while away and stops at 4 hours; all 10 events can be triggered in tests; passive income stays under about 35% in a simulated week.

### M4: Two-player shared page
Room code, shared profiles and garages, fee-free player sales.
**Needs from the owner:** a free Firebase project (step-by-step instructions will be given).
**Done when:** two browsers can join a room; a sale completes with the seller offline; buying the same item twice is impossible; solo play works with the network off.

### M5: Weekly profit contest
Contest Run, shared seed, 3 attempts, results, trophies and win history.
**Done when:** both players get identical listings; attempts are limited; the week closes correctly for players in different time zones.

### M6: Polish and phone controls
Swipe to dismiss, haptics where supported, sound with a mute button, animations, first-run tutorial, reduced-motion support, add to home screen, offline loading, New Garage.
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

## How to deploy

- **Repository:** `flip-rivals-k7x2q`, public, on the owner's GitHub account. The name differs from the project folder on purpose. Show the owner what will be pushed and wait for approval. Never force-push.
- **Live URL:** https://juagonz9876.github.io/flip-rivals-k7x2q/ (live since 2026-12-26).
- **Setup:** GitHub Pages, "Deploy from a branch", branch `main`, folder `/ (root)`. There is no build and no workflow file. `.nojekyll` tells GitHub to serve the files as they are.
- **To deploy:** run `node --test`, commit, push to `main`. Allow a few minutes, then reload the live page.
- **Before each push:** check that no real names, emails, keys or private links are in the files, the commit notes or the commit author. Commits are made as "Claude".
- **All paths must stay relative.** A path starting with `/` breaks at the subpath. `tests/paths.test.js` checks this.
