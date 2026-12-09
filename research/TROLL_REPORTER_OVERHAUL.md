# The Troll Reporter overhaul (design brief)

**Proposed, not built.** The owner asked for this on 9 December 2026:

> "I understand there are several pending trolls, and it can be difficult to be on at the same time as an admin so I am
> happy to announce the overhauled troll reporter! The features of this new update will include cooperative trolling,
> offline rewards, virtual deposits that rewarded coins will sit in until claimed, and a bragging rights function!"

This brief maps the four features onto `economy/trolls.js` and one new script, `economy/dead_drop.js`. Every number in
it is a proposal. The open decisions are in section 9, and nothing gets built until the owner settles them.

## 1. What's there now, and what gets in the way

| Step | Today | The problem |
|---|---|---|
| Filing | `/troll report <victim> <what>` (`report()`, line 258) | Only ops who are online at that moment are told (line 268). An op who logs in later isn't told anything |
| Witnessing | `/troll witness <n>` | Players can't list open reports, so the report number has to be passed around by hand |
| Judging | `/troll approve <n> <points>`, `/troll deny <n>` (op) | They already work with the troller offline, and from the server console (in the code; not tried) |
| Coins | `payCoins()` (line 178): into the troller's inventory if online, or `pendingCoins` paid at their next login | Coins that don't fit drop at the player's feet (black market `giveCoins()`, line 506) |
| Telling the troller | `record()` tells only an online troller (line 242) | Offline, they hear only "Your trolls paid N while you were away". A denial is never told |
| Telling the victim | Nothing for an approved report | Their good-sport points arrive silently |
| Credit | One troller per troll | No way to share a troll with partners |
| Anonymity | Players see "someone" in `/trolls log` | No way to take credit, even when the troller wants to |

## 2. Offline rewards: nobody has to be online at the same time

- **A digest at login.** Anything a player would have been told while online is saved instead, and shown when they log in:
  - their traps that were sprung;
  - reports approved, with the points and coins;
  - reports denied, with the op's reason;
  - crew invitations;
  - brags against them;
  - for victims: "You were trolled: *what*. +N good-sport points." The troller isn't named (`TELL_VICTIM`).
- **Ops see the queue at login:** "3 troll reports are waiting, the oldest 4 days: /troll pending".
- **`/troll deny <n> [reason]`:** the reason goes to the reporter.
- **Judging from the console:** `/troll pending`, `approve` and `deny` need only permission level 2, which the console has, so an admin can clear the queue from Bisect's panel without logging in. TROLLS.md will say so once it has been tried.
- **In the code:**
  - a new `notify(server, uuid, text)` tells an online player at once, or else adds the text to `D.inbox[uuid]` (newest 20 kept);
  - `record()`, `approve()`, `deny()` and the crew and brag commands all go through it;
  - `PlayerEvents.loggedIn` (line 330) prints the inbox and empties it, and for ops adds the queue line.
- **Possible addition: deputies** (decision 4). Named players who aren't ops could judge reports (`JUDGES` in the settings), so someone who plays at other hours can clear the queue. A deputy can't judge a report they're on (troller, crew, victim or witness).

## 3. The Dead Drop: coins wait until they're claimed

- **A new script, `economy/dead_drop.js` (`global.DeadDrop`),** with its own saved data, `persistentData['dead_drop']`:
  `{ v, accounts: { uuid: { name, coins, paidIn, claimed } }, ledger: [ { t, u, n, reason } ] }`. The ledger keeps the newest 200 entries.
  - It's its own script rather than part of `trolls.js` because other payouts need it too. The Helldivers II rewards are the first: ops can pay players who are offline.
- **API:**
  - `deposit(uuid, name, n, reason)`;
  - `balance(uuid)`;
  - `claim(player, n)`, which returns `{ ok, text }`;
  - `take(uuid, n)`.
