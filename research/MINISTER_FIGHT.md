# The Minister: the final boss (design brief)

**On hold** (owner, 29 November 2026: "let's put this project on hold for a bit"). Nothing is designed or built yet;
pick up from the open decisions in section 6, and the CustomNPCs trial, when the owner says.

Compiled on 29 November 2026 to start designing the fight with the Minister at the end of Part II, and to make sure it
can stand up to end-game gear. **A brief, not a design:** every story and balance call in it is the owner's. It gathers
what the story already says, what the Blood Pool track gives players by the end, the numbers on their gear, and what that
means for the fight. The open decisions are at the end.

## 1. The story so far

### What the Ministry is
- **Part I:** the **Ministry of Trolling** ruled, claiming to secure "the right of trollers to troll freely" while running
  *Managed Trollocracy*: trolling licensed, taxed and turned into control (`STORY.md`, "The theme"). It used
  Technoblade's name for power. Part I ended with Protocol Clean Slate: the Ministry burned the world to destroy the
  evidence once the dragon, its Head of Records Security, fell.
- **Tone:** the Ministry is played for comedy; Techno is treated with respect, and nothing makes light of his passing.
  The rebellion is about taking trolling back.

### Part II's two threads
- **The Blood God** (implied to be Techno's spirit) wants his name back. **The Ministry** wants his power: a puppet god
  that never dies, speaking as Techno.
- **The Harvest:** the seals are a pump. Only freely given blood feeds the Blood God, so the Ministry sealed the world
  and made every step cost blood. At the twelfth seal it drains the Pool's essence into a Chaos Guardian, the vessel.
- **The Crown** is the key for both sides: the Ministry needs it to make the binding hold; restored, it gives the Blood
  God back his name.
- **The players can't lose:** the good ending is always reachable; what they fail to win back makes the final fights
  harder.

### The Minister in Part II
- **His waking** (owner, 27-28 November): five console signs. His pet was attacked and its house looted; the stamp in a
  hidden office; "The Minister is hungry"; "The Minister has supped"; and **WITNESS: GorukTheDwarf**, "The Minister licks
  his lips."
- **The Otherside is his lair** (owner decision, 28 November; `OTHERSIDE.md`):
  - **The pet is the Warden.** Killing Wardens to open the Otherside was "the pet attacked".
  - **He sleeps below the buried old world,** and has been drinking the Blood Pool from underneath.
  - **Goruk's people dug the ancient cities,** and the Minister wants the one witness who can read what was buried.
  - **Act III moves down there:** the Seizure, and the raid on his deep outpost.
  - **His full reveal stays parked,** with the Citadel.
- **The parked fight ideas** (`STORY.md`, "Parked for a later reveal"):
  - **A troll war with phases.**
  - **His tricks:** fake deaths ("he's dead!" ... "Phase 2"), hotbar swaps, a Cursed Food buffet, a decoy Minister, a
    paperwork phase.
  - **The players' weapon:** trolls landed on him do real damage.
  - **Last phase:** cornered, he releases the Chaos Guardian.

### The final act (Act V, from Tier 12)
1. **The Twelfth Seal** (#44): the server breaks the last seal and celebrates; then the drain opens. The tiers stay open:
   the drain is story only.
2. **The Puppet Speaks** (#45): the Ministry speaks as the Blood God, with Techno's lines said wrong.
3. **The Hunt for the Vessel** (#46): the Guardian is hidden on a far Chaos Island.
4. **The Dragonslayer** (#47): the vessel is reborn after every kill, each time a "revised edition". Each kill frees part
   of the essence.
5. **His Return** (#48): freely given blood refills the Pool as his strength, which powers the players (buffs, smites).
6. **The Race for the Crown** (#49): Inspectors come for the Regalia at the Shrine.
7. **The Crown Restored** (#50): the vessel dies for good; the Techno Tribute and `/superaura`.
8. **The Final Broadcast** (#51): *"Technoblade never dies. This is not The End."*

**Where the Minister fits isn't decided.** The parked idea ends his fight by releasing the Chaos Guardian, which would
make it the gate into the Dragonslayer (#47). The vessel's kills, revised editions and hiding place are also still open.

### What the story hands the fight
- **The trolls are the weapon:** the server's whole theme, and the black market's items (Disguised TNT, Cursed Food,
  Mimic Chests, Teleport Traps, Homing Pigs, Butterfingers, Itching Powder) already exist and are already logged.
- **The Blood God's strength** (#48) is already meant to buff the players in the final fights (smites, auras).
- **His lair is a dimension with a ceiling at 128** and a monster that hunts by sound, so flight and running can be
  limited there in ways the Overworld can't.
- **Goruk** has a part waiting: the witness, the one who reads the carvings.

## 2. The Blood Pool track to Tier 12

From `part2/blood_pool.js` (`TIERS`, `RELIC_SEALS`, `LOCK_TIERS`, the locks), `BLOOD_POOL.md`, `part2/potato_tree.js` and
`research/GEAR_BALANCE.md`. Drops are running totals. From Tier 5 each seal also needs relics restored: one more each
tier, up to seven. Combat numbers are armour/toughness, or damage a hit.

| Tier | Name, Drops | Relics | Opens (combat gear in bold) |
|---|---|---|---|
| 0 | at the start | – | Vanilla, Twilight Forest, the Aether, the Otherside, early Tinkers. **Diamond and Aether gear**; Waystones, heart canisters and mob flight (Walkers) are never sealed |
| 1 | A Trickle, 20,000 | – | Create, Mystical Agriculture |
| 2 | A Puddle, 60,000 | – | Botania, Ars Nouveau, EvilCraft; **broom flight** |
| 3 | A Basin, 120,000 | – | Immersive Engineering (**its guns**), **the Nether** |
| 4 | A Font, 200,000 | – | Mekanism; **the jetpack** (real flight), **the Portable Teleporter** |
| 5 | A Spring, 320,000 | 1 | Thermal, Ender IO, cobalt, **netherite**; the price is revealed |
| 6 | A Stream, 480,000 | 2 | AE2, Reliquary, Alex's Caves, Ice and Fire, terrasteel. **Dragon scale 26/8**, the gorgon head, **death prevention** (phoenix down, angelheart vial), the cloak of darkness |
| 7 | A River, 700,000 | 3 | RFTools, Powersuits, Redstone Arsenal, Extra Utilities. **Warden gear 24/16**, resonarium and flux armour that **cancel whole hits**, the Healing Axe, the Atomic Disassembler (21) |
| 8 | A Flood, 1,000,000 | 4 | Mekanism Tools, TAIGA, manyullyn. **Refined obsidian 31/20**, the dread knight sword (17), the rapier (38 a second), dragonbone arrows (30) |
| 9 | A Tide, 1,400,000 | 5 | Draconic's entry tier, Gaia, dragonsteel, **the End**. **Dragonsteel 34/24, sword 25**, Kikoku, the sonorous staff (up to 50, through armour), the **flight tiara**, the Ring of Odin |
| 10 | A Sea, 1,900,000 | 6 | Fission, AE2 quantum, RFTools Dimensions. **The MekaSuit** (absorbs most damage while charged), **the Meka-Tool (37)**, wyvern gear |
| 11 | An Ocean, 2,400,000 | 7 | Antimatter, fusion, Draconic's awakened and chaotic tiers. **Chaotic shields (about 9,300) with flight, swords about 206 with damage modules**, the Mace of Destruction, the Dimensional Carver, placeable nukes |
| 12 | Full Measure, 4,400,000 | 7 (not the Crown) | Nothing new: every tier's crafting and every tree node opens to everyone, and **Act V begins** |

What shapes the end game:
- **Every gear lock is lifted by Tier 11.** The last ones (Draconic's chaotic gear and bows) wait for 11, so from Tier 11
  nothing a player owns is held back.
- **Catch-up:** at Pool Tier T, everyone can craft Tiers 1 to T−2 at a table and has those tiers' tree nodes. Ranks 9 and
  up are out of reach by design (Potato General is 51.2 billion potatoes), so most players craft Tier 9 at a table from
  Tier 11, and everything at Tier 12. Machines and Draconic's fusion crafting only need the tier.
- **Tiers 9 to 12 are paid in blood, not potatoes:** potatoes may pay only part of each late tier, at prices nobody can
  meet. Tier 11 to Tier 12 alone is 2,000,000 Drops, about 80 days at the story's estimate of 25,000 a day.
- **The tree's last nodes:** Masterwork (Tinkers' end-game metals, free to everyone at Tier 10), Dragonsteel (Tinkers
  dragonsteel, free at 11) and Quantum Crafting (free at 12).
- **All seven relics are restored by Tier 11,** since its seal needs them. The Crown needs Tier 11 materials.
- **Still banned at Tier 12:** chunk loaders, Bibliocraft's Fancy Crafters, the Ars Nouveau Wixie, the Foundry's diamond-to-
  netherite byproduct, the Uncrafting Table and the Transmutation Table's best results; the black market's rank-locked
  items stay by rank.

**So the fight is tuned for Tier 11-12 gear:** chaotic Draconic armour and weapons, the MekaSuit, dragonsteel, Botania's
Gaia gear, every flight source, death prevention, and the server's super weapons at their top levels.

**Out of date elsewhere** (found while compiling): `research/TIER_PROPOSAL.md`'s tier lists predate the 26 November gear
moves, and its old Tier 12 ("The Siege", 3,000,000, with the Citadel and the Minister fight) was replaced by Full Measure.
`BLOOD_POOL.md` still lists resonarium armour at Tier 6 (now 7) and Draconic's bows at 9 (`LOCK_TIERS` holds them to 10
and 11).

## 3. The gear players bring

### Sources
- The research: `research/GEAR_BALANCE.md`, `research/gear/`.
- The server's configs: `tools/serverconfig/ModuleStats.cfg` (Draconic's module overrides), and on the test server
  `config/brandon3055/DraconicEvolution.cfg`, `config/Mekanism/gear.toml`, `config/bettercombat/server.json5` and
  `fallback_compatibility.json`, `config/reliquary-common.toml`.
- The mods' classes, read with `javap`.
- Numbers are read unless marked *(estimate)*.

### Two findings that change most of the numbers
1. **Better Combat lets swords and axes hit up to ten times a second.**
   - Its `allow_fast_attacks` is on ("Bypass damage receive throttling of LivingEntity from player attacks").
   - It resets the target's hit cooldown before each swing, with at least 2 ticks between swings.
   - It covers anything named like a sword, blade, axe, staff, wand or rapier with an attack-damage modifier, which
     includes Draconic's swords, axes and staffs.
   - Not Kikoku, the Meka-Tool, the Syndicate Slayer, the Frying Pan or any projectile: those keep vanilla's limit of
     about two full hits a second per target, shared by the whole group.
   - `GEAR_BALANCE.md`'s "two full hits a second" holds only for those.
2. **Draconic is still uncapped where it matters.** The server cut its melee damage modules to +0.5 each, but speed
   modules are at their defaults (up to 8), and bow modules have no limit.
   - `research/gear/tech_gear.tsv` still lists the old +4, +8 and +16 a damage module.

### Armour
| Set | Armour / toughness | Special |
|---|---|---|
| Dragonsteel (Ice and Fire) | 34/24, capped at 30/20 | dragon breath ×0.3 |
| Refined obsidian (Mekanism) | 31/20, knockback 0.8 | |
| Powersuits with netherite plating | 30/14 | an energy shield of up to 6 armour a piece |
| Warden | 24/16 | +50% walking speed |
| Resonarium | 18/4 | immune to every hit not tagged `#bypasses_armor` while its durability lasts |
| Flux (Redstone Arsenal) | 20/4 | cancels 4 whole hits under 500 every 30 s |
| MekaSuit | 20/12 | absorbs damage (below) |
| Draconic chestpiece | 8/2 plus its shield | also fits the Curios body slot, so it stacks with any set, the MekaSuit included |

Minecraft caps armour at 30 and toughness at 20. At 30/20 with Protection IV, about 7% of a hit of 70 or less gets
through *(estimate)*.

**Draconic shields** (the server's `ModuleStats.cfg`):
- Each hit that fits in the shield's points is cancelled whole.
- Armour-bypassing hits cost 3 points a damage; magic costs 6.
- Every blocked hit, even a burning tick, restarts the wait before recharging.

| | Wyvern | Draconic | Chaotic |
|---|---|---|---|
| Most points (with control, energy, undying and flight modules) *(estimate)* | ~800 | ~2,750 | ~9,500, no recharge |
| Built for recovery instead *(estimate)* | 130, +26 a second | 440, +110 a second | 1,520, +380 a second |
| Wait after a blocked hit | 20 s | 10 s | 5 s |
| Undying: heal, shield boost, invulnerable, recharge | 6, 25, 2 s, 120 s | 12, 50, 3 s, 60 s | 20, 100, 3 s, 45 s |

**The MekaSuit** (`gear.toml`):
- **What it absorbs:** a full, charged suit absorbs 100% of any damage not tagged `#bypasses_armor`, plus 21 types that
  are, among them fall, fire, lava, wither, freeze, lightning and generic. Sonic booms are 75% absorbed, and magic only
  with the Inhalation Purification Unit.
- **Its energy:** about 100,000 damage before it runs dry *(estimate)*.
- **What gets through:** `generic_kill`, the void, drowning, starving, magic without the unit, and a few modded types
  (radiation, Botania's relic damage, the Aether's armour-piercing attack).

### Weapons, against one target
| Weapon | A hit | Hits a second | Damage a second *(estimate)* |
|---|---|---|---|
| Chaotic staff, fully built | 314 | 10 | ~3,100 |
| Chaotic sword or axe, fully built | ~198 | 10 | ~2,000 |
| Draconic-tier sword, fully built | ~56 | 10 | ~560 |
| Chaotic bow (no module limit) | ~1,900 an arrow | ~2 | ~3,800 |
| Tinkers dragonsteel rapier | 42-63 | 2.75 | 117-174 |
| Dragonsteel sword / axe | 25 / 30 | 1.6 / 1.0 | 40 / 30 |
| Meka-Tool | 37 | 1.6 | ~59 |
| Kikoku / Etheric Sword | 14 / 9 | 2 / 10 | 28 / ~90 |
| Anamian Axe X | ~20.5, Cleave, lightning on criticals | 1 | ~20 |
| Deepdelver's Maul X | 18; White-hot lets half of what armour stops through | 0.92 | ~17 |
| Syndicate Slayer / Frying Pan | 17 / 12; the Pan launches its target on every hit | ~1 | ~17 / ~12 |

**Ranged and special:**
- The sonorous staff: 50 through armour, after a 6 s charge.
- The Powersuits plasma cannon: up to 40 plus an explosion.
- Railguns: 16 or 32.
- Dragonbone arrows: 30 a shot.

None of Draconic's damage types bypass armour.

### Staying alive
- **Maximum health about 160** *(estimate)*: 20, plus 80 from heart canisters, 20 from Aether life shards, 20 from the
  Ring of Odin, 20 from Mystical Agriculture's health augment.
- **Saved from death:** Draconic undying (against anything), phoenix down (a full heal), the angelheart vial (25%),
  Twilight charms of life, totems (which fail against `#bypasses_invulnerability`).
- **Whole hits cancelled:** Botania's holy cloak (1 every 10 s), the fortification scepter (5 hits, 60 s cooldown),
  flux armour, Create Sabers' parry.
- **Healing:** heart patches (2 to 20 health on cooldowns), the Aether's regeneration stone and vampire blade, absorption
  from the Maul and Mystical Agriculture.

### Moving
- **Creative flight:** Draconic and chaotic chestpieces, the MekaSuit, Botania's flight tiara, the cloak of darkness,
  brooms, the rending gale, Mystical Agriculture, Walkers' flying shapes, Powersuits.
- **Blinks:** the Draconic dislocator (32 blocks every 5 ticks), the Meka-Tool (100), Powersuits (64), the Staff of
  Travelling (24), Walkers' enderman shape (32).

## 4. What the fight must cope with

### No creature can have more than 1,024 health
Minecraft 1.20.1 caps the `generic.max_health` attribute at 1,024. This was read from this server's own jar
(`Attributes`, a `RangedAttribute` of 20 by default, 1 to 1,024), and the pack has no mod that lifts it. Against
end-game swords (about 206 a hit, section 3) any boss would fall in about five hits, whatever its body. So the Minister's
real health has to be **kept by the script**:
- a large pool shown on a boss bar;
- the hits on his body feeding into it through a damage hook, as `startup_scripts/harsh_skies_hooks.js` does, with his
  body never actually dying until the pool is empty;
- a cap on how much one hit can take, so a single burst can't skip a phase, and thresholds where the phases turn.

That works the same whatever his body is (section 6).

### Damage coming in
- **Without Draconic:** 15 to 175 a second a player, so about 100 to 1,400 for a group.
- **With Draconic's gear fully built:** 2,000 to 3,800 a second a player, so **8,000 to 30,000 a second for four to eight
  players**.
- **Bows** share the target's hit cooldown, so they don't add up across a group.

So his pool can't be sized to outlast the gear: a ten-minute fight at the top would need 5 to 18 million health. A
**damage budget** works better:
- cap each hit;
- cap what he can take each second, so the fight runs about as long whoever brings what;
- turn the phases at fixed shares of the pool.

The gear still matters through his attacks (who survives) and through the caps (fewer, stronger hits fill the budget
faster than many weak ones).

### What reaches a fully geared player
| His damage | Armour, Protection | MekaSuit | Draconic shield | Totem |
|---|---|---|---|---|
| Melee, projectiles, explosions | apply | absorbed | 1 point a damage | saves |
| Fire, fall, wither, freeze, generic | skipped | absorbed | 3 points a damage | saves |
| Magic | skipped | absorbed only with the Inhalation unit | **6 points a damage** | saves |
| The void, drowning, starving | skipped | **gets through** | absorbed, 3 points a damage | void: fails |
| **`generic_kill`** | **skipped** | **gets through** | **ignored** (undying still cancels one death) | **fails** |

(Read from the vanilla damage-type tags, `ProtectionEnchantment`, Draconic's `ShieldControlEntity` and
`ModularArmorEventHandler`, Mekanism's tags. Not tried in game.)

- **Only `generic_kill` reaches the health of a player in a charged MekaSuit and a chaotic shield.** Against it they have
  about 160 health, a little absorption and one undying save every 45 s. The server already deals such damage with
  `/damage` (`anamian_axe.js`), and the amount can be a share of each player's maximum health.
- **Magic drains Draconic shields six times faster** than plain hits.
- **Small, steady hits keep every Draconic shield from recharging** (each blocked hit restarts its wait).
- **On Hard,** damage from a living non-player is ×1.5. The live server's difficulty isn't recorded here.

### Ways to cheese him, to close
- **The gorgon head** deletes any non-player mob looked at within 32 blocks, unless its type is in
  `#iceandfire:immune_to_gorgon_stone` (`#forge:bosses` and the Warden) or it's blind. His type must be in that tag.
- **Walkers:** hostile mobs ignore a player morphed into a hostile mob.
- **The Frying Pan** launches him with every hit; knockback immunity doesn't stop it.
- **Reliquary's interdiction torch** pushes mobs within 5 blocks, with an empty blacklist.
- **Flight and blinks are everywhere:** the Otherside's ceiling at 128 helps, but the arena needs bounds and a reason to
  stay on the ground.

**Not verified in game:** Better Combat's cooldown reset against a boss, the fully built Draconic numbers, phoenix down
and charms against `generic_kill`, and which mod's damage handling runs first.

## 5. What's already built that the fight can use

- **Big-night machinery:**
  - **The Shrine's night** (`part2/shrine.js`): brings everyone to a start point, swaps everyone into a kit with their
    belongings vaulted (with a backup file) and handed back after. It also does knockouts instead of deaths, waves of
    summoned Inspectors with a leader, a rite that waits for players, a watching platform in the sky, cinematic titles,
    sounds, fireworks, visual-only lightning, night and storm, and a structure that builds itself layer by layer.
  - **The Purge** (`part2/purge.js`): a countdown, preset kits with each fighter's inventory vaulted whole, an arena with
    knockouts, a sanctuary, invisible and glowing fighters.
  - **The Gladiator Arena** (`part2/gladiator_arena.js`): an arena built in the sky from 25 structure pieces and taken
    down after, picked fighters who accept in chat, rounds and lives, last one standing.
  - **A rule they share:** a Purge, a match and the Shrine's night never overlap.
- **Ministry enemies:** Inspectors summoned with set health, damage, armour, weapons and names, and a Senior Inspector
  who alone drops a special item (`shrine.js`). Portal ambushes and raids with scaled stats by tier
  (`factions/portal_ambush.js`).
- **Trolls, already counted:** the black market's troll items, and the Troll Log scoring every troll, by type
  (`economy/black_market.js`, `economy/trolls.js`). Each has a value from 50 to 250, so they can become damage.
- **The Blood God's strength:**
  - `smite.js`: `/smite`, `/aura` and `/superaura`.
  - `techno_tribute.js`: the Techno Tribute.
  - `part2/blood_pool.js` (`addDrops`, `openTo`): the Pool itself.
- **Toughening, Elites and a damage hook** (`part2/harsh_skies.js`, `part2/otherside.js`,
  `startup_scripts/harsh_skies_hooks.js`):
  - set any creature's health, damage, speed and sight;
  - mark Elites;
  - change how much any hit does, before armour.

  The same Forge hook can scale the Minister's hits, cap what he takes, or route troll damage into him.
- **Presence:**
  - `disguise.js`: an op can appear as any name and skin, so the Minister could be played live.
  - `fake_players.js`: pretend players in the tab list.
  - Console broadcasts in his voice, as the waking signs were.
- **Pay:** Boss Blood (`part2/boss_blood.js`) and the Otherside's Warden and Stalker pay show how a kill pays the Pool and
  splits the credit among the fighters.

## 6. Open decisions for the owner

### His body: three options
1. **CustomNPCs** (an unofficial 1.20.1 port by Goodbird, still maintained: its latest release on Modrinth is
   1.20.1.20260227, from 1 March 2026, 10.3 MB, with no declared dependencies), maybe with the CNPC-ImmersiveBoss add-on
   (CurseForge only: animated GeckoLib models, hitboxes that follow the animation, custom boss bars; GeckoLib 4.8.4 is
   already in the pack).
   - **Gives:** a real humanoid with any skin, dialogue trees (his monologues, a literal paperwork phase), decoys as
     copies, minions, projectiles with any item's look, teleports.
   - **Costs:** every player must install it (a modpack update); it's unofficial, so it needs a test-server trial first;
     NPCs are built in game with its tools; it has its own scripting, so the fight's logic would stay in KubeJS.
2. **A scripted vanilla or modded mob** under KubeJS: renamed, equipped, with set stats and summoned helpers, as the
   Shrine's Inspectors are. Nothing for players to install, but a weaker look.
3. **An op played live,** with `/disguise` for his name and skin and `/smite` and `/aura` for his powers. Fits "a troll
   war", but needs an op at the keyboard for the whole fight, and his "health" would still need the script.

A CustomNPCs trial on the test server comes next (owner, 29 November: "after the brief").

### The rest
1. **Where it sits in Act V:**
   - before the vessel: cornered, he releases the Chaos Guardian, and the Dragonslayer (#47) follows (the parked idea);
   - after the Crown is restored, as the last fight;
   - or he is the vessel's last "revised edition".
2. **Where:**
   - his lair in the Otherside (dark, a ceiling at 128 that limits flight, his pet nearby);
   - the Citadel (parked);
   - or an arena built for it, as the Gladiator Arena is.
3. **Own gear or kits:**
   - Own gear is what "match end-game gear" means, and needs the damage budget and `generic_kill`.
   - Kits, as at the Shrine's night, are fairer but leave end-game gear at home.
4. **How many players, and how long:** the damage budget a second sets the length.
5. **His phases and attacks:**
   - which parked tricks: fake deaths, hotbar swaps, the Cursed Food buffet, the decoy, the paperwork phase;
   - how hard he hits: shares of maximum health as `generic_kill`, magic to drain shields, steady small hits to stop
     their recharge;
   - what keeps fliers and blinkers honest.
6. **Trolls as damage:** how much each black-market troll does to him (the Troll Log's 50 to 250 values are a ready
   scale), and whether trolls are the only way through some phase.
7. **The Blood God's help** (#48): smites and auras from the refilled Pool during the fight.
8. **Death:**
   - knockouts instead of deaths, as at the Shrine's night (the players can't lose);
   - or real deaths with a way back in;
   - and whether a failed attempt can be retried.
9. **Difficulty:** the live server's (Hard makes his hits ×1.5).
10. **The reward,** and what his defeat changes: the essence, the Crown, a title.
11. **Goruk's part:** the witness, the reader of the carvings.
