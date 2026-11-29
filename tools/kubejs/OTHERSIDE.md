# The Otherside: the Minister's lair (Part II)

Deeper and Darker's dimension, the Otherside, under the ancient cities, made a central plot point and much more lethal
(owner decision, 28 November 2026; the story is in `STORY.md`, "The Otherside is the Minister's lair").

**The story in one breath:** the Warden is the Minister's pet, Records Security since the dragon died. Players killed
Wardens for the Heart of the Deep that opens the Otherside, and looted the ancient cities, its house. The Minister sleeps
below the buried old world. Woken, and hungry, he has been drinking the Blood Pool from underneath. GorukTheDwarf's
people dug the ancient cities, and the Minister wants him. Act III moves down here.

**What players feel:** the Otherside listens. Noise wakes it, and what comes is worse the louder they are.

## Files

- `tools/kubejs/server_scripts/part2/otherside.js` → `<server>/kubejs/server_scripts/part2/`, then `/reload`. Part II
  only. It needs Deeper and Darker, and uses, when they're there:
  - `part2/blood_pool.js` (`global.BloodPool.addDrops`) for the Stalker's and the Wardens' Drops;
  - `economy/black_market.js` (`global.Economy`) for Hush Coins and the AFK check;
  - `startup_scripts/potato_press.js` (the Enchanted Potato) and Farmer's Delight (potato crates);
  - `startup_scripts/harsh_skies_hooks.js` with `part2/harsh_skies.js`: its damage hook raises these monsters' ranged
    and special attacks too, since they carry its toughened marks. Without it, only their melee is raised.
- `tools/kubejs/server_scripts/part2/deep_records.js` (changed with it): the Otherside's temples are Deep Records sites.
- Tests: `tools/tests/suites/otherside.test.js`, and new checks in `deep_records.test.js`.

## The Otherside listens

Every survival player in the Otherside has an **alarm**, from 0 to 100.

| Raises it | By |
|---|---|
| Sprinting | 2 a second (nothing in **Warden boots**, which silence your steps) |
| Mining | 1 a block |
| A hit dealt, a hit taken | 3 each (falls and other harm count as hits taken) |
| An explosion within 16 blocks | 12 |

It fades by 0.5 a second, or 2 a second while sneaking.

As it climbs, the Otherside answers. One stage at a time: each fires once, and fires again only after the alarm has
fallen well below it (the re-arm) and its cooldown has passed.

| At | What comes | Re-arm | Cooldown |
|---|---|---|---|
| 30 | A pulse of Darkness (8 s) and a heartbeat. "The Otherside is listening." | 15 below | none |
| 55 | A **hunting pack** of 2–4 of the biome's monsters, behind the player, 14–24 blocks off. "They heard you." | 15 below | 90 s |
| 80 | A **Stalker** follows, 18–26 blocks behind (200 health, 22-damage hits). "Something is following you." | 20 below | 10 min |
| 100 | A **Warden** rises 10–16 blocks away, with 15 s of Darkness and its emerging sound for everyone within 32 blocks. "The Minister's pet has woken." The alarm drops to 40. | 30 below | 15 min |

- Whispers come on the action bar, to that player only.
- If the highest stage reached can't act, the next one down comes instead. For example, with a Warden already within 48
  blocks, a Stalker comes.
- **Never:**
  - for creative players, or anywhere but the Otherside;
  - while the system is off.
- **Only the Darkness comes:**
  - for an AFK player (the black market's check);
  - while the average tick takes more than 40 ms.
- **The packs:**
  - The Echoing Forest sends Shattered.
  - The Deeplands send Shattered and Sculk Centipedes.
  - The Blooming Caverns send Sludge and Shattered.
  - Anywhere else, a mix of all three.
  - Never Sculk Snappers (they can be tamed) or fish. No pack while 10 of the alarm's monsters are within 32 blocks.
- The first time a player is in the Otherside, they're told what it is, how to stay quiet, what pays, and that
  `/otherside` shows how loud they are.

## Tougher monsters

Deeper and Darker's own monsters in the Otherside, as they arrive (once each; marked so a chunk loading again doesn't do
it twice):

| Monster | Normal | Here | Elite |
|---|---|---|---|
| Shattered | 50 health, 6 a hit, sees 10 blocks | 100, 9, sees 20 | 200 health, Strength, Speed, glowing, named, 0.6 knockback resistance |
| Sculk Centipede | 20, 3 | 40, 4.5 | 80 |
| Sludge | 16, 4 | 32, 6 | 64 |
| Shriek Worm | 100, 7 | 200, 10.5 | (never in a pack) |

All of them are also 10% faster.

Left as they are:
- the Stalker, a mini-boss already;
- the Sculk Snapper, which can be tamed;
- the Stalker's leeches, and fish;
- the Warden.

Each monster in a hunting pack has a 10% chance of being an Elite. With Harsh Skies' damage hook installed, their ranged
and special attacks are raised as Harsh Skies' are (×1.5, Elites ×2), since they carry its toughened marks.

## The pay

**Only the alarm's monsters pay,** and only when an online player kills them (not a machine's fake player, not `/kill`).
Natural spawns and spawners can't be farmed.