- **Players:**
  - `/deaddrop` shows the balance and the last few deposits.
  - `/deaddrop claim [n]` pays out real Hush Coins through `global.Economy.giveCoins`. It pays only what fits in the main inventory: 64 for each empty slot, plus the room left in stacks of coins. The rest stays in the Dead Drop, so nothing is dropped.
  - Claiming is refused while a player's belongings are held in a vault, because a claim then would be lost with the kit:
    - in a Purge (`global.Purge.isFighter(player)`);
    - in an arena match (`global.Gladiator.isFighter(uuid)`);
    - during the Shrine's night (`global.Shrine.eventOn()`).
  - At login: "Your Dead Drop holds 12 Hush Coins: /deaddrop claim". Deposits from outside the Troll Log are listed with their reason, for example "+5: Helldivers II, Suicide Mission". The Troll Log's digest already covers its own.
- **Ops:**
  - `/deaddrop give <player> <n> <reason>` pays rewards and refunds, and works on players who are offline. Offline names are looked up in the Dead Drop's own records, then in FTB Teams, because `getProfileCache().get(name)` throws in Rhino.
  - `/deaddrop take <player> <n>` makes corrections.
  - `/deaddrop list` shows every balance.
- **`trolls.js`:**
  - `payCoins()` becomes `DeadDrop.deposit(u, name, n, 'troll')`, so all troll coins go to the Dead Drop, online or not (decision 2).
  - Without `dead_drop.js` it falls back to today's behaviour, and `/trolls check` says the Dead Drop isn't installed.
  - The first load with both scripts moves `pendingCoins` into the Dead Drop and removes it, so owed coins aren't lost.
- **Later, if wanted:** the black market's `giveCoins()` could send its overflow to the Dead Drop instead of dropping it on the floor. That change would cover bounties, Harsh Skies, the Otherside and the `/back` refunds too.

## 4. Cooperative trolling: crews on reports

- **How a crew forms:**
  - The reporter files as now, then names partners with `/troll crew <n> <player>`.
  - A partner counts once they accept with `/troll join <n>`.
  - It works in either order: a player who sees a report in `/troll reports` can ask with `/troll join <n>`, and the reporter accepts with `/troll crew <n> <player>`.
  - Both sides have to agree, so nobody is dragged into a report and nobody gets a free ride.
  - `/troll leave <n>` takes a partner off; `/troll kick <n> <player>` (the reporter or an op) removes one.
  - The crew is the reporter plus up to 3 partners (`CREW.max = 4`).
- **Who can't be crew:** the victim, the report's witnesses, and anyone the game sees sharing an internet connection with someone already on the crew, when both are online as they join. Crew members can't witness their own report. The op who judges sees the crew in `/troll pending`, and decides the rest.
- **Scoring:**
  - The op's points are the value of the troll.
  - The crew's pot is that value plus 25% for each partner (`CREW.bonusPerMember`), split evenly.
  - Coins are 1 per 100 points of the pot, also split, with the leftover going to the reporter first.
  - The victim's good-sport points are 10% of the pot, and the Blood Pool gets the whole pot, credited to each member for their share.

  | A 300-point troll | Pot | Each gets | Coins | The victim | Blood Pool |
  |---|---|---|---|---|---|
  | Alone | 300 | 300 | 3 | 30 | 300 |
  | Crew of 2 | 375 | 188 / 187 | 2 / 1 | 38 | 375 |
  | Crew of 3 | 450 | 150 | 2 / 1 / 1 | 45 | 450 |
  | Crew of 4 | 525 | 132 / 131 / 131 / 131 | 2 / 1 / 1 / 1 | 53 | 525 |

  Each member makes less than a solo troller, but the crew as a whole makes more. That's the point: big pranks that need several people pay better overall, and nobody prints points by adding friends.
- **Manual reports keep their rule:** no repeat discount and no revenge bonus, because the op sets the value.
- **The log:** one entry for the troll, with `crew: [ { u, n, pts, coins } ]`.
  - Players see "a crew of 3 → Bo" in `/trolls log`; ops see the names.
  - Each member's `trolls` goes up by 1, and a new `coop` count is kept for `/trolls me`.
- **Automatic trolls stay solo:** one buyer, one trap. A standing crew that shares the black market's trolls is a later idea, if crews catch on.
- **In the code:**
  - `record()` takes `opts.crew` (the reporter first) and splits the points it has worked out.
  - `approve()` passes the members who accepted.
  - `witness()` refuses crew members.
  - New functions: `crewInvite`, `crewJoin`, `crewLeave` and `crewKick`.

