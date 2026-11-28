# The Potato War upgrade tree (Part II)

A Hypixel-style upgrade tree in the **FTB Quests** book. The potato ranks are the trunk ([BLOOD_POOL.md](BLOOD_POOL.md), "The Potato War"). The branches are nodes you buy with potatoes and mod items. Each node unlocks something **for you alone**:
- the metals your Tinkers tools and armour may be made of;
- building your own smeltery and foundry;
- the autocrafters, the logistics blocks (funnels, conveyors, transporters, buses, conduits), automated mining and the farm and spawner machines, both placing them and using them.

**Hold Shift over an item** to see what it needs and whether you have it (the tooltip client script). `/potatowar next` says what to do next. The book opens with a "Start Here" chapter.

**Nobody falls more than 2 tiers behind:** when the Blood Pool opens Tier T, everyone gets every node of Tier T−2 and below for free.

**Part II only.** It needs `part2/blood_pool.js`.

## Mods to add (server and every client)
| Mod | Version (Forge 1.20.1) | Why |
|---|---|---|
| FTB Quests | 2001.4.x (built against 2001.4.22) | The quest book: the tree |
| FTB Library | 2001.2.x or newer | Needed by FTB Quests (may already be there with FTB Essentials) |
| FTB Teams | 2001.3.x or newer | Needed by FTB Quests |
| FTB XMod Compat | 2.1.x | **Required.** It makes FTB Quests use KubeJS's stages and fire KubeJS events. Without it, nothing connects |

**Latency:** low.
- The book is client-side.
- The server re-checks each player's stage tasks once a second (about 40 tiny checks).
- The locks are a quick lookup on block-break, hit and right-click.
- Locked armour is checked every 2 seconds.

## Files
| File | Where it goes | What it does |
|---|---|---|
| `tools/kubejs/server_scripts/part2/potato_tree.js` | `kubejs/server_scripts/part2/` | The node list (settings), the locks, catch-up, parties off, rank credit, `/potatotree` |
| `tools/kubejs/server_scripts/part2/blood_pool.js` (updated) | `kubejs/server_scripts/part2/` | Blood Pool tier stages, catch-up crafting access, `creditStanding`, `/potatowar tree` |
| `tools/ftbquests/quests/chapters/potato_war_*.snbt` (7 files) | `config/ftbquests/quests/chapters/` | The chapters: Start Here, The Ranks, The Blood Pool, Tinkers' Smithy, Logistics, Autocrafting, Farms |
| `tools/ftbquests/quests/chapter_groups.snbt` | `config/ftbquests/quests/` | The "Techno's Potato War" group. **If you already have this file** (your own quests), copy its one group entry into yours instead |
| `tools/kubejs/client_scripts/potato_tooltips.js` | **the modpack**: every player's `kubejs/client_scripts/` | The Shift tooltips. Generated; don't edit by hand |
| `tools/ftbquests/generate_quests.js` (+ `load_scripts.js`) | (stays in the repo) | Rebuilds the chapter files and the tooltip script from the scripts: `node tools/ftbquests/generate_quests.js` |

**Install:**
1. Add the four mods and restart once.
2. Copy the two scripts and the quest files to the server, and put the tooltip script in the modpack.
3. Run `/reload`, and `/ftbquests reload` from the server console, or restart again.

There's no `data.snbt` to copy. FTB Quests keeps its own defaults.

