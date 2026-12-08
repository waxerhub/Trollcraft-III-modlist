# Spirit Ban: no boss, Wither or evoker in a Box of Eternal Closure

Owner decision, 3 December 2026. EvilCraft's **Box of Eternal Closure** catches the Vengeance Spirit a dead mob leaves
behind. Two EvilCraft machines, both open from Tier 2, then made that spirit pay again and again:

- **The Spirit Furnace** cooks the spirit into its mob's drops, for blood. An evoker's gives a Totem of Undying every 12
  seconds for 6 buckets, so the Totem Hoard's 64 totems (a seal relic) took 13 minutes.
- **The Spirit Reanimator** turns the spirit and an egg into that mob's spawn egg. A Twilight boss's egg is a boss whose
  kill pays Drops into the Pool and leaves another spirit, so the loop never ends. A Wither's egg is a nether star
  without wither skeleton skulls, and the Wither's Due (a seal relic) asks for eight.

Every mob that dies leaves a spirit unless 5 are already within 32 blocks or a Gem Stone Torch is near (read in
EvilCraft 1.3.3's `EntityVengeanceSpirit.vengeanceEvent`), so these weren't rare. Boxes are loot in about 1 in 6
dungeon, mineshaft and stronghold library chests.

**What closes it, in four parts:**

| Part | Where | What it does |
|---|---|---|
| EvilCraft's own blacklist | `config/evilcraft-common.toml` (`tools/serverconfig/evilcraft-common.toml`) | The spirits of bosses, the Wither and evokers never appear |
| `spirit_ban.js` (this script) | `kubejs/server_scripts/` | The same without the config: a banned spirit is stopped as it appears or as its chunk loads. And a box that already holds one lets it go |
| The Spirit Reanimator at Tier 9 | `part2/blood_pool.js` ([BLOOD_POOL.md](BLOOD_POOL.md), "EvilCraft's spirits") | Crafting, placing and opening one wait for Tier 9, with Reliquary's eggs and the Powered Spawner |
| No Drops from egg bosses | `part2/boss_blood.js` ([BOSS_BLOOD.md](BOSS_BLOOD.md)) | A Twilight boss from a spawn egg or `/summon` pays nothing; only one its lair made does |

The Spirit Furnace and the box stay at Tier 2: an ordinary mob's drops for blood are what any mob farm makes.

## Files

| File | Goes to | Notes |
|---|---|---|
| `tools/serverconfig/evilcraft-common.toml` | `config/evilcraft-common.toml` | The pack's own file with one line changed (marked `#TROLLCRAFT`). Or change the line by hand: under `[mob.vengeance_spirit]`, add the twelve entries below to `entityBlacklist`, after EvilCraft's own five. **Restart** after changing it |
| `tools/kubejs/server_scripts/spirit_ban.js` | `kubejs/server_scripts/` | Then `/reload` |
| `tools/kubejs/server_scripts/part2/blood_pool.js`, `part2/boss_blood.js` | `kubejs/server_scripts/part2/` | Then `/reload` |
| `tools/ftbquests/quests/chapters/potato_war_blood_pool.snbt` | `config/ftbquests/quests/chapters/` | Generated: Tier 9's quest lists one item more |
| `tools/kubejs/client_scripts/potato_tooltips.js` | the modpack's `kubejs/client_scripts/` (optional, next pack update) | Generated: the Spirit Reanimator's tooltip says Tier 9 |

Tests: `tools/tests/suites/spirit_ban.test.js`, and new checks in `blood_pool.test.js` and `boss_blood.test.js`.

## The banned spirits

Full-match patterns, the way EvilCraft reads its list (Java's `String.matches`). `BANNED` in the script and the config
name the same twelve; a test checks they stay in step.

| Mod | Mobs |
|---|---|
| Minecraft | the Ender Dragon (EvilCraft's own too), the Wither, the Warden, the evoker |
| Twilight Forest | Naga, Lich, Minoshroom, Hydra, Knight Phantom, Ur-Ghast, Alpha Yeti, Snow Queen, and the Final Castle's placeholder |
| Blue Skies | Summoner, Alchemist, Starlit Crusher, Arachnarch |
| The Aether | Slider, Valkyrie Queen, Sun Spirit |
| Mowzie's Mobs | Frostmaw, Ferrous Wroughtnaut, Umvuthi, Sculptor |
| Ice and Fire | the fire, ice, lightning and black frost dragons, sea serpent, cyclops, gorgon, hydra, dread lich, dread queen |
| Alex's Caves | Luxtructosaurus, Tremorzilla, Forsaken, Hullbreaker |
| Alex's Mobs | Void Worm, Warped Mosco |
| Others | Botania's Gaia Guardian, Ars Nouveau's Wilden Chimera, Deeper and Darker's Stalker, Draconic's Chaos Guardian |

These are every mob the pack's mods tag as a boss (the `bosses` entity tags), plus the Wither (nether stars), the Warden
and the Stalker (they pay Drops), evokers (totems), and the untagged bosses of Ice and Fire, Alex's Caves, Alex's Mobs and
Draconic.

## What the script does

- **A banned spirit never comes into the world:** not when its mob dies (if the config is missing), not from
  `/summon`, and not when a chunk holding one from before loads. The log says "Stopped a spirit of …".
- **A box that already holds one lets it go,** and stays an empty box (any other data it had, like a name, stays):
  - in a player's inventory and on their cursor, as soon as the inventory changes;
  - at login, the ender chest too;
  - in any container a player opens: a chest, the Spirit Furnace (its box slot), or the Spirit Reanimator once Tier 9
    lets it open.

  The player sees, in their own chat: "[Spirits] A spirit slipped out of your Box of Eternal Closure: Snow Queen.
  Bosses, the Wither and evokers can't be held on this server." The mob's name is translated on their screen.
- **Not touched:** ordinary mobs' spirits, a player's spirit, and empty boxes.

## Command

| Command | Who | Does |
|---|---|---|
| `/spiritban` | op | The banned list, how many spirits were stopped and how many let out of boxes, and the last 10 |

## Settings (top of `spirit_ban.js`)

- `BANNED`: the patterns. Change the config's `entityBlacklist` to match (the tests check).
- `LOG_SIZE` (20), `VOICE`, `DATA_KEY` (`spirit_ban`: the counts and the log; don't change it on a live server).

## Cost to the server

One string check for each entity that joins a level, and an item id check when an inventory changes or a container
opens. Nothing runs on a timer.

## Test plan (an op, and a player in survival)

1. **The config:** after the restart, `/summon minecraft:evoker ~ ~ ~3` and kill it, then
   `/execute if entity @e[type=evilcraft:vengeance_spirit,distance=..10]`: no spirit. Kill a zombie the same way: one.
   `/spiritban` still counts none stopped, so EvilCraft's own check did it.
2. `/summon evilcraft:vengeance_spirit ~ ~ ~3 {innerEntity:"minecraft:evoker"}`: it doesn't appear, and `/spiritban`
   counts one stopped.
3. **A box with a spirit:** `/give @s evilcraft:box_of_eternal_closure{spiritTag:{innerEntity:"minecraft:evoker"}}`:
   it arrives empty, with the "[Spirits]" line. One with `minecraft:zombie` stays full.
4. Put a full box straight into a chest (a player's own inventory would empty it at once):
   `/item replace block <x y z> container.0 with evilcraft:box_of_eternal_closure{spiritTag:{innerEntity:"minecraft:evoker"}}`.
   Open the chest: the box is empty.
5. **The Reanimator and the bosses:** the steps in BLOOD_POOL.md (12) and BOSS_BLOOD.md.

## Checked on the test server (3 December 2026)

By console, with a Forge stand-in player at Tier 5 (all 30 scripts loaded with 0 errors and 0 warnings):

- **The config:** EvilCraft read all 17 entries. Its own check refused an evoker and a Naga and allowed a zombie, and
  killing the three left a zombie's spirit only. The script stopped nothing there, so the config alone did it.
- **The script without the config:** a summoned evoker spirit was stopped (and counted); a summoned cow spirit stayed.
- **Boxes:** in a chest, the evoker and Snow Queen boxes were emptied (the Snow Queen's kept its custom name), and the
  zombie's box and an empty one were left alone. The stand-in opening the chest emptied a Wither box in it, so
  `PlayerEvents.inventoryOpened` fires for fake players too.
- **Found and fixed there:** Minecraft's `getTag()` can't be reached from a script; the first version read the boxes
  through KubeJS's `nbt` but couldn't empty them. It now uses `nbt` and `setNbt`, and the test mock has no `getTag`.
- **The Reanimator and the bosses:** see BLOOD_POOL.md and BOSS_BLOOD.md.

## What couldn't be verified

- **With a real player:** the inventory and login checks and the "[Spirits]" line (stand-ins aren't in the server's
  player list, so those events don't fire for them). The tests cover them.
- **A Spirit Furnace with a full box in it:** emptied when a player opens its screen (any container's slots are
  checked; the chest showed that). A furnace fed and emptied only by hoppers is never opened, so a box placed in one
  before this keeps cooking until someone opens it or takes the box out. `/spiritban` and the log show what was let go.
- **Hoppers and pipes** still reach a Spirit Reanimator placed before its seal. Without a box of a banned spirit, the
  worst it makes is an ordinary mob's spawn egg.