## 5. Bragging rights: take the credit, take the risk

- **Numbered trolls:** each log entry gets a lasting `id` (`D.nextLog`; entries already logged are numbered when the new version first loads). `/trolls me` shows the ids, with a clickable `[brag]` next to each troll.
- **`/troll brag <id> [taunt]`** works on any troll the player made or was crewed on.
  - It can be used once per troll per player, at most once every 10 minutes (`BRAG.cooldownMinutes`).
  - The taunt is cleaned like report text, up to 80 characters.
  - Every online player sees "[TROLL LOG] Ana claims the Disguised TNT on Bo (2 days ago): *taunt*", and the Ministry answers: "The Ministry thanks Ana for the confession. It has been filed."
  - From then on, `/trolls log` shows Ana's name on that troll for everyone. A crew member who brags reveals only themselves.
- **Revenge:**
  - The victim is told who it was, and scores ×2 on the bragger for 48 hours (`BRAG.revengeHours`).
  - That needs revenge kept per pair. `lastTrolledBy { victim: { by, t } }` becomes `revenge { victim: { troller: until } }`.
  - Every troll still opens 24 hours, and a brag stretches it to 48. Revenge works on any of a victim's recent trollers, not just the last one.
  - Expired entries are cleared weekly.
- **Infamy:** the points of trolls a player has bragged about (their share) count as `infamy`.
  - `/trolls wanted` is the Infamy board, "The Ministry's Most Wanted".
  - The weekly recap names the week's most infamous player, if anyone bragged: "The Ministry's Most Wanted this week: Ana, 3 confessions, 750 points."
- **Trophies:** after bragging, `/troll trophy <id>` (or the `[mint a trophy]` button in the brag's reply) makes a trophy.
  - It costs 2 Hush Coins (`TROPHY.coins`), from the Dead Drop first, then the inventory.
  - The trophy is the victim's head (`minecraft:player_head`, `SkullOwner` by name, as the black market's menus already use), named "Trophy: Disguised TNT".
  - Its lore says "Bo fell for it, 7 Dec 2026" and "Claimed by Ana", with the taunt. It's marked `trollcraft:{trophy:1b}`.
  - Each member can mint one per troll.
- **Brags stay in game:** they go to each player with `player.tell`, so Simple Discord Link doesn't relay them. Relaying them is decision 5.

## 6. Smaller changes that come with it

- **`/troll reports`** (anyone) lists the open reports anonymously, for example "#12 someone → Bo: filled his house with chickens (1 witness, crew of 2)". Each comes with `[witness]` and `[join]` buttons, using the same `suggest_command` chat clicks as the black market's `[TYPE IT]` button. Witnessing still shows the witness who filed it, as now.
- **Where it happened:**
  - Each report keeps where it was filed: `where: { dim, x, y, z }`.
  - `/troll pending` shows it with a `[go]` button (`/execute in <dim> run tp @s x y z`) and the block-log check to run there (`/gl lookup radius.20 time.<age>d`; GriefLogger answers only a player in game, not the console).
  - Players are never told about the block log.
- **`/troll pending`** gets `[approve]` and `[deny]` buttons that fill in the command.
- **Reports already waiting carry over** (same saved data). Their crew, place and reason are simply empty.

## 7. Code plan

