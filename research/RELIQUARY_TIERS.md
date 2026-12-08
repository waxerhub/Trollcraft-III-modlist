# Reliquary by item: a tier for each, by its power (Part II)

The owner asked on 2 December 2026 to "look through reliquary and assign tiers according to power of the item and its
ability". Reliquary is sealed as one mod at Tier 6 today, so its farm lily pad waits as long as its handgun.

**Status: built on 2 December 2026, as proposed (the owner: "Yes, build it").** It's in `blood_pool.js`, and not yet on
the live server.

## How it was checked
- Reliquary 2.0.65 (the pack's jar): every item's class read with `javap`, nothing run. Recipes from the jar's data.
- Settings from the test server's `config/reliquary-common.toml` (the live server's may differ).
- Compared against the ladder in [GEAR_BALANCE.md](GEAR_BALANCE.md). "A second" is damage against one target, which takes
  at most two full hits a second.
- Not tried in game.

## What the first gear check missed
1. **The potion system can make anyone invulnerable.** The Apothecary Mortar takes three ingredients, and a potion keeps
   the effects that at least two share, adding their levels. The Cauldron adds a level for each glowstone, up to 2.
   The cap is level V (`MAX_AMPLIFIER = 4`).
   - Diamond and an Infernal Claw both give Resistance II. Together with 2 glowstone that is **Resistance V: no damage
     at all**, for minutes.
   - Three of molten core, nebulous heart, infernal claw and Eye of Ender give **Strength IV**, or V with glowstone
     (+15 damage).
   - The same potions can be splash, lingering, tipped arrows or loaded into handgun bullets.
2. **The Tome of Alkahestry duplicates diamonds and nether stars for redstone.** One more diamond costs 64 redstone, an
   emerald or a gold, iron or steel ingot 32, and a nether star 256. Mystical Agriculture's diamond seeds wait for
   Tier 8.
3. **Magicbane's damage has no cap.** It hits for 5, plus 1 for every enchantment level on it. With Sharpness V and
   the usual sword enchantments (19 levels) that's about 27 a hit, dragonsteel's number. It has gold's durability (32).
4. **The Hunter's Handgun fires 4 shots a second** once its owner has 20 experience levels. A plain bullet does 9 to
   14, so about 23 a second lands. Seeker shots (11 to 22, homing) land about 33 a second, and Ender shots (17 to 28,
   homing) about 45. Two guns can be held at once. Plain bullets cost flint, a gold nugget and gunpowder.
5. **The Twilight Cloak stops every monster targeting its holder** wherever the light is 4 or lower. That is all of the
   Otherside, so it would switch off the alarm's hunts there (`otherside.js`).
6. **A Mob Charm can be made for any monster type** except the Wither and the Ender Dragon, and that type then never
   targets the holder. In a Pedestal it covers everyone within 21 blocks. The Shrine's Inspectors are vindicators and
   pillagers, so those two charms would switch its raids off. Since 3 December those two are blocked in the server's
   config (below).

## The tiers
The mod's own tier moved from 6 to 2, with Botania, Ars Nouveau and EvilCraft. Anything stronger is named at its tier.
Most of the mod needs Nether drops (molten cores, ghast tears, wither skulls), so little of it can be made before
Tier 3 whatever its tier says.

| Tier | Items | Why |
|---|---|---|
| **2** (was 6) | Lilypad of Fertility, Fertile Potion, Aphrodite's Serum, Harvest Rod, Coin of Fortune, Lantern of Paranoia, Sojourner's Staff, Shears of Winter, Emperor's Chalice, Touchstone of Midas, Glowing Water and Bread, Void Tear, Infernal Tear, Hero's Medallion, Altar of Light, Kraken Shell, Cross of Mercy, Ice Magus Rod, Glacial Staff, Destruction Catalyst, the display pedestals, Wraith Node | Tools and conveniences. The lily pad is about half to two growth accelerators a crop, and Botania's Agricarnation is already at 2. The Cross does 7 (13 against undead), less than a Smite V diamond sword. The two snowball staffs do 2 and 3 |
| **4** (was 6) | Angelic Feather, Infernal Claws, Pedestal | No fall damage, like the gravitite set (4). Fire immunity paid in hunger. The Pedestal swings a sword at mobs for you with player credit, and fishes and shears, like a Deployer (4) |
| **5** (was 6) | Infernal Chalice | Lava immunity, like the netherite diving set (5), and 500 buckets of lava in a pocket |
| **6** (stays) | Rending Gale, Phoenix Down, Angelheart Vial, Witherless Rose, Interdiction Torch, Mob Charms and the Charm Belt, Rod of Lyssa, Holy Hand Grenade | Flight with Hexerei's brooms (6). Pocket totems that work from the inventory. The torch pushes every mob 5 blocks away. The rod steals items from players |
| **8** (was 6) | Hunter's Handgun, its parts, bullets and magazines; Magicbane; Tome of Alkahestry | 23 to 45 a second at range, where Tier 8 melee is 19 to 27. Magicbane reaches 27 a hit. The Tome's diamonds match Mystical Agriculture's diamond seeds (8) |
| **9** (was 6) | Twilight Cloak; Ender Staff, Salamander's Eye, Pyromancer's Staff, Serpent Staff; the Tome's nether star recipe; Mob Charm fragments into spawn eggs (since 3 December) | The cloak, for the Otherside. The four staffs and the eye need an Eye of Ender, which is sealed until 9 already, so this only makes their locks agree. Nether stars with Tier 9, "Wither and Star". Spawn eggs with the Powered Spawner (9) |
| **10** (was 6) | Apothecary Mortar and Cauldron, potion essence, condensed potions (drunk, splash, lingering), tipped arrows | Resistance V is no damage at all. The MekaSuit, which absorbs all damage while charged, is 10 |

