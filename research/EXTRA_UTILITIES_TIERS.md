# Extra Utilities by item: a tier for each, by its power (Part II)

The owner asked on 3 December 2026 to "overhaul Extra Utilities 2, sorting all items into tiers balanced to their
powers and abilities". The pack's mod is **Extra Utilities Reborn 1.0.1** (`extrautilitiesreborn`, 157 items). Until
now the whole mod was sealed at Tier 7, with its spikes and compressed cobblestone at Tier 2, Kikoku and the Etheric
Sword at 9, and the Ender Quarry and Rainbow Generator at 11.

**Status: built on 3 December 2026.** It's in `blood_pool.js`, and not yet on the live server. The owner then made two
calls the same day, both built: the Division Sigil's loophole is closed, and the Golden Bag of Holding waits for
Tier 6. Two things are still open: [below](#for-the-owner-to-decide).

## How it was checked
- The pack's jar: every item's, block's and procedure's class read with `javap`, nothing run. Recipes from the jar's
  data. The mod has no config file.
- Compared against the ladder in [GEAR_BALANCE.md](GEAR_BALANCE.md).
- On the test server at Tier 5: which of its recipes are loaded, the Blood Pool's audit, and how the Division Sigil
  drops ([Checked](#checked)).

## What the mod's items do
1. **Two machines carry their recipes inside them.** The Enchanter and the Resonator have no recipe files, so a recipe
   lock can't reach what they make. Only the machine itself can be sealed, or the product locked from use.
   - **Enchanter** (uses FE): Magical Wood (a bookshelf and lapis), Enchanted Ingots (a gold ingot and lapis), Evil
     Infused Iron (8 iron ingots and a nether star), the Magical Apple, and the Ender Quarry's silk touch and speed II
     and III upgrades.
   - **Resonator** (uses FE): Stoneburnt, Quartzburnt, Rainbow Stone, Lunar Reactive Dust, Red Coal and the Upgrade Base.
2. **The Magical Apple gives Resistance III for 45 seconds:** 60% less damage from everything. With it, diamond armour
   takes 9.6 from a hit of 40, where Imperium armour (Tier 8) takes 10.3 and the best sets 8. It also gives 6 more
   hearts for 22 seconds and Fire Resistance for a minute, and can be eaten when full. It costs 16 apples and 4 lapis
   in the Enchanter.
3. **The generators are small, except two.** Each is one block:

   | Generator | FE a tick | Fuel |
   |---|---|---|
   | Survival | 5 | furnace fuel |
   | Magma | 20 | lava (2,000 FE a bucket) |
   | Furnace | 30 | furnace fuel |
   | Solar Panel | 30 | daylight |
   | Frosty | 35 | snow and ice |
   | Halitosis | 35 | dragon's breath |
   | Death | 40 | bones, rotten flesh |
   | Potion | 40 | potions |
   | Lunar Panel | 40 | night (80 at a full moon) |
   | Overclocked | 60 | furnace fuel |
   | Ender | 70 | ender pearls, Eyes of Ender |
   | Pink | 75 | pink items |
   | Disenchantment | 125 | enchanted books |
   | TNT | 200 | TNT |
   | Slimey | 300 | slime |
   | Redstone | 300 | redstone dust |
   | Culinary | by the food | food |
   | **Netherstar** | **100,000** | a nether star lasts 2 minutes: **240 million FE** |
   | **Rainbow** | **25,000,000** | none of its own: the other 16 must all be running, bound to it with the wrench |

   A speed upgrade in a generator multiplies its output by 1.05, 1.1 or 1.2. For scale, Immersive Engineering's diesel
   generator (Tier 3) makes 4,096 FE a tick.
4. **The Healing Axe feeds whoever carries it:** a point of hunger back every second from anywhere in the inventory,
   so its holder never eats again. A hit with it heals the target by 4. (The gear data said it healed its holder. It
   doesn't: it fills hunger.)
5. **The unstable tools are a little better than netherite:** netherite's mining level, speed 10 (netherite 9),
   6,244 uses (netherite 2,031), 4 or 5 damage. They have no special powers in this version of the mod.
6. **The Advanced Chicken Wing Ring takes away fall damage** from anywhere in the inventory, and adds a quarter to
   jumps. It needs Evil Infused Iron, so a nether star.
7. **The Mechanical Miner breaks the block in front of it,** about one every 5 seconds, faster with speed upgrades.
   **The Mechanical User** only places blocks or drops items. It doesn't right-click like a Deployer.
8. **The Ender Quarry** digs out a marked area down to bedrock. The Ender Thermic Pump does the same for lava and water.
9. **The Overworld Portal and Portable Globe** only bring a player back to the Overworld from another dimension, to a
   spot they set. `/home` already does that for free.
10. **Cursed Earth** (a Drop of Evil on grass; wither skeletons drop one 1 time in 10) spawns a creeper, spider, zombie
    or skeleton in any light: each block has a 4% chance once a minute, so about one monster per block every 25
    minutes. It spreads to grass beside it, up to 10 steps.
11. **The spikes** deal 0.5 (wooden), 1 (stone), 2 (iron), 4 (golden) and 8 (diamond) to what walks on them.
12. **Drums** hold 16 (stone), 256 (iron), 4,096 (reinforced) and 65,536 (bedrockium) buckets. The Gold Chest and the
    Golden Bag of Holding hold 54 stacks each. The Wireless FE Battery (1,000,000 FE) reaches 10 blocks.
13. **Nothing in the mod loads chunks.** The Chunk Loading Ward has no code behind it ("Under development") and no
    recipe. The five creative items have no recipe either.
14. **The Division Sigil drops when anything *named* "Wither" or "Enderdragon" dies.** The check reads the name on
    screen, not the kind of mob. So a real Ender Dragon ("Ender Dragon") never drops one, and a chicken name-tagged
    "Wither" does (tried on the test server). A sigil, an iron ingot and a diamond make an Unstable Ingot.

## The tiers
The mod's own tier moved from 7 to 2, with Reliquary. What makes or uses power is named at Tier 3, and anything
stronger at its own tier.

| Tier | Items | Why |
|---|---|---|
| **2** (was 7) | **Building:** the 17 glasses, Polished Stone, Border Stone, the stone bricks, Stoneburnt, Quartzburnt, Rainbow Stone, Magical Wood and Planks, the Chandelier, Bedrockium and its blocks, compressed cobblestone (8 levels), dirt, gravel and sand. **Storage:** the four drums, Gold Chest. **Conveniences:** the three trash cans, Angel Block, Golden Feather, Redstone Clock, Wrench, Glass Cutter, Sorting Machine, Ender Shard, Redstone Crystal, Eye of Redstone, Moon Stone, Red Coal, Overworld Portal, Portable Globe, Chicken Wing Ring (jumps a tenth further). **Left where they were:** the five spikes. **No recipe to seal:** Drop of Evil and Cursed Earth, the Ender Lily (it grows in the End), Enchanted Ingots, Evil Infused Iron, the Ender Quarry's markers and upgrades | Nothing here makes or uses power, or does more than vanilla and Tier 0 to 2 mods already do. The spikes and compressed cobblestone were Tier 2 already (owner decision, 10 November) |
| **3** (was 7) | Machine Block; the Survival, Furnace, Culinary, Magma, Frosty, Death, Potion, Overclocked, Pink, Ender, Disenchantment, TNT, Slimey, Redstone and Halitosis Generators; Solar and Lunar Panels; Resonator; Electrical Furnace; Enchanter; Wireless FE Battery; the three speed upgrades | The first FE power, with Immersive Engineering. One block makes 5 to 300 FE a tick, far below a diesel generator. Several fuels are Nether drops, and the Nether opens here. The Halitosis Generator needs purpur and an End Rod, so it waits for the End whatever its tier |
| **4** (was 7) | Mechanical User | It places blocks or drops items, less than a Deployer, which is Tier 4 |
| **5** (was 7) | Unstable Ingot and Nugget, Destruction Pickaxe, Erosion Shovel, Reversing Hoe, Precision Shears, Reinforced Glass Cutter; Advanced Chicken Wing Ring | Netherite-class tools, with netherite (Tier 5). The ring gives what the Angelic Feather (Tier 4) gives for hunger, free once made, for a nether star |
| **6** (was 7) | Golden Bag of Holding | Owner decision, 3 December: "golden bags of holding should stay locked until tier 6". 54 stacks carried, a double chest in one slot. Its recipe only: a bag someone already has still opens |
| **7** (stays) | Healing Axe, Fire Axe, Mechanical Miner | Never eating again, beside Powersuits' auto-feeder (Tier 7). The Fire Axe (9 damage, fells trees) is made from a Healing Axe and two nether stars. The Mechanical Miner stays with its upgrade-tree node, Automated Mining (Tier 7, an owner decision) |
| **8** (was 7) | Magical Apple, to eat | Resistance III puts diamond armour level with this tier's armour. Its Enchanter can't be stopped making it, so it can be made and crafted with from Tier 3 (the Enchanted Speed Upgrade needs 4) but not eaten |
| **9** | Netherstar Generator (was 7), Ender Core and Ender Thermic Pump (were 7), Kikoku and the Etheric Sword (stay) | "Wither and Star". 100,000 FE a tick is more than any single block before the reactors, and a star is 240 million FE; the Tome of Alkahestry's nether star recipe is here too. The Core and the Pump need an Eye of Ender (Tier 9), so they were sealed until here already. The two swords were placed by the gear check (26 November) |
| **11** (stays) | Ender Quarry, Rainbow Generator | The quarry stays with the place lock it had. 25,000,000 FE a tick stands beside Draconic's reactor |

## The locks
| Lock | Items | Change |
|---|---|---|
| Use | Magical Apple (Tier 8) | New: it can't be eaten until Tier 8 |
| Carry | Healing Axe (Tier 7) | Was a wield lock, which only stopped it hitting. It works from the inventory, so a sealed one now goes into its holder's ender chest |
| Carry | Advanced Chicken Wing Ring (Tier 5) | Was Tier 7 |
| Wield | Kikoku, Etheric Sword (Tier 9) | No change |
| Place | Ender Quarry (Tier 11) | No change |

The unstable tools and the Fire Axe have no lock: none hits harder than a diamond sword.

## Checked
On the test server at Tier 5, 3 December 2026:
- **Recipes:** of the mod's 157 items, 117 have a loaded recipe. The 11 held for later tiers have none: Golden Bag of
  Holding, Healing Axe, Fire Axe, Mechanical Miner, Netherstar Generator, Ender Core, Ender Thermic Pump, Kikoku,
  Etheric Sword, Ender Quarry and Rainbow Generator. The other 29 never had a recipe file (machine products, drops,
  the Ender Lily, creative items).
- **`/bloodpool audit`:** 0 recipes still make a sealed item, out of 29,653. None of the mod's crafting recipes is
  without its rank check.
- **Other mods' recipes:** one makes an Extra Utilities item, Create's saw cutting Magical Wood into planks. Ender
  IO's clear glass smelting was held as a cross-mod leak while the glass was Tier 7. The glass now opens before Ender
  IO does, so it left that list (133 ids now).
- **The Division Sigil, before the fix:** a chicken named "Wither" dropped one when killed. A chicken named "Ender
  Dragon" didn't.
- **With `division_sigil.js`:** a chicken named "Wither" and a zombie named "Enderdragon" dropped none, and a real
  Wither still dropped one.
- **The script tests:** 3,214 checks pass: 5 new ones for the tiers and a suite of 26 for the sigil.

## For the owner to decide
1. **The Division Sigil's name-tag loophole: closed** (the owner, 3 December: "Yes, close it").
   `server_scripts/division_sigil.js` takes the sigil away unless a real Wither died
   ([DIVISION_SIGIL.md](../tools/kubejs/DIVISION_SIGIL.md)). It doesn't add the Ender Dragon's sigil the tooltip
   promises: the mod looks for the name "Enderdragon", so a real one still drops none.
2. **The Mechanical Miner.** By its power it would fit Tier 3 or 4: it breaks one block every 5 seconds, like a
   Create drill. It stays at Tier 7 because its place on the Automated Mining node was an owner decision.
3. **Cursed Earth has no lock.** A Drop of Evil turns any grass into it, including someone else's lawn. That is a
   trolling tool more than a farm, and nothing here stops it.

## What couldn't be read or checked
- The locks with a real player: eating a Magical Apple before Tier 8, and a carried Healing Axe going to the ender
  chest. The script tests cover both against the mock server.
- The Culinary Generator's formula, each generator's fuel list beyond its tooltip, and the Wireless FE Battery's rate.
- Whether the Ender Quarry or the pump keeps its area loaded while nobody is near. Nothing in the jar forces a chunk.
- `tools/progression_audit.py` wasn't re-run (no Python on this machine), so `PROGRESSION_AUDIT.md` is from before.
