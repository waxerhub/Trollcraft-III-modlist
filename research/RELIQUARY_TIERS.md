# Reliquary by item: a tier for each, by its power (Part II)

The owner asked on 2 December 2026 to "look through reliquary and assign tiers according to power of the item and its
ability". Reliquary is sealed as one mod at Tier 6 today, so its farm lily pad waits as long as its handgun.

**Status: a proposal. Nothing is built, and the owner hasn't approved it.**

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
   pillagers, so those two charms would switch its raids off.

## The proposal
The mod's own tier moves from 6 to 2, with Botania, Ars Nouveau and EvilCraft. Anything stronger is named at its tier.
Most of the mod needs Nether drops (molten cores, ghast tears, wither skulls), so little of it can be made before
Tier 3 whatever its tier says.

| Tier | Items | Why |
|---|---|---|
| **2** (was 6) | Lilypad of Fertility, Fertile Potion, Aphrodite's Serum, Harvest Rod, Coin of Fortune, Lantern of Paranoia, Sojourner's Staff, Shears of Winter, Emperor's Chalice, Touchstone of Midas, Glowing Water and Bread, Void Tear, Infernal Tear, Hero's Medallion, Altar of Light, Kraken Shell, Cross of Mercy, Ice Magus Rod, Glacial Staff, Destruction Catalyst, the display pedestals, Wraith Node | Tools and conveniences. The lily pad is about half to two growth accelerators a crop, and Botania's Agricarnation is already at 2. The Cross does 7 (13 against undead), less than a Smite V diamond sword. The two snowball staffs do 2 and 3 |
| **4** (was 6) | Angelic Feather, Infernal Claws, Pedestal | No fall damage, like the gravitite set (4). Fire immunity paid in hunger. The Pedestal swings a sword at mobs for you with player credit, and fishes and shears, like a Deployer (4) |
| **5** (was 6) | Infernal Chalice | Lava immunity, like the netherite diving set (5), and 500 buckets of lava in a pocket |
| **6** (stays) | Rending Gale, Phoenix Down, Angelheart Vial, Witherless Rose, Interdiction Torch, Mob Charms and the Charm Belt, Rod of Lyssa, Holy Hand Grenade | Flight with Hexerei's brooms (6). Pocket totems that work from the inventory. The torch pushes every mob 5 blocks away. The rod steals items from players |
| **8** (was 6) | Hunter's Handgun, its parts, bullets and magazines; Magicbane; Tome of Alkahestry | 23 to 45 a second at range, where Tier 8 melee is 19 to 27. Magicbane reaches 27 a hit. The Tome's diamonds match Mystical Agriculture's diamond seeds (8) |
| **9** (was 6) | Twilight Cloak; Ender Staff, Salamander's Eye, Pyromancer's Staff, Serpent Staff; the Tome's nether star recipe | The cloak, for the Otherside. The four staffs and the eye need an Eye of Ender, which is sealed until 9 already, so this only makes their locks agree. Nether stars with Tier 9, "Wither and Star" |
| **10** (was 6) | Apothecary Mortar and Cauldron, potion essence, condensed potions (drunk, splash, lingering), tipped arrows | Resistance V is no damage at all. The MekaSuit, which absorbs all damage while charged, is 10 |

**Locks** would follow the new tiers, for copies from loot chests (`chestLootEnabled = true`) or Part I:
- the eight use locks, two wield locks and eight carry locks Reliquary has today move with their items;
- new: the Infernal Chalice and Mob Charms carried, and condensed potions and the Holy Hand Grenade used.

**On the live server (Tier 5):** nobody can craft Reliquary yet, so nothing is taken from anyone. The Tier 2, 4 and 5
items would open at once.

## Choices inside the proposal
- **Potions:** Tier 10 as they are, or earlier with a cap. Setting every level in the config's `potionMap` to 0 and
  `glowstoneLimit` to 1 caps them at level II, like vanilla brewing, and they could then open at Tier 3.
- **Mob Charms and the Shrine:** adding `minecraft:vindicator` and `minecraft:pillager` to the config's
  `items.mobCharm.entityBlockList` keeps charms from switching the Inspectors off, at any tier.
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
- Anything in game: none of this was tried on a server.