**Found while building:** nine Mob Charm fragments craft into that monster's spawn egg (`reliquary:uncrafting/spawn_egg`),
and a spawn egg changes what a spawner makes. Fragments drop from monsters whatever the tier, so the recipe is sealed.
It was built at Tier 6 with the charms. **Since 3 December (owner: "close the spawn egg recipe") it waits for Tier 9,**
with the Powered Spawner: at 6 it gave a blaze or wither skeleton spawner without the Mob Spawning node (rank 5).

**Locks** follow the new tiers, for copies from loot chests (`chestLootEnabled = true`) or Part I:
- **Left the lists** (now Tier 2 and weak): the Glacial Staff, Ice Magus Rod and Destruction Catalyst (use), the Cross of
  Mercy (wield) and the Kraken Shell (carry).
- **Joined them:** the Holy Hand Grenade (6), Serpent Staff (9) and condensed potions (10), used; the Infernal Chalice
  (5), Mob Charms and the Charm Belt (6), carried; tipped arrows (10), whose hit does nothing.
- **Moved with their items:** the handgun and Magicbane to 8, the Ender Staff, Pyromancer's Staff and Twilight Cloak to
  9, the Angelic Feather and Infernal Claws to 4.

**Recipes of Reliquary's own types are sealed by id as well as by item,** since an output filter may not read their
result: the Mob Charm, the spawn egg recipe, potion bullets and every magazine, tipped arrows, and the Tome's recipes
(which make ordinary items).

**On the live server (Tier 5):** nobody can craft Reliquary yet, so nothing is taken from anyone. The Tier 2, 4 and 5
items open as soon as the script is uploaded. The Tier 4 and 5 ones need Potato rank 4 and 5 to craft, like everything
else in those tiers.

## Checked
- **The tests (the blood_pool suite):** each item's tier; the mod open and its later items sealed at Tier 5; the recipes
  sealed by id; carried, used and wielded items held or left alone by tier. All 43 suites pass (3,185 checks since the spawn egg move).
- **On the test server at Tier 5 (2 December),** asked recipe by recipe with a temporary probe:
  - there: the lily pad, Cross of Mercy, Glacial Staff, Void Tear, Destruction Catalyst, Kraken Shell, Altar of Light,
    a display pedestal, Angelic Feather, Infernal Claws, a working Pedestal and the Infernal Chalice;
  - gone: all 31 asked from Tiers 6 to 10, among them the Mob Charm, the spawn egg recipe, a potion bullet, a
    magazine, the Tome's diamond and nether star recipes and tipped arrows.
- **`/bloodpool audit` there:** 0 recipes still making a sealed item, out of 29,519. That is 119 more recipes than on
  29 November: Reliquary's, now open. The script loaded with 0 errors.
- **The offline audit** (`tools/progression_audit.py`) wasn't re-run: this machine has no Python.

## The Shrine's Inspectors: protected in the config (owner decisions, 3 December 2026)
The Shrine's Inspectors are vindicators and pillagers. Four Reliquary items could switch them off or push them
around, and each has a list in Reliquary's config that exempts a monster. The owner chose to block the charms first,
then to "absolutely protect the inspectors": all four lists now name both. Every other monster is treated as before.
The script doesn't do this; the server's config does.

| Item (tier) | What it did to an Inspector | The list, in `config/reliquary-common.toml` |
|---|---|---|
| Mob Charm (6) | It never targets the carrier, or anyone within 21 blocks of a Pedestal holding one | `[items.mobCharm]` `entityBlockList` |
| Interdiction Torch (6) | Pushed 5 blocks away from the torch | `[blocks.interdictionTorch]` `pushableEntitiesBlacklist` |
| Rending Gale (6) | Pushed or pulled within 10 blocks | `[items.rendingGale]` `pushableEntitiesBlacklist` |
| Rod of Lyssa (6) | Its axe or crossbow stolen out of its hands | `[items.rodOfLyssa]` `entityBlockList` |

**The change, on the server** (the owner makes it):
1. Stop the server.
2. Either copy `tools/serverconfig/reliquary-common.toml` over the server's `config/reliquary-common.toml` (it's the
   pack's own file with only these four lines changed), or change the four lines by hand:
   - under `[items.mobCharm]`:
     `entityBlockList = ["minecraft:ender_dragon", "minecraft:wither", "minecraft:vindicator", "minecraft:pillager"]`
   - under `[items.rendingGale]`: `pushableEntitiesBlacklist = ["minecraft:vindicator", "minecraft:pillager"]`
   - under `[items.rodOfLyssa]`: `entityBlockList = ["minecraft:vindicator", "minecraft:pillager"]`
   - under `[blocks.interdictionTorch]`: `pushableEntitiesBlacklist = ["minecraft:vindicator", "minecraft:pillager"]`

   Keep any other entries already in those lists. Two sections have a list called `entityBlockList`; both change.
