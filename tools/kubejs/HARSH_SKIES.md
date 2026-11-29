# Harsh Skies (Part II)

Blue Skies' two dimensions, the Everbright and the Everdawn, made deadlier and worth the trip for mid-game players (owner
decision, 28 November 2026: "Yes, all of it").

**Why they felt safe** (read from Blue Skies 1.3.31):
- Its monsters rarely spawn. Light doesn't matter to them: each spawn try goes through only 1 time in 150 on the
  surface, or 1 in 50 in caves below sea level (`SkiesEntityTypes$SpawnConditions`). The odds are in its code, with no
  setting, so the dimensions' own light rules change nothing.
- They're about vanilla strength: 16 to 30 health, hits of 3 to 8.

**Why mid-game players stayed away:** inside its dimensions, Blue Skies cuts other mods' gear down. A melee hit with an
outside weapon does `min(7, damage × 0.3)` (a netherite sword's 8 becomes 2.4; the Anamian Axe, the Syndicate Slayer and
the Deepdelver's Maul hit for 7 at most). Ranged hits are capped at 5, outside armour loses 2 to 4 points a piece, and
outside tools mine at bare-hand speed. So the danger here is sized to Blue Skies' own gear (its best sword hits for 11),
and the pay is in what mid-game players chase. Details: `research/dimensions/BLUE_SKIES_GEAR.md`.

## Files

- `tools/kubejs/server_scripts/part2/harsh_skies.js` → `<server>/kubejs/server_scripts/part2/`, then `/reload`. Part II
  only. It needs Blue Skies, and uses, when they're there:
  - `part2/blood_pool.js` (`global.BloodPool.addDrops`) for the bosses' Drops. Without it, bosses pay no Drops and the
    log says so once.
  - `economy/black_market.js` (`global.Economy`): Hush Coins for Elites, and its AFK check for the packs.
  - `startup_scripts/potato_press.js` for the Enchanted Potato item, and Farmer's Delight for potato crates. Without an
    item, none is dropped and the log says so once.
- `tools/kubejs/startup_scripts/harsh_skies_hooks.js` → `<server>/kubejs/startup_scripts/` (server only), then **restart**
  the server (`/reload` doesn't load startup scripts). It raises the monsters' ranged and special attacks (see "Tougher
  monsters"); without it, only their melee is raised, and `/harshskies status` says so. It only hands Forge's damage event
  to the server script, so the rules stay reloadable.
- `anamian_axe.js` and `deepdelver_maul.js` (changed with it): the four bosses are in `BOSS_SOULS` and `BOSS_GRIT`, and
  each asks `global.HarshSkies.bossPays` before counting one as a boss (see "Once a dungeon").
- Tests: `tools/tests/suites/harsh_skies.test.js`, and new checks in `anamian_axe.test.js` and `deepdelver_maul.test.js`.

## Tougher monsters

Every Blue Skies monster that comes into either dimension (spawned, summoned, from a spawner, or loaded for the first time
since the script went in) is changed once, and marked (`harsh_skies` tag) so a chunk loading again doesn't do it twice.
The changes are to its base values, which are saved with the creature.

| | Ordinary | Elite |
|---|---|---|
| Health | ×2 | ×4 |
| Damage (melee) | ×1.5 | ×1.5, plus Strength I |
| Damage (spit, other projectiles, special attacks; needs the hook) | ×1.5 | ×2 |
| Speed (walking and flying) | ×1.15 | ×1.15, plus Speed I |
| Sight range | at least 32 blocks | at least 32 blocks |
| Knockback resistance | own | at least 0.6 |
| Look | own | named "Elite …" in gold, glowing |

How the damage is raised:
- **Melee** uses the monster's attack damage, which is raised as it arrives. An Elite's Strength I adds 3 more.
- **Everything else** a toughened monster deals goes through the hook, before armour. That covers a Venom Spider's spit
  (a fixed 3, so 4.5, or 6 from an Elite), other projectiles, and special attacks of other damage types.
- **No doubling:** the hook leaves alone the one kind of hit the attack damage already covers, a monster's own hit with
  the ordinary mob damage type.
- Toughened monsters keep all of this while the system is off.
- **Blue Skies' own cap:** in its dimensions, any indirect hit (a projectile, or anything with a separate shooter) is held
  to 5 after armour, whoever made it. So an Elite's spit (6) lands at 5 against an unarmoured target; armour usually
  brings it under 5 anyway. Direct special attacks aren't capped.

Left as Blue Skies made them: the four bosses, their summons (Artificial Golems, Nested Spiders, the Starlit Crusher's
roots, walls and leaves), and anything that comes in within 48 blocks of a living boss (the Crusher's Spewters and owls).
Other mods' creatures and Blue Skies' animals aren't touched.

## Packs

Every 60 seconds or so (±25%), each **survival** player in either dimension gets a pack of 2 or 3 of the biome's own
monsters, by Blue Skies' own spawn weights:

| Where | What comes |
|---|---|
| The Everbright's land | Armored Frost Spirits, Polargeists, Diophyde Prowlers; Crynoceros in the Brightlands and Snow-Covered Pines; Shrumpties in the Slushlands |
| Its seas and shores | Armored Frost Spirits and Whistleshell Crabs (Seclams never come: they never move) |
| The Everdawn | Venom Spiders, Infested Swarmers, and Emberbacks or Nyctoflies by biome |

- They come **behind** the player (within 70° of straight back), 16 to 28 blocks off, on ground where they can stand,
  within 2 blocks of each other.
- **No pack:**
  - while 8 or more Blue Skies monsters are within 32 blocks;
  - for an AFK player (the black market's own AFK check);
  - in a Blue Skies dungeon, or within 48 blocks of a living boss;
  - while the average tick takes more than 40 ms;
  - on Peaceful;
  - for a player who has only just arrived (they get one period first).
- **Never** within 25 blocks of a Warding Pearl (Blue Skies' own reach for it), or within 12 blocks of any player.
- **Elites:** each monster in a pack has a 10% chance of being an Elite.
- The first time a player is in either dimension, they're told once what's changed, and that `/harshskies` shows their
  progress.

## The pay

**Only pack monsters pay**, and only when an online player kills them (not a machine's fake player, not `/kill`). So
spawners and spawn eggs can't be farmed for it.

| Kill | Pays |
|---|---|
| An ordinary pack monster | a potato crate (9 potatoes), 10% of the time |
| An Elite | 1–2 Enchanted Potatoes where it dies (160 potatoes each), and 1–2 Hush Coins to its killer |

**At most**, for a player who kills everything as it comes: about 150 monsters an hour, so about 15 Elites (15–30
Enchanted Potatoes, 2,400–4,800 potatoes' worth, and 15–30 coins) and about 13 crates.

### The bosses

Each pays like the Twilight Forest boss it ranks with (`research/DIMENSIONS_INTEGRATION.md`, sections 3 and 4).

| Boss | Dimension | Paid like | Drops of Blood | Potato crates | Spoils (draws) | Souls / Grit |
|---|---|---|---|---|---|---|
| Summoner | the Everbright | the Lich | 400 | 20–40 | 3 | 150 |
| Alchemist | the Everdawn | the Knight Phantoms | 500 | 24–48 | 3 | 200 |
| Starlit Crusher | the Everbright | the Hydra | 650 | 32–48 | 3 | 300 |
| Arachnarch | the Everdawn | the Ur-Ghast | 800 | 40–56 | 4 | 300 |

- **The hoard:** the crates and spoils spill out where the boss dies, from a loot table this script makes
  (`trollcraft:harsh_skies/<boss>`). The spoils are the Twilight peers' vanilla ones: diamonds, experience bottles,
  enchanted books (treasure books for the last two), emeralds, golden apples and, for the last two, enchanted golden
  apples. The Twilight charms are left out.
- **Drops** go to the Pool in full, with the credit split among the survival players within 64 blocks; the killer takes
  what's left over, as in `boss_blood.js`. Everyone online is told by the Blood God (`player.tell`, never `tellraw @a`).
- **Souls and Grit** go to the Anamian Axe or the Deepdelver's Maul if its holder made the kill.
- Blue Skies' own loot bags still drop as before.

### Once a dungeon

Blue Skies' bosses can be summoned again: with their own arc every 3 minutes, or with keys bought from the Gatekeeper.
So a boss pays only when:
- a dungeon's keystone summoned it (`isDungeonSpawned()`);
- it wasn't summoned again with an arc (`isBossRespawned()`);
- its dungeon (`getHome()`, in that dimension) hasn't paid before.

The Axe, the Maul and this script all ask `bossPays` as the boss dies, in whatever order their handlers run. The first
asker claims the dungeon for that boss, and every asker about the same boss gets the same answer. A boss that doesn't pay
is an ordinary kill for the Axe and the Maul, and its fighters are told it pays nothing more. If Blue Skies' methods
can't be called, its saved data is read instead (`DungeonSpawned`, `BossRespawned`, `BossHomePos`). If the home can't be
read at all, the 64-block square it died in stands in for it.

## The conquest

Blue Skies stops weakening a player's outside gear once their progression is 3 in **both** dimensions. Its four bosses
only give 1 and 2 in each, so in 1.3.31 nobody can reach it in survival.

A player who has **helped kill all four bosses** gets it: this script runs Blue Skies' own command as them,
`/execute as <player> run blue_skies set_progression everbright 3` and the same for `everdawn`. From then on their
own gear works at full strength in both dimensions, and everyone online is told.

- **Helped** means being a survival player within 64 blocks when the boss died. Every kill counts here, re-summoned
  bosses included.
- If the command fails, it's tried again when they next log in.

## Commands

| Command | Who | Does |
|---|---|---|
| `/harshskies` | anyone | Their own conquest: which bosses they've helped kill |
| `/harshskies status` | op | On or off, the settings, the counts so far, the conquerors, ticks, whether Warding Pearls are respected |
| `/harshskies on` / `off` | op | Off: no tougher monsters, packs or Elites (monsters toughened already stay so). The bosses still pay and still count toward the conquest. Saved across restarts |
| `/harshskies pack` / `pack elite` | op, in either dimension | A pack behind them now, ignoring the cap and the timer (`elite`: the first one an Elite) |
| `/harshskies conquer <player>` | op | Gives the conquest now |
| `/harshskies unconquer <player>` | op | Takes it back: progression 2 in both dimensions (Blue Skies' progression can't be read, and kills from before the script aren't in its records, so going lower could take away what was earned) |
| `/harshskies log` | op | The last 20 boss payouts |

## Settings (top of `harsh_skies.js`)

- `TOUGHER`, `OTHER_DAMAGE` (ranged and special attacks), `ELITE`, `ELITE_CHANCE`, `MINIONS`, `BOSS_RADIUS`.
- Packs: `PACK_SECONDS`, `PACK_JITTER`, `PACK_SIZE`, `PACK_CAP`, `PACK_COUNT_RADIUS`, `PACK_DISTANCE`, `PACK_SPREAD`,
  `PACK_GAP`, `PACK_TRIES`, `PACK_MAX_TICK_MS`, `PEARL_RADIUS`, `CHECK_TICKS`, and `BIOME_PACKS` / `DIM_PACKS` (what
  comes where).
- Pay: `CRATE_CHANCE`, `ELITE_POTATOES`, `ELITE_COINS`, and `BOSSES` (Drops, crates, spoils). Souls and Grit are in
  `BOSS_SOULS` (`anamian_axe.js`) and `BOSS_GRIT` (`deepdelver_maul.js`).
- `CONQUEST_LEVEL` (3), `TAKEN_BACK_LEVEL` (2), `INTRO`, `FIGHTER_RADIUS`, `NO_PAY_DAMAGE`, `LOG_SIZE`.
- `DATA_KEY` (`harsh_skies`): where the dungeons paid, the conquest records and the counts are saved. Don't change it on
  a live server.

## Cost to the server

- Toughening is a few attribute changes as a monster arrives; nothing runs afterwards.
- Packs add monsters, capped at 8 near each player, and wait while ticks are slow. In the 25 November measurements
  (`research/LATENCY_DEEP_DIVE.md`), Everbright creatures cost roughly 1 ms a tick for every 50. Nine players there with
  full packs would add about 70 creatures, so about 1.5 ms.
- The pack check runs every 5 seconds: one pass over the server's entities when a pack is due, and a few block
  lookups.

## Test plan (an op and a player in survival)

1. `/harshskies status`: "On", and "Warding Pearls are respected" (if it says NOT, Blue Skies' classes couldn't be
   loaded: see the log).
2. In the Everbright, `/summon blue_skies:polargeist ~ ~ ~3`, then
   `/data get entity @e[type=blue_skies:polargeist,limit=1,sort=nearest] Attributes`: max health base 52 (from 26),
   attack damage 6.75.
3. `/harshskies pack elite`: 2–3 monsters come behind you, one named "Elite …", glowing. Its health is 4× its kind's.
4. As the player, stand still in survival for a minute and a half: a pack comes from behind. Go AFK: none.
5. Kill the Elite: Enchanted Potatoes drop and you're told what it paid; your Hush Coins go up.
6. Place a Warding Pearl and stand by it: no pack within 25 blocks of it.
7. Summon the Summoner at its keystone with 4 blinding keys and kill it near the player: the hoard spills out, the Pool
   rises by 400, and everyone sees the Blood God's line. Summon it again with its arc and kill it: nothing more, and the
   fighters are told why.
8. `/harshskies conquer <player>`, then hit a monster with a netherite sword: full damage (8, not 2.4).
   `/harshskies unconquer <player>`: 2.4 again.

## Checked on the test server (28 November 2026)

No real player was online. Packs were sent at a Forge stand-in player through `/harshskies pack` (a temporary probe).
- **The classes load:** Minecraft's `Attributes`, and Blue Skies' `EntityUtil` and `SkiesPoiTypes`. KubeJS's class
  filter allows them, and all 27 scripts loaded with 0 errors and 0 warnings.
- **Tougher monsters:** a summoned Polargeist had health 52/52 (from 26), damage 6.75, speed 0.265, sight 32 and the
  `harsh_skies` tag.
- **A pack with an Elite:**
  - The Elite was an Elite Polargeist with 104/104 health, 0.6 knockback resistance, glowing, Strength and Speed, its
    name shown.
  - Its packmate was an Armored Frost Spirit with 40/40 health.
  - Both came 18 blocks behind the player, on the ground.
- **Ground and biome lookups:** they work, and a snow layer counts as clear ground.
- **Warding Pearls:**
  - A placed pearl is found.
  - Of 12 packs forced next to it, the closest monster came 25.1 blocks from it.
  - This found and fixed a bug: reading the lookup with `Stream.toList()` gives one of Java's hidden list classes, which
    Rhino can't read. The script now uses `toArray()`, and the test mock fails on `toList()` the same way.
- **The dungeon check:** it answers, and returns false on open ground.
- **Boss methods:** `isDungeonSpawned`, `isBossRespawned` and `getHome` can be called from a script. A summoned Summoner
  isn't dungeon-spawned, so `bossPays` says no. Its saved `BossHomePos` is `{X, Y, Z}`, the form the fallback reads.
- **The hoards:** `/loot spawn` from the Arachnarch's table gave 46 potato crates and 4 spoils.
- **Fake players:** Forge's fake players aren't in the server's player list, so a machine's kill never pays.
- **`/reload`:** five reloads, each loading all 27 scripts with 0 errors and 0 warnings. That the old pack loop stops on a
  reload is checked by the offline tests only: the loop acts only for real players.

**With the owner playing** (the same day, on the test server). The stand-in couldn't do these: Blue Skies keeps
progression in its own player data, which Forge's stand-in players don't have, and the packs and pay act only for players
in the server's player list.
- **The penalty, then the conquest:**
  - Before the conquest, about 22 netherite sword hits took a 52-health Polargeist only to 15.6, about 1.7 a hit (2.4 at
    most for a full swing).
  - `/harshskies conquer` worked: Blue Skies' own command succeeded for the real player.
  - Afterwards, 9 hits killed a fresh one, about 5.8 a hit (8 for a full swing). So the conquest lifts the penalty.
  - `/harshskies unconquer` worked too, setting progression 2 in both dimensions.
- **Automatic packs:** the first came 55 seconds after packs were switched on, and more followed about once a minute. In
  the Slushlands they included Shrumpties, that biome's own monster.
- **Elites for a real player:**
  - Two Elites at 4× health: an Armored Frost Spirit at 80 and a Shrumpty at 64. One was forced, the other won its own
    10% roll.
  - Killing them dropped 4 Enchanted Potatoes, which the player picked up, and gave 3 Hush Coins (the black market's log:
    "+2 coins (Harsh Skies Elite)", then "+1").
- **Packs left behind:** packs a player outruns stay where they came, beyond the monsters' 32-block sight, and despawn
  once the player is far enough away.
- **Ticks:** 11 to 13 ms with one player and packs around.

**The ranged-damage hook** (after a restart, 28 November 2026; the server's `/damage` command hit fresh 10-health pigs):
- The hook loaded (6 of 6 startup scripts, 0 errors), and `/harshskies status` reported it.
- A 2-damage projectile from a toughened Venom Spider (a real `blue_skies:venom_spit` as the projectile) did 3; from an
  Elite it did 4.
- The spider's own direct magic hit of 4 did 6.
- Its ordinary melee hit of 4 did 4, so melee isn't doubled.
- A projectile from something untoughened was untouched.
- Larger indirect hits (4 boosted to 6 or 8) landed at 5: that's Blue Skies' own cap on indirect hits in its dimensions,
  and a plain 6-damage projectile was cut to 5 the same way.

## What couldn't be verified

- **A boss in a real dungeon:** a key-summoned boss paying once (the hoard, Drops, Souls and Grit), and its arc re-summon
  not paying. Only the parts were tried: the boss methods, `bossPays`, and the hoard table. The offline tests cover the
  rest.
- **Crates:** about ten ordinary pack monsters were killed and none dropped one, which is ordinary luck at 10% each.
- **The first-visit message and the AFK check:** not watched for in the test.
- **What else progression 3 opens in Blue Skies,** if anything.
- **Packs in harder terrain:** caves, forests (treetops count as ground), shores and steep ground.
- **The balance and the cost with a full server:** whether ×2 health and packs of 2–3 a minute feel right against Blue
  Skies' own gear, whether the pay is worth the trip, and the tick cost with many players there.
