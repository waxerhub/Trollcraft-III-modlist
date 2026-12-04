# GriefLogger: who broke, placed or took what

The owner asked on 3 December 2026 for a way to see block interactions, because farms were being robbed and griefed. **GriefLogger 1.2.4** (by DAQEM, Apache-2.0) is a server-only mod that records them in a database and lets an operator look them up in game.

- **File:** `grieflogger-1.2.4-1.20.1-forge.jar`, from the project's own Modrinth page (the hash was checked against Modrinth's).
- **Status:** tried on the test server on 3 December 2026 with the whole pack. It's on the live server once the owner uploads it.
- **It only records from the day it's installed.** Nothing before that can be looked up.

## Install
1. Stop the server. Copy the jar into `mods/`. Start the server.
2. That's all. Players install nothing: it isn't part of the modpack. The two libraries it needs (Architectury and SuperMartijn642's Config Lib) are already in the pack.
3. The first start makes `config/grieflogger/grieflogger.toml` and `database.db` in the server's main folder. The default settings are right: SQLite, server-only mode.

`logs/latest.log` should say "Preparing GriefLogger database..." and "Database prepared in …ms."

## Using it
Operators only (permission level 2). `/gl` is short for `/grieflogger`.

| Command | What it does |
|---|---|
| `/gl inspect` | Switches inspect mode on or off. While it's on, left-click a block for that block's history, and right-click a container for what was put in and taken out. (From the mod's page; not tried: see below.) |
| `/gl lookup <filters>` | Lists what matches, up to 5 filters. The answer goes to the player who ran it; the console sees nothing |
| `/gl page <n>` | The next page of the last lookup |

**Filters are written with a dot.** The mod's page shows a colon (`user:Name`), which this build refuses with "Expected whitespace to end one argument".

| Filter | Example |
|---|---|
| `user.` | `user.Steve` |
| `time.` | `time.2d` (also `m` and `h`) |
| `radius.` | `radius.30`, around where you stand |
| `action.` | `action.remove_item`, or several: `action.break_block,place_block` |
| `include.` / `exclude.` | `include.diamond` (not both in one lookup) |

Examples:
- Who took things from chests near me in the last day: `/gl lookup action.remove_item radius.20 time.1d`
- Everything one player did in the last two days: `/gl lookup user.Steve time.2d`

The action names in the mod's files: `break_block`, `place_block`, `interact_block`, `kill_entity`, `add_item`, `remove_item`, `drop_item`, `pickup_item`, `craft_item`, `break_item`, `consume_item`, `throw_item`, `shoot_item`, `add_item_ender`, `remove_item_ender`, `join`, `quit`.

## What it records
Seen in its database on the test server:
- a block placed and a block broken, with the player, the place and the time;
- a chest and a barrel being opened;
- items taken from a chest, a barrel and an Iron Chest (12 diamonds each).

Its code also records kills, items dropped, picked up, crafted, eaten, thrown and shot, ender chest use, joins and quits, and every chat line and command.

## What it doesn't record
- **Containers that aren't built on vanilla's.** It only follows item movements in blocks built on vanilla's container (chests, barrels, furnaces, hoppers, shulker boxes, and mods that extend them, like Iron Chests). Mekanism machines, AE2, Create's vaults and Ender Storage most likely aren't covered. They weren't tried one by one.
- **Machines.** Block actions by a "player" that never joined (how a Deployer appears to the game) are not recorded. Hoppers and pipes emptying a chest aren't either.
- **Explosions, fire, fluids, pistons and mobs.** Its event list has none of them.
- **No rollback.** It says who did it. It doesn't put anything back.
- **Item names carry no mod name** ("steel_ingot", whichever mod's).

## What it costs
Measured on the test server with a stand-in player placing and breaking 10,000 blocks, several times each way:

| | Per block action |
|---|---|
| Without the mod | about 0.30 ms |
| With the mod | about 0.40 ms |

- **About 0.1 ms more for each recorded action.** Eight players doing 5 block actions a second each is about 0.2 ms in a 50 ms tick. A vein hammer breaking 60 blocks in one swing adds about 6 ms to that one tick.
- **No effect on ping.** It sends nothing to players.
- **The database is written from other threads,** once a second (`queueFrequency = 20` ticks), and lookups run off the main thread too.
- **The database grows about 47 bytes for each action** (128,000 actions were 6 MB) and is never trimmed. To start a fresh one, stop the server and move `database.db` away.

## Privacy
`database.db` holds every chat line and every command each player typed, with where they stood. Keep it off Discord and out of the repo.

## What couldn't be verified
- **Inspect mode and what a lookup shows.** Both need a player, and the test server has none. The commands were accepted from the console. The mod is still installed on the test server, so the owner can join at `localhost` and try them.
- **The cost with real players,** and the cost of recording a container.
- **Modded containers** other than Iron Chests.
- **A fake player that opens a container** makes the mod log "NOT NULL constraint failed: containers.user". Real players are registered when they join, so it shouldn't happen to them. Whether other entries from the same second are lost when it does wasn't checked.
