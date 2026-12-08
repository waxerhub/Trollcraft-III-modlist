# AgriCraft Only: Mystical Agriculture's crops grow only as AgriCraft plants

Owner decision, 5 December 2026: Mystical Agriculture's seeds are no longer grown its own way. Every one grows as
AgriCraft's plant of the same seed.

AgriCraft already did this for a seed **planted by hand**: `override_vanilla_farming` is on in `config/agricraft.jsonc`,
and its Mystical Agriculture pack (a plant for each of the 136 crops) is always enabled. On the test server a stand-in
player's Iron Seeds became an AgriCraft plant on farmland, on Inferium Farmland and on Farmer's Delight's Rich Soil
Farmland. Three ways around it were left, and all three were confirmed there before this was written:

| Way around | What happened | Now |
|---|---|---|
| **A machine plants the seed** (a Create Deployer, a dispenser) | Mystical Agriculture's own crop block, growing its own way | The block turns into the AgriCraft plant, one tick after a Deployer sets it down, or when it first tries to grow |
| **A crop already growing** from before | Kept growing | Turns when it next tries to grow. A fully grown one is left for its last harvest, and turns after it |
| **Thermal's Phytogenic Insolator** | 106 recipes loaded: a seed in, essence and the seed out, no crop at all | The recipes are removed |

Nothing changes for the players' game: no modpack update.

## Files

| File | Goes to | Notes |
|---|---|---|
| `tools/kubejs/server_scripts/agricraft_only.js` | `kubejs/server_scripts/` | Machine-planted and clicked crops, the insolator recipes, `/agrionly` |
| `tools/kubejs/startup_scripts/agricraft_only_hooks.js` | `kubejs/startup_scripts/` (server only) | Crops as they try to grow. **Restart** after adding it: a `/reload` loads the server script but not this |

Tests: `tools/tests/suites/agricraft_only.test.js` (68 checks).

## What the scripts do

- **A crop block is turned in place.** Mystical Agriculture's `<name>_crop` becomes `agricraft:crop` holding AgriCraft's
  plant `mysticalagriculture:<name>`, set exactly as AgriCraft sets a seed planted by hand: no crop sticks, every
  number (Gain, Growth, Strength and the rest) at 1, growth from the start. The farmland isn't touched and nothing drops.
