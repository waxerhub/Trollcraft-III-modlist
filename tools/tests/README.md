# Script tests

These are offline checks for the KubeJS scripts in `tools/kubejs/`. There's a mock KubeJS 6 server written in Node (fake players, levels, commands, a tick scheduler, `persistentData`, FTB Quests and FTB Teams stubs), a lint for the Rhino rules in CLAUDE.md, and a check that the generated FTB Quests files are current and valid.

They run in about 6 seconds and touch nothing outside the repo (the generated-files check writes only to a temp folder). Run them after every script change, before anything goes on a server.

## Setup
You need Node 18 or newer. Install once:
```
cd tools/tests
npm install
```
`npm install` brings in acorn and acorn-walk, which only the lint needs. The suites themselves need nothing beyond Node.

## Running
| Command (from the repo root) | Runs |
|---|---|
| `node tools/tests/run_all.js` | the lint, then every suite; a summary table; exit 1 on any failure |
| `node tools/tests/run_all.js pool tree` | only suites whose name contains `pool` or `tree` (the lint still runs) |
| `node tools/tests/run_all.js --verbose` | every check, not just the failures |
| `node tools/tests/run_all.js --no-lint` | the suites only |
| `node tools/tests/suites/potato_tree.test.js` | one suite, printing every check |
| `node tools/tests/lint_rhino.js [files]` | the lint only (all scripts, or just the files given) |

From `tools/tests`, `npm test` runs `run_all.js`.

Each check prints one line, `ok   <what>` or `FAIL <what>  <detail>`, and each suite ends with `ALL PASSED` or `N FAILED`. The runner shows the FAIL lines, plus the last lines of any suite that crashed or timed out.

