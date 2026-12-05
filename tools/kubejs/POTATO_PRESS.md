# The Potato Press and the Potato Oven (Part II)

`startup_scripts/potato_press.js` adds:
- two items: **Enchanted Potato** and **Enchanted Baked Potato**;
- two blocks that make them: the **Potato Press** and the **Potato Oven**.

They're the currency of the Potato War after the price is revealed. When the Blood Pool opens Tier 5, the war's numbers for Tiers 6–8 turn out to count Enchanted Potatoes, and for Tiers 9–12 Enchanted Baked Potatoes (see "The price revealed" in [BLOOD_POOL.md](BLOOD_POOL.md)).

The ratios are Hypixel's (owner decision, 15 November 2026):

| Machine | Takes | Makes | Craftable from |
|---|---|---|---|
| Potato Press | 160 potatoes (a potato crate counts as 9) | 1 Enchanted Potato | Tier 5 (the reveal) |
| Potato Oven | 160 Enchanted Potatoes | 1 Enchanted Baked Potato (25,600 potatoes) | Tier 8 |

**Why a block and not a recipe:** a crafting grid holds 9 items, and Create's basin keeps each item type to one slot of 64 (checked in Create 6.0.8's code), so nothing in the pack takes 160 of one item. The owner chose a block that converts what's put in it, like Hypixel's Super Compactor, over a crafting chain or a new mod.

## How it works
- **27 slots.** The top two rows take the machine's input (only potatoes and potato crates in the Press, only Enchanted Potatoes in the Oven). The bottom row holds what it made. Input a player puts in the bottom row is pressed too.
- **Every second,** each 160 inputs become one output, while the output row has room. If the output row is full of what it made, nothing is used up. A full input row of potatoes (1,152) makes 7 in a second; of crates, the most a second (`MAX_PER_SECOND`, 8).
  - **When input fills the output row** (a contraption's harvesters fill every slot), one of those slots is pressed first, whole, so the output has somewhere to go. What's left of its worth goes toward the next one, or into the credit. Until 4 December 2026 a press whose every slot held input jammed for good.
- **Potato crates** (owner decision 2026-11-19), so a farm that packs its potatoes needs no unpacking:
  - **Which:** Quark's and Farmer's Delight's potato crates, and Thermal's potato block, each worth 9 potatoes. Only those whose mod is installed are accepted.
  - **The order:** loose potatoes are used before crates.
  - **The change:** when a crate is worth more than the 160 still needs, what's left over (at most 8 potatoes' worth) is kept in the block as credit and used first for the next one. So 18 crates (162) make 1 and leave 2 in credit. Breaking the block loses its credit.
- **What may go in** is an item tag, `kubejs:potato_press_input` for the Press and `kubejs:potato_oven_input` for the Oven, in `tools/kubejs/data/kubejs/tags/items/`. The same rule holds for a hand and a hopper.
  - **Why a tag:** the box's filter is made while blocks are registered, before any mod's items exist. Until 25 November 2026 it was a list of item ids, so it kept only the vanilla potato. The Press refused every crate, by hand and from a hopper, and the Oven refused its Enchanted Potatoes. A tag is read when an item is offered.
  - Each tag file must list the same items as the script's `inputs` (a test checks). A crate whose mod isn't installed is skipped (`"required": false`).
- **Players** open it with a right-click, like a chest.
- **Hoppers, pipes, Create funnels and AE2** reach it from any face, and every face follows the same two rules:
  - **In:** only the machine's input, and only into the top two rows.
  - **Out:** anything but its input. The potatoes and crates waiting in a Press, and the Enchanted Potatoes waiting in an Oven, never come out, whichever face a hopper or pipe is on and whichever row they're in. Everything else does: what it made (Enchanted Potatoes from a Press, Enchanted Baked Potatoes from an Oven), and anything a contraption left in it, such as a harvester's poisonous potatoes, so nothing clogs it.
  - **Until 25 November 2026** the bottom face gave the bottom row and the other faces the top two rows, so a pipe or funnel on a side could pull the crates back out, and a hopper below could take crates a player had put in the bottom row.
  - **Until 4 December 2026** only what it made came out. Nothing but its input or output could get in then; a contraption can put anything in (below).
  - AE2 can autocraft through it with a processing pattern: 160 potatoes in, 1 Enchanted Potato back.