| File | Change |
|---|---|
| `economy/trolls.js` | Everything above. Saved data `v: 2`, migrated on load |
| `economy/dead_drop.js` | New: the Dead Drop |
| `tools/kubejs/TROLLS.md`, `tools/kubejs/DEAD_DROP.md` | Rewritten and new docs (rules, commands, settings, test plan, what couldn't be verified) |
| `CLAUDE.md`, `STORY.md` | The layout line and the Troll Log's commands |
| `tools/tests/suites/trolls.test.js`, `dead_drop.test.js` | New suites. `story.test.js` keeps its Troll Log checks; its "+1 Hush Coin" check (line 336) changes to the Dead Drop |

**Saved data, version 1 to 2:**

| Version 1 | Version 2 |
|---|---|
| `pendingCoins` | moved to the Dead Drop, then removed |
| `lastTrolledBy { victim: { by, t } }` | `revenge { victim: { troller: until } }`, with `until = t + 24 h` |
| log entries | `+ id` (numbered on migration), `+ crew`, `+ brags { uuid: { t, taunt } }`, `+ trophies { uuid: true }` |
| reports | `+ crew { uuid: { name, state: invited / asked / in } }`, `+ where`, `+ reason`, `+ decidedBy` |
| (none) | `inbox { uuid: [ { t, text } ] }`, `nextLog` |
| players | `+ infamy`, `+ brags`, `+ coop` |
| `week` | `+ infamy { uuid: pts }`, `+ confessions { uuid: n }` |

**New settings:**
```js
const CREW = { max: 4, bonusPerMember: 0.25 }
const BRAG = { revengeHours: 48, revengeMultiplier: 2, cooldownMinutes: 10, maxTaunt: 80 }
const TROPHY = { coins: 2 }
const INBOX_SIZE = 20
const TELL_VICTIM = true          // tell the victim of an approved report (without naming the troller)
const JUDGES = []                 // names of non-ops who may judge reports (decision 4)
```

**New and changed commands:**

| Command | Who | |
|---|---|---|
| `/troll reports` | anyone | The open reports, anonymous, with `[witness]` and `[join]` |
| `/troll crew <n> <player>` | the reporter | Names a partner, or accepts one who asked |
| `/troll join <n>`, `/troll leave <n>` | a player | Accepts or asks; leaves |
| `/troll kick <n> <player>` | the reporter, an op | Takes someone off the crew |
| `/troll brag <id> [taunt]` | a troller | Claims a troll publicly |
| `/troll trophy <id>` | a troller who bragged | Mints the trophy |
| `/troll deny <n> [reason]` | op | Now with a reason |
| `/trolls wanted` | anyone | The Infamy board |
| `/trolls me` | anyone | Now with troll ids, `[brag]`, Infamy and the Dead Drop's balance |
| `/deaddrop`, `/deaddrop claim [n]` | anyone | Balance; claim |
| `/deaddrop give <player> <n> <reason>`, `take`, `list` | op | Payouts, corrections, balances |

## 8. Build order and checks

1. **The Dead Drop, the login digest, the ops' queue line, deny reasons, `/troll reports` and where reports were filed.** This clears the backlog problem the owner raised, and could ship alone if the rest isn't ready.
2. **Crews.**
3. **Brags, Infamy and trophies.**

Each step gets its mock checks and a run of `node tools/tests/run_all.js`. The announcement promises all four, so they ship together.

**To check before shipping:**
- **Player heads in recipes:** whether any recipe in the pack takes `minecraft:player_head`. A 2-coin head mustn't feed one. If one does, the trophy becomes another item.
- **Brags on Discord (decision 5):** if they go there, they have to use `tellraw @a`. The taunt then needs `@` mentions and Discord formatting stripped, so a taunt can't ping `@everyone`.
- **In game:** that `/deaddrop claim` counts inventory room correctly with coins of an older name (the black market's `refreshCoins` swaps them), and that the clickable buttons fill in the command.

## 9. Decisions for the owner

1. **Crew scoring:** the pot plus 25% per partner, split evenly (recommended). The alternatives are an even split with no bonus, or full points for each member, which lets four friends turn one prank into four times the Blood Pool.
2. **What goes to the Dead Drop:** all troll coins (recommended, and what the announcement says), or only those earned while offline.
3. **When no admin acts:** nothing changes (recommended), or auto-approval, for example after 7 days with 2 witnesses at 100 points. Auto-approval clears the queue on its own, but three friends could approve each other's made-up reports.
4. **Deputies:** named non-op players who may judge reports. Recommended if a trusted player is on at hours the admins aren't.
5. **Brags on Discord:** in game only (recommended), or relayed with mentions stripped.
6. **Trophies:** yes, at 2 Hush Coins (recommended, if no recipe takes player heads), or no.
7. **Revenge on a brag:** ×2 for 48 hours (recommended).