3. Start the server, then open the file again: the names should still be in all four lists. The charm list and the
   rod's list are read once, at start-up, so `/reload` doesn't apply them.
4. Optional, at the next modpack update: the same file in the modpack's config, so JEI stops listing the two charms.

**Not covered by a list:** the Twilight Cloak (Tier 9) keeps every monster from targeting its holder where the light
is 4 or lower, Inspectors included. Its config has only the light level. Stopping that would take a change in
`shrine.js`.

**Checked in the source** of Reliquary 2.0.65, the pack's version (`P3pp3rF1y/Reliquary`, branch `1.20.x`, commit
`ee7c3e5`; read, not run):
- **Which monsters it covers:** fourteen charms are built in (zombie, skeleton, wither skeleton, creeper, witch,
  zombified piglin, cave spider, spider, enderman, ghast, slime, magma cube, blaze and guardian). Every other monster
  gets one when the game finishes loading (`MobCharmRegistry.registerDynamicCharmDefinitions`), unless it's in this
  list. Vindicators and pillagers aren't built in, so the list covers them.
- **No protection:** a blocked monster has no charm, so a charm made for it protects nobody, carried or in a Pedestal.
- **No fragments:** fragments drop only from the monsters given a charm at start-up, and only when a player kills one
  directly, in melee (`handleAddingFragmentDrops`).
- **Fragments players already hold** still craft into a vindicator or pillager charm (the recipe doesn't check the
  monster), but that charm does nothing.
- **Plain ids only:** this version's list takes no tags (`#...`).
- **Players' JEI:** the common config isn't sent to players, so their JEI still shows the two charms until the modpack
  has the line.

**Checked against the pack's own jar** (`javap`, 3 December), which agrees with the source above:
- the fourteen built-in charms, and `Reliquary.loadComplete` building the rest once at start-up;
- fragments dropping only when the killing blow's direct entity is a player;
- the torch and the gale comparing a mob's id with their lists, and the rod asking its own list before it steals an
  item out of a mob's equipment slot. The rod reads its list once, then keeps it.

**Tried on the test server** (3 December, with the four lists set and no player online):
- **The config held:** all four lists were still in the file after start-up.
- **Charms:** Reliquary had 211 charms. None for a vindicator, a pillager or the Wither; an evoker and a zombie had
  theirs.
- **The Interdiction Torch,** with mobs summoned 2 blocks from it:
  - a husk and an evoker (not on the list) were pushed out to 5 blocks or more within seconds;
  - a pillager stayed where it was for 5 seconds;
  - a vindicator stayed for 6 seconds, then wandered past the torch within 2 blocks of it.
- **The spawn egg recipe** was gone at Tier 5, and `/bloodpool audit` found 0 recipes still making a sealed item.

**Still to test in survival, with a player,** at Tier 6 (below it the carry lock moves a charm to the ender chest):
- `/give @s reliquary:mob_charm{entity:"minecraft:vindicator"}`, then `/summon minecraft:vindicator ~ ~ ~5`: it should
  still attack. A zombie charm should still keep zombies off.
- Vindicators and pillagers killed in melee should drop no Mob Charm Fragments.
- The Rending Gale in push mode shouldn't move them, and the Rod of Lyssa shouldn't take an axe or a crossbow.

## Left as they were (the owner can still change them)
- **Potions:** built at Tier 10 as they are. The other way is earlier with a cap: setting every level in the config's
  `potionMap` to 0 and `glowstoneLimit` to 1 caps them at level II, like vanilla brewing, and they could then open at
  Tier 3.
- **The Twilight Cloak and the Otherside:** Tier 9 delays it. The other fix is for `otherside.js` to ignore the cloak.
- **The Rod of Lyssa** steals from players (`stealFromPlayers = true`). That may be wanted on this server; it's a
  config switch.
- **The Pedestal** has no Potato War node. Deployers need one (Create Automation, rank 4).

## What couldn't be read or checked
- The Holy Hand Grenade's damage (its blast is size 4, like TNT, and spares blocks and its thrower).
- The Pyromancer's Staff's fireball damage, and the Infernal Tear's experience values.
- How long a combined potion lasts (the cap is 30 minutes).
- Whether a Warden or a boss can be charmed in practice: a charm needs six fragments, and a monster without a fragment
  recipe drops one in 60 kills.
- The locks with a real player: the tests are offline, and the test server only loaded the script and answered for
  its recipes. They use the same paths as the 25 November locks.
- Whether a working Pedestal already placed (from loot or Part I) should be stopped: only crafting one is sealed.
- The Inspector lists with a real player: the charm list and the torch were tried on the test server without one
  (above). A charm in a player's hands, the Rending Gale and the Rod of Lyssa were only read in the code.
