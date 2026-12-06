# Trollcraft III — Progression Gates

> **Note (pack change):** ProjectE has since been removed from the pack, together with AppliedE and Tinkers' EMC, which needed it. Mentions of them below describe the old pack.

> **Note (5 December 2026):** Mystical Agriculture's crops now grow only as AgriCraft plants, and Thermal's Phytogenic Insolator recipes for its seeds are removed (`tools/kubejs/AGRICRAFT_ONLY.md`). Where a Mystical Agriculture seed or essence below is "also made by Thermal", that route is closed.

Which items to disable or change to make progression harder. Read from the recipes in the pack's 38 progression-mod jars (default recipes).
The searchable version of this list is published as a page; this file has the same data.

**Gate:** Solid = only its own mod makes it. Leaky = another mod, a shared `forge:` tag or Mystical Agriculture essence can make it, so close those routes too. Loot = not craftable.

## Best levers

| Item | ID | Why it's a strong gate | A way to make it harder | Recipes | Used in |
|---|---|---|---|---|---|
| Steel Casing | `mekanism:steel_casing` | Every Mekanism machine is built on it; one recipe, nothing else makes it. | Add a cross-mod part, e.g. a Create Precision Mechanism or an IE Steel Mechanical Component in the middle. | 1 | 31 |
| Basic Control Circuit | `mekanism:basic_control_circuit` | All Mekanism circuits start here (Basic, then Advanced, Elite and Ultimate); one recipe. | Swap the osmium for an IE Circuit Board or a Create Electron Tube. | 1 | 47 |
| Infused Alloy | `mekanism:alloy_infused` | The most used Mekanism component (machines, cables, tiers); one recipe. | Raise the infuse cost, or require Thermal Signalum instead of redstone. | 1 | 67 |
| Refined Obsidian Ingot | `mekanism:ingot_refined_obsidian` | Gates Atomic Alloy, Ultimate tier and teleportation. | Also remove the Mystical Agriculture essence recipe; consider Blazing Blood or Nether Star in the Osmium Compressor step. | 9 | 30 |
| Polonium Pellet | `mekanism:pellet_polonium` | End game: MekaSuit modules, QIO and the SPS all need it; only a running fission reactor makes it. | Already strong. Leave it, or add a Draconic Wyvern Core to the MekaSuit. | 1 | 35 |
| Machine Frame | `thermal:machine_frame` | Every Thermal machine; one recipe. | Replace the iron with IE Steel Plates, or add a Create Brass Casing. | 1 | 15 |
| Redstone Flux Coil | `thermal:rf_coil` | Dynamos, machines and augments all use it; one recipe. | Require Redstone Arsenal Flux-Infused Ingots or IE electrum wire. | 1 | 35 |
| Reinforced Integral Components | `thermal:upgrade_augment_2` | Reinforced Integral Components (mid-game machine tier); one recipe. | Require Enderium or an AE2 Engineering Processor. | 1 | 1 |
| Void Chassis | `enderio:void_chassis` | Every Ender IO machine needs one; one recipe. | Add Dark Steel plates or a Mekanism Steel Casing. | 1 | 8 |
| Basic Capacitor | `enderio:basic_capacitor` | Every Ender IO machine needs one; one recipe. | Require Grains of Infinity plus a Thermal RF Coil. | 1 | 6 |
| Grains of Infinity | `enderio:grains_of_infinity` | The first Ender IO material (fire on Overworld bedrock). | Leaky: Mystical Agriculture can make it. Remove its essence recipe. | 1 | 7 |
| Logic Processor | `ae2:logic_processor` | Every ME device (with the Calculation and Engineering processors); made only in the Inscriber. | Remove the Advanced AE reaction-chamber recipe if you want the Inscriber to be the only route. | 2 | 12 |
| Inscriber Silicon Press | `ae2:silicon_press` | Inscriber presses come from meteorites; they gate all processors. | Leaky: Mystical Agriculture can make all four presses. Remove those essence recipes. | 2 | 2 |
| Singularity | `ae2:singularity` | Quantum Bridge and Advanced AE quantum tier; made only by the Advanced AE reaction chamber. | Already strong. | 1 | 8 |
| Precision Mechanism | `create:precision_mechanism` | Mechanical crafting, arms, deployers-on-brass, trains; sequenced assembly only. | Add a cross-mod step, e.g. deploy a Mekanism Basic Control Circuit into it. | 1 | 7 |
| Brass Casing | `create:brass_casing` | Gates the brass tier (logistics, Display Links, Train Casing). | Brass ingots are leaky (IE and Thermal make brass), so gate the casing instead. | 2 | 15 |
| Sturdy Sheet | `create:sturdy_sheet` | Trains (Train Casing and tracks need it); sequenced assembly only. | Require Netherite scrap or IE Steel Plates in the sequence. | 1 | 6 |
| Steel Mechanical Component | `immersiveengineering:component_steel` | Steel Mechanical Components: heavy multiblocks (Crusher, Excavator, Arc Furnace) need them. | Raise the blueprint cost, or require Mekanism Steel Casing. | 2 | 3 |
| Graphite Electrode | `immersiveengineering:graphite_electrode` | The Arc Furnace runs on them; made only by Metal Press or blueprint. | Require Extreme Reactors Graphite Bars. | 2 | 1 |
| Livingrock | `botania:livingrock` | The base Botania block (runic altar, spreaders, pools, 49 uses); only the Pure Daisy makes it (the crafting recipe just rejoins slabs). | Make the Pure Daisy itself harder: it is a Petal Apothecary recipe, so change its petals. | 2 | 50 |
| Terrasteel Ingot | `botania:terrasteel_ingot` | Gates Alfheim and Elementium; made on the Terrestrial Agglomeration Plate. | Leaky: Mystical Agriculture can make it. Remove that essence recipe. | 4 | 29 |
| Gaia Spirit | `botania:life_essence` | Gaia Spirit from the Gaia Guardian: gates Gaia ingots, relics and the Flügel Tiara. | A boss drop; nothing to change. | 0 | 18 |
| Infusion Crystal | `mysticalagriculture:infusion_crystal` | Upgrading essence tiers; one recipe. | Require a Botania Mana Diamond or an AE2 Fluix Crystal. | 1 | 4 |
| Infusion Altar | `mysticalagriculture:infusion_altar` | All resource seeds are made on it. | Gate it behind another mod (e.g. Mekanism Steel Casing). | 1 | 0 |
| Draconium Core | `draconicevolution:draconium_core` | Every Draconic item and the Wyvern tier; one recipe. | Require Botania Gaia Spirit or Mekanism Atomic Alloy. Draconium ingots are leaky (Mystical Agriculture). | 1 | 60 |
| Chaotic Core | `draconicevolution:chaotic_core` | The top Draconic tier; fusion crafting with Chaos Shards from the Chaos Guardian. | Already strong. | 1 | 15 |
| numina:component_control_circuit | `numina:component_control_circuit` | Modular Powersuits: almost every module; one recipe. | Require a Mekanism Advanced Control Circuit. | 1 | 52 |
| Machine Frame | `rftoolsbase:machine_frame` | Every RFTools machine; one recipe. | Require an Ender IO Void Chassis or Thermal Machine Frame. | 1 | 30 |
| Cobalt Ingot | `tconstruct:cobalt_ingot` | Nether cobalt gates Manyullyn, Hepatizon and the foundry tier. | Leaky through Mystical Agriculture cobalt seeds; remove that essence recipe. | 16 | 32 |
| Dark Power Gem | `evilcraft:dark_power_gem` | Blood Infuser and EvilCraft machines; made from Dark Gems with blood. | Raise the blood cost. | 2 | 9 |
| Yellorium Ingot | `bigreactors:yellorium_ingot` | Reactor fuel and casings. | Leaky: it shares forge:ingots/uranium with Mekanism and IE uranium, and Mystical Agriculture makes it. Gate the Reactor Controller instead. | 16 | 41 |

## Watch these before you change anything