## The suites
| Suite | Scripts loaded | Covers |
|---|---|---|
| `blood_pool` | `part2/blood_pool.js`, `blood_tank.js`, `dimension_gates.js` and the Part I economy, factions and story | Tiers and what each one seals, the Potato Tithe, Potato Standing and ranks, rank-locked crafting (including autocrafters), the conversion of mod crafting formats, `/bloodpool audit`, the dimension gates, the Blood Tank, the black market's standing locks, the Spirit Reanimator sealed until Tier 9 (crafting, placing, opening) |
| `dragon_hoard` | `part2/dragon_hoard.js` | Dragon lair chests: 3–5 bonus stacks in caves and 1–3 in roosts, scales and blood of the lair's type, nothing the Pool seals |
| `deep_records` | `part2/deep_records.js` | Deep Record books in structure chests: unlocking by Pool tier, books 6–8 only in End Cities, chances per site (the Otherside's temples included), chest minecarts, the discovery log, `/deeprecords` |
| `otherside` | `part2/otherside.js` (with `harsh_skies.js` for its damage hook) | The Otherside's alarm: what raises it (sprinting, mining, hits, explosions) and fades it (time, sneaking, Warden boots), only for survival players there; the stages (Darkness, a hunting pack by biome from behind, a Stalker, a Warden), re-arming, cooldowns, the highest that can act, nothing but Darkness for AFK players or slow ticks; tougher monsters (Stalker, Snapper and Warden left alone) and Harsh Skies' hook covering them; the pay (only the alarm's monsters; Elites, crates, alarm Stalkers never paying Drops, temple Stalkers split 250, each player's first Warden 500, fake players and `/kill` nothing); the commands, `/reload`, the saved data before the server starts |
| `harsh_skies` | `part2/harsh_skies.js` and `startup_scripts/harsh_skies_hooks.js` (with `boss_blood.js` and `twilight_bosses.js` for the peers' numbers) | Blue Skies' monsters tougher in its two dimensions only, their spit and special attacks raised through the hook (melee never doubled, Elites more, the hook warning and not erroring) (bosses, their summons and anything near a living boss left alone, never twice); packs behind each survival player on a timer, the cap, AFK, creative, dungeons, bosses, slow ticks, Peaceful, no ground, Warding Pearls and other players kept clear (randomised); Elites' names, effects and health; pack monsters' pay (crates, Enchanted Potatoes, coins; nothing from natural spawns, fake players or `/kill`); the bosses once a dungeon (keys, arcs, eggs, `/kill`, the Axe and Maul asking first, saved data instead of methods, no Blood Pool), paid like their Twilight peers; the conquest (all four, retry at login, `conquer`/`unconquer`); status, `/reload`, the saved data before the server starts |
| `boss_blood` | `part2/boss_blood.js` | Twilight Forest boss kills pay the Pool on the ladder: the split among fighters, Lich shadow clones, the Knight Phantom group, `/kill`, bosses from a spawn egg or `/summon` (no home, read from the boss or its saved `HomePos`) paying nothing, `/bossblood` |
| `purge` | `part2/purge.js` | The Purge engine and the Potato Heist: the steal maths, the Tithe, rank floor, repeats and grudges; last-hit credit, combat logging, AFK and the sanctuary; kits and the vault (round trip with NBT, extras, kit lives, death and respawn, failed saves, partial hand-backs); blocked teleports; restarts; the commands |
| `shrine` | `part2/shrine.js` | The Shrine Awakens (built so far): the sites, `/shrine status` and the directions from the castle; the rise layer by layer (slices cleared first, players moved out of the footprint, chunk loading, the effects, pausing, a layer that fails, `/reload` and restarts), the busy checks, and `/shrine reset confirm` |
| `hexerei_cauldron_guard` | `startup_scripts/hexerei_cauldron_guard.js` | The modpack fix for the Mixing Cauldron crash: clicks on an empty tank cancelled, every other click let through, nothing registered on a server or without Hexerei |
| `potato_tree` | the same plus `part2/potato_tree.js` | Tree nodes: gear (Tinkers materials, armour), placing and using, AE2 parts, handed-in potatoes counting toward rank (offline owners and part-paid nodes too), `/potatowar pay` (crates, Enchanted Potatoes, refusals, give-backs, the late nodes' units), the crate task next to each potato (armed with a button and its timer at 0, Quark's and Farmer's Delight's crates, ticks when paid, still works after `/reload`), catch-up at Tier T−2, `/potatowar next`, `/potatotree`, running without FTB Quests |
| `tree_costs` | the tree's nodes and tiers against every recipe in `research/index` | Every node's item cost can be made at its own tier without what the node unlocks (the Deployer trap of 25 November 2026); no cost names a metal Almost Unified replaces, but the two known ones |
| `generated_files` | `tools/ftbquests/generate_quests.js` | The committed quest files and `potato_tooltips.js` are what the generator makes now. The quest files only use FTB Quests 2001.4.22 task and reward types. Ids are valid and unique, and every node has its quest and stage, and its crate task (task 15, optional, right after the potato; none for a price in Enchanted Baked Potatoes) |
| `potato_tooltips` | `client_scripts/potato_tooltips.js` | The tier, rank and node lines, and their ✔/✘ against a player's stages |
| `black_market` | `economy/black_market.js`, `bounties.js`, `factions/portal_ambush.js` | Hush Coins, the Hooded Merchant, the shop window, contracts, traps, pranks, bounties |
| `tracker_alibi_trials` | the black market and `factions/trials.js` | The Tracker Compass, Homing Pig, Certified Alibi and trials |
| `end_lockdown` | `end_lockdown.js` and the economy and factions | Unsanctioned Eyes, the frame and portal seal, the portal-only End |
| `factions` | `factions/factions_config.js`, `factions_core.js` | Factions, ranks, invites, faction chat, `/faction` commands |
| `portal_ambush` | `factions/portal_ambush.js` | Portal ambushes, raids, "no getting away" |
| `story` | `story.js` and the Part I scripts | Acts, decrees, the record |
| `clean_slate` | `clean_slate.js`, `events/blood_portal.js` and the Part I scripts | The finale countdown, the Blood Portal, Blood Relics, the Archive books |
| `pig_escort_finale` | `events/pig_escort.js` | The Pig Escort and its finale |
| `pig_escort_hard` | `events/pig_escort.js` | Hard mode: growing waves, elite raiders, pig damage scaling |
| `disguise` | `disguise.js` | `/disguise` and `/undisguise` |
| `techno_tribute` | `techno_tribute.js` | The `/techno` show |
| `smite`, `superaura` | `smite.js` | `/smite`, `/aura`, `/superaura` |
| `fake_players` | `fake_players.js` | The pretend players |
| `give_limits` | `give_limits.js` | Which `/give` commands are refused |
| `anamian_axe` | `anamian_axe.js` | The Anamian Axe: Souls per source, level-ups (enchantments, lore, netherite), Timber, Cleave, Bloodthirst, Blood Harvest, Judgement, offerings, open for grabs, commands |
| `division_sigil` | `division_sigil.js` | Extra Utilities' Division Sigil: taken away when something only *named* "Wither" dies, in either order of the death and the sigil's spawn; a real Wither's, thrown sigils and other drops left alone; pairing by tick, dimension and spot |
| `back_toll` | `back_toll.js` | `/back` costs 2 Hush Coins: charged, refused, refunded when no teleport happens, refunds owed across a logout |
| `chunk_loader_ban` | `chunk_loader_ban.js`, `startup_scripts/chunk_loader_ban_hooks.js` | ChickenChunks' loaders: the chunk hook notes only loaders and changes nothing, placed ones replaced with air (no drops) and counted, recipes removed, placing refused, right-click removes, items swept from inventories, containers and the ground, `/loaderban`, one loop after /reload; AE2's Spatial Anchor, Mekanism's recipes; chunks mods force let go of, `/forceload` kept (scripts' and ops', ranges, `~`), what was forced before the install, Alex's Caves' linked items, the report |
| `spirit_ban` | `spirit_ban.js`, and the shipped `tools/serverconfig/evilcraft-common.toml` | No boss, Wither or evoker spirit: whole-id patterns, the config naming the same mobs (EvilCraft's own five kept), spirits stopped as they appear (read from the spirit or its saved data), boxes emptied in the inventory and on the cursor as it changes, at login with the ender chest, and in any opened container (other data kept, ordinary spirits, players' spirits and empty boxes left alone), the message, `/spiritban`, saved data |
| `agricraft_only` | `agricraft_only.js`, `startup_scripts/agricraft_only_hooks.js` | Mystical Agriculture's crops only as AgriCraft plants: the growth hook says no to them and notes them (other crops, AgriCraft's own and client-side ones left alone, nothing changed mid-tick, no hook without AgriCraft), crops turned a tick later with AgriCraft's own state and starting numbers (a wrong property name fails), from the startup queue, as placed (a Deployer, nobody), as they try to grow, and when right-clicked while growing (a fully grown one left for its harvest); once per crop; broken with the seed dropped on ground without soil, without a plant, or when AgriCraft's crop takes no plant; the player told once, machines never; the insolator recipes removed and nothing else; `/agrionly`, `off` and `on`; many at once in one log line, `/reload`, saved data before the server starts and unreadable data, running without AgriCraft or without the hook |
| `adaptive_distance` | `adaptive_distance.js` | The simulation distance lowered where the time goes and given back: the start's grace, short spikes ignored, never below 4, the doubled wait after a bounce, the Shrine's night, nobody there, `/simdistance` and off/on over restarts, `/reload`, a dimension's own normal distance, no per-dimension tick times |
| `aether_spawn_fix` | `startup_scripts/aether_spawn_fix.js` | The Swets' and Aechor Plant's rules give the Aether's answers at thousands of made-up spots (banner colour, pattern, wall banners, the 40-block edge in every direction, unloaded chunks, Swet Capes); the flower scan remembered per chunk for 5 minutes; spawners and eggs left to the Aether; failures fall back with one warning; nothing ever logged as an error at start |
| `protected_areas` | `protected_areas.js` | Only allowed players break, place or right-click in an area; `allowUse` areas (the Castellan's castle) let everyone use doors and buttons but not buckets or fire |
| `enchanted_porkchop`, `fairy_wings` | those scripts | Their items |
| `nether_portal_whitelist` | `startup_scripts/nether_portal_whitelist.js` | The Nether unlock |

## The lint (`lint_rhino.js`)
**Errors:**
- `const` inside a nested block (if, for, while, switch, try);
- a name declared twice in one function where either declaration is `const`;
- template strings, spread syntax and `Math.PI`;
- a server script that isn't wrapped in an IIFE.

**Warnings:**
- **A function made in a loop that reads a variable the loop declares,** unless an array method like `some` or `filter` runs it on the spot. Rhino keeps one copy of a loop's variables for every pass, so a callback that runs later (scheduled, or an event) sees the last pass's values. Use `forEach`. Node gives each pass its own copy, so **the suites can't catch this; only the lint can.**
- **Three older live-server scripts** written before the IIFE rule (`limit_balance.js`, `ministry_broadcasts.js`, `protected_areas.js`). They're listed in `LEGACY_NO_IIFE`; wrap one and take it off the list.

## How a suite works
Each suite is one file that builds its own mock and then runs checks against it. The suites came out of separate rounds of work, so their mocks have drifted apart. They weren't merged into one shared mock, to avoid breaking checks that pass today.

**The bigger suites** (the Blood Pool, tree, economy and story ones) share one shape:
- `player(name, faction, dim, x, y, z, op)` and `mk(...)` make players with inventories, stages and `tell`.
- `loadAll()` reads the scripts from `tools/kubejs/server_scripts/` and runs them with stand-ins for `ServerEvents`, `PlayerEvents`, `BlockEvents`, `ItemEvents`, `EntityEvents`, `Java.loadClass`, `JsonIO` and `global`.
- `cmd('potatowar offer 250', player)` runs a command through the registered Brigadier tree. `lastReply()` is what the player was told; `'DENIED'` means the permission check refused it.
- `advance(ticks)` moves time on and runs what the scripts scheduled.
- `W.persistent` is `server.persistentData` (`PDB()` reads the Blood Pool's JSON). `W.removedRecipes`, `W.addedRecipes` and `W.ftbqCmds` record what the scripts asked for.
- `ok(label, condition, detail)` records one check.

**To add a check:** find the section of the suite that sets up the state you need (the `// ----- ... -----` headings), and add an `ok(...)` line after it. Run that suite alone while you work on it.

**To test a new script:** copy the nearest suite and change what `loadAll()` reads. The file must print one `ok`/`FAIL` line per check and finish with `ALL PASSED` or `N FAILED`.

## What these tests can't show
The mock checks the scripts' own logic. It can't show:
- the real recipes or items other mods add;
- GUIs (the quest book, JEI, shop windows);
- real block entities, chunk loading, and how other mods react;
- Rhino quirks that Node doesn't share (only the lint covers some of them).

Each system's doc in `tools/kubejs/*.md` ends with "what couldn't be verified": those are the checks to do on a test server. In game, `/bloodpool audit` checks every recipe that's actually loaded.