- **When:**
  - *As it is planted:* anything that plants through an item's use fires a placement event. A Create Deployer does.
    The block is turned one tick later (it is still being placed when the event fires).
  - *As it tries to grow:* every crop asks Forge before it grows a stage. The startup hook answers no for a Mystical
    Agriculture crop and hands its spot to the server script. This catches every crop however it got there: planted
    before the update, or set down with no event (a dispenser, with Quark's block placing). Growth Accelerators and
    watering cans ask the same question, so they're caught too. With a player near, a crop tries about once a minute.
  - *When right-clicked while still growing* (bone meal, Mystical Fertilizer, a watering can).
- **A fully grown crop is left alone.** It never asks to grow, and a right-click on it is ignored, so its owner gets
  the harvest that was waiting. Once harvested and back at its first stage (Quark's right-click harvest, a Create
  harvester) it tries to grow and turns.
- **Ground AgriCraft can't grow on** (anything it has no soil for): the crop is broken instead and drops what it
  holds, its seed. The same if AgriCraft has no plant for a crop; today it has one for all 136.
- **A real player whose crop turns** is told once: "[Crops] Mystical Agriculture's crops grow as AgriCraft plants on
  this server. This one has been changed over." Machines are told nothing.
- **The insolator:** recipe ids starting `thermal:compat/mysticalagriculture/insolator_` are removed. Thermal's other
  insolator recipes stay (83 on the test server).

## What stays as it was

- **The seed items.** They're made on the Infusion Altar as before, so the Blood Pool's tiers and ranks on them hold
  (`mysticalagriculture:seed/infusion/…`). A seed becomes an AgriCraft seed when it's planted or put in a Seed
  Analyzer (sneak + right-click). AgriCraft's pack has no other way to get these plants.
- **What a plant gives:** the same essence. Mystical Agriculture's Seed Reprocessor (a seed into essence) still works.
- **Vanilla and other mods' crops:** not touched by these scripts.

## What changes for players, from AgriCraft's own rules

These are AgriCraft's rules, not the scripts'. They applied to hand-planted seeds already; now nothing avoids them.

- **Weeds.** With AgriCraft's settings as they are (`disable_weeds` false, `mature_weeds_kill_plants` true), weeds
  grow on plants, push a plant back a stage once they're fully grown, and kill it at its first stage: **the plant and
  its seed are gone.** A rake clears them, and a higher Resistance number makes them rarer. On the test server every
  one of 28 plants over Growth Accelerators had weeds within minutes, and one had died after ten. Whether expensive
  seeds should be able to die like this is the owner's call: the two settings are in `config/agricraft.jsonc`.
- **Numbers.** A plant starts at 1 in everything and is improved by breeding on crop sticks. One harvest gives an
  essence about 3 times in 4 (`chance` 0.75 in AgriCraft's plant files), so a new plant gives less than Mystical
  Agriculture's crop did (one each time).
- **More seeds** come from breeding two plants of the same kind beside cross crop sticks (read in AgriCraft's code:
  one plant alone can't spread, `cloneable` false). Mystical Agriculture's chance of a second seed at harvest is gone.
- **No Fertilized Essence.** Only Mystical Agriculture's crops dropped it (1 harvest in 10). Mystical Fertilizer's
  ordinary recipe (bone meal, Inferium, a diamond) doesn't need it; its cheaper one does.
- **Essence farmland's extras** (more Inferium, more second seeds) don't apply: AgriCraft counts all five as plain
  good soil.
- **Machines:**
  - Create's Mechanical Harvester harvests AgriCraft plants (the pack's AgriCreateCompat). Tried: see below.
  - Mystical Agriculture's **Growth Accelerators** work on AgriCraft plants. Tried.
  - Mystical Agriculture's **Harvester** only takes vanilla-style crops (read in its code), so it does nothing for
    these plants. It's on the Potato War tree's node with the accelerators.
  - A Deployer still plants: the crop it sets down turns. Plants stay after a harvest, so replanting isn't needed.

## Command

| Command | Who | Does |
|---|---|---|
| `/agrionly` | op | Whether it's on and the hook is loaded, how many crops were turned and broken and how they were found, and the last 10 |
| `/agrionly off` | op | Pauses it: crops are left alone and grow as they used to. Saved over restarts. The insolator recipes stay removed |
| `/agrionly on` | op | Back on |

## Settings (top of `agricraft_only.js`)

- `ENABLED`: `false` switches the whole script off, the recipes too (after a `/reload`).
- `CROP`: which blocks are Mystical Agriculture's crops, and the AgriCraft plant's name inside it.
- `AGRI_CROP`, `AGRI_STATE`: AgriCraft's crop block and its state for a plant without sticks. The property is `crop`.
  A property name the block doesn't have is ignored without any error and leaves the default, a crop **with** sticks:
  the first version did that and every plant came with free crop sticks.
- `MATURE_AGE` (7): the stage from which a right-clicked crop is left alone.
- `REMOVED_RECIPES`: recipe ids, as patterns.
- `QUEUE_MAX` (5000), `LOG_SIZE` (20), `VOICE`, `MESSAGE`, `DATA_KEY` (`agricraft_only`: the counts, the log and the
  pause; don't change it on a live server).

## Cost to the server

One block-name lookup each time any crop tries to grow, and a name check when a block is placed or right-clicked.
Nothing runs on a timer. On the first day, each loaded farm's crops turn once.

## Test plan (an op in creative, on the test server first)

1. `/agrionly`: "The growth hook is loaded."
2. **By hand:** plant Iron Seeds on farmland. An AgriCraft plant, as before (AgriCraft's own doing; `/agrionly` counts
   nothing).
3. **A Deployer:** a Deployer facing down with two blocks of air between it and the farmland, holding Iron Seeds,
   with rotation. It plants, and the crop is an AgriCraft plant at once. `/agrionly` shows "turned … (placed by Deployer)".
4. **A dispenser** with seeds, facing the air above farmland, and a button. It plants a Mystical Agriculture crop;
   stay near, and within a minute or two it's an AgriCraft plant ("grew").
5. **An old crop:** `/setblock ~ ~ ~ mysticalagriculture:iron_crop[age=7]` on farmland. It stays. Right-click it
   (Quark's harvest): the essence drops, and the replanted crop turns soon after.
6. **Bad ground:** `/setblock` a crop onto stone with `[age=2]`. When it tries to grow it breaks and drops its seed.
7. **The insolator:** JEI shows no Phytogenic Insolator recipe for any Mystical Agriculture seed.
8. `/agrionly off`, plant with the Deployer: a Mystical Agriculture crop that stays and grows. `/agrionly on`: it turns.

## Checked on the test server (5 December 2026)

By console and a Forge stand-in player (no real player); all scripts loaded with 0 errors.

- **Before the scripts:** hand-planted seeds became AgriCraft plants on three kinds of farmland; a dispenser and a
  Deployer each planted a plain Mystical Agriculture crop; 106 insolator recipes were loaded.
- **With them:**
  - a Deployer's crop turned, logged "placed by Deployer";
  - a dispenser's crop, and crops set with `/setblock`, turned at their first growth attempt (given by a Growth
    Accelerator, since no player was near);
  - a crop on stone broke and dropped Coal Seeds;
  - a growing crop right-clicked with bone meal turned; a fully grown one gave its Iron Essence to Quark's harvest and
    was left;
  - 0 insolator recipes for these seeds, 83 others still there;
  - `/agrionly off` left a crop growing for 25 seconds, `on` turned it; all of it still worked after `/reload`;
  - a turned plant is `agricraft:crop[crop=plant]` with the same data as a hand-planted one, and breaking it gives
    its AgriCraft seed.
- **A Create harvester arm** over 81 fully grown Iron crops, with Growth Accelerators under the field (run twice):
  - the arm took the last harvest of the 41 crops in its reach (41 Iron Essence, and Fertilized Essence);
  - all 41 turned within 20 seconds;
  - the arm then harvested the AgriCraft plants: 16 more essence in the next three minutes (50 in ten in the first
    run, before the fix below);
  - the three plants the arm was set down on each dropped their AgriCraft seed.
- **Found and fixed there:** the first version set the crop block with a property name it doesn't have
  (`crop_state`). The game ignored it, so every plant stood on crop sticks it was never given. The property is `crop`;
  the test mock now ignores unknown names the same way, so that mistake fails a check.
- **Rhino:** `AgriApi.getPlant("…")` is ambiguous (a name or a ResourceLocation) and throws; the script calls it by
  full signature. The mock throws the same way.

## What couldn't be verified

- **With a real player:** the "[Crops]" line, and JEI no longer showing the insolator recipes.
- **A dispenser's crop with a player near** (so it gets growth attempts by itself): it turned as soon as it was
  given one. Until then it's a Mystical Agriculture crop that can't grow. Mystical Fertilizer from a dispenser, if
  Mystical Agriculture gives it one, could grow such a crop once before it turns; it costs more than the essence.
- **Other machines that place blocks** (AE2's Formation Plane, Botania's Rannuncarpus, Ars Nouveau's Place Block):
  not tried. Whatever they set down turns at its first growth attempt, like the dispenser's.
- **In the dark:** a crop only tries to grow in light 9 or more, so one below that never turns and never grows.
- **The live server's farms.** How many crops there are, and how many stand on ground AgriCraft has no soil for,
  isn't known. `/agrionly` and the log count both as they happen.
- **Breeding** (two plants and cross sticks giving a third) and **the rake**: read in AgriCraft's code, not tried.