- **Breaking one** drops it and everything in it.
- **Looks:** the Press uses the barrel's textures, the Oven the lit smoker's. The items are the vanilla potato and baked potato, with the enchantment glow.

## On a Create contraption (a harvester arm)
Asked for on 4 December 2026: "I need the potato presses to work on a create swinging arm for auto farming. The arm can move and the inventories become one and stops and they separate and instantly compress the potatoes they farmed."

- **How it goes:** put a Press on the arm with its harvesters. While the arm moves, the Press is one of the contraption's storages, and the harvesters put the potatoes they cut into it (with the contraption's other storages, if it has any). When the arm stops and sets the Press down, the Press presses everything it carried at once, up to `SET_DOWN_MOST` (576, all its output row holds), not 8 a second.
- **Why it works:** Create 6.0.8 carries a block's items on a contraption only if it knows how. The Press has a scripted item handler, which Create's general rule refuses (it takes only a plain one), so until 4 December the Press rode along as a plain block, and the harvesters couldn't reach it. Create's own block tag `create:simple_mounted_storage` tells it to carry any block's items through its item handler. The script puts the Press in it itself (`blockTags` in `MACHINES`), adding to Create's list. The Oven isn't in it.
  - **Why the script and not a data file:** the first version (4 December, earlier) used a tag file in `kubejs/data/create/tags/blocks/`, one more file for the server to be missing. Without the tag the Press rides as a plain block and the harvesters drop every potato on the ground (seen on the test server). Now the script alone is enough.
- **What Create does** (read in its code):
  - **Picking it up:** Create copies the Press's 27 slots into the contraption, keeps the block's saved data as it was at that moment, and removes the block without dropping anything.
  - **While moving:** the copy has no rules of its own. The harvesters fill it slot by slot, the output row included, and a player can open it (a 3-row chest window) and put anything in or take anything out.
  - **Setting it down:** Create places the block, loads the saved data from the pick-up, then writes each of the 27 slots back from the copy, slot 0 to 26.
- **Why every slot is written exactly:** a slot that refused what Create wrote would keep its contents from the pick-up. Potatoes harvested on the way would be lost, and Enchanted Potatoes taken out on the way would come back, a dupe. So setting a slot takes exactly what it's given, whatever it is. Hoppers and pipes still follow the In and Out rules above, since they put items in and take them out rather than set slots.
- **Pressing at once:** when the last slot (26) is written, the Press presses everything it holds, at most `SET_DOWN_MOST` outputs.
- **What's left in it:** potatoes short of 160, poisonous potatoes and anything a player put in on the way. Poisonous potatoes and other things can be taken out by hand, hopper or funnel; the potatoes wait for the next trip.
- **The arm's other storages:** harvested potatoes go into whichever of the contraption's storages takes them first, so with a chest on the arm too, some may end up in the chest. A Press alone on the arm catches them all.
- **When it's full:** the copy holds 27 stacks, 1,728 potatoes. More than that, and the harvesters drop them on the ground, as with any full contraption storage.
- **Needs:**
  - Create's server setting `kinetics.moveItemsToStorage` on (its default), which sends what harvesters cut to the contraption's storage;
  - the ModernFix line below: without the item handler, Create can't carry the Press's items, and the Press rides along as a plain block again;
  - the Press's handler and its tags are the server's, so only the server's copy of the script matters (see Install).
- **Don't** take the Press out of the tag while an arm carrying one is assembled: Create then skips writing its slots back, and the Press comes down as it was picked up.