- **Mystical Agriculture is the biggest bypass.** Its resource seeds turn essence into other mods' gate items (all four AE2 Inscriber presses, Grains of Infinity, Terrasteel, Refined Obsidian, Draconium, steel, yellorium, cobalt and more; 312 essence recipes). Remove the essence recipe (`mysticalagriculture:essence/<mod>/<item>`), the seed recipe, or switch the seed off in its config.
- **Shared metals** (steel, brass, bronze, electrum, silver, lead, uranium) share `forge:` tags across mods. Gate the part made from the metal instead.
- **Yellorium** is also `forge:ingots/uranium`.
- **Boss mods** (Alex's Caves, Mowzie's Mobs, Alex's Mobs) have no recipe ladders; their boss drops make good extra ingredients in other mods' gate recipes.

## How to change a recipe

```js
// kubejs/server_scripts/progression_gates.js  (then run /reload)
ServerEvents.recipes(event => {
  // Make Mekanism's Steel Casing need a Create Precision Mechanism (in place of the osmium)
  event.remove({ output: 'mekanism:steel_casing' })
  event.shaped('mekanism:steel_casing', ['SGS', 'GPG', 'SGS'], {
    S: '#forge:ingots/steel', G: '#forge:glass/silica', P: 'create:precision_mechanism'
  })

  // Swap one ingredient in an existing recipe (Thermal Machine Frame: iron -> IE steel plate)
  event.replaceInput({ output: 'thermal:machine_frame' }, '#forge:ingots/iron', 'immersiveengineering:plate_steel')

  // Close a Mystical Agriculture bypass: one essence recipe...
  event.remove({ id: 'mysticalagriculture:essence/appliedenergistics2/silicon_press' })
  // ...or every essence recipe for one mod
  event.remove({ id: /^mysticalagriculture:essence\/appliedenergistics2\// })

  // Disable an item completely: removes every recipe that makes it, from any mod
  event.remove({ output: 'draconicevolution:chaotic_core' })
})
```

## Create

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Andesite Alloy | `create:andesite_alloy` | Andesite Casing, Windmill Sail, Large Connector | 9 | 88 | Leaky — also made by Tinkers', Thermal |
| Shaft | `create:shaft` | Cogwheel, Copper Backtank, Mechanical Bearing | 3 | 13 | Solid |
| Cogwheel | `create:cogwheel` | Large Cogwheel, Brown Toolbox, Vertical Gearbox | 3 | 13 | Solid |
| Large Cogwheel | `create:large_cogwheel` | Andesite Alloy, Incomplete Precision Mechanism, Shaft | 3 | 2 | Solid |
| Andesite Casing | `create:andesite_casing` | Encased Chain Drive, Desk Bell, Redstone Link | 2 | 31 | Solid |
| Water Wheel | `create:water_wheel` | Large Water Wheel | 1 | 1 | Solid |
| Mechanical Press | `create:mechanical_press` |  | 1 | 0 | Solid |
| Iron Sheet | `create:iron_sheet` | Iron Mechanical Component, Electron Tube, Minecart Coupling | 4 | 43 | Leaky — shares forge:plates/iron |
| Encased Fan | `create:encased_fan` |  | 1 | 0 | Solid |
| Millstone | `create:millstone` |  | 1 | 0 | Solid |
| Mechanical Mixer | `create:mechanical_mixer` |  | 1 | 0 | Solid |
| Whisk | `create:whisk` | Mechanical Mixer | 1 | 1 | Solid |
| Propeller | `create:propeller` | Encased Fan | 1 | 1 | Solid |
| Basin | `create:basin` |  | 1 | 0 | Solid |
| Depot | `create:depot` | Weighted Ejector | 1 | 1 | Solid |
| Mechanical Saw | `create:mechanical_saw` |  | 1 | 0 | Solid |
| Mechanical Drill | `create:mechanical_drill` |  | 1 | 0 | Solid |
| Zinc Ingot | `create:zinc_ingot` | Zinc Nugget, Block of Zinc, Brass Ingot | 20 | 24 | Leaky — Mystical Agriculture essence makes it; shares forge:ingots/zinc |
| ↳ Crushed Raw Zinc | `create:crushed_raw_zinc` | Zinc Ingot | 8 | 5 | Solid |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Empty Blaze Burner | `create:empty_blaze_burner` |  | 1 | 0 | Solid |
| Blaze Burner | `create:blaze_burner` |  | 0 | 0 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Brass Ingot | `create:brass_ingot` | Brass Nugget, Block of Brass, Brass Casing | 12 | 28 | Leaky — also made by Immersive Engineering; Mystical Agriculture essence makes it; shares forge:ingots/brass |
| Brass Casing | `create:brass_casing` | Accumulator, Train Casing, Display Link | 2 | 15 | Solid |
| Copper Casing | `create:copper_casing` | Spout, Portable Fluid Interface, Hose Pulley | 2 | 5 | Solid |
| Fluid Pipe | `create:fluid_pipe` | Potato Cannon, Smart Fluid Pipe, Fluid Valve | 2 | 4 | Solid |
| Mechanical Pump | `create:mechanical_pump` |  | 1 | 0 | Solid |
| Fluid Tank | `create:fluid_tank` |  | 1 | 0 | Solid |
| Steam Engine | `create:steam_engine` |  | 1 | 0 | Solid |
| Electron Tube | `create:electron_tube` | Brass Funnel, Brass Tunnel, Threshold Switch | 1 | 19 | Solid |
| ↳ Polished Rose Quartz | `create:polished_rose_quartz` | Electron Tube, Rose Quartz Lamp, Chromatic Compound | 2 | 5 | Solid |
| Golden Sheet | `create:golden_sheet` | Andesite Alloy, Incomplete Precision Mechanism, Shaft | 5 | 16 | Leaky — shares forge:plates/gold |
| Precision Mechanism | `create:precision_mechanism` | Wand Of Symmetry, Potato Cannon, Extendo Grip | 1 | 7 | Solid |
| Crushing Wheel | `create:crushing_wheel` | Mechanical Roller | 1 | 1 | Solid |
| Mechanical Crafter | `create:mechanical_crafter` |  | 1 | 0 | Solid |
| Deployer | `create:deployer` |  | 1 | 0 | Solid |
| Mechanical Arm | `create:mechanical_arm` |  | 1 | 0 | Solid |
| Rotation Speed Controller | `create:rotation_speed_controller` |  | 1 | 0 | Solid |
| Spout | `create:spout` |  | 1 | 0 | Solid |
| Item Drain | `create:item_drain` |  | 1 | 0 | Solid |
| Brass Hand | `create:brass_hand` | Extendo Grip, Deployer | 1 | 2 | Solid |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Powdered Obsidian | `create:powdered_obsidian` | Chromatic Compound, Unprocessed Obsidian Sheet, Sturdy Sheet | 1 | 4 | Leaky — shares forge:dusts/obsidian |
| Sturdy Sheet | `create:sturdy_sheet` | Train Casing, Train Schedule, Banner Pattern | 1 | 6 | Solid |
| Train Casing | `create:railway_casing` | Train Observer, Train Trapdoor, Train Controls | 1 | 7 | Solid |
| Train Track | `create:track` |  | 1 | 0 | Solid |
| Train Controls | `create:controls` |  | 1 | 0 | Solid |
| Train Station | `create:track_station` |  | 1 | 0 | Solid |
| Packager | `create:packager` | Re-Packager | 2 | 1 | Solid |
| ↳ Block of Cardboard | `create:cardboard_block` | Bound Block of Cardboard, Cardboard, Packager | 1 | 4 | Solid |
| Stock Ticker | `create:stock_ticker` |  | 2 | 0 | Solid |
| ↳ Stock Link | `create:stock_link` | Redstone Requester, Stock Ticker, Factory Gauge | 2 | 3 | Solid |
| Package Frogport | `create:package_frogport` |  | 1 | 0 | Solid |
| ↳ Item Vault | `create:item_vault` | Package Frogport, Stock Link | 1 | 2 | Solid |
| Mechanical Roller | `create:mechanical_roller` |  | 1 | 0 | Solid |
## Create Crafts & Additions

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Copper Wire | `createaddition:copper_wire` | Copper Spool, Vacuum Tube, Powered Lantern | 4 | 9 | Leaky — shares forge:wires/copper |
| Copper Spool | `createaddition:copper_spool` | Alternator, Electric Motor, Tesla Coil | 1 | 5 | Solid |
| ↳ Empty Spool | `createaddition:spool` | Gold Spool, Copper Spool, Electrum Spool | 1 | 3 | Solid |
| Electrum Ingot | `createaddition:electrum_ingot` | Electrum Nugget, Electrum Plate, Electrum Sheet | 9 | 34 | Leaky — also made by Immersive Engineering; Mystical Agriculture essence makes it; shares forge:ingots/electrum |
| ↳ Electrum Block | `createaddition:electrum_block` | Electrum Ingot, Tinker's Anvil, Tinker's Anvil | 2 | 5 | Leaky — shares forge:storage_blocks/electrum |
| Capacitor | `createaddition:capacitor` | Accumulator, Alternator, Electric Motor | 2 | 5 | Solid |
| Electric Motor | `createaddition:electric_motor` |  | 1 | 0 | Solid |
| Alternator | `createaddition:alternator` |  | 1 | 0 | Solid |
| Tesla Coil | `createaddition:tesla_coil` |  | 1 | 1 | Solid |
| Accumulator | `createaddition:accumulator` |  | 0 | 0 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Rolling Mill | `createaddition:rolling_mill` |  | 1 | 0 | Solid |
## Mekanism (+ Generators)

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Osmium Ingot | `mekanism:ingot_osmium` | Osmium Block, Osmium Nugget, Purification Chamber | 20 | 54 | Leaky — Mystical Agriculture essence makes it |
| Metallurgic Infuser | `mekanism:metallurgic_infuser` | Basic Infusing Factory | 1 | 1 | Solid |
| Infused Alloy | `mekanism:alloy_infused` | Module Farming Unit, Module Attack Amplification Unit, Module Laser Dissipation Unit | 1 | 67 | Solid |
| Basic Control Circuit | `mekanism:basic_control_circuit` | Rotary Condensentrator, Logistical Sorter, Pigment Extractor | 1 | 47 | Solid |
| Steel Ingot | `mekanism:ingot_steel` | Steel Plate, Steel Block, Reactor Fuel Rod (Reinforced) | 10 | 118 | Leaky — also made by Immersive Engineering; Mystical Agriculture essence makes it; shares forge:ingots/steel |
| ↳ Steel Nugget | `mekanism:nugget_steel` | Steel Ingot, Steel Ingot, Armor Piercing | 5 | 10 | Leaky — shares forge:nuggets/steel |
| Steel Casing | `mekanism:steel_casing` | Security Desk, Solar Neutron Activator, Pigment Extractor | 1 | 31 | Solid |
| Enrichment Chamber | `mekanism:enrichment_chamber` | Purification Chamber, Pressurized Reaction Chamber, Basic Enriching Factory | 1 | 3 | Solid |
| Energized Smelter | `mekanism:energized_smelter` | Basic Smelting Factory | 1 | 1 | Solid |
| Crusher | `mekanism:crusher` | Basic Crushing Factory | 1 | 1 | Solid |
| Heat Generator | `mekanismgenerators:heat_generator` | Module Geothermal Generator Unit | 1 | 1 | Solid |
| Bronze Ingot | `mekanism:ingot_bronze` | Bronze Block, Solar Neutron Activator, Armored Free Runners | 11 | 40 | Leaky — also made by Immersive Engineering; Mystical Agriculture essence makes it; shares forge:ingots/bronze |
| ↳ Bronze Nugget | `mekanism:nugget_bronze` | Bronze Ingot, Module Base, Bronze Ingot | 5 | 9 | Leaky — shares forge:nuggets/bronze |
| Basic Universal Cable | `mekanism:basic_universal_cable` | Advanced Universal Cable | 1 | 1 | Solid |
| Basic Energy Cube | `mekanism:basic_energy_cube` | Laser Amplifier, Advanced Energy Cube, Basic Induction Provider | 1 | 4 | Solid |
| Energy Tablet | `mekanism:energy_tablet` | Rotary Condensentrator, Laser, Chargepad | 1 | 26 | Solid |
| Refined Glowstone Ingot | `mekanism:ingot_refined_glowstone` | Refined Glowstone, Refined Glowstone Nugget, Teleporter Frame | 9 | 21 | Leaky — also made by Tinkers'; Mystical Agriculture essence makes it |
| ↳ Refined Glowstone Nugget | `mekanism:nugget_refined_glowstone` | Refined Glowstone Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 6 | 5 | Solid |
| Sulfur Dust | `mekanism:dust_sulfur` | Gunpowder, Yellow Radon Lamp, Yellow Rock Candy | 17 | 82 | Leaky — also made by Ender IO, Immersive Engineering, Crafts & Additions; Mystical Agriculture essence makes it; shares forge:dusts/sulfur |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Reinforced Alloy | `mekanism:alloy_reinforced` | Solar Neutron Activator, Pigment Mixer, Laser | 1 | 45 | Solid |
| Advanced Control Circuit | `mekanism:advanced_control_circuit` | Purification Chamber, Osmium Compressor, Painting Machine | 1 | 22 | Solid |
| Purification Chamber | `mekanism:purification_chamber` | Chemical Injection Chamber, Basic Purifying Factory | 1 | 2 | Solid |
| Chemical Injection Chamber | `mekanism:chemical_injection_chamber` | Basic Injecting Factory | 1 | 1 | Solid |
| Chemical Dissolution Chamber | `mekanism:chemical_dissolution_chamber` |  | 1 | 0 | Solid |
| ↳ Basic Chemical Tank | `mekanism:basic_chemical_tank` | Rotary Condensentrator, Isotopic Centrifuge, Chemical Dissolution Chamber | 1 | 13 | Solid |
| Chemical Washer | `mekanism:chemical_washer` |  | 1 | 0 | Solid |
| ↳ Basic Fluid Tank | `mekanism:basic_fluid_tank` | Rotary Condensentrator, Chemical Washer, Advanced Fluid Tank | 1 | 3 | Solid |
| Chemical Crystallizer | `mekanism:chemical_crystallizer` |  | 1 | 0 | Solid |
| Refined Obsidian Ingot | `mekanism:ingot_refined_obsidian` | Refined Obsidian, Refined Obsidian Nugget, Chemical Dissolution Chamber | 9 | 28 | Leaky — Mystical Agriculture essence makes it |
| ↳ Refined Obsidian Nugget | `mekanism:nugget_refined_obsidian` | Refined Obsidian Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 6 | 5 | Solid |
| Atomic Alloy | `mekanism:alloy_atomic` | Antiprotonic Nucleosynthesizer, Module Gravitational Modulating Unit, Module Teleportation Unit | 1 | 32 | Solid |
| Elite Control Circuit | `mekanism:elite_control_circuit` | Module Motorized Servo Unit, Security Desk, Solar Neutron Activator | 1 | 23 | Solid |
| Ultimate Control Circuit | `mekanism:ultimate_control_circuit` | QIO Drive, Isotopic Centrifuge, Chemical Dissolution Chamber | 1 | 35 | Solid |
| Teleportation Core | `mekanism:teleportation_core` | Security Desk, QIO Dashboard, Portable QIO Dashboard | 1 | 12 | Solid |
| HDPE Sheet | `mekanism:hdpe_sheet` | Solar Neutron Activator, Module Farming Unit, Module Attack Amplification Unit | 1 | 21 | Solid |
| ↳ HDPE Pellet | `mekanism:hdpe_pellet` | HDPE Rod | 1 | 2 | Solid |
| Basic Tier Installer | `mekanism:basic_tier_installer` |  | 1 | 0 | Solid |
| Advanced Tier Installer | `mekanism:advanced_tier_installer` |  | 1 | 0 | Solid |
| Elite Tier Installer | `mekanism:elite_tier_installer` |  | 1 | 0 | Solid |
| Ultimate Tier Installer | `mekanism:ultimate_tier_installer` |  | 1 | 0 | Solid |
| Speed Upgrade | `mekanism:upgrade_speed` |  | 1 | 0 | Solid |
| Energy Upgrade | `mekanism:upgrade_energy` |  | 1 | 0 | Solid |
| Electrolytic Separator | `mekanism:electrolytic_separator` |  | 1 | 0 | Solid |
| ↳ Electrolytic Core | `mekanism:electrolytic_core` | Module Electrolytic Breathing Unit, Electrolytic Separator, Gas-Burning Generator | 1 | 3 | Solid |
| Chemical Infuser | `mekanism:chemical_infuser` |  | 1 | 0 | Solid |
| Gas-Burning Generator | `mekanismgenerators:gas_burning_generator` |  | 1 | 0 | Solid |
| Wind Generator | `mekanismgenerators:wind_generator` |  | 1 | 0 | Solid |
| Advanced Solar Generator | `mekanismgenerators:advanced_solar_generator` | Module Solar Recharging Unit | 1 | 1 | Solid |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Fission Reactor Casing | `mekanismgenerators:fission_reactor_casing` | Fission Reactor Port, Fission Reactor Logic Adapter | 1 | 2 | Solid |
| Fission Fuel Assembly | `mekanismgenerators:fission_fuel_assembly` |  | 1 | 0 | Solid |
| Control Rod Assembly | `mekanismgenerators:control_rod_assembly` |  | 1 | 0 | Solid |
| Polonium Pellet | `mekanism:pellet_polonium` | Module Motorized Servo Unit, MekaSuit Pants, Module Gyroscopic Stabilization Unit | 1 | 35 | Solid |
| Plutonium Pellet | `mekanism:pellet_plutonium` | SPS Casing, Reprocessed Fissile Fragment | 1 | 2 | Solid |
| Antimatter Pellet | `mekanism:pellet_antimatter` | Module Elytra Unit, Module Gravitational Modulating Unit, Antiprotonic Nucleosynthesizer | 1 | 6 | Solid |
| Module Base | `mekanism:module_base` | Module Motorized Servo Unit, Module Elytra Unit, Module Farming Unit | 1 | 32 | Solid |
| MekaSuit Bodyarmor | `mekanism:mekasuit_bodyarmor` |  | 1 | 0 | Solid |
| ↳ Basic Induction Cell | `mekanism:basic_induction_cell` | MekaSuit Pants, MekaSuit Helmet, MekaSuit Boots | 1 | 7 | Solid |
| Meka-Tool | `mekanism:meka_tool` |  | 1 | 0 | Solid |
| QIO Drive Array | `mekanism:qio_drive_array` |  | 1 | 0 | Solid |
| QIO Dashboard | `mekanism:qio_dashboard` | Portable QIO Dashboard | 1 | 1 | Solid |
| QIO Drive | `mekanism:qio_drive_base` | Hyper-Dense QIO Drive | 1 | 1 | Solid |
| Fusion Reactor Controller | `mekanismgenerators:fusion_reactor_controller` |  | 1 | 0 | Solid |
| Fusion Reactor Frame | `mekanismgenerators:fusion_reactor_frame` | Fusion Reactor Controller, Fusion Reactor Port, Fusion Reactor Logic Adapter | 1 | 3 | Solid |
| SPS Casing | `mekanism:sps_casing` | SPS Port | 1 | 1 | Solid |
| Supercharged Coil | `mekanism:supercharged_coil` |  | 1 | 0 | Solid |
| ↳ Laser | `mekanism:laser` | Module Color Modulation Unit, Supercharged Coil | 1 | 2 | Solid |
| SPS Port | `mekanism:sps_port` |  | 1 | 0 | Solid |
| Antiprotonic Nucleosynthesizer | `mekanism:antiprotonic_nucleosynthesizer` |  | 1 | 0 | Solid |
| Solar Neutron Activator | `mekanism:solar_neutron_activator` |  | 1 | 0 | Solid |
| Isotopic Centrifuge | `mekanism:isotopic_centrifuge` |  | 1 | 0 | Solid |
| Thermal Evaporation Controller | `mekanism:thermal_evaporation_controller` |  | 1 | 0 | Solid |
| ↳ Thermal Evaporation Block | `mekanism:thermal_evaporation_block` | Thermal Evaporation Valve, Thermal Evaporation Controller | 1 | 2 | Solid |
| Turbine Casing | `mekanismgenerators:turbine_casing` | Turbine Valve, Turbine Vent | 1 | 2 | Solid |
| Boiler Casing | `mekanism:boiler_casing` | Boiler Valve | 1 | 1 | Solid |
## Immersive Engineering

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Engineer's Manual | `immersiveengineering:manual` |  | 1 | 0 | Solid |
| Engineer's Hammer | `immersiveengineering:hammer` | Banner Pattern, Silver Plate, Constantan Plate | 1 | 15 | Leaky — shares forge:tools/wrench |
| Coke Brick | `immersiveengineering:cokebrick` | Coke Brick Slab | 2 | 1 | Solid |
| ↳ Coke Brick Slab | `immersiveengineering:slab_cokebrick` | Coke Brick, Stone Drum | 1 | 2 | Solid |
| Coal Coke | `immersiveengineering:coal_coke` | Block of Coal Coke, Block of Coke, Steel Ingot | 2 | 15 | Solid |
| ↳ Block of Coal Coke | `immersiveengineering:coke` | Coal Coke Slab, Coal Coke | 3 | 7 | Leaky — shares forge:storage_blocks/coal_coke |
| Treated Wood Planks | `immersiveengineering:treated_wood_horizontal` | Treated Wood Planks, Treated Wood Slab, Treated Wood Stairs | 7 | 27 | Leaky — also made by Create, Tinkers' |
| ↳ Treated Wood Stairs | `immersiveengineering:stairs_treated_wood_horizontal` | Painted Stairs, Sawdust, Stick | 1 | 6 | Solid |
| ↳ Treated Wood Planks | `immersiveengineering:treated_wood_packaged` | Treated Wood Planks, Treated Wood Slab, Treated Wood Stairs | 4 | 27 | Leaky — also made by Tinkers' |
| Treated Stick | `immersiveengineering:stick_treated` | Steel Sword, Steel Shovel, Steel Hoe | 1 | 118 | Solid |
| Engineer's Workbench | `immersiveengineering:workbench` |  | 1 | 0 | Solid |
| ↳ Engineer's Crafting Table | `immersiveengineering:craftingtable` | Engineer's Workbench, Engineer's Circuit Table | 1 | 2 | Solid |
| ↳ Treated Wood Fence | `immersiveengineering:treated_fence` | Wooden Post, Miniaturized Tesla Coil, Engineer's Workbench | 1 | 4 | Solid |
| Windmill | `immersiveengineering:windmill` | Banner Pattern | 1 | 1 | Solid |
| Water Wheel | `immersiveengineering:watermill` |  | 1 | 0 | Solid |
| Kinetic Dynamo | `immersiveengineering:dynamo` |  | 1 | 0 | Solid |
| ↳ Copper Coil Block | `immersiveengineering:coil_lv` | Magnetic Glove, Thermoelectric Generator, Kinetic Dynamo | 1 | 5 | Solid |
| LV Wire Coil | `immersiveengineering:wirecoil_copper` | External Heater, Electromagnet, Portable Electromagnet | 2 | 5 | Solid |
| ↳ Insulated LV Wire Coil | `immersiveengineering:wirecoil_copper_ins` | LV Wire Coil, Accumulator Backpack | 1 | 2 | Solid |
| ↳ Engineer's Wire Cutters | `immersiveengineering:wirecutter` | Metal Press Mold: Wire, Metal Press Mold: Plate, Metal Press Mold: Packing 3x3 | 1 | 16 | Solid |
| LV Wire Connector | `immersiveengineering:connector_lv` | Charging Antenna, Accumulator Backpack, Transformer | 1 | 4 | Solid |
| LV Accumulator | `immersiveengineering:capacitor_lv` |  | 1 | 0 | Solid |
| Kiln Brick | `immersiveengineering:alloybrick` | Kiln Brick Slab | 3 | 1 | Leaky — also made by Crafts & Additions |
| ↳ Kiln Brick Slab | `immersiveengineering:slab_alloybrick` | Kiln Brick, Stone Drum | 1 | 2 | Solid |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Blast Brick | `immersiveengineering:blastbrick` | Reinforced Blast Brick, Blast Brick Slab | 2 | 3 | Solid |
| ↳ Blast Brick Slab | `immersiveengineering:slab_blastbrick` | Blast Brick, Stone Drum | 1 | 2 | Solid |
| Steel Ingot | `immersiveengineering:ingot_steel` | Steel Plate, Steel Rod, Block of Steel | 10 | 120 | Leaky — Mystical Agriculture essence makes it; shares forge:ingots/steel |
| ↳ Steel Grit | `immersiveengineering:dust_steel` | Steel Ingot, Buckshot, Steel Ingot | 2 | 8 | Leaky — shares forge:dusts/steel |
| ↳ Steel Nugget | `immersiveengineering:nugget_steel` | Steel Ingot, Armor Piercing, Steel Ingot | 3 | 10 | Leaky — shares forge:nuggets/steel |
| Steel Plate | `immersiveengineering:plate_steel` | Steel Mechanical Component, Reinforced Blast Brick, Steel Wire | 7 | 33 | Leaky — shares forge:plates/steel |
| Iron Mechanical Component | `immersiveengineering:component_iron` | Light Engineering Block, Multitank, Item Batcher | 2 | 18 | Solid |
| Steel Mechanical Component | `immersiveengineering:component_steel` | Heavy Engineering Block, Rock Softening Acid, Revolver | 2 | 3 | Solid |
| Light Engineering Block | `immersiveengineering:light_engineering` | Core Sample Drill, Engineer's Circuit Table | 1 | 2 | Solid |
| Heavy Engineering Block | `immersiveengineering:heavy_engineering` | Buzzsaw, Mining Drill, Chemical Thrower | 1 | 3 | Solid |
| Redstone Engineering Block | `immersiveengineering:rs_engineering` | Gun Turret, Chemthrower Turret | 1 | 2 | Solid |
| Steel Scaffolding | `immersiveengineering:steel_scaffolding_standard` | Steel Scaffolding, Steel Scaffolding Slab, Steel Structural Arm | 3 | 11 | Solid |
| ↳ Steel Scaffolding | `immersiveengineering:steel_scaffolding_wooden_top` | Steel Scaffolding, Steel Scaffolding Stairs, Steel Scaffolding Slab | 2 | 9 | Solid |
| ↳ Steel Scaffolding Slab | `immersiveengineering:slab_steel_scaffolding_standard` | Steel Scaffolding, Stone Drum | 1 | 2 | Solid |
| Steel Sheetmetal | `immersiveengineering:sheetmetal_steel` | Steel Sheetmetal Slab, Radiator Block, Heavy Engineering Block | 2 | 21 | Solid |
| ↳ Steel Sheetmetal Slab | `immersiveengineering:slab_sheetmetal_steel` | Steel Sheetmetal, Stone Drum | 1 | 2 | Solid |
| Conveyor Belt | `immersiveengineering:conveyor_basic` | Dropping Conveyor Belt, Item Router, Extracting Conveyor Belt | 2 | 6 | Solid |
| Engineer's Blueprint | `immersiveengineering:blueprint` |  | 4 | 0 | Solid |
| Electronic Component | `immersiveengineering:component_electronic` | Redstone Breaker, Redstone Probe Connector, Item Batcher | 1 | 8 | Solid |
| Vacuum Tube | `immersiveengineering:electron_tube` | Advanced Electronic Component, Amplifier Electron Tubes, Induction Charger | 1 | 5 | Solid |
| Circuit Backplane | `immersiveengineering:circuit_board` | Logic Unit | 1 | 1 | Solid |
| MV Wire Coil | `immersiveengineering:wirecoil_electrum` | Miniaturized Tesla Coil, Electrum Coil Block, Insulated MV Wire Coil | 2 | 3 | Solid |
| ↳ Insulated MV Wire Coil | `immersiveengineering:wirecoil_electrum_ins` | Induction Charger, MV Wire Coil | 1 | 2 | Solid |
| HV Wire Coil | `immersiveengineering:wirecoil_steel` | High-Voltage Coil Block | 1 | 1 | Solid |
| MV Accumulator | `immersiveengineering:capacitor_mv` |  | 1 | 0 | Solid |
| HV Accumulator | `immersiveengineering:capacitor_hv` | Tesla Coil, Railgun | 1 | 2 | Solid |
| Aluminium Ingot | `immersiveengineering:ingot_aluminum` | Aluminium Plate, Aluminium Nugget, Block of Aluminium | 26 | 27 | Leaky — Mystical Agriculture essence makes it |
| ↳ Raw Bauxite | `immersiveengineering:raw_aluminum` | Aluminium Ingot, Block of Raw Bauxite | 2 | 10 | Solid |
| ↳ Deepslate Bauxite Ore | `immersiveengineering:deepslate_ore_aluminum` | Aluminium Ingot, Tin Ingot, Rich Slag | 1 | 11 | Leaky — shares forge:ore_rates/singular, forge:ores_in_ground/deepslate |
| ↳ Bauxite Ore | `immersiveengineering:ore_aluminum` | Aluminium Ingot, Tin Ingot, Rich Slag | 1 | 11 | Leaky — shares forge:ore_rates/singular, forge:ores_in_ground/stone |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Graphite Electrode | `immersiveengineering:graphite_electrode` | Fluorescent Tube | 2 | 1 | Solid |
| Generator Block | `immersiveengineering:generator` |  | 1 | 0 | Solid |
| ↳ Electrum Coil Block | `immersiveengineering:coil_mv` | Tesla Coil, Railgun, Transformer | 1 | 4 | Solid |
| Radiator Block | `immersiveengineering:radiator` |  | 1 | 0 | Solid |
| Fluid Pipe | `immersiveengineering:fluid_pipe` | Multitank, Rock Softening Acid, Fluid Router | 1 | 10 | Solid |
| Mining Drill | `immersiveengineering:drill` |  | 1 | 0 | Solid |
| ↳ Wooden Grip | `immersiveengineering:wooden_grip` | Engineer's Skyhook, Railgun, Revolver | 1 | 6 | Solid |
| Railgun | `immersiveengineering:railgun` |  | 1 | 0 | Solid |
| Advanced Electronic Component | `immersiveengineering:component_electronic_adv` | Gun Turret, Miniaturized Tesla Coil, Tesla Coil | 1 | 6 | Solid |
| Steel Wire | `immersiveengineering:wire_steel` | Razor Wire, Steel Cable Coil, HV Wire Coil | 6 | 6 | Solid |
## Thermal Series (+ Redstone Arsenal)

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Tin Ingot | `thermal:tin_ingot` | Tin Nugget, Block of Tin, Lumium Ingot | 28 | 47 | Leaky — Mystical Agriculture essence makes it; shares forge:ingots/tin |
| ↳ Unpacking Die | `thermal:press_unpacking_die` | Nether Wart, Signalum Nugget, Lumium Ingot | 1 | 146 | Solid |
| ↳ Block of Tin | `thermal:tin_block` | Tin Ingot, Tin Ingot | 3 | 3 | Leaky — shares forge:storage_blocks/tin |
| Lead Ingot | `thermal:lead_ingot` | Lead Nugget, Block of Lead, Enderium Ingot | 29 | 54 | Leaky — Mystical Agriculture essence makes it; shares forge:ingots/lead |
| ↳ Block of Lead | `thermal:lead_block` | Lead Ingot, Module Radiation Shielding Unit, Lead Ingot | 3 | 4 | Leaky — shares forge:storage_blocks/lead |
| Silver Ingot | `thermal:silver_ingot` | Silver Nugget, Block of Silver, Signalum Ingot | 28 | 41 | Leaky — Mystical Agriculture essence makes it; shares forge:ingots/silver |
| ↳ Block of Silver | `thermal:silver_block` | Silver Ingot | 3 | 2 | Leaky — shares forge:storage_blocks/silver |
| Nickel Ingot | `thermal:nickel_ingot` | Nickel Nugget, Block of Nickel, Invar Ingot | 28 | 33 | Leaky — Mystical Agriculture essence makes it; shares forge:ingots/nickel |
| Bronze Ingot | `thermal:bronze_ingot` | Bronze Nugget, Block of Bronze, Bronze Gear | 17 | 42 | Leaky — also made by Immersive Engineering; Mystical Agriculture essence makes it; shares forge:ingots/bronze |
| ↳ Block of Bronze | `thermal:bronze_block` | Bronze Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 8 | Leaky — shares forge:storage_blocks/bronze |
| ↳ Packing Die (3x3) | `thermal:press_packing_3x3_die` | Signalum Ingot, Block of Lumium, Block of Gunpowder | 1 | 123 | Solid |
| Invar Ingot | `thermal:invar_ingot` | Invar Nugget, Block of Invar, Invar Gear | 17 | 23 | Leaky — also made by Immersive Engineering; Mystical Agriculture essence makes it |
| ↳ Block of Invar | `thermal:invar_block` | Invar Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Solid |
| Constantan Ingot | `thermal:constantan_ingot` | Constantan Nugget, Block of Constantan, Constantan Gear | 17 | 24 | Leaky — also made by Immersive Engineering; Mystical Agriculture essence makes it; shares forge:ingots/constantan |
| ↳ Block of Constantan | `thermal:constantan_block` | Constantan Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Leaky — shares forge:storage_blocks/constantan |
| Electrum Ingot | `thermal:electrum_ingot` | Electrum Nugget, Block of Electrum, Electrum Gear | 17 | 35 | Leaky — also made by Immersive Engineering; Mystical Agriculture essence makes it; shares forge:ingots/electrum |
| ↳ Block of Electrum | `thermal:electrum_block` | Electrum Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Leaky — shares forge:storage_blocks/electrum |
| Redstone Flux Coil | `thermal:rf_coil` | Sequential Fabricator, Magma Crucible, Disenchantment Dynamo | 1 | 35 | Solid |
| Stirling Dynamo | `thermal:dynamo_stirling` |  | 1 | 0 | Solid |
| Machine Frame | `thermal:machine_frame` | Sequential Fabricator, Magma Crucible, Induction Smelter | 1 | 15 | Solid |
| Redstone Servo | `thermal:redstone_servo` | Attachment: Turbo-Servo, Reservoir, Insightful Condenser | 1 | 17 | Solid |
| Iron Gear | `thermal:iron_gear` | Stirling Dynamo, Hive Hopper, Arboreal Extractor | 5 | 16 | Leaky — shares forge:gears/iron |
| ↳ Gearworking Die | `thermal:press_gear_die` | Enderium Gear, Netherite Gear, Copper Gear | 1 | 18 | Solid |
| Crescent Hammer | `thermal:wrench` | Guide Book | 1 | 1 | Leaky — shares forge:tools/wrench |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Pulverizer | `thermal:machine_pulverizer` |  | 1 | 0 | Solid |
| Induction Smelter | `thermal:machine_smelter` |  | 1 | 0 | Solid |
| Multiservo Press | `thermal:machine_press` |  | 1 | 0 | Solid |
| Redstone Furnace | `thermal:machine_furnace` |  | 1 | 0 | Solid |
| Tinker's Workbench | `thermal:tinker_bench` |  | 1 | 0 | Solid |
| Signalum Ingot | `thermal:signalum_ingot` | Signalum Nugget, Block of Signalum, Signalum Gear | 13 | 20 | Leaky — Mystical Agriculture essence makes it |
| ↳ Block of Signalum | `thermal:signalum_block` | Signalum Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Solid |
| Lumium Ingot | `thermal:lumium_ingot` | Lumium Nugget, Block of Lumium, Lumium Gear | 13 | 16 | Leaky — Mystical Agriculture essence makes it |
| ↳ Block of Lumium | `thermal:lumium_block` | Lumium Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Solid |
| Enderium Ingot | `thermal:enderium_ingot` | Enderium Nugget, Block of Enderium, Enderium Gear | 13 | 17 | Leaky — Mystical Agriculture essence makes it |
| ↳ Block of Enderium | `thermal:enderium_block` | Enderium Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Solid |
| Hardened Integral Components | `thermal:upgrade_augment_1` | Reinforced Integral Components | 1 | 1 | Solid |
| Reinforced Integral Components | `thermal:upgrade_augment_2` | Resonant Integral Components | 1 | 1 | Solid |
| Redstone Flux Cell Frame | `thermal:energy_cell_frame` | Redstone Flux Cell | 1 | 1 | Solid |
| Redstone Flux Cell | `thermal:energy_cell` |  | 1 | 0 | Solid |
| ↳ Cured Rubber | `thermal:cured_rubber` | Block of Cured Rubber, Reservoir, Alchemical Quiver | 4 | 11 | Solid |
| Fluid Cell | `thermal:fluid_cell` |  | 1 | 0 | Solid |
| Flux-Infused Ingot | `redstone_arsenal:flux_ingot` | Flux-Infused Gear, Flux-Infused Metal Block, Flux-Infused Quiver | 10 | 23 | Leaky — Mystical Agriculture essence makes it |
| Flux-Infused Gem | `redstone_arsenal:flux_gem` | Flux-Infused Gem Block, Flux-Infused Chestplate, Flux-Infused Quiver | 5 | 9 | Leaky — Mystical Agriculture essence makes it |
| ↳ Flux-Infused Gem Block | `redstone_arsenal:flux_gem_block` | Flux-Infused Gem | 2 | 2 | Solid |
| Flux-Infused Obsidian Rod | `redstone_arsenal:flux_obsidian_rod` | Flux-Infused Chestplate, Flux-Infused Quiver, Flux-Infused Trident | 1 | 19 | Solid |
| Flux-Infused Plating | `redstone_arsenal:flux_plating` | Flux-Infused Chestplate, Flux-Infused Leggings, Flux-Infused Boots | 1 | 5 | Solid |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Resonant Integral Components | `thermal:upgrade_augment_3` |  | 1 | 0 | Solid |
| Crystallizer | `thermal:machine_crystallizer` |  | 1 | 0 | Solid |
| Magmatic Dynamo | `thermal:dynamo_magmatic` |  | 1 | 0 | Solid |
| Numismatic Dynamo | `thermal:dynamo_numismatic` |  | 1 | 0 | Solid |
## Ender IO

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Grains of Infinity | `enderio:grains_of_infinity` | Infinity Bimetal Gear, Primitive Alloy Smelter, Reinforced Obsidian Block | 1 | 7 | Leaky — Mystical Agriculture essence makes it |
| Primitive Alloy Smelter | `enderio:primitive_alloy_smelter` |  | 1 | 0 | Solid |
| Dark Steel Ingot | `enderio:dark_steel_ingot` | Dark Steel Block, Dark Steel Nugget, Dark Bimetal Gear | 4 | 27 | Leaky — Mystical Agriculture essence makes it |
| ↳ Dark Steel Nugget | `enderio:dark_steel_nugget` | Dark Bimetal Gear, Dark Steel Ingot, Infinity Rod | 1 | 6 | Solid |
| Void Chassis | `enderio:void_chassis` | Drain, Crafter, Wired Charger | 1 | 8 | Solid |
| Basic Capacitor | `enderio:basic_capacitor` | Energetic Photovoltaic Module, Basic Capacitor Bank, Double Layer Capacitor | 1 | 6 | Solid |
| Stirling Generator | `enderio:stirling_generator` |  | 1 | 0 | Solid |
| Alloy Smelter | `enderio:alloy_smelter` |  | 1 | 0 | Solid |
| SAG Mill | `enderio:sag_mill` |  | 1 | 0 | Solid |
| Conductive Alloy Ingot | `enderio:conductive_alloy_ingot` | Tier 2 Extraction Speed Upgrade, Conductive Alloy Nugget, Conductive Alloy Block | 4 | 13 | Leaky — Mystical Agriculture essence makes it |
| ↳ Conductive Alloy Nugget | `enderio:conductive_alloy_nugget` | Conductive Alloy Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 1 | 4 | Solid |
| Redstone Alloy Ingot | `enderio:redstone_alloy_ingot` | Redstone Alloy Nugget, Redstone Alloy Block, Redstone Toggle Filter | 4 | 20 | Leaky — Mystical Agriculture essence makes it |
| ↳ Redstone Alloy Nugget | `enderio:redstone_alloy_nugget` | Redstone Alloy Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 1 | 4 | Solid |
| Copper Alloy Ingot | `enderio:copper_alloy_ingot` | Copper Alloy Nugget, Copper Alloy Block, Drain | 4 | 18 | Leaky — Mystical Agriculture essence makes it |
| ↳ Copper Alloy Nugget | `enderio:copper_alloy_nugget` | Copper Alloy Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 1 | 4 | Solid |
| Energetic Alloy Ingot | `enderio:energetic_alloy_ingot` | Tier 4 Extraction Speed Upgrade, Energetic Alloy Block, Energetic Alloy Nugget | 4 | 18 | Leaky — Mystical Agriculture essence makes it |
| ↳ Energetic Alloy Nugget | `enderio:energetic_alloy_nugget` | Energetic Alloy Ingot, Energized Bimetal Gear, Nugget Gold Cast | 1 | 5 | Solid |
| Item Conduit | `enderio:item_conduit` |  | 1 | 0 | Solid |
| ↳ Conduit Binder | `enderio:conduit_binder` | ME Conduit, Pressurized Fluid Conduit, Ender Fluid Conduit | 2 | 17 | Solid |
| Energy Conduit | `enderio:energy_conduit` | Conduit Probe | 1 | 1 | Solid |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Vibrant Alloy Ingot | `enderio:vibrant_alloy_ingot` | Ender Fluid Conduit, Vibrant Bimetal Gear, Vibrant Alloy Nugget | 4 | 15 | Leaky — Mystical Agriculture essence makes it |
| ↳ Vibrant Alloy Nugget | `enderio:vibrant_alloy_nugget` | Vibrant Alloy Ingot, Vibrant Bimetal Gear, Vibrant Crystal | 1 | 6 | Solid |
| Pulsating Alloy Ingot | `enderio:pulsating_alloy_ingot` | Pulsating Alloy Block, Pulsating Alloy Nugget, Pulsating Photovoltaic Module | 4 | 9 | Leaky — Mystical Agriculture essence makes it |
| ↳ Pulsating Alloy Nugget | `enderio:pulsating_alloy_nugget` | Pulsating Alloy Ingot, Item Conduit, Pulsating Crystal | 1 | 6 | Solid |
| Double Layer Capacitor | `enderio:double_layer_capacitor` | Advanced Capacitor Bank, Pulsating Photovoltaic Module, Octadic Capacitor | 1 | 4 | Solid |
| Soularium Ingot | `enderio:soularium_ingot` | Tier 3 Extraction Speed Upgrade, Soularium Block, XP Obelisk | 4 | 25 | Leaky — Mystical Agriculture essence makes it |
| ↳ Soularium Nugget | `enderio:soularium_nugget` | Soularium Ingot, Soul Chain, Nugget Gold Cast | 1 | 5 | Solid |
| Ensouled Chassis | `enderio:ensouled_chassis` | XP Obelisk, Powered Spawner, Soul Binder | 1 | 6 | Solid |
| Slice'N'Splice | `enderio:slice_and_splice` |  | 1 | 0 | Solid |
| Z-Logic Controller | `enderio:z_logic_controller` | Advanced Item Filter, Powered Spawner, Soul Binder | 1 | 4 | Solid |
| Pulsating Crystal | `enderio:pulsating_crystal` | Travel Anchor, Weather Crystal, Vacuum Chest | 1 | 8 | Solid |
| Vibrant Crystal | `enderio:vibrant_crystal` | Vibrant Capacitor Bank, Electromagnet, Powered Spawner | 1 | 11 | Solid |
| Weather Crystal | `enderio:weather_crystal` | Gem Gold Cast, Gem Red Sand Cast, Gem Sand Cast | 1 | 3 | Solid |
| Painting Machine | `enderio:painting_machine` |  | 1 | 0 | Solid |
| Empty Soul Vial | `enderio:empty_soul_vial` | Soul Binder, Soul Filter | 1 | 2 | Solid |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Octadic Capacitor | `enderio:octadic_capacitor` | Vibrant Capacitor Bank, Vibrant Photovoltaic Module | 1 | 3 | Solid |
| Soul Binder | `enderio:soul_binder` |  | 1 | 0 | Solid |
| Powered Spawner | `enderio:powered_spawner` |  | 2 | 0 | Solid |
| End Steel Ingot | `enderio:end_steel_ingot` | End Steel Nugget, End Steel Block, End Steel Grinding Ball | 4 | 9 | Leaky — Mystical Agriculture essence makes it |
| ↳ End Steel Nugget | `enderio:end_steel_nugget` | End Steel Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 1 | 4 | Solid |
| Skeletal Contractor | `enderio:skeletal_contractor` |  | 1 | 0 | Solid |
| Ender Crystal | `enderio:ender_crystal` | Staff Of Travelling, Weather Crystal, Gem Gold Cast | 1 | 7 | Solid |
| Prescient Crystal | `enderio:prescient_crystal` | Staff Of Levity, Gem Gold Cast, Gem Red Sand Cast | 1 | 5 | Solid |
## Applied Energistics 2 (+ Advanced AE)

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Meteorite Compass | `ae2:meteorite_compass` |  | 1 | 0 | Solid |
| Sky Stone | `ae2:sky_stone_block` | Quantum Computer Structural Glass, Sky Stone Wall, Sky Stone Stairs | 4 | 14 | Leaky — Mystical Agriculture essence makes it |
| ↳ Sky Stone Dust | `ae2:sky_dust` | Shattered Singularity, 256k ME Storage Component, Sky Stone | 3 | 4 | Solid |
| ↳ Sky Stone Block | `ae2:smooth_sky_stone_block` | Not So Mysterious Cube, Sky Stone Block Wall, Sky Stone Block Stairs | 2 | 14 | Solid |
| Inscriber Silicon Press | `ae2:silicon_press` | Not So Mysterious Cube, Printed Silicon | 2 | 2 | Leaky — Mystical Agriculture essence makes it |
| Inscriber Logic Press | `ae2:logic_processor_press` | Inscriber Quantum Press, Not So Mysterious Cube, Printed Logic Circuit | 2 | 3 | Leaky — Mystical Agriculture essence makes it |
| Inscriber Calculation Press | `ae2:calculation_processor_press` | Not So Mysterious Cube, Printed Calculation Circuit | 2 | 2 | Leaky — Mystical Agriculture essence makes it |
| Inscriber Engineering Press | `ae2:engineering_processor_press` | Inscriber Quantum Press, Not So Mysterious Cube, Printed Engineering Circuit | 2 | 3 | Leaky — Mystical Agriculture essence makes it |
| Charger | `ae2:charger` |  | 1 | 0 | Solid |
| Certus Quartz Crystal | `ae2:certus_quartz_crystal` | Charged Certus Quartz Crystal, View Cell, Inscriber Calculation Press | 9 | 27 | Leaky — Mystical Agriculture essence makes it |
| ↳ Certus Quartz Dust | `ae2:certus_quartz_dust` | Certus Quartz Crystal, Silicon, Quartz Glass | 4 | 7 | Leaky — Mystical Agriculture essence makes it |
| Charged Certus Quartz Crystal | `ae2:charged_certus_quartz_crystal` | Fluix Crystal, Certus Quartz Crystal, Damaged Budding Certus Quartz | 3 | 41 | Solid |
| Flawless Budding Certus Quartz | `ae2:flawless_budding_quartz` |  | 0 | 0 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Fluix Crystal | `ae2:fluix_crystal` | ME Annihilation Plane, ME Formation Plane, Fluix Block | 7 | 21 | Leaky — Mystical Agriculture essence makes it |
| Fluix Dust | `ae2:fluix_dust` | Fluix Crystal, Reaction Chamber, Annihilation Core | 4 | 10 | Leaky — Mystical Agriculture essence makes it |
| Silicon | `ae2:silicon` | Inscriber Silicon Press, Printed Silicon, Crafter | 4 | 9 | Leaky — also made by Ender IO; Mystical Agriculture essence makes it |
| Inscriber | `ae2:inscriber` |  | 1 | 0 | Solid |
| Quartz Glass | `ae2:quartz_glass` | Lava Immunity Card, Quantum Computer Structural Glass, Vibrant Quartz Glass | 1 | 32 | Solid |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Printed Silicon | `ae2:printed_silicon` | Calculation Processor, Quantum Processor, Logic Processor | 1 | 10 | Solid |
| Printed Logic Circuit | `ae2:printed_logic_processor` | Logic Processor | 1 | 2 | Solid |
| Printed Calculation Circuit | `ae2:printed_calculation_processor` | Calculation Processor | 1 | 2 | Solid |
| Printed Engineering Circuit | `ae2:printed_engineering_processor` | Engineering Processor | 1 | 2 | Solid |
| Logic Processor | `ae2:logic_processor` | Advanced Pattern Provider, Advanced Extended Pattern Provider, Advanced Pattern Provider Upgrade | 2 | 12 | Solid |
| Calculation Processor | `ae2:calculation_processor` | ME Throughput Monitor, ME Stock Export Bus, Advanced Card | 2 | 20 | Solid |
| Engineering Processor | `ae2:engineering_processor` | Advanced Pattern Encoder, Advanced Pattern Provider Capacity Upgrade, ME Controller | 2 | 15 | Solid |
| ME Controller | `ae2:controller` | Auto Stock Card, Not So Mysterious Cube | 1 | 2 | Solid |
| ME Drive | `ae2:drive` | ME IO Port | 1 | 1 | Solid |
| Energy Acceptor | `ae2:energy_acceptor` | Vibration Chamber, Energy Acceptor | 2 | 2 | Solid |
| Fluix ME Glass Cable | `ae2:fluix_glass_cable` | ME Wireless Access Point, Light Blue ME Glass Cable, Gray ME Glass Cable | 2 | 29 | Solid |
| ↳ Quartz Fiber | `ae2:quartz_fiber` | Wireless Receiver, Fluix ME Glass Cable | 1 | 2 | Solid |
| 1k ME Storage Component | `ae2:cell_component_1k` | 1k ME Fluid Storage Cell, 1k ME Item Storage Cell, 4k ME Storage Component | 1 | 8 | Solid |
| 4k ME Storage Component | `ae2:cell_component_4k` | 4k ME Item Storage Cell, 4k ME Fluid Storage Cell, 16k ME Storage Component | 1 | 10 | Solid |
| 16k ME Storage Component | `ae2:cell_component_16k` | 16k ME Item Storage Cell, 16k ME Fluid Storage Cell, 64k ME Storage Component | 1 | 8 | Solid |
| ME Item Cell Housing | `ae2:item_cell_housing` | 16³ Spatial Storage Cell, 16k ME Item Storage Cell, 256k ME Item Storage Cell | 1 | 14 | Solid |
| ME Terminal | `ae2:terminal` | ME Transmutation Terminal, Wireless Terminal, ME Chest | 1 | 4 | Solid |
| ME Crafting Terminal | `ae2:crafting_terminal` | Wireless Crafting Terminal, ME Pattern Encoding Terminal | 1 | 2 | Solid |
| Formation Core | `ae2:formation_core` | ME Formation Plane, ME Transmutation Export Bus, ME Transmutation Interface | 1 | 12 | Solid |
| Annihilation Core | `ae2:annihilation_core` | ME Annihilation Plane, ME Transmutation Import Bus, ME Transmutation Interface | 1 | 10 | Solid |
| Crafting Unit | `ae2:crafting_unit` | Quantum Crafting Unit, 1k Crafting Storage, 16k Crafting Storage | 1 | 8 | Solid |
| Molecular Assembler | `ae2:molecular_assembler` |  | 1 | 0 | Solid |
| ME Pattern Provider | `ae2:pattern_provider` | Advanced Pattern Provider, ME Pattern Provider, ME Pattern Access Terminal | 2 | 3 | Solid |
| ↳ ME Pattern Provider | `ae2:cable_pattern_provider` | ME Pattern Provider, ME Pattern Access Terminal | 1 | 2 | Solid |
| Blank Pattern | `ae2:blank_pattern` |  | 1 | 0 | Solid |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| 64k ME Storage Component | `ae2:cell_component_64k` | 64k ME Item Storage Cell, 64k ME Fluid Storage Cell, Quantum Crafter | 1 | 9 | Solid |
| 256k ME Storage Component | `ae2:cell_component_256k` | 256k ME Item Storage Cell, 256k ME Fluid Storage Cell, Quantum Storage Component | 1 | 8 | Solid |
| Singularity | `ae2:singularity` | Quantum Entangled Singularity, Quantum Crafting Unit, Quantum Alloy | 1 | 8 | Solid |
| ↳ Matter Ball | `ae2:matter_ball` | Singularity, White Paint Ball, Cyan Paint Ball | 0 | 18 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| ME Quantum Ring | `ae2:quantum_ring` |  | 1 | 0 | Solid |
| ↳ Energy Cell | `ae2:energy_cell` | Dense Energy Cell, ME Quantum Ring, 16k Portable Item Cell | 1 | 15 | Solid |
| ME Quantum Link Chamber | `ae2:quantum_link` |  | 1 | 0 | Solid |
| ↳ Fluix Pearl | `ae2:fluix_pearl` | Wireless Receiver, ME Quantum Link Chamber, 2³ Spatial Component | 1 | 3 | Solid |
| Spatial IO Port | `ae2:spatial_io_port` |  | 1 | 0 | Solid |
| 2³ Spatial Component | `ae2:spatial_cell_component_2` | 2³ Spatial Storage Cell, Quantum Storage Component, 16³ Spatial Component | 1 | 4 | Solid |
| ME P2P Tunnel | `ae2:me_p2p_tunnel` |  | 1 | 0 | Solid |
| ME Wireless Access Point | `ae2:wireless_access_point` | Portable Workbench Card, Quantum Boots, Quantum Helmet | 1 | 9 | Solid |
| ↳ Wireless Receiver | `ae2:wireless_receiver` | Wireless Quantum Crafter Terminal, Wireless Transmutation Terminal, Wireless Terminal | 1 | 5 | Solid |
| Quantum Alloy | `advanced_ae:quantum_alloy` | Portable Workbench Card, Magnet Card, Printed Quantum Circuit | 2 | 11 | Solid |
| ↳ Shattered Singularity | `advanced_ae:shattered_singularity` | Quantum Alloy, Quantum Crafter, 128M Quantum Computer Storage | 1 | 10 | Solid |
| ↳ Quantum Alloy Block | `advanced_ae:quantum_alloy_block` | Quantum Alloy Slab, Quantum Alloy Stairs, Printed Quantum Circuit | 1 | 8 | Solid |
| Quantum Processor | `advanced_ae:quantum_processor` | Quantum Crafting Unit, Flight Drift Card, Quantum Storage Component | 2 | 16 | Solid |
| ↳ Printed Quantum Circuit | `advanced_ae:printed_quantum_processor` | Quantum Processor | 2 | 2 | Solid |
| Quantum Computer Core | `advanced_ae:quantum_core` | Quantum Computer Multi-Threader, Quantum Data Entangler | 1 | 2 | Solid |
| ↳ Quantum Computer Accelerator | `advanced_ae:quantum_accelerator` | Quantum Crafter, Quantum Computer Multi-Threader, Quantum Computer Core | 1 | 3 | Solid |
| ↳ 256M Quantum Computer Storage | `advanced_ae:quantum_storage_256` | Quantum Computer Core, Quantum Data Entangler | 1 | 2 | Solid |
| Quantum Crafting Unit | `advanced_ae:quantum_unit` | Quantum Crafter, 128M Quantum Computer Storage, 256M Quantum Computer Storage | 1 | 7 | Solid |
| Quantum Storage Component | `advanced_ae:quantum_storage_component` | 128M Quantum Computer Storage, Quantum Boots, Quantum Helmet | 1 | 5 | Solid |
| ME Transmutation Module | `appliede:emc_module` |  | 1 | 0 | Solid |
## Botania

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Lexica Botania | `botania:lexicon` |  | 1 | 0 | Solid |
| Petal Apothecary | `botania:apothecary_default` |  | 1 | 0 | Solid |
| Pure Daisy | `botania:pure_daisy` | Floating Pure Daisy, Tree Fertilizer, Chorus Flower | 1 | 4 | Solid |
| Livingwood Log | `botania:livingwood_log` | Livingwood, Glimmering Livingwood Log, Dreamwood Log | 1 | 17 | Solid |
| Livingrock | `botania:livingrock` | Runic Altar, Mana Tablet, Mana Void | 2 | 49 | Solid |
| ↳ Livingrock Slab | `botania:livingrock_slab` | Livingrock Slate, Diluted Mana Pool, Livingrock | 2 | 4 | Solid |
| Endoflame | `botania:endoflame` | Floating Endoflame, Tree Fertilizer, Chorus Flower | 1 | 4 | Solid |
| Mana Spreader | `botania:mana_spreader` | Pulse Mana Spreader, Red Stringed Spoofer | 1 | 2 | Solid |
| Mana Pool | `botania:mana_pool` | Minecart with Mana Pool, Fabulous Mana Pool | 1 | 2 | Solid |
| Manasteel Ingot | `botania:manasteel_ingot` | Band of Mana, Terrasteel Ingot, Spark Augment: Dominant | 6 | 56 | Leaky — Mystical Agriculture essence makes it |
| Mana Pearl | `botania:mana_pearl` | Abstruse Platform, Invisibility Cloak, Runic Altar | 1 | 15 | Solid |
| Mana Diamond | `botania:mana_diamond` | Terrasteel Ingot, Rod of the Plentiful Mantle, Third Eye | 2 | 24 | Solid |
| ↳ Block of Mana Diamond | `botania:mana_diamond_block` | Mana Diamond, Block of Dragonstone | 2 | 2 | Solid |
| Wand of the Forest | `botania:twig_wand` |  | 1 | 0 | Solid |
| ↳ Livingwood Twig | `botania:livingwood_twig` | Rod of the Depths, Rod of the Plentiful Mantle, Terra Blade | 1 | 26 | Solid |
| Mana Tablet | `botania:mana_tablet` | Terra Shatterer, Mana Mirror, Band of Mana | 2 | 3 | Solid |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Runic Altar | `botania:runic_altar` |  | 2 | 0 | Solid |
| Rune of Water | `botania:rune_water` | Rod of the Depths, Efficiency Lens, Terrestrial Agglomeration Plate | 1 | 20 | Solid |
| Rune of Fire | `botania:rune_fire` | Spark Augment: Dominant, Rod of the Depths, Rod of the Hells | 1 | 19 | Solid |
| Rune of Earth | `botania:rune_earth` | Third Eye, Terrestrial Agglomeration Plate, Ring of the Mantle | 1 | 21 | Solid |
| Rune of Air | `botania:rune_air` | Velocity Lens, Influence Lens, Terrestrial Agglomeration Plate | 1 | 22 | Solid |
| Rune of Mana | `botania:rune_mana` | Terrestrial Agglomeration Plate, Band of Aura, Mana Blaster | 1 | 5 | Solid |
| Terrestrial Agglomeration Plate | `botania:terra_plate` |  | 1 | 0 | Solid |
| Terrasteel Ingot | `botania:terrasteel_ingot` | Thorn Chakram, Terra Blade, Greater Band of Mana | 4 | 17 | Leaky — Mystical Agriculture essence makes it |
| Elven Gateway Core | `botania:alfheim_portal` |  | 1 | 0 | Solid |
| Dreamwood Log | `botania:dreamwood_log` | Glimmering Dreamwood Log, Dreamwood, Corporea Crystal Cube | 1 | 11 | Solid |
| Elementium Ingot | `botania:elementium_ingot` | Nimbus Amulet, Redirective Lens, Starcaller | 4 | 42 | Leaky — Mystical Agriculture essence makes it |
| Pixie Dust | `botania:pixie_dust` | Red String, Spark Augment: Dominant, Cocoon of Caprice | 1 | 31 | Solid |
| Dragonstone | `botania:dragonstone` | Starcaller, World Seed, Rod of the Bifrost | 2 | 16 | Solid |
| Natura Pylon | `botania:natura_pylon` |  | 1 | 0 | Solid |
| Mana Pylon | `botania:mana_pylon` | Natura Pylon, Gaia Pylon | 1 | 2 | Solid |
| Conjuration Catalyst | `botania:conjuration_catalyst` | Cherry Leaves, Jungle Leaves, Azalea Leaves | 1 | 19 | Solid |
| Alchemy Catalyst | `botania:alchemy_catalyst` | Conjuration Catalyst, Clayconia Petite, Glowstone Dust | 1 | 104 | Solid |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Gaia Pylon | `botania:gaia_pylon` |  | 1 | 0 | Solid |
| Gaia Spirit | `botania:life_essence` | Nimbus Amulet, Manastorm Charge, Gaia Mana Spreader | 0 | 18 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Gaia Spirit Ingot | `botania:gaia_ingot` |  | 1 | 0 | Solid |
| Flügel Tiara | `botania:flight_tiara` |  | 9 | 0 | Solid |
| ↳ Elven Quartz | `botania:quartz_elven` | Flügel Tiara, Block of Elven Quartz | 2 | 2 | Solid |
| ↳ Mana Quartz | `botania:quartz_mana` | Flügel Tiara, Block of Mana Quartz | 2 | 2 | Solid |
| Dice of Fate | `botania:dice` |  | 0 | 0 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Terra Blade | `botania:terra_sword` | Starcaller, Thundercaller | 1 | 2 | Solid |
| Key of the King's Law | `botania:king_key` |  | 0 | 0 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| The Fruit of Grisaia | `botania:infinite_fruit` |  | 0 | 0 | Loot — not craftable: boss or mob drop, loot, or found in the world |
## Mystical Agriculture

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Inferium Essence | `mysticalagriculture:inferium_essence` | Mystical Fertilizer, Inferium Farmland, Inferium Machine Upgrade | 5 | 20 | Leaky — also made by Thermal |
| ↳ Inferium Block | `mysticalagriculture:inferium_block` | Inferium Essence, Inferium Furnace, Prudentium Block | 1 | 3 | Solid |
| Prosperity Shard | `mysticalagriculture:prosperity_shard` | Machine Upgrade Base, Prosperity Block, Unattuned Augment | 2 | 8 | Solid |
| Inferium Seeds | `mysticalagriculture:inferium_seeds` | Inferium Essence, Loonium, Entropinnyum | 2 | 48 | Leaky — also made by Thermal |
| Infusion Crystal | `mysticalagriculture:infusion_crystal` | Prudentium Essence, Tertium Essence, Supremium Essence | 1 | 4 | Solid |
| Prudentium Essence | `mysticalagriculture:prudentium_essence` | Prudentium Farmland, Prudentium Block, Inferium Essence | 3 | 20 | Solid |
| ↳ Prudentium Block | `mysticalagriculture:prudentium_block` | Prudentium Furnace, Tertium Block, Prudentium Essence | 2 | 3 | Solid |
| Tertium Essence | `mysticalagriculture:tertium_essence` | Tertium Farmland, Tertium Furnace, Tertium Growth Accelerator | 3 | 27 | Solid |
| ↳ Tertium Block | `mysticalagriculture:tertium_block` | Tertium Furnace, Imperium Block, Tertium Essence | 2 | 3 | Solid |
| Infusion Altar | `mysticalagriculture:infusion_altar` |  | 1 | 0 | Solid |
| Infusion Pedestal | `mysticalagriculture:infusion_pedestal` |  | 1 | 0 | Solid |
| Prosperity Seed Base | `mysticalagriculture:prosperity_seed_base` | Soulium Seed Base | 1 | 1 | Solid |
| Inferium Farmland | `mysticalagriculture:inferium_farmland` |  | 2 | 0 | Solid |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Imperium Essence | `mysticalagriculture:imperium_essence` | Imperium Farmland, Imperium Block, Imperium Ingot | 3 | 23 | Solid |
| ↳ Imperium Block | `mysticalagriculture:imperium_block` | Supremium Block, Imperium Furnace, Imperium Essence | 2 | 3 | Solid |
| Master Infusion Crystal | `mysticalagriculture:master_infusion_crystal` | Supremium Block, Imperium Block, Tertium Block | 1 | 8 | Solid |
| ↳ Supremium Gemstone | `mysticalagriculture:supremium_gemstone` | Supremium Growth Accelerator, Supremium Gemstone Block, Master Infusion Crystal | 2 | 21 | Solid |
| Soulium Ingot | `mysticalagriculture:soulium_ingot` | Hostile Soulium Dagger, Enchanter, Soulium Spawner | 3 | 17 | Solid |
| ↳ Soulium Nugget | `mysticalagriculture:soulium_nugget` | Soulium Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 1 | 4 | Solid |
| ↳ Prosperity Ingot | `mysticalagriculture:prosperity_ingot` | Machine Upgrade Base, Supremium Ingot, Inferium Ingot | 3 | 15 | Solid |
| ↳ Soulium Dust | `mysticalagriculture:soulium_dust` | Soulium Block, Soulium Gemstone, Soulium Seed Base | 3 | 7 | Solid |
| Soul Jar | `mysticalagriculture:soul_jar` | Hostile Soulium Dagger, Passive Soulium Dagger | 1 | 2 | Solid |
| ↳ Soul Glass | `mysticalagriculture:soul_glass` | Witherproof Glass, Soul Jar, Experience Capsule | 1 | 3 | Solid |
| Soulium Dagger | `mysticalagriculture:soulium_dagger` | Hostile Soulium Dagger, Soul Extractor, Passive Soulium Dagger | 1 | 3 | Leaky — shares forge:tools/swords |
| Soul Dust | `mysticalagriculture:soul_dust` | Blank Skull, Soul Glass | 1 | 2 | Solid |
| ↳ Smooth Soulstone | `mysticalagriculture:soulstone_smooth` | Smooth Soulstone Slab, Soul Dust | 1 | 3 | Solid |
| Inferium Growth Accelerator | `mysticalagriculture:inferium_growth_accelerator` |  | 1 | 0 | Solid |
| ↳ Inferium Gemstone | `mysticalagriculture:inferium_gemstone` | Inferium Growth Accelerator, Inferium Gemstone Block, Inferium Sickle | 2 | 20 | Solid |
| Prudentium Ingot | `mysticalagriculture:prudentium_ingot` | Prudentium Machine Upgrade, Prudentium Furnace, Prudentium Ingot Block | 3 | 25 | Solid |
| ↳ Prudentium Nugget | `mysticalagriculture:prudentium_nugget` | Prudentium Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 1 | 4 | Solid |
| Tertium Ingot | `mysticalagriculture:tertium_ingot` | Tertium Furnace, Tertium Ingot Block, Tertium Machine Upgrade | 3 | 25 | Solid |
| ↳ Tertium Nugget | `mysticalagriculture:tertium_nugget` | Tertium Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 1 | 4 | Solid |
| Imperium Ingot | `mysticalagriculture:imperium_ingot` | Imperium Nugget, Imperium Ingot Block, Imperium Furnace | 3 | 25 | Solid |
| ↳ Imperium Nugget | `mysticalagriculture:imperium_nugget` | Imperium Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 1 | 4 | Solid |
| Soulium Seed Base | `mysticalagriculture:soulium_seed_base` |  | 1 | 0 | Solid |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Supremium Essence | `mysticalagriculture:supremium_essence` | Supremium Farmland, Supremium Furnace, Supremium Gemstone | 2 | 21 | Solid |
| ↳ Supremium Block | `mysticalagriculture:supremium_block` | Supremium Essence, Supremium Furnace, Awakened Supremium Block | 2 | 3 | Solid |
| Supremium Ingot | `mysticalagriculture:supremium_ingot` | Supremium Furnace, Supremium Machine Upgrade, Supremium Nugget | 3 | 25 | Solid |
| ↳ Supremium Nugget | `mysticalagriculture:supremium_nugget` | Supremium Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 1 | 4 | Solid |
| Cognizant Dust | `mysticalagriculture:cognizant_dust` | Awakened Supremium Block | 0 | 1 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Awakening Altar | `mysticalagriculture:awakening_altar` |  | 1 | 0 | Solid |
| ↳ Soulstone | `mysticalagriculture:soulstone` | Awakening Pedestal, Enchanter, Witherproof Block | 1 | 16 | Solid |
| Awakening Pedestal | `mysticalagriculture:awakening_pedestal` |  | 1 | 0 | Solid |
| Awakened Supremium Essence | `mysticalagriculture:awakened_supremium_essence` | Awakened Supremium Block, Awakened Supremium Ingot, Awakened Supremium Gemstone | 1 | 3 | Solid |
| Awakened Supremium Ingot | `mysticalagriculture:awakened_supremium_ingot` | Awakened Supremium Nugget, Awakened Supremium Furnace, Awakened Supremium Ingot Block | 3 | 25 | Solid |
| ↳ Awakened Supremium Nugget | `mysticalagriculture:awakened_supremium_nugget` | Awakened Supremium Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 1 | 4 | Solid |
| Essence Vessel | `mysticalagriculture:essence_vessel` |  | 1 | 0 | Solid |
## EvilCraft

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Dark Gem | `evilcraft:dark_gem` | Broom Part, Blood Extractor, Biome Extract | 1 | 19 | Solid |
| ↳ Dark Block | `evilcraft:dark_block` | Burning GemStone, Dark Gem, Dark Brick | 1 | 8 | Solid |
| Blood Extractor | `evilcraft:blood_extractor` |  | 1 | 0 | Solid |
| ↳ Spike | `evilcraft:dark_spike` | Blood Extractor, Spiked Plate, Necromancer Staff | 1 | 5 | Solid |
| Dark Power Gem | `evilcraft:dark_power_gem` | Broom Part, Powered Sanguinary Pedestal, Necromancer Staff | 2 | 9 | Solid |
| ↳ Dark Power Gem Block | `evilcraft:dark_power_gem_block` | Powered Sanguinary Pedestal, Dark Power Gem | 2 | 2 | Solid |
| Blood Infuser | `evilcraft:blood_infuser` |  | 1 | 0 | Solid |
| Dark Stick | `evilcraft:dark_stick` | Broom Part, Gemstone Torch, Necromancer Staff | 1 | 10 | Solid |
| ↳ Undead Plank | `evilcraft:undead_planks` | Broom Part, Treated Wood Planks, Large Cogwheel | 1 | 55 | Solid |
| Blood Infusion Core | `evilcraft:blood_infusion_core` | Sanguinary Environmental Acc., Spirit Reanimator, Kineticator | 1 | 11 | Solid |
| Hardened Blood Shard | `evilcraft:hardened_blood_shard` | Blood Infusion Core, Purifier | 1 | 3 | Solid |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Promise of Velocity | `evilcraft:promise_speed_0` | Effortless Ring | 1 | 1 | Solid |
| ↳ Bowl of Promises: Tier 1 | `evilcraft:bowl_of_promises_tier1` | Promise of Tenacity II, Promise of Velocity, Promise of Productivity | 1 | 4 | Solid |
| ↳ Bowl of Promises: Tier 2 | `evilcraft:bowl_of_promises_tier2` | Promise of Tenacity II, Promise of Tenacity III, Promise of Velocity | 1 | 5 | Solid |
| ↳ Bowl of Promises: Tier 3 | `evilcraft:bowl_of_promises_tier3` | Promise of Tenacity II, Promise of Tenacity III, Promise of Velocity | 1 | 5 | Solid |
| ↳ Iron Promise Acceptor | `evilcraft:promise_acceptor_iron` | Promise of Velocity, Promise of Productivity, Promise of Tenacity I | 1 | 3 | Solid |
| Promise of Productivity | `evilcraft:promise_efficiency_0` | Effortless Ring | 1 | 1 | Solid |
| Promise of Tenacity I | `evilcraft:promise_tier_1` |  | 1 | 0 | Solid |
| Promise of Tenacity II | `evilcraft:promise_tier_2` |  | 1 | 0 | Solid |
| Promise of Tenacity III | `evilcraft:promise_tier_3` |  | 1 | 0 | Solid |
| Box of Eternal Closure | `evilcraft:box_of_eternal_closure` |  | 0 | 0 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Spirit Furnace | `evilcraft:spirit_furnace` |  | 1 | 0 | Solid |
| ↳ Dark Blood Brick | `evilcraft:dark_blood_brick` | Dark Blood Brick Stairs, Spirit Furnace | 1 | 3 | Solid |
| Blood Chest | `evilcraft:blood_chest` | Filterable Ender Collection Module, Vacuum Chest, Reprocessor Output Port | 1 | 7 | Solid |
| Spirit Reanimator | `evilcraft:spirit_reanimator` |  | 1 | 0 | Solid |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Garmonbozia | `evilcraft:garmonbozia` | Sanguinary Environmental Acc., Mace of Destruction, Primed Pendant | 1 | 5 | Solid |
| Sanguinary Environmental Acc. | `evilcraft:sanguinary_environmental_accumulator` |  | 1 | 0 | Solid |
| Mace of Destruction | `evilcraft:mace_of_destruction` |  | 1 | 0 | Solid |
| ↳ Empowered Inverted Potentia | `evilcraft:inverted_potentia_empowered` | Necromancer Staff, Mace of Destruction, Mace of Distortion | 1 | 3 | Solid |
## Extreme Reactors 2

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Yellorium Ingot | `bigreactors:yellorium_ingot` | Reactor Fuel Rod (Reinforced), Reactor Controller (Reinforced), Reactor Fuel Rod (Basic) | 16 | 39 | Leaky — Mystical Agriculture essence makes it; shares forge:ingots/uranium |
| ↳ Yellorium Dust | `bigreactors:yellorium_dust` | Yellorium Ingot, Uranium Ingot | 8 | 5 | Leaky — shares forge:dusts/uranium |
| ↳ Raw Yellorium | `bigreactors:raw_yellorium` | Yellorium Ingot, Raw Yellorium Block, Uranium Ingot | 1 | 21 | Leaky — shares forge:raw_materials/uranium |
| ↳ Yellorite Ore | `bigreactors:yellorite_ore` | Yellorium Ingot, Uranium Ingot, Uranium Clump | 1 | 16 | Leaky — also made by Immersive Engineering; shares forge:ores/uranium, forge:ores_in_ground/stone |
| Graphite Bar | `bigreactors:graphite_ingot` | Reactor Fuel Rod (Reinforced), Reactor Casing (Reinforced), Reactor Control Rod (Reinforced) | 8 | 21 | Leaky — Mystical Agriculture essence makes it |
| ↳ Graphite Dust | `bigreactors:graphite_dust` | Graphite Bar | 1 | 2 | Solid |
| Reactor Casing (Basic) | `bigreactors:basic_reactorcasing` | Reactor Casing (Reinforced), Reactor Controller (Basic), Reactor Redstone Port (Basic) | 1 | 10 | Solid |
| Reactor Controller (Basic) | `bigreactors:basic_reactorcontroller` |  | 2 | 0 | Solid |
| Reactor Fuel Rod (Basic) | `bigreactors:basic_reactorfuelrod` |  | 2 | 0 | Solid |
| Reactor Passive Forge Energy Power Tap (Basic) | `bigreactors:basic_reactorpowertapfe_passive` |  | 1 | 0 | Solid |
| Cyanite Ingot | `bigreactors:cyanite_ingot` | Turbine Housing (Reinforced), Turbine Rotor Blade (Reinforced), Turbine Rotor Shaft (Reinforced) | 4 | 23 | Leaky — Mystical Agriculture essence makes it |
| ↳ Cyanite Dust | `bigreactors:cyanite_dust` | Cyanite Ingot | 1 | 2 | Solid |
| ↳ Cyanite Block | `bigreactors:cyanite_block` | Cyanite Ingot, Turbine Controller (Reinforced), Turbine Controller (Basic) | 1 | 4 | Solid |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Turbine Housing (Basic) | `bigreactors:basic_turbinecasing` | Turbine Housing (Reinforced), Turbine Redstone Port (Basic), Turbine Controller (Basic) | 1 | 9 | Solid |
| Turbine Controller (Basic) | `bigreactors:basic_turbinecontroller` |  | 1 | 0 | Solid |
| Turbine Rotor Blade (Basic) | `bigreactors:basic_turbinerotorblade` |  | 1 | 0 | Solid |
| Reactor Casing (Reinforced) | `bigreactors:reinforced_reactorcasing` | Reactor Redstone Port (Reinforced), Reactor Solid Access Port (Reinforced), Reactor Controller (Reinforced) | 4 | 18 | Solid |
| Turbine Housing (Reinforced) | `bigreactors:reinforced_turbinecasing` | Turbine Redstone Port (Reinforced), Turbine Computer Port (Reinforced), Turbine Controller (Reinforced) | 4 | 10 | Solid |
| Reactor Controller (Reinforced) | `bigreactors:reinforced_reactorcontroller` |  | 2 | 0 | Solid |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Reprocessor Casing | `bigreactors:reprocessorcasing` | Reprocessor Controller, Reprocessor Fluid Injector, Reprocessor Collector | 1 | 7 | Solid |
| Blutonium Ingot | `bigreactors:blutonium_ingot` | Ludicrite Ingot, Blutonium Block, Blutonium Nugget | 5 | 11 | Solid |
| ↳ Blutonium Dust | `bigreactors:blutonium_dust` | Blutonium Ingot | 0 | 2 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Ludicrite Ingot | `bigreactors:ludicrite_ingot` | Ludicrite Block, Ridiculite Ingot | 1 | 2 | Solid |
| Ridiculite Ingot | `bigreactors:ridiculite_ingot` | Ridiculite Block, Inanite Ingot | 1 | 2 | Solid |
| Inanite Ingot | `bigreactors:inanite_ingot` | Inanite Block | 1 | 1 | Solid |
| Magentite Ingot | `bigreactors:magentite_ingot` | Magentite Block, Advanced Pattern Provider Upgrade, Advanced Pattern Provider Capacity Upgrade | 3 | 7 | Solid |
| ↳ Magentite Dust | `bigreactors:magentite_dust` | Magentite Ingot | 0 | 2 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| ↳ Magentite Block | `bigreactors:magentite_block` | Magentite Ingot, Energy Core | 1 | 3 | Solid |
## Tinkers' Construct

### Early game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Pattern | `tconstruct:pattern` | Crafting Station, Tinker's Chest, Part Chest | 1 | 18 | Solid |
| Part Builder | `tconstruct:part_builder` | Crafting Station | 1 | 1 | Solid |
| Tinker Station | `tconstruct:tinker_station` | Tinker's Anvil, Tinker's Anvil, Crafting Station | 1 | 5 | Solid |
| Grout | `tconstruct:grout` | Seared Brick, Puny Smelting | 2 | 3 | Solid |
| Seared Brick | `tconstruct:seared_brick` | Cast Chest, Seared Drain, Seared Duct | 5 | 29 | Solid |
| Seared Melter | `tconstruct:seared_melter` |  | 1 | 0 | Solid |
| ↳ Seared Fuel Gauge | `tconstruct:seared_fuel_gauge` | Copper Fluid Cannon, Seared Melter | 1 | 2 | Solid |
| ↳ Seared Ingot Gauge | `tconstruct:seared_ingot_gauge` | Copper Fluid Cannon, Seared Melter | 1 | 2 | Solid |
| Seared Heater | `tconstruct:seared_heater` |  | 1 | 0 | Solid |
| Smeltery Controller | `tconstruct:smeltery_controller` |  | 1 | 0 | Solid |
| Seared Faucet | `tconstruct:seared_faucet` |  | 1 | 0 | Solid |
| Seared Casting Basin | `tconstruct:seared_basin` |  | 1 | 0 | Solid |
| Copper Can | `tconstruct:copper_can` |  | 1 | 0 | Solid |
### Mid game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Slimesteel Ingot | `tconstruct:slimesteel_ingot` | Slimesteel Nugget, Block of Slimesteel, Ingot Gold Cast | 10 | 10 | Leaky — Mystical Agriculture essence makes it |
| ↳ Block of Slimesteel | `tconstruct:slimesteel_block` | Slimesteel Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Solid |
| ↳ Slimesteel Nugget | `tconstruct:slimesteel_nugget` | Slimesteel Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 4 | 5 | Solid |
| Amethyst Bronze Ingot | `tconstruct:amethyst_bronze_ingot` | Amethyst Bronze Nugget, Block of Amethyst Bronze, Ingot Gold Cast | 10 | 10 | Leaky — also made by Crafts & Additions, Thermal; Mystical Agriculture essence makes it |
| ↳ Amethyst Bronze Nugget | `tconstruct:amethyst_bronze_nugget` | Amethyst Bronze Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 4 | 5 | Solid |
| ↳ Block of Amethyst Bronze | `tconstruct:amethyst_bronze_block` | Amethyst Bronze Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Solid |
| Rose Gold Ingot | `tconstruct:rose_gold_ingot` | Rose Gold Nugget, Block of Rose Gold, Ingot Gold Cast | 13 | 23 | Leaky — also made by Crafts & Additions, Thermal, Immersive Engineering; Mystical Agriculture essence makes it; shares forge:ingots/rose_gold |
| ↳ Block of Rose Gold | `tconstruct:rose_gold_block` | Rose Gold Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Leaky — shares forge:storage_blocks/rose_gold |
| ↳ Rose Gold Nugget | `tconstruct:rose_gold_nugget` | Rose Gold Ingot, Rose Gold Ingot, Nugget Gold Cast | 4 | 8 | Leaky — shares forge:nuggets/rose_gold |
| Pig Iron Ingot | `tconstruct:pig_iron_ingot` | Block of Pig Iron, Pig Iron Nugget, Ingot Gold Cast | 11 | 10 | Leaky — also made by Crafts & Additions; Mystical Agriculture essence makes it |
| ↳ Pig Iron Nugget | `tconstruct:pig_iron_nugget` | Pig Iron Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 4 | 5 | Solid |
| ↳ Block of Pig Iron | `tconstruct:pig_iron_block` | Pig Iron Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Solid |
| Tinker's Anvil | `tconstruct:tinkers_anvil` |  | 4 | 0 | Solid |
| ↳ Block | `tconstruct:fake_storage_block` | Tinker's Anvil, Tinker's Anvil, Ingot | 3 | 5 | Solid |
| Cobalt Ingot | `tconstruct:cobalt_ingot` | Block of Cobalt, Cobalt Nugget, Hepatizon Ingot | 15 | 27 | Leaky — Mystical Agriculture essence makes it |
| ↳ Block of Cobalt | `tconstruct:cobalt_block` | Cobalt Ingot | 3 | 2 | Solid |
| ↳ Nether Cobalt Ore | `tconstruct:cobalt_ore` | Cobalt Ingot, Rich Slag, Iron Nugget | 0 | 8 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| ↳ Raw Cobalt | `tconstruct:raw_cobalt` | Cobalt Ingot, Block of Raw Cobalt, Iron Nugget | 1 | 7 | Solid |
| Nether Grout | `tconstruct:nether_grout` | Scorched Brick, Fantastic Foundry | 2 | 3 | Solid |
| Scorched Brick | `tconstruct:scorched_brick` | Scorched Glass, Scorched Drain, Scorched Duct | 5 | 28 | Solid |
| Foundry Controller | `tconstruct:foundry_controller` |  | 1 | 0 | Solid |
| Scorched Alloyer | `tconstruct:scorched_alloyer` |  | 1 | 0 | Solid |
| ↳ Scorched Fuel Gauge | `tconstruct:scorched_fuel_gauge` | Cobalt Fluid Cannon, Scorched Alloyer | 1 | 2 | Solid |
| ↳ Scorched Ingot Gauge | `tconstruct:scorched_ingot_gauge` | Cobalt Fluid Cannon, Scorched Alloyer | 1 | 2 | Solid |
| Skyslime Ball | `tconstruct:sky_slime_ball` | Congealed Skyslime Block, Skyslime Block, Slimesteel Ingot | 8 | 33 | Leaky — also made by Thermal |
| ↳ Skyslime Crystal | `tconstruct:sky_slime_crystal` | Skyslime Ball, Skyslime Crystal Block, Skyslime Staff | 1 | 6 | Solid |
| ↳ Congealed Skyslime Block | `tconstruct:sky_congealed_slime` | Skyslime Ball, Skyslime Block, Magma Block | 3 | 4 | Solid |
| ↳ Skyslime Block | `tconstruct:sky_slime` | Skyslime Ball | 3 | 2 | Solid |
| Enderslime Ball | `tconstruct:ender_slime_ball` | Enderslime Block, Congealed Enderslime Block, Magma Cream | 8 | 30 | Leaky — also made by Thermal |
| ↳ Enderslime Crystal | `tconstruct:ender_slime_crystal` | Enderslime Ball, Enderslime Crystal Block, Enderslime Staff | 1 | 6 | Solid |
| ↳ Congealed Enderslime Block | `tconstruct:ender_congealed_slime` | Enderslime Ball, Enderslime Block, Magma Block | 3 | 4 | Solid |
| ↳ Enderslime Block | `tconstruct:ender_slime` | Enderslime Ball | 3 | 2 | Solid |
### End game

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Manyullyn Ingot | `tconstruct:manyullyn_ingot` | Manyullyn Nugget, Block of Manyullyn, Ingot Gold Cast | 13 | 16 | Leaky — also made by Crafts & Additions, Immersive Engineering; Mystical Agriculture essence makes it |
| ↳ Block of Manyullyn | `tconstruct:manyullyn_block` | Manyullyn Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Solid |
| ↳ Manyullyn Nugget | `tconstruct:manyullyn_nugget` | Manyullyn Ingot, Manyullyn Item Frame, Nugget Gold Cast | 4 | 6 | Solid |
| Hepatizon Ingot | `tconstruct:hepatizon_ingot` | Block of Hepatizon, Hepatizon Nugget, Ingot Gold Cast | 10 | 10 | Leaky — also made by Crafts & Additions; Mystical Agriculture essence makes it |
| ↳ Hepatizon Nugget | `tconstruct:hepatizon_nugget` | Hepatizon Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 4 | 5 | Solid |
| ↳ Block of Hepatizon | `tconstruct:hepatizon_block` | Hepatizon Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Solid |
| Queen's Slime Ingot | `tconstruct:queens_slime_ingot` | Block of Queen's Slime, Queen's Slime Nugget, Ingot Gold Cast | 10 | 11 | Leaky — also made by Crafts & Additions; Mystical Agriculture essence makes it |
| ↳ Queen's Slime Nugget | `tconstruct:queens_slime_nugget` | Queen's Slime Ingot, Nugget Gold Cast, Nugget Red Sand Cast | 4 | 5 | Solid |
| ↳ Block of Queen's Slime | `tconstruct:queens_slime_block` | Queen's Slime Ingot, Tinker's Anvil, Tinker's Anvil | 3 | 6 | Solid |
| Plate Chestplate | `tconstruct:plate_chestplate` |  | 0 | 2 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Knightslime Ingot | `tconstruct:knightslime_ingot` | Ingot Gold Cast, Ingot Red Sand Cast, Ingot Sand Cast | 1 | 5 | Solid |
## Draconic Evolution

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Draconium Ingot | `draconicevolution:draconium_ingot` | Celestial Manipulator, Advanced Entity Detector, Entity Detector | 5 | 60 | Leaky — Mystical Agriculture essence makes it |
| Draconium Core | `draconicevolution:draconium_core` | Fluid Gate, Flux Gate, Dislocator Receptacle | 1 | 60 | Solid |
| Wyvern Core | `draconicevolution:wyvern_core` | Celestial Manipulator, Draconic Shield Capacity Module, Draconic Forest Reduction Assistant | 1 | 40 | Solid |
| Awakened Draconium Ingot | `draconicevolution:awakened_draconium_ingot` | Quantum Energy Tunnel, Draconic Shield Capacity Module, Draconic Forest Reduction Assistant | 3 | 42 | Solid |
| Draconic Core | `draconicevolution:awakened_core` | Chaotic Projectile Velocity Module, Chaotic Jump Module, Chaotic Undying Module | 1 | 21 | Solid |
| Chaotic Core | `draconicevolution:chaotic_core` | Chaotic Staff of Power, Chaotic Shield Control Module, Chaotic Shield Capacity Module | 1 | 15 | Solid |
| Chaos Shard | `draconicevolution:chaos_shard` | Draconic Reactor Core, Large Chaos Fragment | 1 | 2 | Solid |
| Large Chaos Fragment | `draconicevolution:large_chaos_frag` | Chaotic Flight Module, Chaotic Deforestation Module, Chaotic Shield Capacity Module | 2 | 11 | Solid |
| ↳ Small Chaos Fragment | `draconicevolution:medium_chaos_frag` | Chaotic Staff of Power, Chaotic Projectile Velocity Module, Chaotic Jump Module | 2 | 15 | Solid |
| Dragon Heart | `draconicevolution:dragon_heart` | Awakened Draconium Block, Wyvern Shield Control Module | 0 | 2 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Fusion Crafting Core | `draconicevolution:crafting_core` |  | 1 | 0 | Solid |
| Draconium Fusion Crafting Injector | `draconicevolution:basic_crafting_injector` | Wyvern Fusion Crafting Injector | 1 | 1 | Solid |
| Wyvern Fusion Crafting Injector | `draconicevolution:wyvern_crafting_injector` | Draconic Fusion Crafting Injector | 1 | 1 | Solid |
| Draconic Fusion Crafting Injector | `draconicevolution:awakened_crafting_injector` | Chaotic Fusion Crafting Injector | 1 | 1 | Solid |
| Chaotic Fusion Crafting Injector | `draconicevolution:chaotic_crafting_injector` |  | 1 | 0 | Solid |
| Energy Core | `draconicevolution:energy_core` |  | 1 | 0 | Solid |
| Wyvern Energy Controller | `draconicevolution:wyvern_energy_core` | Draconic Energy Controller, Basic Energy Relay Crystal, Mob Grinder | 1 | 14 | Solid |
| Draconic Energy Controller | `draconicevolution:draconic_energy_core` | Chaotic Energy Controller, Reactor Stabilizer, Draconic Chestpiece | 1 | 11 | Solid |
| Module Core | `draconicevolution:module_core` | Selective Incineration Module, Wyvern Flight Module, Hill Step Module | 1 | 26 | Solid |
## Modular Powersuits (Numina)

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Component Wiring | `numina:component_wiring` | Power Armor Chestplate, Power Armor Leggings, Power Armor Boots | 1 | 53 | Solid |
| Component Solenoid | `numina:component_solenoid` | Sprint Assist, Jet Boots, Cooling System | 1 | 25 | Solid |
| Component Servo | `numina:component_servo` | Sprint Assist, Swim Boost, Cooling System | 1 | 14 | Solid |
| Component Control Circuit | `numina:component_control_circuit` | Selective Miner, Vein Miner, Tunnel Bore | 1 | 52 | Solid |
| Component Computer Chip | `numina:component_computer_chip` | Selective Miner, Vein Miner, High Efficiency Solar Generator | 1 | 15 | Solid |
| Component Field Emitter | `numina:component_field_emitter` | Blink Drive, Mob Repulsor, Lightning Summoner | 1 | 5 | Solid |
| Component Laser Emitter | `numina:component_laser_emitter` | Active Camouflage, Night Vision, Binoculars | 1 | 5 | Solid |
| Component Rubber Hose | `numina:component_rubber_hose` | Swim Boost, Cooling System, Auto-Feeder | 1 | 5 | Solid |
| Component Ion Thruster | `numina:component_ion_thruster` | Blink Drive, Jet Boots, Jetpack | 1 | 3 | Solid |
| Battery Basic | `numina:battery_basic` | Water Electrolyzer, Charging Base, Battery Advanced | 1 | 3 | Solid |
| Battery Advanced | `numina:battery_advanced` | Blade Launcher, Battery Elite | 1 | 2 | Solid |
| Battery Elite | `numina:battery_elite` | Battery Ultimate | 1 | 1 | Solid |
| Battery Ultimate | `numina:battery_ultimate` | Lightning Summoner | 1 | 1 | Solid |
| Power Armor Tinker Table | `powersuits:tinkertable` |  | 1 | 0 | Solid |
| Power Armor Chestplate | `powersuits:powerarmor_torso` |  | 1 | 0 | Solid |
| Power Fist | `powersuits:powerfist` |  | 1 | 0 | Solid |
## RFTools

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Dimensional Shard | `rftoolsbase:dimensionalshard` | Infused Diamond, Infused Enderpearl, Machine Infuser | 1 | 28 | Solid |
| Machine Frame | `rftoolsbase:machine_frame` | Machine Infuser, Scanner, Builder | 1 | 30 | Solid |
| Machine Base | `rftoolsbase:machine_base` | Information Screen, Sensor, Analog | 1 | 14 | Solid |
| Infused Diamond | `rftoolsbase:infused_diamond` | Scanner, Projector, Legendary Memory Module | 1 | 10 | Solid |
| Infused Enderpearl | `rftoolsbase:infused_enderpearl` | Rare Energy Module, Rare Memory Module, Activity Probe | 1 | 8 | Solid |
| Matter Transmitter | `rftoolsutility:matter_transmitter` |  | 1 | 0 | Solid |
| Matter Receiver | `rftoolsutility:matter_receiver` |  | 1 | 0 | Solid |
| Dialing Device | `rftoolsutility:dialing_device` |  | 1 | 0 | Solid |
| Crafter Tier 1 | `rftoolsutility:crafter1` | Crafter Tier 2 | 1 | 1 | Solid |
| Crafter Tier 3 | `rftoolsutility:crafter3` |  | 1 | 0 | Solid |
| Screen | `rftoolsutility:screen` |  | 1 | 0 | Solid |
| Builder | `rftoolsbuilder:builder` |  | 1 | 0 | Solid |
| Shape Card (Quarry) | `rftoolsbuilder:shape_card_quarry` | Shape Card (Fortune Quarry), Shape Card (Silk Quarry), Shape Card (Clearing Quarry) | 2 | 3 | Solid |
| ↳ Shape Card | `rftoolsbuilder:shape_card_def` | Shape Card (Placing Liquids), Shape Card (Pump), Shape Card (Quarry) | 1 | 4 | Solid |
| Dimension Builder | `rftoolsdim:dimension_builder` |  | 1 | 0 | Solid |
| Empty Dimlet | `rftoolsdim:empty_dimlet` | Empty Fluid Dimlet, Empty Biome Controller Dimlet, Empty Time Dimlet | 1 | 17 | Solid |
| Enscriber | `rftoolsdim:enscriber` |  | 1 | 0 | Solid |
## ProjectE (switched off on the server)

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Philosopher's Stone | `projecte:philosophers_stone` | Mobius Fuel, Alchemical Coal, Transmutation Table | 2 | 17 | Solid |
| Transmutation Table | `projecte:transmutation_table` | Transmutation Tablet | 1 | 1 | Solid |
| Low Covalence Dust | `projecte:low_covalence_dust` | Repair Talisman, Tome of Knowledge, Alchemical Chest | 1 | 6 | Solid |
| Dark Matter | `projecte:dark_matter` | Red Matter, Catalytic Lens, Red Matter Hammer | 2 | 36 | Solid |
| ↳ Aeternalis Fuel | `projecte:aeternalis_fuel` | Red Matter, Aeternalis Fuel Block, Nova Cataclysm | 2 | 6 | Solid |
| ↳ Dark Matter Block | `projecte:dark_matter_block` | Dark Matter Furnace, Transmutation Tablet, Energy Condenser MK2 | 1 | 6 | Solid |
| Red Matter | `projecte:red_matter` | Soul Stone, Red Matter Hammer, Anti-Matter Relay MK3 | 3 | 24 | Solid |
| ↳ Red Matter Block | `projecte:red_matter_block` | Red Matter Furnace, Energy Condenser MK2, Red Matter | 1 | 5 | Solid |
| Klein Star Ein | `projecte:klein_star_ein` | Klein Star Zwei | 1 | 1 | Solid |
| ↳ Mobius Fuel | `projecte:mobius_fuel` | Aeternalis Fuel, Nova Catalyst, Mobius Fuel Block | 3 | 7 | Solid |
| Energy Condenser | `projecte:condenser_mk1` | Energy Condenser MK2 | 1 | 1 | Solid |
| Energy Collector MK1 | `projecte:collector_mk1` | Energy Collector MK2 | 1 | 1 | Solid |
| Alchemical Chest | `projecte:alchemical_chest` | Alchemical Bag (Brown), Alchemical Bag (Lime), Alchemical Bag (Magenta) | 1 | 24 | Solid |
| ↳ High Covalence Dust | `projecte:high_covalence_dust` | Repair Talisman, Tome of Knowledge, Alchemical Bag (Brown) | 1 | 22 | Solid |
| ↳ Medium Covalence Dust | `projecte:medium_covalence_dust` | Repair Talisman, Tome of Knowledge, Alchemical Chest | 1 | 6 | Solid |
## Smaller mods: Hexerei

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Mixing Cauldron | `hexerei:mixing_cauldron` |  | 1 | 0 | Solid |
| Bottle of Blood | `hexerei:blood_bottle` | Witch Hazel Broom, Willow Broom, Mahogany Broom | 1 | 4 | Solid |
| Willow Broom | `hexerei:willow_broom` |  | 1 | 0 | Solid |
| ↳ Mandrake Root | `hexerei:mandrake_root` | Wet Moon Dust Brush, Wet Enhanced Broom Brush, Crow Blank Amulet Trinket | 0 | 9 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| ↳ Willow Log | `hexerei:willow_log` | Willow Wood, Willow Broom, Willow Planks | 0 | 22 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Witch Hazel Broom | `hexerei:witch_hazel_broom` |  | 1 | 0 | Solid |
| ↳ Witch Hazel Log | `hexerei:witch_hazel_log` | Witch Hazel Planks, Witch Hazel Broom, Witch Hazel Wood | 0 | 22 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Mahogany Broom | `hexerei:mahogany_broom` |  | 1 | 0 | Solid |
| ↳ Mahogany Log | `hexerei:mahogany_log` | Mahogany Wood, Mahogany Planks, Mahogany Broom | 0 | 22 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Broom Netherite Tip | `hexerei:broom_netherite_tip` |  | 1 | 0 | Solid |
| ↳ Selenite Shard | `hexerei:selenite_shard` | Broom Netherite Tip, Candle | 0 | 2 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Book of Shadows | `hexerei:book_of_shadows` |  | 1 | 0 | Solid |
| ↳ Sage Seeds | `hexerei:sage_seed` | Seed Mixture, Book of Shadows, Loonium | 0 | 49 | Loot — not craftable: boss or mob drop, loot, or found in the world |
## Smaller mods: Reliquary

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Nebulous Heart | `reliquary:nebulous_heart` | Coin of Fortune, Hero's Medallion, Crimson Cloth | 1 | 19 | Solid |
| Molten Core | `reliquary:molten_core` | %s Charm Fragment, Touchstone of Midas, Sojourner's Staff | 1 | 16 | Solid |
| Catalyzing Gland | `reliquary:catalyzing_gland` | %s Charm Fragment, Touchstone of Midas, Fertile Essence | 1 | 15 | Solid |
| Void Tear | `reliquary:void_tear` | Touchstone of Midas, Sojourner's Staff, Harvest Rod | 1 | 9 | Solid |
| ↳ Slime Pearl | `reliquary:slime_pearl` | Coin of Fortune, Fertile Essence, Infernal Claw | 1 | 11 | Solid |
| Infernal Tear | `reliquary:infernal_tear` | Hero's Medallion, Infernal Chalice, Pyromancer's Staff | 1 | 4 | Solid |
| ↳ Infernal Claw | `reliquary:infernal_claw` | Angelheart Vial, Apothecary Cauldron, Infernal Tear | 1 | 5 | Solid |
| ↳ Witch Hat | `reliquary:witch_hat` | Hero's Medallion, Infernal Tear, Tome of Alkahestry | 0 | 10 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Tome of Alkahestry | `reliquary:alkahestry_tome` |  | 1 | 0 | Solid |
| ↳ Chelicerae | `reliquary:chelicerae` | %s Charm Fragment, Serpent Staff, Tome of Alkahestry | 1 | 6 | Solid |
| ↳ Eye of the Storm | `reliquary:eye_of_the_storm` | Rending Gale, Tome of Alkahestry, Gunpowder | 1 | 3 | Solid |
| Hunter's Handgun | `reliquary:handgun` |  | 1 | 0 | Solid |
| Apothecary Cauldron | `reliquary:apothecary_cauldron` |  | 1 | 0 | Solid |
## Smaller mods: AgriCraft

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Seed Analyzer | `agricraft:seed_analyzer` |  | 1 | 0 | Solid |
| Iron Crop Sticks | `agricraft:iron_crop_sticks` |  | 1 | 0 | Solid |
| Crop Sticks | `agricraft:wooden_crop_sticks` |  | 1 | 0 | Solid |
## Smaller mods: ExU

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Furnace Generator | `extrautilitiesreborn:furnace_generator` | Overclocked Generator, Disenchantment Generator, Ender Generator | 1 | 14 | Solid |
| Machine Block | `extrautilitiesreborn:machine_block` | Enchanter, Electrical Furnace, Furnace Generator | 1 | 3 | Solid |
| Resonator | `extrautilitiesreborn:resonator` |  | 1 | 0 | Solid |
| Ender Quarry | `extrautilitiesreborn:ender_quarry` |  | 1 | 0 | Solid |
| §cR§6a§ei§an§bo§3w §5G§de§cn§7e§6r§ea§at§bo§3r | `extrautilitiesreborn:rainbow_generator` |  | 1 | 0 | Solid |
| Unstable Ingot | `extrautilitiesreborn:unstable_ingot` | Reinforced Glass Cutter, Reversing Hoe, Erosion Shovel | 2 | 9 | Solid |
| ↳ Devision Sigil | `extrautilitiesreborn:devision_sigil` | Unstable Ingot, Unstable Nugget | 0 | 2 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| ↳ Unstable Nugget | `extrautilitiesreborn:unstable_nugget` | Reinforced Glass Cutter, Unstable Ingot | 2 | 2 | Solid |
| Redstone Crystal | `extrautilitiesreborn:redstone_crystal` | Mechanical Miner, Resonator, Chicken Wing Ring | 1 | 11 | Solid |
| Angel Block | `extrautilitiesreborn:angel_block` | Precision Shears | 1 | 1 | Solid |
| ↳ Golden Feather | `extrautilitiesreborn:golden_feather` | Chicken Wing Ring, Gold Chest, Angel Block | 1 | 3 | Solid |
| Golden Bag of Holding | `extrautilitiesreborn:golden_bag_of_holding` |  | 1 | 0 | Solid |
| Ender Infused Obsidian | `extrautilitiesreborn:ender_infused_obsidian` | Ender Marker, Ender Quarry, Ender Core | 1 | 6 | Solid |
## Smaller mods: BluePower

| Item | ID | Unlocks | Recipes | Used in | Gate |
|---|---|---|---|---|---|
| Silver Ingot | `bluepower:silver_ingot` | Silver Plate, Blue Alloy Ingot, Signalum Ingot | 12 | 39 | Leaky — Mystical Agriculture essence makes it; shares forge:ingots/silver |
| ↳ Silver Dust | `bluepower:silver_dust` | Silver Ingot, Signalum Ingot, Lumium Ingot | 7 | 14 | Leaky — also made by Immersive Engineering; shares forge:dusts/silver |
| ↳ Silver Raw | `bluepower:silver_raw` | Silver Ingot | 0 | 2 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| Brass Ingot | `bluepower:brass_ingot` | Brass Casing, Brass Sheet, Wand Of Symmetry | 7 | 21 | Leaky — also made by Immersive Engineering; Mystical Agriculture essence makes it; shares forge:ingots/brass |
| Tungsten Ingot | `bluepower:tungsten_ingot` | Tungsten Carbide | 12 | 6 | Leaky — Mystical Agriculture essence makes it |
| ↳ Tungsten Raw | `bluepower:tungsten_raw` | Tungsten Ingot | 0 | 2 | Loot — not craftable: boss or mob drop, loot, or found in the world |
| ↳ Tungsten Dust | `bluepower:tungsten_dust` | Tungsten Ingot | 6 | 2 | Solid |
| Blue Alloy Ingot | `bluepower:blue_alloy_ingot` | Purple Alloy Ingot | 1 | 1 | Solid |
| Red Alloy Ingot | `bluepower:red_alloy_ingot` | Purple Alloy Ingot | 2 | 1 | Solid |

_Generated from the pack's jars; check anything important in game with JEI._