**Where the book comes from** (checked in FTB Quests 2001.4.22's own code, `ServerQuestFile` and `BaseQuestFile`):
- **Only from the server:** the server reads every `.snbt` file in `config/ftbquests/quests/chapters/` (that folder only, not subfolders) and sends the book to each player when they join.
  - The client never reads quest files from disk. A copy in the modpack or in `defaultconfigs/` is never used.
  - This version has no `lang/` translation files: the text is in the chapter files themselves.
- **A running server keeps its book in memory.** New files only show after a restart, or after `/ftbquests reload` typed in the **server console** (an op in game can only run it with editing mode on).
- **A running server can write its old book back over your new files.** When anything marks the book changed, its next save writes every chapter from memory: every world save (about 5 minutes) and at shutdown.
  - Changes include an op moving or editing anything in editing mode, or a duplicate id found while loading.
  - So upload chapter files **with the server stopped**, or run the console reload right after uploading.
- **A second copy of a chapter loads too.** For example, a browser-renamed `potato_war_ranks (1).snbt` next to the original.
  - The first file read keeps the ids. The other gets new random ids, so the book shows two "Ranks" chapters, one of them old.
  - Keep exactly one file per chapter, named as in `tools/ftbquests/quests/chapters/`.

**If the book still shows old numbers:**
1. Stop the server.
2. In `config/ftbquests/quests/chapters/`, delete any extra copies, then replace the seven `potato_war_*.snbt` files with the repo's.
3. Start the server. Make no edits in editing mode before checking the book.

## How it works
- **The book:** press the quest key or run `/potatowar tree`.
  - **Start Here:** eight short pages: the Blood Pool, your rank, tithe versus offer, the tree, catch-up, the black market, the commands.
  - **The Ranks:** the 11 ranks. Each ticks when you reach it (or when catch-up gives you its crafting access). Each shows what it counts: a potato for ranks 1 to 5, an Enchanted Potato for 6 to 8, an Enchanted Baked Potato for 9 to 11 (owner, 2026-11-21; on a world before Tier 5 these icons give the price away early).
  - **The Blood Pool:** the 12 tiers. Each ticks when it opens and lists what it opens.
  - **The branches:** one chapter each, drawn as trees with dependency lines.
- **Each node is a quest:**
  - **stage tasks** for its rank (`potato_standing_<n>`) and its Blood Pool tier (`blood_pool_tier_<n>`). These tick by themselves;
  - **item tasks** that take potatoes and the branch's items. Submit them in the book, or pay the potatoes with the crate next to the potato or `/potatowar pay` (see "Paying for a node"); part payments are saved;
  - **dependencies** on the nodes below it;
  - **a hidden stage reward** `potato_tree_<node>`. That stage is what the locks check.
  - In the files, the stage tasks and rewards have type `gamestage`, the name FTB Quests 2001.4.22 uses. (An earlier version of these files used `stage`, which FTB Quests ignores: re-upload the chapters.)
- **Potatoes handed in count toward your rank.** When a node's potato task completes, its potatoes are added to your Potato Standing, as if offered with `/potatowar offer`, with the rank-up line. They never fill the Blood Pool.
  - Part payments count once the whole price is paid, or when the node comes to you for free (catch-up, an op's grant): what you'd already handed in is credited then.
  - If a Task Screen finishes the price while you're offline, your own team's record still credits you.
  - **The late nodes** (Tier 6 and up) take Enchanted Potatoes or Enchanted Baked Potatoes instead (see below). Those count at their worth: 160 and 25,600 potatoes each. The tasks are tagged `potato_offer`, `potato_offer_ep` and `potato_offer_ebp`, and `potato_tree.js` credits each at its worth.
- **The price revealed** (owner decision, 15 November 2026; see BLOOD_POOL.md): the nodes keep their numbers, but from Tier 6 the number counts **Enchanted Potatoes** and from Tier 9 **Enchanted Baked Potatoes**. Dragonsteel (Tier 9) costs 500,000 Enchanted Baked Potatoes. The book keeps that hidden until the Blood Pool opens Tier 5:
  - an **invisible quest**, "The price revealed" (in The Ranks), ticks when the player gets the stage `potato_war_revealed`;
  - every Tier 6+ node **depends on it** and has `hide_details_until_startable`, so before the reveal its tasks and description are hidden;
  - every node's subtitle shows its number with no unit: "Potato General · Tier 9 · 500,000". The ranks chapter shows ranks 6–11 the same way. Players assume potatoes until the reveal.
  - After the reveal, a node's description says "The price was never potatoes: 500,000 Enchanted Baked Potatoes (25600 potatoes' worth each, made in the Potato Oven)."
- **Paying for a node** (owner decision, 25 November 2026, after players reported that crates weren't taken and 25,000 potatoes don't fit in one inventory):
  - **The book's Submit button** takes only the task's own item, a part at a time: loose potatoes up to Tier 5 (2,304 a full inventory), Enchanted Potatoes for Tiers 6–8, Enchanted Baked Potatoes from Tier 9. It ignores everything else without a word. That's how FTB Quests works.
  - **The crate next to the potato** (a second, optional task; added 25 November 2026, after "clicking submit with 64 potato crates in my inventory it still does not contribute"): clicking it hands in everything you carry, the same as `/potatowar pay <node>`, and tells you in chat what went in. It ticks once the price is paid. Nodes priced in Enchanted Potatoes have one with an Enchanted Baked Potato icon; nodes priced in Enchanted Baked Potatoes have none, since nothing else pays them.
    - It's an FTB Quests custom task (task 15 of each node, so no other task's saved progress moved). The script gives it its button when FTB Quests loads the book (`FTBQuestsEvents.customTask`).
    - **Its timer is set to 0.** FTB Quests runs a custom task's check every tick for everyone online by default, which would take every player's potatoes without a click. At 0 it runs only when the button is pressed (read in FTB Quests' code; the timer read 0 on the test server).
  - **`/potatowar pay <node>`**, or the gold line to click on the node's page, also takes every kind of potato you carry, at its worth: loose 1, crates 9, Enchanted Potatoes 160, Enchanted Baked Potatoes 25,600. What's paid goes into the same task, so the two ways mix. `/potatowar pay <node> <count>` takes at most that many; `/potatowar pay` lists what you can pay toward.
  - **Whole crates and Enchanted Potatoes only, and only while they fit.** The biggest kinds go first. One worth more than what's still needed is refused, no change is given, and loose potatoes fill the rest. 25,000 is 2,777 crates and 7 loose potatoes.
  - **A price in Enchanted Potatoes** takes Enchanted Potatoes, and Enchanted Baked ones at 160 each, but no crates or loose potatoes (they aren't a whole Enchanted Potato). A price in Enchanted Baked Potatoes takes only those.
  - **It asks the book for the price and its item,** so an old chapter file on the server can't make a potato count as an Enchanted one; if the book has no such price, nothing is taken. If the book takes nothing (progress locked, for example), the potatoes come back.
  - **Task Screens** (FTB Quests' blocks: 8 stone around a book) take the task's own item from a hopper or pipe, for the same task. They never take crates.
- **Personal:** the script switches FTB Teams **parties off**, so every player is their own team and has their own progress. Allies still work.
  - Parties made before install keep their shared progress, so disband them.

## The nodes
Costs set by the owner (9 November 2026: every node from Potato Private up costs 5x the first draft). Edit `NODES` in `potato_tree.js`, then run the generator: the quests take what the generated files say, not the script.

**Tinkers' Smithy:**

**Potato costs from Tier 4 up are 5× the launch numbers** (owner decision, November 2026, matching the rank change). Tier 0–3 nodes and all item costs are unchanged.

| Node | Needs | Cost | Unlocks |
|---|---|---|---|
| Seared Smeltery | Potato Farmer | 250 potatoes, 16 seared bricks | Placing and using a smeltery controller |
| Steel Smithing | Potato Recruit, Tier 3, Seared Smeltery | 2,500, 32 steel ingots | Steel Tinkers tools |
| Osmium & Steeleaf | Potato Private, Tier 4, Steel | 25,000, 16 osmium, 16 steeleaf | Osmium and steeleaf tools; TF steeleaf gear |
| The Foundry | Potato Soldier, Tier 5, Seared Smeltery | 25,000, 64 scorched bricks | Placing and using a foundry controller and scorched alloyer |
| Cobalt Smithing | Potato Soldier, Tier 5, Osmium & Steeleaf | 50,000, 32 cobalt, 8 knightmetal | Cobalt, knightmetal, knightly and scorched stone tools; TF knightmetal gear |
| Alloy Smithing | Potato Sergeant, Tier 6, Cobalt | 100,000, 16 electrum, 8 fiery | Electrum, invar, constantan, silver, lead, pewter, aluminum and fiery; TF fiery gear |
| Masterwork | Potato Captain, Tier 8, Alloy and Foundry | 300,000, 16 manyullyn, 16 hepatizon | Manyullyn, hepatizon, queen's slime, cinderslime, necronium, blazing bone, blazewood, ancient, enderslime and ichor |
| Dragonsteel | Potato General, Tier 9, Masterwork | 500,000, 8 of each dragonsteel | Dragon scale and the three dragonsteels |

Metals in no node (wood, stone, iron, copper, bronze and the rest) are free.

**Logistics:**

| Node | Needs | Cost | Place and use |
|---|---|---|---|
| Create Logistics | Potato Farmer, Tier 1 | 500, 16 andesite alloy | Funnels (also on belts), tunnels, smart chute, portable storage interface |
| Create Automation | Potato Private, Tier 4, Create Logistics | 25,000, 8 brass hands, 8 electron tubes | Deployer, Mechanical Arm (and so Sequenced Assembly) |
| Immersive Logistics | Potato Recruit, Tier 3 | 2,500, 16 IE steel | Conveyor, sorter, fluid sorter |
| Logistical Transport | Potato Private, Tier 4 | 25,000, 8 basic control circuits | Logistical transporters (all tiers), restrictive and diversion transporters, logistical sorter, QIO importer and exporter |
| Thermal Servos | Potato Soldier, Tier 5 | 50,000, 8 tin gears | Servo, turbo servo and filter attachments (placing only) |
| Item Conduits | Potato Soldier, Tier 5 | 50,000, 16 conduit binder | Ender IO item conduits (placing only); the Vacuum Chest and XP Vacuum |
| ME Logistics | Potato Sergeant, Tier 6 | 100,000, 16 logic processors | Import, export and storage buses; interfaces; annihilation and formation planes; toggle buses; P2P tunnels; Advanced AE's import/export and stock export buses; ME conduits (placing). **Basic ME storage and terminals need no node** |
| Automated Mining | Potato Lieutenant, Tier 7 | 175,000, 32 osmium | Digital Miner, Mechanical Miner, Ender Quarry (Tier 11 to make), Alex's Caves Quarry (Tier 9 to make) |

**Autocrafting:**

| Node | Needs | Cost | Place and use |
|---|---|---|---|
| Mechanical Crafting | Potato Private, Tier 4, Create Automation | 25,000, 8 precision mechanisms | Mechanical Crafter |
| Formulaic Assembly | Potato Private, Tier 4 | 25,000, 4 basic control circuits | Formulaic Assemblicator |
| Ender IO Crafting | Potato Soldier, Tier 5 | 50,000, 2 void chassis | Ender IO Crafter |
| Thermal Fabrication | Potato Soldier, Tier 5 | 50,000, 4 machine frames | Sequential Fabricator |
| Simple Crafters | Potato Private, Tier 4 | 25,000, 8 crafting tables | Quark Crafter, Botania's Crafty Crate |
| Immersive Assembly | Potato Private, Tier 4 | 25,000, 8 steel mechanical components | Using IE's Assembler multiblock (it's formed with the hammer, so only using it is locked) |
| ME Autocrafting | Potato Sergeant, Tier 6, ME Logistics | 100,000, 16 engineering processors | Pattern providers (AE2 and Advanced AE), the pattern encoding terminal, crafting units, accelerators, crafting storage, monitors and Molecular Assemblers; the wireless crafting and pattern terminals (AE2, AE2WTLib, Advanced AE) |
| Project Automation | Potato Lieutenant, Tier 7 | 175,000, 4 project tables | Blue Power's Auto Project Table |
| RFTools Crafting | Potato Lieutenant, Tier 7, Ender IO Crafting | 175,000, 4 RFTools machine frames | RFTools Crafters 1–3 |
| Quantum Crafting | Potato Emperor, Tier 11, ME Autocrafting | 500,000, 16 calculation processors | Advanced AE's Quantum Crafter (and its terminal). Tier 11 because its parts are Tier 11 items |

**Create Automation's cost** was 8 precision mechanisms until 25 November 2026. Players found that nobody could pay it: the only recipe for precision mechanisms uses a Deployer at every step, and this node is what lets you place one. Mechanical Crafting (which needs it) and Crushing Wheels (made only in Mechanical Crafters) were stuck behind it until catch-up at Tier 6. The owner chose a Deployer's own parts instead: 8 brass hands and 8 electron tubes, both open at Tier 3 and made without one. `tree_costs.test.js` now checks every node's cost for this.

A node lets you run an autocrafter, but it only makes what every player can already craft: Tiers up to T−2 at Pool Tier T (see BLOOD_POOL.md). No node unlocks Bibliocraft's Fancy Crafters or the Ars Nouveau Wixie, which are banned because no check can reach them.

**Farms:**

| Node | Needs | Cost | Place and use |
|---|---|---|---|
| Create Farming | Potato Farmer, Tier 1 | 500, 8 andesite casings | Mechanical Harvester, Plough |
| Growth Acceleration | Potato Peeler, Tier 1 | 1,000, 16 inferium essence | The five growth accelerators, the MA Harvester |
| Garden Cloche | Potato Recruit, Tier 3 | 2,500, 8 treated planks | Garden Cloche |
| Phytogenic Insolation | Potato Soldier, Tier 5, Garden Cloche | 50,000, 4 phyto-gro | Phytogenic Insolator |
| Mob Spawning | Potato Soldier, Tier 5 | 50,000, 8 soulium ingots | Ender IO's Powered Spawner, Mystical Agriculture's Soulium Spawner, the RFTools Spawner, Draconic's Stabilized Spawner (each also needs its own tier to be made) |

Every block and item id was checked against the mods' jars, including the AE2WTLib ids, which were checked in its source.

## The locks
Ops, creative and spectator players are exempt. A refusal shows "<Node> needed (/potatowar tree)" on the action bar, at most once every 3 seconds.
- **Gear:**
  - **What's checked:** a Tinkers tool or armour piece lists its materials in NBT (`tic_materials`). If any material needs a node you don't have, the gear is locked. The Twilight Forest gear listed in a node is locked the same way.
  - **Never locked: the Deepdelver's Maul** (owner decision 2026-11-28). At Level X it becomes a Manyullyn, Hepatizon and Cobalt vein hammer, which would otherwise need Masterwork (Tier 8) and Cobalt Smithing. Only the real one: the Maul's script (`global.DeepdelverMaul.isRealMaul`) checks its serial, so a copy is locked like any other hammer, and so is the hammer if that script isn't installed.
  - **Locked gear:**
    - won't break blocks or hurt anything;
    - can't be right-clicked (bows, crossbows, shields);
    - armour is taken off into your inventory (dropped if it's full).
  - **Found, traded and cast gear is covered too.** That closes the old "cast it in someone else's smeltery" gap.
- **Placing:**
  - **Blocks** are refused when placed, which also stops deployers placing them for you.
  - **Parts placed onto another block** (AE2 parts on cables, Thermal attachments on ducts, Ender IO conduits) never fire a placement. So right-clicking with one in hand is refused instead. That's the node's `parts` list.
  - **Holding a locked block** doesn't stop you right-clicking things, so you can still open a chest.
- **Using:** right-clicking a node's block is refused, **whoever placed it**: opening it, configuring it, putting patterns in.
  - **Basic AE2 storage is free:** drives, cables, terminals and the plain wireless terminal.
- **Not locked:**
  - **regular machines** (pulverizers, enrichment chambers, crushers, mixers). They follow the Blood Pool, and crafting them at a table already needs the rank;
  - **faucets and casting tables**, so iron and copper casting stays open.
- **Gaps left by design:**
  1. **Machines fed by their owner's hoppers, belts or pipes** keep working for whatever reaches them. That's the owner choosing to share.
  2. **AE2 autocraft requests:** a player with ME Logistics but not ME Autocrafting can order crafts at a terminal on someone else's network that already has crafters. AE2 doesn't tell scripts who ordered.
  3. **Mining add-ons that live inside other items** (RFTools Builder quarry cards, Modular Powersuits miner modules) can't be locked. Crafting them still needs the rank.

## Catch-up
When the Blood Pool opens Tier T, everyone gets everything of Tier T−2 and below. `CATCH_UP_GAP` in `blood_pool.js` sets the gap; 0 turns it off.
- **Full Measure:** at Tier 12 (`OPEN_ALL_TIER` in `blood_pool.js`, owner decision, 15 November 2026) everyone gets every node, Quantum Crafting (Tier 11) too. Catch-up alone would stop at Tier 10.
- **Crafting:** you can craft Tiers 1..T−2 at a table whatever your rank. `/potatowar` shows "Crafting access: Tier 3 (catch-up)".
  - Your **rank's name**, the rank-up lines and the **black market** still use your real rank. Those are earned with potatoes.
- **Nodes:**
  - **Which ones:** every node whose tier is T−2 or lower is completed for you, through FTB Quests (`/ftbquests change_progress … complete`), so the book shows it done. A node's tier is its Blood Pool tier or its rank, whichever is higher.
  - **Nothing is taken,** and nothing is credited except potatoes you had already handed in toward the node's price.
  - You're told privately what you got.
- **When it runs:** when a tier opens, at login (for players who were offline), and after `/reload`.
- **It never takes anything back.** If an op lowers the tier (testing), caught-up nodes stay. Remove them with `/potatotree revoke`.

## Commands
| Command | Who | |
|---|---|---|
| `/potatowar tree` | players | Opens the book at the Potato War |
| `/potatowar next` | players | Your rank, your crafting access, the nodes you can buy now, and what the next ones need |
| `/potatowar pay <node> [count]` | players | Hands in potatoes, crates and Enchanted Potatoes toward a node's price, as many as fit (or at most `count` of its unit). Without a node: what you can pay toward. Tab lists the nodes |
| `/potatotree check <player>` | op | Their nodes |
| `/potatotree grant <player> <node>` | op | Completes the node's quest and gives its stage. Nothing taken; only potatoes already handed in toward it are credited |
| `/potatotree revoke <player> <node>` | op | Resets the quest and takes the stage. Nothing is given back |
| `/potatotree catchup` | op | Runs catch-up now |

Node ids are in `NODES` (e.g. `cobalt_smithing`). `/ftbquests change_progress` also works, but completing a node that way **does** credit its potatoes; use `/potatotree grant` instead.

## Settings (top of `potato_tree.js`)
| Setting | Default | |
|---|---|---|
| `NODES` | 31 nodes | Every node: number `n` (fixes its quest id; never reuse one), rank, tier, needs, potatoes, items, materials, gear, places, parts, use, wireless, position, description |
| `CHAPTERS` | 7 | Chapter ids, titles, icons and file names, in book order |
| `NO_PARTIES` | true | Switch FTB Teams parties off |
| `LOCK_ARMOR`, `ARMOR_CHECK_TICKS` | true, 40 | Take locked armour off, every 2 s |
| `MESSAGE_COOLDOWN_TICKS` | 60 | Between action bar notes |
| `CATCH_UP_LOGIN_DELAY_TICKS` | 60 | After a login, before catching that player up |
| `CATCH_UP_GAP` (in `blood_pool.js`) | 2 | Tiers behind the Pool before catch-up; 0 = off |

**After editing `NODES`, the tiers or the ranks:**
1. Run `node tools/ftbquests/generate_quests.js`. It rebuilds the chapters and the tooltip script.
2. Upload the changed chapter files (best with the server stopped; see "Where the book comes from"), and update the tooltip script in the modpack.
3. Run `/ftbquests reload` from the server console, and `/reload`.
4. Run the audit again (`python3 -I tools/progression_audit.py …`, see PROGRESSION_AUDIT.md).

Moving nodes around in the book's editor is fine. Keep the ids, and re-run the generator only if you also want your edits replaced.

## Test plan (an op and a second account)
1. **Install:** install the mods, scripts and files. The book shows a "Techno's Potato War" group with seven chapters, Start Here first. Try "Create Party" in the FTB Teams screen: refused.
2. **Tiers:** `/bloodpool settier 1`. The second account offers 250 potatoes (`/potatowar offer 250`): The Ranks' first quest ticks.
3. **Buying a node:** open Seared Smeltery and submit 250 potatoes and 16 seared bricks.
   - The quest completes, and the potatoes count toward the rank (`/potatowar` shows 500).
   - A smeltery controller can now be placed and opened.
   - Without it, placing or right-clicking one is refused.
4. **Gear:** `/give` the second account a cobalt Tinkers pickaxe (build one in creative). It won't mine. `/potatotree grant <name> cobalt_smithing`: it mines.
5. **AE2:** as the op, place a drive, a terminal and an import bus. The second account can open the terminal (basic storage is free) but can't put a storage bus on the cable without ME Logistics.
   - Holding a Molecular Assembler, it can still open a chest; placing the assembler is refused.
6. **Catch-up:** `/bloodpool settier 5` with an unranked account online. It's told it was granted Seared Smeltery, Steel Smithing, Create Logistics, Immersive Logistics, Create Farming, Growth Acceleration and Garden Cloche, and the book shows them done.
7. **A Tinkers hammer** without its node: does its area mining stop too?
8. **Tooltips:** hold Shift over a sealed item, an autocrafter and a cobalt tool. The lines show ✘, and turn ✔ after `/bloodpool settier` or `/potatotree grant` (you may need to reopen the inventory).
9. **`/potatowar next`** and the message when a tier opens (`/bloodpool unlock force`): each player is told privately what they can craft and buy.
10. **The price revealed:** at Tier 4, open Alloy Smithing (Tier 6): its title and "Potato Sergeant · Tier 6 · 100,000" show, but not its tasks. `/bloodpool settier 5`, reopen the book: the tasks show 100,000 Enchanted Potatoes, and the description says the price was never potatoes. Submit 10 Enchanted Potatoes: `/potatowar` goes up by 1,600.
11. **Full Measure:** `/bloodpool settier 12`: an unranked account is granted every node, Quantum Crafting too.
12. **Paying with crates:** at Tier 5, with Steel Smithing, fill the second account's inventory with potato crates.
    - Open Osmium & Steeleaf in the book and click the gold line "▶ Hand in the potatoes you carry". The task shows 20,736 of 25,000.
    - Carry 600 crates and click again: 473 are taken (24,993) and the rest stay. The chat says the crates are worth more than the 7 still needed.
    - Carry 20 loose potatoes and click: 7 are taken, and `/potatowar` goes up by 25,000.
    - Try Submit with only crates: nothing is taken (that's FTB Quests).
    - **The crate next to the potato:** carry crates from Quark and from Farmer's Delight and some loose potatoes, and click the crate. All of them go in, the chat says how much, and the potato's progress bar moves. Click it again carrying nothing: the chat says what it takes.
13. **Part-paid, then free:** hand in some of a node's potatoes, then `/potatotree grant <name> <node>`: they're told the potatoes they'd handed in count, and `/potatowar` goes up by them.

## Known: only below Pool Tier 5
Found on the test server on 25 November 2026, by stepping the Pool through its tiers and reading the loaded recipes. Left as they are: the live server was past Tier 5 by then, and from Tier 5 on none of it applies. They'd need fixing for a fresh world.
- **Almost Unified runs before the Blood Pool.** It turns duplicate metal parts into one mod's (its defaults: Create, then Thermal, then Immersive Engineering, then Mekanism). So every recipe for steel, tin, lead, silver, nickel, bronze, electrum, invar and constantan (ingots, dusts, plates, gears) makes Thermal's, and the Pool removes those while `thermal` is sealed. **Below Tier 5 nothing makes any of them.** Mekanism's steel casings can't be made at Tier 4, for example.
- **Steel Smithing** asks for `tconstruct:steel_ingot` and **Immersive Logistics** for `immersiveengineering:ingot_steel`. No recipe makes either at any tier (they all make `thermal:steel_ingot`), so neither can be bought. Catch-up gives both at Tier 5.
- **Listed before they can be made** (they arrive later by themselves): the Crushing Wheel (Tier 3; needs a Mechanical Crafter, Tier 4), Mekanism's Chemical Injection Chamber (Tier 5; its parts are Tier 6), Botania's Natura Pylon (Tier 6; needs an Eye of Ender, Tier 9).

Every other node's cost had a loaded recipe at its own tier (1 to 9 and 11).

## Seen on the test server: paying (25 November 2026)
No player online: FTB Quests' own code was run from a script against the real quest file, then the finished `pay` with a stand-in player (Forge's FakePlayer) and real inventories.
- **FTB Quests alone:** 64 crates and 64 Enchanted Potatoes offered to Osmium & Steeleaf were not taken; 36 stacks of loose potatoes were (2,304 of 25,000, saved). A hopper over a Task Screen paid Seared Smeltery's 250 potatoes and left the rest.
- **Paying:** 2,304 crates paid 20,736; 600 more paid 4,257 and left 127, with the refusal; 5 crates and 2 Enchanted Potatoes with 7 still needed were refused; 7 loose ones finished it. From nothing, 200 Enchanted Potatoes paid 24,960 and left 44.
- **A late node:** Alloy Smithing took 100 Enchanted Potatoes and 2 Enchanted Baked ones (420 in all) and left the crates and loose potatoes.
- **Offline credit:** the price finished with the owner offline and their rank went up by 25,000, under their own name. (FTB Teams says a personal team's owner is an all-zero UUID, so the script uses the team's id.)
- The book loaded with the new page lines (7 chapters, 63 quests, no errors), and a page's line came through as written.
- **The crate button** (later the same day), pressed for a stand-in through FTB Quests' own `submitTask`, as the button does: 64 Quark crates, 10 Farmer's Delight crates and 5 loose potatoes paid 671 toward the Foundry, saved in the book. With 10 still needed, 2 crates and 64 loose potatoes paid 1 crate and 1 loose one (25,000), and the crate task ticked. Its timer read 0. The script arms every crate task (29) as FTB Quests loads the book: right after a restart, 23 crates went in for both the Foundry and EnderIO Crafting, and it works again after `/ftbquests reload`.

## What couldn't be verified for KubeJS 6 on 1.20.1
**Paying** (25 November 2026): a player clicking the crate in the book (the button press was made from a script, the way FTB Quests' button does it), a player clicking the gold line in the book, `/potatowar pay` typed by a player and its Tab list, the progress bar moving while the book is open, and catch-up crediting part-paid potatoes (mock-tested only).

**The price revealed** (16 November 2026): on the test server FTB Quests loaded the regenerated book (63 quests), with the Enchanted tasks, the invisible reveal quest and `hide_details_until_startable`, without errors. Not seen with a player: the late nodes' details staying hidden before the reveal and showing after it, and handing in Enchanted Potatoes. `generated_files.test.js` checks the files (units, the reveal dependency, hidden details, unit-less subtitles), and `potato_tree.test.js` the credit at their worth and Full Measure.

A mock-server test passed 117 checks (with the Blood Pool's tests). The Blood Pool's own suite passes with the tree absent (135), and the tooltip script passed 10:
- **gear:** Tinkers NBT, the variant suffix, TF gear, ops and creative exempt, armour taken off and kept on;
- **placing:** the held item and the block fallback, AE2 parts and Thermal attachments, a node letting an unranked player place a Mechanical Crafter (`blood_pool.js`'s rank rule stepping aside);
- **using:** someone else's blocks, free basic AE2 storage, the wireless terminals; the new nodes (spawners, Digital Miner, IE Assembler, vacuums);
- **parts versus blocks:** parts checked on right-click, blocks on placement, holding a block doesn't block chests, belt funnels;
- **`/potatowar next`, `status()`, and the private tier-open messages** (never `tellraw @a`);
- **tooltips:** tier, rank and node lines with ✔/✘ from the stages, Tinkers materials, tags, the Shift hint;
- **rank credit**, and the Pool untouched;
- **catch-up:**
  - only Tier ≤ T−2 nodes, and nothing credited;
  - a tier opening, a login, no repeats;
  - the real rank kept, crafting access raised;
  - `CATCH_UP_GAP = 0`;
- `/potatowar tree` and `/potatotree`;
- parties off;
- running without FTB Quests;
- no stacked loops after `/reload`.

The quest files were checked by a separate parser against FTB Quests 2001.4.22's source: ids, groups, dependencies, task and reward fields, and every item id against the mod jars.

**Checked against the owner's jars** (FTB Quests 2001.4.22, FTB Teams 2001.3.2, FTB Library 2001.2.13, FTB XMod Compat 2.1.3):
- **XMod Compat:**
  - it picks **KubeJS stages** when KubeJS is loaded (its default);
  - it fires `FTBQuestsEvents.completed` for `'#' + tag`, and the event has `player`, `object` and `onlineMembers`;
  - its KubeJS class filter allows `dev.ftb.mods.ftbteams`, so the script may load `FTBTeamsAPI`.
- **FTB Teams 2001.3.2:** `FTBTeamsAPI.api().setPartyCreationFromAPIOnly(boolean)` exists, and both the "Create Party" button and `/ftbteams party create` check it.
- **FTB Library 2001.2.13:** its SNBT reader (the source matches this exact version) reads the generated files' syntax: newline-separated entries, quoted strings, `L` and `d` numbers, empty lists.

**Confirmed in game (see `TEST_REPORT.md`):**
- **FTB Quests:** the book loads the files, stage tasks tick, item tasks take the potatoes, the hidden stage reward is claimed, and `change_progress` completes a quest for a named player.
- **The `#potato_offer` event** reaches the script, and handed-in potatoes count toward the rank.
- **Parties off:** "Create Party" is refused.
- **Gear locks on real Tinkers tools:** pickaxes, a sledge hammer's area mining and melee hits are stopped, and locked Twilight Forest armour comes off. A locked longbow still shows the draw, but no arrow fires.
- **The tooltips:** ✘ and ✔ lines, and the change after a grant.

**Known gap:** a locked Tinkers tool's on-hit effects can still land. A cobalt pickaxe's "pierced" effect did, with no real damage.

**Still to try in game:**
- **Excavators,** and locked Tinkers armour coming off.
- **Right-click cancelling** placing AE2 parts and Thermal attachments.
- **Deployers** placing a locked block (they should be refused).