## Install
1. **Every player and the server** need `startup_scripts/potato_press.js` in `kubejs/startup_scripts/`. The items and blocks are registered at startup, and Minecraft refuses to connect a player whose game has different ones. So this needs a **modpack update** and a server restart.
2. **The server** needs one line added at the bottom of `config/modernfix-mixins.properties`:
   ```
   mixin.perf.faster_capabilities=false
   ```
   The player's modpack doesn't need it.
3. **The server** needs the two tag files: copy `tools/kubejs/data/kubejs/tags/items/potato_press_input.json` and `potato_oven_input.json` to the server's `kubejs/data/kubejs/tags/items/`. Players don't need them (the server sends its tags).
4. Restart the server. The log should say `[PotatoPress] Hoppers and pipes can reach the Potato Press and Oven`.

**Updating from the version before 25 November** (the one that refused crates): the server needs the new script and the two tag files, then a restart. The server decides what goes in, so crates work at once. Players should get the new script with the next modpack update: until then, a crate placed by hand may jump back for a moment before the server puts it in.

**Updating from the first 25 November version** (the one whose side faces gave up crates): only the server's copy matters, because players' games neither attach the item handler nor run the machines. The server needs the new script and a restart; players get the same file with the next modpack update.

**Updating for Create contraptions (4 December 2026):** again only the server's copy matters. The server needs:
1. the new `potato_press.js` in `kubejs/startup_scripts/`;
2. a restart (a `/reload` doesn't load a startup script).

Nothing else: the script sets Create's tag itself. A server that got the first version's tag file (`kubejs/data/create/tags/blocks/simple_mounted_storage.json`) can keep it or delete it; it does no harm.

Players get the same script with the next modpack update. Until then nothing is different for them: the server sends its tags.

**To check it's live,** as an op standing anywhere, with a Press placed at x y z:
```
/execute if block x y z #create:simple_mounted_storage
```
"Test passed" means Create will carry it. "Test failed" means the server still runs an older `potato_press.js` (or wasn't restarted).

The recipes are in `part2/blood_pool.js` (`MACHINE_RECIPES`), sealed with the Blood Pool tiers.

## The ModernFix setting
- **Why it's needed:** KubeJS 6's block entities don't offer Forge's item capability, which is how hoppers, pipes and AE2 see a block's inventory. The script attaches one with Forge's `AttachCapabilitiesEvent`.
- **The crash:** ModernFix's "faster capabilities" generates bytecode that calls every capability provider directly. A provider made by a script is a Java proxy that this generated code isn't allowed to call. The first time a press loaded, the test server crashed ("Error constructing dispatcher", `IllegalAccessError`). With the option off, Forge's ordinary dispatcher calls it fine.
- **The guard:** the script reads ModernFix's option before attaching (`ModernFixMixinPlugin.instance.config`). If it's on, or can't be read, nothing is attached and the log says what to change:

  > [PotatoPress] Hoppers and pipes can't reach the Potato Press and Oven: ModernFix's mixin.perf.faster_capabilities is on. Add "mixin.perf.faster_capabilities=false" to config/modernfix-mixins.properties and restart. They still work by hand.

  So a server without the line doesn't crash; the machines just work by hand only. The line is a **warning**: until 2026-11-21 it was logged as an error, and KubeJS refuses to start a dedicated server when a startup script has logged any error, so the live server wouldn't start without the ModernFix line.
- **Only on the server:** players' games never attach it, so their ModernFix stays as it is.
- **Cost:** ModernFix's optimisation of capability lookups is off for the whole server. The cost should be small (it's Forge's normal path), but it hasn't been measured.

## Settings (top of `potato_press.js`)
| Setting | Default | What it does |
|---|---|---|
| `RATIO` | 160 | Inputs per output, for both machines |
| `IN_SLOTS`, `SLOTS` | 18, 27 | The rows automation may fill (the top two), and the whole box |
| `MAX_PER_SECOND` | 8 | Outputs one block makes a second at most. A full input row makes 7, so by hand or by hopper it binds only on crates; a press a contraption filled (1,728 potatoes) is held to it too |
| `SET_DOWN_MOST` | 576 | Outputs made at once when a contraption sets a press down: all the output row holds |
| `MACHINES` | the Press and the Oven | Each one's name, the tag of what may go in (`filter`), its inputs and what each is worth (`inputs`), output and textures. `blockTags`: other mods' block tags it's put in (the Press: `create:simple_mounted_storage`, so Create carries its items on a contraption) |
| `CREDIT_KEY` | `credit` | Where a block keeps the worth left over from a crate, in its data |

Changing the items' or blocks' ids, or adding a machine, needs the modpack updated too.

## Tests
`tools/tests/suites/potato_press.test.js` (58 checks):
- the items and blocks it registers, with their inventory, tick and textures;
- the filter: a tag, never a list of item ids, and each tag file listing exactly the script's inputs, mods' items optional;
- the conversion: the leftover, the full input, spread-out stacks, a full output row (nothing used), other items left alone, the Oven not taking plain potatoes, and input left in the bottom row pressed too;
- no jam: every slot full of potatoes, or the output row full of crates, still presses, with nothing lost;
- the crates: worth 9, loose potatoes used first, the credit kept and used next time, and a crate whose mod isn't installed not counted;
- errors in a tick logged, not thrown;
- the capability: one handler over all 27 slots from every face; input in, only into the top two rows, and nothing else (dirt, an Enchanted Potato into a Press); never input out from any row (a crate in the bottom row stays), but anything else out (the output, a poisonous potato); a pretend insert changes nothing; a set slot takes exactly what it's given, as a copy; the Oven the same with its own items; the handler dropped when the block goes; only on the two blocks;
- on a contraption: the script puts the Press, and not the Oven, in Create's tag, with no data file for it left in the repo; set down as Create does it (the old data loaded, then slots 0 to 26 written), nothing is pressed until slot 26, then everything at once (10 Enchanted Potatoes from 1,600, more than a second's 8); Enchanted Potatoes taken out on the way don't come back; what's left can be taken out;
- the ModernFix guard: on, unreadable, not installed, and a player's game.

`blood_pool.test.js` covers the recipes (sealed until their tier, no rank needed).

## On the test server
16 November 2026, by console (no player online):
- **The prototype** (one press, no filter): a hopper above pushed potatoes in, and one on the side did too. A hopper below took only the Enchanted Potatoes into a chest. 197 potatoes made 1 Enchanted Potato, with 37 left. Breaking the press dropped it and its contents.
- **The crash** above, with ModernFix's default, and none with the option off.
- **The finished script:**
  - it read ModernFix's option as off and attached the capability;
  - the Press refused dirt from a hopper and took the potatoes;
  - the Oven made 168 Enchanted Potatoes into 1 Enchanted Baked Potato with 8 left;
  - the recipes followed their tiers.

25 November 2026, after the owner reported that crates weren't accepted:
- **The bug:** a hopper of Quark and Farmer's Delight crates over a Press moved nothing; loose potatoes in the same hopper went in. A hopper of Enchanted Potatoes over an Oven moved nothing either.
- **The fix** (the tags), after a restart: the same hoppers pushed both kinds of crate into the Press, which made an Enchanted Potato and kept 4 in credit, and all 10 Enchanted Potatoes into the Oven.

Later on 25 November 2026, after the owner asked that crates never be funnelled out, with the new handler and a restart:
- **From each face:** the same handler from all six faces and from none, over 27 slots. Nothing came out of an input slot, through the bottom or the north face. An Enchanted Potato came out of the bottom row. Crates put into the bottom row and dirt put anywhere were refused; a pretend insert of Farmer's Delight crates was accepted.
- **Hoppers:** a hopper put under a Press holding 17 crates and 4 Enchanted Potatoes took the 4 and left every crate. A hopper above held 5 crates and 3 dirt: the crates went in and the dirt stayed. The Press made an Enchanted Potato from 18 crates, and the hopper below took it.

4 December 2026, after the owner reported "the potato press is not working with create machines for farmers". By console, no player online; the arm was a Mechanical Bearing turned by a Creative Motor, a slime-block arm with three Mechanical Harvesters and one Press, over a potato field:
- **The arm, with the Press in Create's tag:** the Press left the world with the arm and was carried as storage (`create:simple`, 27 slots). The harvesters' potatoes and poisonous potatoes went into it, and none fell on the ground while it moved. Stopped with 116 potatoes, it was set down holding them. Run again to 220, it was set down holding 1 Enchanted Potato and the 60 left over, pressed at once. Three single potatoes lay on the ground after each stop: the replanted crops under where the harvesters came down, which Create breaks with any arm.
- **The arm, without the tag** (the tag file taken away and `/reload`): the Press rode along as a plain block, still holding only the 10 potatoes it started with, and every harvested potato fell on the ground. A server without the 4 December update shows exactly this.
- **The script setting the tag itself**, after a restart with no tag file: `#create:simple_mounted_storage` matched the Press, and the arm ran as in the first test (121 potatoes carried, then 219: 1 Enchanted Potato and 59 left).
- **Chutes and funnels** (never tried before), each with a chest of 192 potatoes and 5 crates:
  - a Chute, and a Smart Chute, from a chest above put everything into the Press; one below took the Enchanted Potato into a chest and left the potatoes and crates;
  - an Andesite Funnel on top took thrown potatoes and crates in; one on the side, set to take out, took the Enchanted Potato and nothing else.
- **Two Presses and a clutch:** an arm with two Presses, stopped and started by a lever on a Clutch between the motor and the bearing. Both were carried as storage, the first filling before the second. Stopping it by the clutch set both down.
- **The owner, in game** (leelinda, on that arm): ran and stopped it and reported "It works". When they finished, the arm was carrying 6 Enchanted Potatoes in one Press and 10 in the other, pressed while it was set down, with both Presses nearly full of potatoes again, and nothing lay on the ground. The log had no `[PotatoPress]` warning.

## What couldn't be verified
- **The credit kept through a restart** (it's in the block's saved data).
- **A player's view:** the blocks' and items' looks, names and glow, opening the box, and taking items out by hand.
- **Pipes, belts, Mechanical Arms and AE2.** They use the same Forge capability as hoppers, chutes and funnels, so they should put input in and take only the output out from any face, but they weren't tried. An AE2 storage bus on a machine may list the potatoes waiting in it, though it can't take them.
- **A Create contraption carrying a press: the details.** The arm was run by console and then by the owner on the test server on 4 December 2026 (above), but the owner's report was "It works", with no word on these. Still to see:
  1. Open the Press on the moving arm: it should show the potatoes harvested so far.
  2. On the moving arm, take an Enchanted Potato out of the Press and put a dirt block in. **Expect** the dirt there once it's set down, and the Enchanted Potato not back.
  3. An arm held together with Super Glue (the test used slime blocks), and one stopped by a Sequenced Gearshift (the tests took the motor away or used a clutch).
  4. The live server after the update: the log should show no `[PotatoPress]` warning.
  - **If the harvesters drop the potatoes on the ground instead:** the server isn't running this version of `potato_press.js` (see "To check it's live" under Install), or the log lacks `Hoppers and pipes can reach the Potato Press and Oven` (the ModernFix line), or Create's `moveItemsToStorage` setting is off.
  - **The arm has to stop and be set down:** a Press is pressed when Create puts it back as a block, not while it rides. An arm that turns for ever fills its Presses (1,728 potatoes each) and then drops the rest. The bearing's movement mode must be "Always Place when Stopped" (the default; read in Create's code): on "Only Place near Initial Angle" the arm is set down only if it stops where it started, and on "Only Place when Anchor Destroyed" never.
- **The server-wide cost** of turning off ModernFix's faster capabilities.