| Kill | Pays |
|---|---|
| An ordinary hunt monster | a potato crate, 10% of the time |
| An Elite, or a Stalker the alarm brought | 1–2 Enchanted Potatoes and 1 echo shard where it dies, and 1–2 Hush Coins to the killer |
| A **temple Stalker** (from a vase, not the alarm) | **250 Drops of Blood**, split among the survival players within 64 blocks (the killer takes what's left over), as in `boss_blood.js`. Announced by the Blood God |
| **Each player's first Warden**, anywhere | **500 Drops** to each survival player within 64 blocks whose first Warden it is. "The Minister's pet bleeds." |

Stalkers the alarm brings never pay Drops, so making noise can't farm the Pool.

**The Deep Records** (`part2/deep_records.js`): books 1–5 turn up in the Otherside's temples. The apex and secret vaults
have a 50% chance; the basement, storage and fountain rooms 15%.

## Commands

| Command | Who | Does |
|---|---|---|
| `/otherside` | anyone | How loud they are, which stages that reaches, how to stay quiet, and whether their first Warden has paid |
| `/otherside status` | op | On or off, the stages and settings, the counts so far, who's in the Otherside and how loud, ticks |
| `/otherside on` / `off` | op | Off: no alarm, no hunts, no tougher monsters (those toughened already stay so). Stalkers and first Wardens still pay. Saved across restarts |
| `/otherside alarm <player> <0-100>` | op | Sets a player's alarm (for testing) |
| `/otherside stage <darkness\|hunt\|stalker\|warden>` | op, in the Otherside | Brings that stage at yourself now |
| `/otherside log` | op | The last 20 payouts into the Pool |

## Settings (top of `otherside.js`)

- `ALARM` (what raises it, the fades), `QUIET_BOOTS`, `STAGES` (levels, re-arms, cooldowns, whispers), `DARKNESS_SECONDS`.
- `TOUGH_IDS`, `TOUGHER`, `ELITE_CHANCE`, `ELITE`.
- Hunts: `HUNT_SIZE`, `HUNT_CAP`, `HUNT_COUNT_RADIUS`, `HUNT_DISTANCE`, `HUNT_SPREAD`, `STALKER_DISTANCE`, `WARDEN_DISTANCE`,
  `WARDEN_CLEAR`, `PLAYER_GAP`, `MAX_TICK_MS`, `BIOME_HUNTS`, `DEFAULT_HUNT`.
- Pay: `CRATE_CHANCE`, `ELITE_PAY`, `STALKER_DROPS` (250, the Minoshroom's rank), `WARDEN_DROPS` (500, the Knight
  Phantoms'), `FIGHTER_RADIUS`.
- `DATA_KEY` (`otherside`): where the first Wardens, the counts and the log are saved. Don't change it on a live server.

## Cost to the server

- The alarm is a few numbers per player, updated each second for players in the Otherside, plus three cheap event
  handlers (mining, hurt, explosions).
- Hunts add monsters only when a player is loud, capped at 10 near them, and wait while ticks are slow. Deeper and Darker's
  spawning was the costliest of the new dimensions in the November lag tests (`research/LATENCY_DEEP_DIVE.md`), so the
  cap matters.

## Test plan (an op and a player in survival, in the Otherside)

1. `/otherside status`: "On".
2. `/summon deeperdarker:shattered ~ ~ ~3`, then `/data get entity @e[type=deeperdarker:shattered,limit=1,sort=nearest] Health`:
   100.
3. Sprint for a while: `/otherside` shows the alarm climbing. At 30 the screen darkens and you hear a heartbeat.
4. `/otherside alarm <player> 56`: a pack comes from behind. Kill an Elite: Enchanted Potatoes and an echo shard drop, and
   your Hush Coins go up.
5. `/otherside alarm <player> 100`: a Warden rises. Kill it (or `/otherside stage warden`): 500 Drops, once.
6. Sneak, or wear Warden boots and sprint: the alarm falls.

## Checked on the test server (28 November 2026)

No real player was online. The stages were brought at a Forge stand-in player through `/otherside stage` (a temporary
probe).
- **Loading:** all 28 scripts loaded with 0 errors and 0 warnings, so the explosion event (`LevelEvents.afterExplosion`)
  exists, and `/otherside status` works.
- **Tougher monsters:** a summoned Shattered had 100/100 health, hit for 9, saw 20 blocks and carried the toughened mark.
  A Stalker stayed at 200.
- **Darkness:** fired.
- **A hunting pack** in the Deeplands: three Shattered, 16 blocks directly behind the stand-in, on the ground. One was an
  "Elite Shattered" with 200 health.
- **The Stalker** came 21 blocks off, untoughened, marked as the alarm's.
- **The Warden** rose 12 blocks away.
- **Harsh Skies' damage hook** covers them: a toughened Shattered's 4-damage projectile did 6. That's uncapped, since
  Blue Skies' cap on indirect hits is only in its own dimensions.

## What couldn't be verified

**With a real player** (stand-ins aren't in the server's player list, so the alarm and the pay don't act for them):
- **The alarm from real play:** sprinting, mining, hits and explosions raising it, sneaking and Warden boots quietening
  it, and the first-visit message.
- **The pay:** Elite and crate drops for a real kill, the coins, a temple Stalker's 250 Drops, and a first Warden's 500.
  The offline tests cover all of it.
- **The Deep Records in the temples:** books turn up when a player opens a temple chest for the first time.
- **Packs in harder terrain:** the Otherside's caverns, columns and water.
- **The balance and the cost:** whether the stages come too fast or too slowly, whether a Warden at 100 is fair, and
  the tick cost with several players making noise.
