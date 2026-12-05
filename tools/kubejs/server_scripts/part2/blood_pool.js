// Part II: Blood for the Blood God. The Blood Pool and its tier locks (see STORY.md, tools/kubejs/BLOOD_POOL.md).
//
//  - All progression is locked into 12 tiers. Locks are crafting only: a tier's mods, items and tags can't be crafted
//    (their recipes are removed, in every recipe type) until the server-wide Blood Pool reaches it AND the seal is
//    broken: 5 players' /bloodpool vote (VOTES_TO_BREAK), or an op's /bloodpool unlock. Either reloads, so the recipes
//    come back. Found, looted or traded items work normally,
//    except the ones players may have brought from Part I: USE_LOCKS (guns, staffs, teleporters...) can't be used,
//    and PLACE_LOCKS (the Nuclear Bomb...) can't be placed, until their tier opens.
//  - The Pool fills with every troll in the Troll Log (economy/trolls.js), with donated Hush Coins and with the
//    Potato Tithe (4,000 potatoes = 1,000 Drops, capped per day; the quota resets at 4 am Central). Potatoes pay only
//    part of each tier (POTATO_SHARE); the rest has to be blood.
//  - Anything not listed in any tier is always open. The Nether and End open at their tiers (part2/dimension_gates.js).
//  - The Potato War: each player's Potato Standing (rank) is the lifetime worth of potatoes they've offered to
//    Techno's war chest with /potatowar offer. Those potatoes never fill the Pool (and tithed ones never raise rank).
//    A rank can be at most one above the Pool's open tier (RANK_LEAD); potatoes past that wait for the tier.
//  - The price revealed: when the Pool opens Tier 5 (REVEAL_TIER), the Potato War's numbers for Tiers 6-8 count
//    Enchanted Potatoes and for Tiers 9-12 Enchanted Baked Potatoes (startup_scripts/potato_press.js makes them).
//  - Full Measure: Tier 12 (OPEN_ALL_TIER) opens every tier's crafting and every upgrade-tree node to everyone.
//    A tier's crafting-table recipes need the tier open AND, for a player crafting them, their rank at that tier
//    (KubeJS stages potato_standing_<n>, checked when the result is made). Machines work for everyone.
//    Autocrafters only make what every player can already craft, and placing one needs a rank.
//    economy/black_market.js locks some items by rank too.
//
// Commands: /bloodpool [vote|unvote|donate <coins>|tithe [potatoes]|top|tiers|check] (anyone);
//           /bloodpool unlock [force]|settier <n>|add|set (op).
//           /potatowar [offer [potatoes]|top|ranks] (anyone); /potatowar check|add|set <player> ... (op).
// Copy to <server>/kubejs/server_scripts/part2/ and run /reload. Part II only: not for the Part I server.
//
// KubeJS 6 notes: no template strings; `let` inside nested blocks; event.cancel() last. Recipes load before the world
// (and its saved data) at server start, so the open tier is also kept in TIER_FILE, which the recipe event reads.

(function () {

// ===================== SETTINGS =====================

// The tiers, in order. drops: the Pool total that makes it ready. unlocks: what it opens.
//   mods:    item namespaces (every item and block of the mod, and every recipe in its namespace)
//   items:   item ids. Listed in a LATER tier than its mod: still sealed after the mod opens (the usual case:
//            a mod opens at its first tier, its end-game items later). Listed EARLIER than its mod: opens early.
//   tags:    item tags without the # (e.g. 'forge:ingots/steel')
//   recipes: recipe ids, exact ('iceandfire:dragonforge/dragonsteel_fire_ingot') or a regex (/^mod:path\//),
//            for what an item can't express: Tinkers materials (NBT on generic tools), Mystical Agriculture's
//            cross-mod essences and seeds, recipes whose output is a vanilla item that must stay open.
// Filled from research/TIER_PROPOSAL.md (the reasoning per tier is there). Twilight Forest and Tinkers are never
// locked as namespaces (their gear and materials are tiered by item and recipe id), so both work from day 0.
// Ironwood (TF's first metal, about iron tier) is open from the start.
const TINKERS_MATERIALS = list => new RegExp('^tconstruct:tools/materials/((casting|melting|composite)/)?(' + list.join('|') + ')(/|$)')
// Tinkers casts its metals into ingots, nuggets and blocks with recipes whose result is a TAG (forge:ingots/cobalt),
// which an item lock may not see, so each sealed metal's casting is also locked by recipe id.
const TINKERS_CASTING = list => new RegExp('^tconstruct:smeltery/casting/metal/(' + list.join('|') + ')/')
// Melting a sealed metal in the smeltery or foundry (its ore, raw metal, ingots, nuggets, blocks and gear made of
// it) is locked too, so locked materials can't enter the smeltery at all until their tier.
const TINKERS_MELTING = list => new RegExp('^tconstruct:smeltery/melting/(metal/)?(' + list.join('|') + ')/')
const MA_ESSENCE = (dir, list) => new RegExp('^mysticalagriculture:essence/' + dir + '/(' + list.join('|') + ')$')
const MA_SEEDS = list => new RegExp('^mysticalagriculture:seed/(infusion|crafting)/(' + list.join('|') + ')$')
// Item families, for TIERS and the locks below: SETS(ns, names) is each name's helmet, chestplate, leggings and boots;
// EACH(ns, names) the names as ids; TOOLS(ns, names, kinds) each name with each kind.
const PIECES = ['helmet', 'chestplate', 'leggings', 'boots']
const SETS = (ns, names) => { const out = []; names.forEach(n => PIECES.forEach(p => out.push(ns + ':' + n + '_' + p))); return out }
const EACH = (ns, names) => names.map(n => ns + ':' + n)
const TOOLS = (ns, names, kinds) => { const out = []; names.forEach(n => kinds.forEach(k => out.push(ns + ':' + n + '_' + k))); return out }
const DRAGON_SCALES = ['amythest', 'black', 'blue', 'bronze', 'copper', 'electric', 'gray', 'green', 'red', 'sapphire',
  'silver', 'white'].map(c => 'armor_' + c)                      // Ice and Fire's dragon scale armour, by colour
const SEA_SERPENTS = ['blue', 'bronze', 'deepblue', 'green', 'purple', 'red', 'teal'].map(c => 'tide_' + c)
const DRAGONSTEEL = ['fire', 'ice', 'lightning'].map(e => 'dragonsteel_' + e)
// Mystical Agriculture's essence gear, placed by its numbers (owner decision 2026-11-29, research/GEAR_BALANCE.md):
// Inferium 5, Prudentium 6, Tertium 7, Imperium 8, Supremium 9, Awakened Supremium 11. Each tier's digging tools, sickle
// and scythe carry the same damage bonus as its sword, so they hit like weapons too. The mod's watering cans, furnaces,
// essences and seeds stay where they were; its staffs have no recipe.
const MA_HITS = ['sword', 'axe', 'pickaxe', 'shovel', 'hoe', 'sickle', 'scythe']
const MA_DRAWS = ['bow', 'crossbow']
const MA_GEAR = name => SETS('mysticalagriculture', [name]).concat(
  TOOLS('mysticalagriculture', [name], MA_HITS.concat(MA_DRAWS, ['shears', 'fishing_rod'])))
// Its gear recipes by id too: each upgrade is Cucumber's own type (cucumber:shaped_transfer_damage, keeping the lower
// tier's enchantments and augments), whose result an output filter may not see.
const MA_GEAR_RECIPES = name => new RegExp('^mysticalagriculture:gear/' + name + '_(' +
  PIECES.concat(MA_HITS, MA_DRAWS, ['shears', 'fishing_rod']).join('|') + ')$')
// Held by the wear, wield and use locks: every tier above Inferium (whose numbers are netherite's).
const MA_LOCKED = ['prudentium', 'tertium', 'imperium', 'supremium', 'awakened_supremium']
// Reliquary by item (owner decision 2026-12-02, research/RELIQUARY_TIERS.md). The mod opens at Tier 2 (it was 6), and
// each stronger item waits for the tier its power fits: Tiers 4, 5, 6, 8, 9 and 10 in TIERS below.
const RELIQUARY_DYES = ['white', 'orange', 'magenta', 'light_blue', 'yellow', 'lime', 'pink', 'gray', 'light_gray', 'cyan',
  'purple', 'blue', 'brown', 'green', 'red', 'black']
const RELIQUARY_SHOTS = ['neutral', 'exorcism', 'blaze', 'ender', 'concussive', 'buster', 'seeker', 'sand', 'storm']
// The working Pedestal (a sword in one hits mobs for its owner; it fishes, shears and milks too). Display pedestals stay.
const RELIQUARY_PEDESTALS = EACH('reliquary', RELIQUARY_DYES.map(c => 'pedestals/' + c + '_pedestal'))
// The Hunter's Handgun with its parts, bullets and magazines
const RELIQUARY_GUN = EACH('reliquary', ['handgun', 'barrel_assembly', 'grip_assembly', 'hammer_assembly',
  'bullets/empty_bullet', 'magazines/empty_magazine'].concat(
  RELIQUARY_SHOTS.map(s => 'bullets/' + s + '_bullet'), RELIQUARY_SHOTS.map(s => 'magazines/' + s + '_magazine')))
// The Apothecary's potions: three ingredients and glowstone reach level V (Resistance V is no damage at all)
const RELIQUARY_POTIONS = EACH('reliquary', ['apothecary_mortar', 'apothecary_cauldron', 'empty_potion_vial',
  'potion_essence', 'potion', 'splash_potion', 'lingering_potion', 'tipped_arrow'])
// The Tome of Alkahestry's recipes (it duplicates items for redstone), all but the nether star's
const RELIQUARY_ALKAHESTRY = new RegExp('^reliquary:alkahestry/(charging/|drain/|crafting/(' + ['charcoal', 'clay',
  'copper_ingot', 'diamond', 'dirt', 'emerald', 'end_stone', 'flint', 'gold_ingot', 'gravel', 'gunpowder', 'iron_ingot',
  'lapis_lazuli', 'netherrack', 'obsidian', 'sand', 'sandstone', 'silver_ingot', 'soul_sand', 'steel_ingot',
  'tin_ingot'].join('|') + ')$)')
// Extra Utilities Reborn by item (owner request 2026-12-03, research/EXTRA_UTILITIES_TIERS.md). The mod opens at
// Tier 2 (was 7): building blocks, storage, trash cans and its spikes. What makes or uses power opens at Tier 3
// (EXU_POWER: one block makes 5 to 300 FE a tick), the netherite-class unstable tools at Tier 5 (EXU_UNSTABLE), and
// the items with a real power are named at Tiers 5 to 11. Its Enchanter and Resonator recipes are written into the
// machines, not recipe files, so no recipe lock reaches what they make: the Magical Apple is held by a use lock.
const EXU_POWER = EACH('extrautilitiesreborn', ['machine_block', 'survival_generator', 'furnace_generator',
  'culinary_generator', 'magma_generator', 'frosty_generator', 'death_generator', 'potion_generator',
  'overclocked_generator', 'pink_generator', 'ender_generator', 'disenchantment_generator', 'tnt_generator',
  'slimey_generator', 'redstone_generator', 'halitosis_generator', 'solar_panel', 'lunar_panel', 'resonator',
  'electrical_furnace', 'enchanter', 'wireless_fe_battery', 'speed_upgrade', 'enchanted_speed_upgrade',
  'super_speed_upgrade'])
const EXU_UNSTABLE = EACH('extrautilitiesreborn', ['unstable_ingot', 'unstable_nugget', 'destruction_pickaxe',
  'erosion_shovel', 'reversing_hoe', 'precision_shears', 'reinforced_glass_cutter'])
// A compat recipe in one mod that makes ANOTHER mod's sealed item (Ender IO's SAG mill and alloy smelter,
// Thermal's machines, Botania's elven trade). Their results are tags or secondary outputs, so KubeJS cannot
// see them (kubejsSeesIt: false) and an item lock misses them. Found in game by /bloodpool audit at Tier 5.
// Exact ids, keyed by the tier of the item they leak, so nothing is sealed that did not leak.
const COMPAT_LEAKS = {
  6: [
    'botania:elven_trade/dragonstone', 'botania:elven_trade/dreamwood_log',
    'botania:elven_trade/elementium', 'botania:elven_trade/pixie_dust',
    'enderio:smelting/ae2/blasting/sky_stone_block', 'enderio:smelting/ae2/decorative/smooth_quartz_block',
    'enderio:smelting/ae2/smelting/silicon_from_certus_quartz_dust', 'enderio:smelting/ae2/smelting/smooth_sky_stone_block',
    'enderio:smelting/alexscaves/furnace/cooked_dinosaur_chop_smelting', 'enderio:smelting/alexscaves/furnace/cooked_lanternfish_smelting',
    'enderio:smelting/alexscaves/furnace/cooked_mussel_smelting', 'enderio:smelting/alexscaves/furnace/cooked_radgill_smelting',
    'enderio:smelting/alexscaves/furnace/cooked_trilocaris_tail_smelting', 'enderio:smelting/alexscaves/furnace/cooked_tripodfish_smelting',
    'enderio:smelting/alexscaves/furnace/gelatin_blue_smelting', 'enderio:smelting/alexscaves/furnace/gelatin_green_smelting',
    'enderio:smelting/alexscaves/furnace/gelatin_pink_smelting', 'enderio:smelting/alexscaves/furnace/gelatin_red_smelting',
    'enderio:smelting/alexscaves/furnace/gelatin_yellow_smelting', 'enderio:smelting/alexscaves/furnace/guanostone_smelting',
    'enderio:smelting/alexscaves/furnace/pewen_sap_smelting', 'enderio:smelting/alexscaves/furnace/scrap_metal_smelting',
    'enderio:smelting/alexscaves/furnace/smooth_bone_smelting', 'enderio:smelting/alexscaves/furnace/smooth_coprolith_smelting',
    'enderio:smelting/alexscaves/furnace/smooth_limestone_smelting', 'enderio:smelting/bigreactors/smelting/cyanite_from_dust',
    'enderio:smelting/bigreactors/smelting/graphite_from_charcoal', 'enderio:smelting/bigreactors/smelting/graphite_from_coal',
    'enderio:smelting/bigreactors/smelting/graphite_from_coalblock', 'enderio:smelting/bigreactors/smelting/graphite_from_dust',
    'enderio:smelting/iceandfire/furnace/dread_stone_bricks_cracked', 'enderio:smelting/iceandfire/furnace/myrmex_desert_resin_glass',
    'enderio:smelting/iceandfire/furnace/myrmex_jungle_resin_glass', 'thermal:machine/pulverizer_cyanite_ingot_to_dust',
    'thermal:machine/pulverizer_graphite_ingot_to_dust'
  ],
  7: [
    'enderio:smelting/bluepower/furnace/basalt', 'enderio:smelting/bluepower/furnace/basalt_tile',
    'enderio:smelting/bluepower/furnace/basaltbrick_cracked', 'enderio:smelting/bluepower/furnace/marble_tile',
    'enderio:smelting/bluepower/furnace/tungsten_ingot', 'enderio:smelting/bluepower/furnace/tungsten_ingot_from_raw_tungsten',
    'enderio:smelting/bluepower/furnace/tungsten_ingot_from_tungsten_dust',
    'enderio:smelting/redstone_arsenal/smelting/flux_ingot_from_dust_smelting', 'thermal:compat/mekanism/press_mek_refined_obsidian_nugget_packing',
    'thermal:compat/mekanism/press_mek_refined_obsidian_unpacking', 'thermal:compat/redstone_arsenal/bottler_rsa_flux_gem',
    'thermal:compat/redstone_arsenal/press_rsa_flux_gem_packing', 'thermal:compat/redstone_arsenal/press_rsa_flux_gem_unpacking',
    'thermal:compat/redstone_arsenal/press_rsa_flux_ingot_to_gear', 'thermal:compat/redstone_arsenal/press_rsa_flux_metal_packing',
    'thermal:compat/redstone_arsenal/press_rsa_flux_metal_unpacking', 'thermal:compat/redstone_arsenal/pulverizer_rsa_flux_ingot_to_dust',
    'thermal:compat/redstone_arsenal/smelter_rsa_alloy_flux', 'thermal:compat/redstone_arsenal/smelter_rsa_flux_dust'
  ],
  8: [
    'enderio:smelting/createbigcannons/hardened_nitro', 'enderio:smelting/taiga/smelting/abyssum_dust',
    'enderio:smelting/taiga/smelting/abyssum_ore', 'enderio:smelting/taiga/smelting/adamant_dust',
    'enderio:smelting/taiga/smelting/astrium_dust', 'enderio:smelting/taiga/smelting/aurorium_dust',
    'enderio:smelting/taiga/smelting/aurorium_ore', 'enderio:smelting/taiga/smelting/basalt_dust',
    'enderio:smelting/taiga/smelting/deepslate_vibranium_ore', 'enderio:smelting/taiga/smelting/dilithium_dust',
    'enderio:smelting/taiga/smelting/duranite_dust', 'enderio:smelting/taiga/smelting/duranite_ore',
    'enderio:smelting/taiga/smelting/dyonite_dust', 'enderio:smelting/taiga/smelting/eezo_dust',
    'enderio:smelting/taiga/smelting/eezo_ore', 'enderio:smelting/taiga/smelting/fractum_dust',
    'enderio:smelting/taiga/smelting/ignitz_dust', 'enderio:smelting/taiga/smelting/imperomite_dust',
    'enderio:smelting/taiga/smelting/iox_dust', 'enderio:smelting/taiga/smelting/jauxum_dust',
    'enderio:smelting/taiga/smelting/jauxum_ore', 'enderio:smelting/taiga/smelting/karmesine_dust',
    'enderio:smelting/taiga/smelting/karmesine_ore', 'enderio:smelting/taiga/smelting/lumix_dust',
    'enderio:smelting/taiga/smelting/meteorite_cobble', 'enderio:smelting/taiga/smelting/meteorite_dust',
    'enderio:smelting/taiga/smelting/nihilite_dust', 'enderio:smelting/taiga/smelting/niob_dust',
    'enderio:smelting/taiga/smelting/nucleum_dust', 'enderio:smelting/taiga/smelting/obsidiorite_cobble',
    'enderio:smelting/taiga/smelting/obsidiorite_dust', 'enderio:smelting/taiga/smelting/osram_dust',
    'enderio:smelting/taiga/smelting/osram_ore', 'enderio:smelting/taiga/smelting/ovium_dust',
    'enderio:smelting/taiga/smelting/ovium_ore', 'enderio:smelting/taiga/smelting/palladium_dust',
    'enderio:smelting/taiga/smelting/palladium_ore', 'enderio:smelting/taiga/smelting/prometheum_dust',
    'enderio:smelting/taiga/smelting/prometheum_ore', 'enderio:smelting/taiga/smelting/proxii_dust',
    'enderio:smelting/taiga/smelting/seismum_dust', 'enderio:smelting/taiga/smelting/solarium_dust',
    'enderio:smelting/taiga/smelting/terrax_dust', 'enderio:smelting/taiga/smelting/tiberium_dust',
    'enderio:smelting/taiga/smelting/triberium_dust', 'enderio:smelting/taiga/smelting/tritonite_dust',
    'enderio:smelting/taiga/smelting/uru_dust', 'enderio:smelting/taiga/smelting/uru_ore',
    'enderio:smelting/taiga/smelting/valyrium_dust', 'enderio:smelting/taiga/smelting/valyrium_ore',
    'enderio:smelting/taiga/smelting/vibranium_dust', 'enderio:smelting/taiga/smelting/vibranium_ore',
    'enderio:smelting/taiga/smelting/violium_dust', 'enderio:smelting/taiga/smelting/yrdeen_dust',
    'thermal:compat/tconstruct/chiller_tconstruct_hepatizon_ingot', 'thermal:compat/tconstruct/chiller_tconstruct_manyullyn_ingot',
    'thermal:compat/tconstruct/chiller_tconstruct_queens_slime_ingot', 'thermal:compat/tconstruct/press_tconstruct_hepatizon_nugget_packing',
    'thermal:compat/tconstruct/press_tconstruct_hepatizon_nugget_unpacking', 'thermal:compat/tconstruct/press_tconstruct_hepatizon_packing',
    'thermal:compat/tconstruct/press_tconstruct_hepatizon_unpacking', 'thermal:compat/tconstruct/press_tconstruct_manyullyn_nugget_packing',
    'thermal:compat/tconstruct/press_tconstruct_manyullyn_nugget_unpacking', 'thermal:compat/tconstruct/press_tconstruct_manyullyn_packing',
    'thermal:compat/tconstruct/press_tconstruct_manyullyn_unpacking', 'thermal:compat/tconstruct/press_tconstruct_queens_slime_nugget_packing',
    'thermal:compat/tconstruct/press_tconstruct_queens_slime_nugget_unpacking', 'thermal:compat/tconstruct/press_tconstruct_queens_slime_packing',
    'thermal:compat/tconstruct/press_tconstruct_queens_slime_unpacking', 'thermal:compat/tconstruct/smelter_alloy_tconstruct_hepatizon_ingot',
    'thermal:compat/tconstruct/smelter_alloy_tconstruct_manyullyn_ingot', 'thermal:compat/tconstruct/smelter_alloy_tconstruct_queens_slime_ingot'
  ],
  9: [
    'enderio:alloy_smelting/end_steel_ingot', 'enderio:smelting/draconicevolution/components/draconium_ingot_from_dust',
    'enderio:smelting/draconicevolution/components/draconium_ingot_from_ore', 'enderio:soulbinding/powered_spawner'
  ],
  10: [
    'enderio:smelting/bigreactors/smelting/blutonium_from_dust', 'enderio:smelting/bigreactors/smelting/magentite_from_dust'
  ],
  11: [
    'enderio:smelting/draconicevolution/components/awakened_draconium_ingot_from_dust'
  ],
}
const COMPAT = t => new RegExp('^(' + COMPAT_LEAKS[t].join('|') + ')$')

const TIERS = [
  { tier: 1, name: 'A Trickle', drops: 20000, unlocks: {
      mods: ['create', 'mysticalagriculture'],
      items: [], tags: [],
      // Create Aquatic Ambitions crushing recipes whose SECONDARY outputs are Tier 1 Create items
      // (experience and copper nuggets). KubeJS never sees a secondary output, so the create namespace
      // lock misses them. Found in game by /bloodpool audit at Tier 0; the mod is one of the
      // "not on hand" mods the offline audit could not check (PROGRESSION_AUDIT.md).
      recipes: [
        'create_aquatic_ambitions:crushing/prismarine_bricks_to_lapis_and_copper',
        'create_aquatic_ambitions:crushing/nautilus_shards',
        'create_aquatic_ambitions:crushing/prismarine_to_lapis'] } },

  { tier: 2, name: 'A Puddle', drops: 60000, unlocks: {
      // Reliquary (was 6): its tools and conveniences open here, and its stronger items are named at Tiers 4 to 10
      // (owner decision 2026-12-02, research/RELIQUARY_TIERS.md)
      // Extra Utilities (was 7; its spikes and compressed cobblestone were here already, owner decision 2026-11-10):
      // its building blocks, storage and conveniences open here, and what it powers is named at Tiers 3 to 11
      // (owner request 2026-12-03, research/EXTRA_UTILITIES_TIERS.md)
      mods: ['botania', 'ars_nouveau', 'evilcraft', 'reliquary', 'extrautilitiesreborn'],
      items: ['hexerei:mixing_cauldron', 'hexerei:blood_bottle'],
      tags: [],
      recipes: [
        MA_ESSENCE('botania', ['manasteel_ingot', '[a-z_]+_mystical_flower']), MA_SEEDS(['manasteel', 'mystical_flower'])] } },

  { tier: 3, name: 'A Basin', drops: 120000, unlocks: {
      mods: ['immersiveengineering'],
      items: [
        'create:copper_casing', 'create:fluid_pipe', 'create:mechanical_pump', 'create:fluid_tank',
        'create:steam_engine', 'create:electron_tube', 'create:brass_casing', 'create:brass_hand',
        'create:crushing_wheel', 'create:spout', 'create:item_drain',
        'tconstruct:steel_ingot'].concat(
        // Extra Utilities' machines, generators (5 to 300 FE a tick from one block), panels and upgrades, with
        // Immersive Engineering's first power (2026-12-03)
        EXU_POWER),
      tags: ['forge:ingots/steel'],
      recipes: [
        TINKERS_MATERIALS(['steel']), TINKERS_CASTING(['steel']), TINKERS_MELTING(['steel']),
        MA_ESSENCE('immersiveengineering', ['hop_graphite_ingot']), MA_ESSENCE('common', ['steel_ingot', 'aluminum_ingot']),
        MA_SEEDS(['steel', 'aluminum', 'hop_graphite'])] } },

  { tier: 4, name: 'A Font', drops: 200000, unlocks: {
      // Tinker's Rapier moved to Tier 8 (owner decision 2026-11-26, research/GEAR_BALANCE.md)
      mods: ['mekanism', 'mekanismgenerators'],
      items: [
        // The Aether's gravitite (diamond, with set powers) and Deeper and Darker's resonarium tools, with Twilight's steeleaf
        // (owner decisions 2026-11-22, research/AETHER_DEEPERDARKER.md). Looted copies are held by WEAR_LOCKS and WIELD_LOCKS.
        'aether:enchanted_gravitite', 'aether:gravitite_helmet', 'aether:gravitite_chestplate', 'aether:gravitite_leggings',
        'aether:gravitite_boots', 'aether:gravitite_gloves', 'aether:gravitite_sword', 'aether:gravitite_pickaxe',
        'aether:gravitite_axe', 'aether:gravitite_shovel', 'aether:gravitite_hoe',
        'deeperdarker:resonarium_sword', 'deeperdarker:resonarium_pickaxe', 'deeperdarker:resonarium_axe',
        'deeperdarker:resonarium_shovel', 'deeperdarker:resonarium_hoe',
        'create:precision_mechanism', 'create:mechanical_crafter', 'create:deployer',
        'create:mechanical_arm', 'create:rotation_speed_controller',
        'twilightforest:steeleaf_ingot', 'twilightforest:steeleaf_block',
        'twilightforest:steeleaf_helmet', 'twilightforest:steeleaf_chestplate',
        'twilightforest:steeleaf_leggings', 'twilightforest:steeleaf_boots',
        'twilightforest:steeleaf_sword', 'twilightforest:steeleaf_pickaxe',
        'twilightforest:steeleaf_axe', 'twilightforest:steeleaf_shovel', 'twilightforest:steeleaf_hoe',
        // Reliquary: no fall damage (like the gravitite set) and fire immunity, both paid in hunger; and the working
        // Pedestal, which hits mobs for its owner like a Deployer (owner decision 2026-12-02)
        'reliquary:angelic_feather', 'reliquary:infernal_claws'].concat(RELIQUARY_PEDESTALS,
        // Extra Utilities' Mechanical User (places blocks or drops items), with the Deployer (2026-12-03)
        ['extrautilitiesreborn:mechanical_user']),
      tags: [],
      recipes: [
        TINKERS_MATERIALS(['osmium', 'steeleaf']), TINKERS_CASTING(['osmium', 'steeleaf']),
        TINKERS_MELTING(['osmium', 'steeleaf', 'refined_glowstone']),
        TINKERS_CASTING(['refined_glowstone']), 'tconstruct:compat/refined_glowstone_ingot',   // its result is a tag (audit)
        MA_ESSENCE('mekanism', ['osmium_ingot', 'refined_glowstone_ingot', 'fluorite']), MA_ESSENCE('twilightforest', ['steeleaf_ingot']),
        MA_SEEDS(['osmium', 'refined_glowstone', 'fluorite', 'steeleaf'])] } },

  { tier: 5, name: 'A Spring', drops: 320000, unlocks: {
      mods: ['thermal', 'enderio'],
      items: [
        // The Aether's zanite sword (its damage climbs from 6 to 13 as it wears, past netherite) and netherite gloves
        // (owner decisions 2026-11-22).
        'aether:zanite_sword', 'aether:netherite_gloves',
        'tconstruct:cobalt_ingot', 'tconstruct:raw_cobalt', 'tconstruct:raw_cobalt_block', 'tconstruct:cobalt_block',
        'tconstruct:nether_grout', 'tconstruct:scorched_brick', 'tconstruct:foundry_controller',
        'tconstruct:scorched_alloyer', 'tconstruct:scorched_fuel_gauge', 'tconstruct:scorched_ingot_gauge',
        'mekanism:purification_chamber', 'mekanism:advanced_control_circuit',
        'mekanism:chemical_injection_chamber', 'mekanism:electrolytic_separator',
        'mysticalagriculture:infusion_altar', 'mysticalagriculture:infusion_pedestal',
        'mysticalagriculture:soulium_ingot', 'mysticalagriculture:soulium_seed_base',
        'mysticalagriculture:soul_jar', 'mysticalagriculture:soulium_dagger',
        'twilightforest:knightmetal_ingot', 'twilightforest:armor_shard_cluster', 'twilightforest:knightmetal_block',
        'twilightforest:knightmetal_helmet', 'twilightforest:knightmetal_chestplate',
        'twilightforest:knightmetal_leggings', 'twilightforest:knightmetal_boots',
        'twilightforest:knightmetal_sword', 'twilightforest:knightmetal_axe', 'twilightforest:knightmetal_pickaxe',
        'twilightforest:knightmetal_ring', 'twilightforest:knightmetal_shield', 'twilightforest:block_and_chain',
        // Netherite (owner decision). Crafting only, like every lock: debris can be mined and looted netherite keeps
        // working. Mystical Agriculture's and AgriCraft's netherite crops stay at Tier 8.
        'minecraft:netherite_scrap', 'minecraft:netherite_ingot', 'minecraft:netherite_block',
        'minecraft:netherite_sword', 'minecraft:netherite_pickaxe', 'minecraft:netherite_axe', 'minecraft:netherite_shovel',
        'minecraft:netherite_hoe', 'minecraft:netherite_helmet', 'minecraft:netherite_chestplate',
        'minecraft:netherite_leggings', 'minecraft:netherite_boots',
        'tconstruct:netherite_nugget', 'tconstruct:debris_nugget', 'tconstruct:netherite_item_frame',
        'mekanism:dust_netherite', 'mekanism:dirty_netherite_scrap',
        'createdeco:netherite_nugget', 'createdeco:netherite_sheet', 'createdeco:netherite_coin', 'createdeco:netherite_coinstack',
        'bygonenether:netherite_scrap_nugget', 'bygonenether:netherite_scrap_ingot',
        'create:netherite_backtank', 'create:netherite_diving_helmet', 'create:netherite_diving_boots',
        'farmersdelight:netherite_knife', 'supplementaries:netherite_door', 'supplementaries:netherite_trapdoor',
        // The Potato Press (startup_scripts/potato_press.js): the Blood God's gift at the reveal (REVEAL_TIER)
        'kubejs:potato_press',
        // Gear check, owner decisions 2026-11-26 (research/GEAR_BALANCE.md): Ars Nouveau's enchanter's sword has
        // netherite's numbers (was Tier 2); Twilight's giant sword and pickaxe (6 a second, was 8) and arctic armour
        // (16 / 8, below yeti and fiery, was 7) fit here.
        'ars_nouveau:enchanters_sword', 'twilightforest:giant_sword', 'twilightforest:giant_pickaxe',
        'twilightforest:arctic_fur', 'twilightforest:arctic_helmet', 'twilightforest:arctic_chestplate',
        'twilightforest:arctic_leggings', 'twilightforest:arctic_boots'].concat(
        // Mystical Agriculture's Inferium gear (was 1): an 8-damage sword like netherite's, armour between diamond and
        // netherite (owner decision 2026-11-29; MA_GEAR)
        MA_GEAR('inferium'),
        // Reliquary's Infernal Chalice: lava immunity, like the netherite diving set, and 500 buckets of lava carried
        // (owner decision 2026-12-02)
        ['reliquary:infernal_chalice'],
        // Extra Utilities (2026-12-03): its unstable tools (netherite's mining level, speed 10 to netherite's 9, three
        // times its durability, 4 to 5 damage) and the Advanced Chicken Wing Ring (no fall damage, was 7: the Angelic
        // Feather does the same at Tier 4 for hunger, this one for a nether star)
        EXU_UNSTABLE, ['extrautilitiesreborn:advanced_chicken_wing_ring']),
      tags: [],
      recipes: [
        // Tinkers' nahuatl (the best handle, +25%; an all-nahuatl sword equals netherite), owner decision 2026-11-26
        TINKERS_MATERIALS(['nahuatl']), /^tconstruct:tables\/recycling\/twilightforest\/arctic_/,
        MA_GEAR_RECIPES('inferium'),
        // Netherite's other routes: results that are tags or secondary outputs, or that make ancient debris itself
        TINKERS_CASTING(['netherite']), TINKERS_MELTING(['netherite', 'molten_debris']), /^tconstruct:smeltery\/alloys\/molten_netherite$/,
        /^tconstruct:tools\/modifiers\/(salvage\/)?upgrade\/netherite$/,
        /^mekanism:processing\/netherite\//, /^immersiveengineering:.*(netherite|ancient_debris)/, 'botania:orechid_ignem/ancient_debris',
        /^bygonenether:(crushing\/withered_|splashing\/crushed_withered_debris|(mixing|pressing)\/netherite_scrap_ingot)/,
        TINKERS_MATERIALS(['cobalt', 'scorched_stone', 'knightmetal', 'knightly']), TINKERS_CASTING(['cobalt', 'knightmetal']),
        // the audit found these routes, whose results are tags the item locks can't see: Thermal's alloys made in the
        // Tinkers smeltery, and Immersive Engineering's cobalt (crusher, arc furnace, press, hammer)
        TINKERS_CASTING(['enderium', 'lumium', 'signalum']), /^tconstruct:smeltery\/alloys\/molten_(enderium|lumium|signalum)$/,
        /^immersiveengineering:.*cobalt/,
        TINKERS_MELTING(['cobalt', 'knightmetal', 'enderium', 'lumium', 'signalum']),
        'tconstruct:common/materials/cobalt_ingot_blasting', 'tconstruct:common/materials/cobalt_nugget_blasting',
        /^mysticalagriculture:essence\/(enderio|thermal)\//,
        MA_ESSENCE('tconstruct', ['cobalt_ingot']), MA_ESSENCE('twilightforest', ['knightmetal_ingot']),
        MA_ESSENCE('common', ['tin_ingot', 'lead_ingot', 'nickel_ingot', 'silver_ingot', 'bronze_ingot', 'brass_ingot', 'invar_ingot',
          'constantan_ingot', 'electrum_ingot', 'zinc_ingot', 'tungsten_ingot', 'graphite_ingot', 'silicon']),
        MA_ESSENCE('gems', ['ruby', 'sapphire', 'peridot', 'apatite']),
        MA_SEEDS(['cobalt', 'knightmetal', 'dark_steel', 'grains_of_infinity', 'soularium', 'conductive_alloy', 'copper_alloy',
          'energetic_alloy', 'pulsating_alloy', 'redstone_alloy', 'vibrant_alloy', 'enderium', 'lumium', 'signalum',
          'basalz', 'blitz', 'blizz', 'tin', 'lead', 'nickel', 'silver', 'bronze', 'brass', 'invar', 'constantan', 'electrum',
          'zinc', 'tungsten', 'graphite', 'silicon', 'ruby', 'sapphire', 'peridot', 'apatite'])] } },

  { tier: 6, name: 'A Stream', drops: 480000, unlocks: {
      mods: ['ae2', 'ae2additions', 'ae2wtlib', 'ae2insertexportcard', 'appliedcooking', 'appbot',
             'appmek', 'createappliedkinetics', 'bigreactors', 'alexscaves', 'iceandfire'],
      items: [
        // Botania's terra blade (8 plus an 8 beam, was 9) with terrasteel (owner decision 2026-11-26)
        'botania:terra_sword',
        'botania:terra_plate', 'botania:terrasteel_ingot', 'botania:alfheim_portal',
        'botania:natura_pylon', 'botania:mana_pylon', 'botania:dreamwood_log',
        'botania:elementium_ingot', 'botania:pixie_dust', 'botania:dragonstone',
        'botania:alchemy_catalyst', 'botania:conjuration_catalyst',
        'mekanism:alloy_reinforced', 'mekanism:elite_control_circuit',
        'mysticalagriculture:supremium_essence', 'mysticalagriculture:supremium_ingot',
        'mysticalagriculture:supremium_gemstone', 'mysticalagriculture:master_infusion_crystal',
        'hexerei:willow_broom', 'hexerei:witch_hazel_broom',
        'twilightforest:fiery_ingot', 'twilightforest:fiery_block',
        'twilightforest:fiery_helmet', 'twilightforest:fiery_chestplate', 'twilightforest:fiery_leggings',
        'twilightforest:fiery_boots', 'twilightforest:fiery_sword', 'twilightforest:fiery_pickaxe',
        'twilightforest:yeti_helmet', 'twilightforest:yeti_chestplate', 'twilightforest:yeti_leggings', 'twilightforest:yeti_boots'].concat(
        // Mystical Agriculture's Prudentium gear (was 1): a 10-damage sword, armour like fiery's (owner decision 2026-11-29)
        MA_GEAR('prudentium'),
        // Reliquary's Tier 6, where the whole mod was until 2026-12-02: flight (the Rending Gale, with Hexerei's brooms),
        // pocket totems (Phoenix Down, Angelheart Vial), the Witherless Rose, the mob-repelling Interdiction Torch, Mob
        // Charms (a monster type never targets the holder), the Rod of Lyssa (steals from players) and the grenade
        EACH('reliquary', ['rending_gale', 'phoenix_down', 'angelheart_vial', 'witherless_rose', 'interdiction_torch',
          'mob_charm', 'mob_charm_belt', 'mob_charm_fragment', 'rod_of_lyssa', 'holy_hand_grenade']),
        // Extra Utilities' Golden Bag of Holding (54 stacks carried), held here above the mod's Tier 2 (owner decision
        // 2026-12-03). Its recipe only: a bag someone already has still opens.
        ['extrautilitiesreborn:golden_bag_of_holding']),
      tags: [],
      recipes: [
        TINKERS_MATERIALS(['electrum', 'invar', 'constantan', 'silver', 'lead', 'pewter', 'aluminum', 'fiery']),
        TINKERS_MELTING(['electrum', 'invar', 'constantan', 'silver', 'lead', 'pewter', 'aluminum', 'fiery', 'uranium']),
        /^tconstruct:tables\/recycling\/twilightforest\/yeti_/,
        /^tconstruct:smeltery\/casting\/fiery\//,                         // fiery ingots and blocks (a tag result; audit)
        /^mysticalagriculture:essence\/(appliedenergistics2|extremereactors2)\//,
        MA_ESSENCE('botania', ['terrasteel_ingot', 'elementium_ingot']), MA_ESSENCE('common', ['uranium_ingot']),
        MA_ESSENCE('twilightforest', ['fiery_ingot']),
        MA_SEEDS(['certus_quartz', 'fluix', 'sky_stone', 'terrasteel', 'elementium', 'yellorium', 'cyanite', 'uranium', 'uraninite', 'fiery_ingot']),
        MA_GEAR_RECIPES('prudentium'),
        // Reliquary's Mob Charm is its own recipe type, and its fragments carry data (their spawn egg recipe: Tier 9)
        'reliquary:mob_charm', /^reliquary:mob_charm_fragments\//,
        COMPAT(6)] } },

  { tier: 7, name: 'A River', drops: 700000, unlocks: {
      // (Extra Utilities moved to Tier 2, 2026-12-03)
      mods: ['rftoolsbase', 'rftoolsutility', 'rftoolsbuilder', 'powersuits', 'numina',
             'redstone_arsenal', 'bluepower'],
      items: [
        // Deeper and Darker's warden gear (24 armour, 16 toughness, a 9-damage sword), between fiery (Tier 6) and refined
        // obsidian (Tier 8); the echo shard and copying the template with it (owner decisions 2026-11-22).
        'deeperdarker:warden_helmet', 'deeperdarker:warden_chestplate', 'deeperdarker:warden_leggings', 'deeperdarker:warden_boots',
        'deeperdarker:warden_sword', 'deeperdarker:warden_pickaxe', 'deeperdarker:warden_axe', 'deeperdarker:warden_shovel',
        'deeperdarker:warden_hoe', 'deeperdarker:reinforced_echo_shard', 'deeperdarker:warden_upgrade_smithing_template',
        // Deeper and Darker's resonarium armour (was 6): a full set takes no damage from ordinary hits while its durability
        // lasts. Ice and Fire's sea serpent armour (was 6): Strength IV in rain or water. Owner decisions 2026-11-26.
        'deeperdarker:resonarium_helmet', 'deeperdarker:resonarium_chestplate', 'deeperdarker:resonarium_leggings',
        'deeperdarker:resonarium_boots'].concat(SETS('iceandfire', SEA_SERPENTS), [
        'create:sturdy_sheet', 'create:railway_casing', 'create:track', 'create:track_station',
        'create:controls', 'create:packager', 'create:stock_ticker', 'create:package_frogport',
        'create:item_vault', 'create:mechanical_roller',
        'mekanism:ingot_refined_obsidian', 'mekanism:alloy_atomic', 'mekanism:ultimate_control_circuit',
        'mekanism:chemical_dissolution_chamber', 'mekanism:chemical_washer',
        'mekanism:chemical_crystallizer', 'mekanism:teleportation_core', 'mekanism:chemical_infuser',
        'thermal:upgrade_augment_1', 'thermal:upgrade_augment_2', 'thermal:upgrade_augment_3',
        'bigreactors:reinforced_reactorcasing', 'bigreactors:reinforced_turbinecasing',
        'twilightforest:carminite', 'twilightforest:carminite_block', 'twilightforest:carminite_reactor',
        'twilightforest:carminite_builder',
        // (Twilight's arctic armour moved to Tier 5, 2026-11-26)
        'twilightforest:charm_of_keeping_3',
        // Extra Utilities' Healing Axe (carried, it gives a point of hunger back every second; a hit heals its target
        // by 4) stays here, with Powersuits' auto-feeder, and the Fire Axe is made from one. Its Mechanical Miner (breaks
        // the block in front of it, about one every 5 seconds) stays with its tree node, Automated Mining (2026-12-03)
        'extrautilitiesreborn:healing_axe', 'extrautilitiesreborn:fire_axe', 'extrautilitiesreborn:mechanical_miner',
        'twilightforest:twilight_scepter', 'twilightforest:zombie_scepter',
        'twilightforest:lifedrain_scepter', 'twilightforest:fortification_scepter'],
        // Mystical Agriculture's Tertium gear (was 1): a 13-damage sword, armour like warden's (owner decision 2026-11-29)
        MA_GEAR('tertium')),
      tags: [],
      recipes: [
        TINKERS_MELTING(['refined_obsidian']),
        TINKERS_CASTING(['refined_obsidian']), 'tconstruct:compat/refined_obsidian_ingot', 'tconstruct:smeltery/alloys/molten_refined_obsidian',
        /^mysticalagriculture:essence\/redstone_arsenal\//, MA_ESSENCE('mekanism', ['refined_obsidian_ingot']),
        MA_SEEDS(['flux_infused_ingot', 'flux_infused_gem', 'refined_obsidian']),
        MA_GEAR_RECIPES('tertium'),
        COMPAT(7)] } },

  { tier: 8, name: 'A Flood', drops: 1000000, unlocks: {
      // Tinker's Rapier (was 4): two full heads and two full handles, so far above a sword of the same materials
      // (owner decision 2026-11-26)
      mods: ['taiga', 'tcintegrations', 'createbigcannons', 'mekanismtools', 'mekanism_weaponry',
             'advanced_ae', 'create_sabers', 'tinker_rapier'],
      items: [
        // Ice and Fire (Tier 6 by namespace): the dread knight sword (17 a hit, dungeon loot), the dread queen's, the ghost
        // sword (22 a second plus spectral swords) and dragonbone arrows (30 a shot), owner decisions 2026-11-26
        'iceandfire:dread_knight_sword', 'iceandfire:dread_queen_sword', 'iceandfire:ghost_sword', 'iceandfire:dragonbone_arrow',
        'tconstruct:manyullyn_ingot', 'tconstruct:manyullyn_block', 'tconstruct:manyullyn_nugget',
        'tconstruct:hepatizon_ingot', 'tconstruct:hepatizon_block', 'tconstruct:hepatizon_nugget',
        'tconstruct:queens_slime_ingot', 'tconstruct:queens_slime_block', 'tconstruct:queens_slime_nugget',
        'tconstruct:cinderslime_ingot', 'tconstruct:cinderslime_block', 'tconstruct:cinderslime_nugget',
        'hexerei:mahogany_broom', 'hexerei:broom_netherite_tip',
        'alexsmobs:tarantula_hawk_elytra',
        // (Twilight's giant sword and pickaxe moved to Tier 5, 2026-11-26)
        'kubejs:potato_oven'].concat(   // Enchanted Baked Potatoes, for Tiers 9-12 (startup_scripts/potato_press.js)
        // Mystical Agriculture's Imperium gear (was 1): a 17-damage sword like the dread knight's, armour between warden
        // and refined obsidian (owner decision 2026-11-29)
        MA_GEAR('imperium'),
        // Reliquary (was 6, owner decision 2026-12-02): the Hunter's Handgun (4 shots a second, 23 to 45 damage a second
        // at range), Magicbane (5 damage plus 1 for every enchantment level, about 27 fully enchanted) and the Tome of
        // Alkahestry (a diamond for 64 redstone; Mystical Agriculture's diamond seeds are here too)
        RELIQUARY_GUN, ['reliquary:magicbane', 'reliquary:alkahestry_tome'],
        // Extra Utilities' Magical Apple (2026-12-03): Resistance III for 45 seconds (diamond armour then takes 9.6 of a
        // 40 hit, to Imperium's 10.3 here), 6 more hearts for 22 seconds. Its Enchanter makes it (Tier 3) with no
        // recipe file, so this entry only gives its use lock a tier: it can be made and crafted with, not eaten.
        ['extrautilitiesreborn:magical_apple']),
      tags: [],
      recipes: [
        TINKERS_MATERIALS(['manyullyn', 'hepatizon', 'queens_slime', 'cinderslime', 'necronium', 'blazing_bone', 'blazewood',
          'ancient', 'enderslime', 'ichor']),
        TINKERS_CASTING(['manyullyn', 'hepatizon', 'queens_slime', 'cinderslime']),
        TINKERS_MELTING(['manyullyn', 'hepatizon', 'queens_slime', 'cinderslime']),
        /^immersiveengineering:.*(manyullyn|hepatizon|queens_slime|cinderslime)/,   // IE's arc furnace and alloy kiln (audit)
        'agricraft:diamond', 'agricraft:emerald', 'agricraft:netherite_scrap',
        MA_ESSENCE('tconstruct', ['manyullyn_ingot', 'hepatizon_ingot', 'queens_slime_ingot']),
        MA_ESSENCE('minecraft', ['netherite_ingot']),
        MA_SEEDS(['manyullyn', 'hepatizon', 'queens_slime', 'netherite', 'diamond', 'emerald']),
        MA_GEAR_RECIPES('imperium'),
        // Reliquary: bullets and magazines (the potion ones are its own recipe type), and the Tome's recipes, which
        // make ordinary items (the nether star's waits for Tier 9)
        /^reliquary:(bullets|magazines)\//, RELIQUARY_ALKAHESTRY,
        COMPAT(8)] } },

  { tier: 9, name: 'A Tide', drops: 1400000, unlocks: {
      mods: ['draconicevolution'],
      items: [
        // Deeper and Darker's sonorous staff: up to 50 armour-ignoring damage after a 6-second charge, with dragonsteel
        // (owner decisions 2026-11-22).
        'deeperdarker:sonorous_staff',
        // Extra Utilities' Kikoku (14 at 3.2 a second, unbreakable) and Etheric Sword (no swing cooldown), held here
        // above the mod's own tier (owner decisions 2026-11-26)
        'extrautilitiesreborn:kikoku', 'extrautilitiesreborn:etheric_sword',
        'minecraft:ender_eye',
        // (Botania's terra blade moved to Tier 6, 2026-11-26)
        'botania:gaia_pylon', 'botania:gaia_ingot', 'botania:flight_tiara',
        'enderio:octadic_capacitor', 'enderio:soul_binder', 'enderio:powered_spawner', 'enderio:end_steel_ingot',
        'iceandfire:dragonforge_fire_core_disabled', 'iceandfire:dragonforge_ice_core_disabled',
        'iceandfire:dragonforge_lightning_core_disabled',
        'iceandfire:dragonsteel_fire_ingot', 'iceandfire:dragonsteel_ice_ingot', 'iceandfire:dragonsteel_lightning_ingot',
        'alexscaves:quarry', 'alexscaves:conversion_crucible', 'alexscaves:extinction_spear',
        'mekanism:boiler_casing', 'mekanismgenerators:turbine_casing'].concat(
        // Mystical Agriculture's Supremium gear (was 6, with its ingots, which stay there): a 24-damage unbreakable sword
        // like dragonsteel's, refined obsidian's armour, and the only gear the Flight augment fits (owner decision 2026-11-29)
        MA_GEAR('supremium'),
        // Reliquary (was 6, owner decision 2026-12-02): the Twilight Cloak (no monster targets its holder in the dark,
        // which is all of the Otherside), and the four that need an Eye of Ender, sealed here already
        EACH('reliquary', ['twilight_cloak', 'ender_staff', 'salamander_eye', 'pyromancer_staff', 'serpent_staff']),
        // Extra Utilities (2026-12-03): the Netherstar Generator (100,000 FE a tick, 240 million FE from one nether
        // star; the Tome of Alkahestry's star recipe is here too), and the Ender Core and Ender Thermic Pump, which
        // need an Eye of Ender and so were sealed here already
        EACH('extrautilitiesreborn', ['netherstar_generator', 'ender_core', 'ender_thermic_pump']),
        // EvilCraft's Spirit Reanimator (was 2, owner decision 2026-12-03): it turns a spirit caught in a Box of Eternal
        // Closure into its mob's spawn egg, so it waits here with Reliquary's eggs and the Powered Spawner. Placing and
        // opening one wait too (PLACE_LOCKS, OPEN_LOCKS). spirit_ban.js keeps bosses, the Wither and evokers out of boxes.
        ['evilcraft:spirit_reanimator']),
      tags: [],
      recipes: [
        TINKERS_MATERIALS(['dragon_scale']),
        /^tcintegrations:tools\/materials\/((casting|melting|composite)\/)?dragonsteel_(fire|ice|lightning)(\/|$)/,
        /^tcintegrations:smeltery\/(melting|casting)\/metal\/dragonsteel_(fire|ice|lightning)\//,
        // TAIGA's alloys 14-27, and (2026-11-26) those that need an End ore (03 fractum, 04 violium, 05 proxii, 08
        // imperomite, 13 astrium: abyssum, aurorium, palladium) or a Tier 9 alloy (09 solarium, 10 adamant, 11 nihilite)
        /^taiga:alloy\/(0[34589]|1[013]|1[4-9]|2[0-7])_/,
        'iceandfire:dragonforge/dragonsteel_fire_ingot', 'iceandfire:dragonforge/dragonsteel_ice_ingot',
        'iceandfire:dragonforge/dragonsteel_lightning_ingot',
        /^mysticalagriculture:essence\/draconicevolution\//, MA_ESSENCE('enderio', ['end_steel_ingot']),
        MA_SEEDS(['draconium', 'end_steel']),
        MA_GEAR_RECIPES('supremium'),
        'reliquary:alkahestry/crafting/nether_star',   // the Tome of Alkahestry: a nether star for 256 redstone
        // Nine Mob Charm fragments make that monster's spawn egg, and an egg changes what a spawner makes. It waits
        // here with the Powered Spawner, not at Tier 6 with the charms (owner decision 2026-12-03)
        'reliquary:uncrafting/spawn_egg',
        COMPAT(9)] } },

  { tier: 10, name: 'A Sea', drops: 1900000, unlocks: {
      mods: ['rftoolsdim'],
      items: [
        'mekanismgenerators:fission_reactor_casing', 'mekanismgenerators:fission_fuel_assembly',
        'mekanismgenerators:control_rod_assembly',
        'mekanism:pellet_polonium', 'mekanism:pellet_plutonium', 'mekanism:module_base',
        'mekanism:mekasuit_bodyarmor', 'mekanism:meka_tool', 'mekanism:basic_induction_cell',
        'mekanism:qio_drive_array', 'mekanism:qio_dashboard', 'mekanism:qio_drive_base',
        'mekanism:isotopic_centrifuge', 'mekanism:solar_neutron_activator', 'mekanism:thermal_evaporation_controller',
        'draconicevolution:wyvern_core', 'draconicevolution:wyvern_crafting_injector',
        'draconicevolution:energy_core', 'draconicevolution:wyvern_energy_core', 'draconicevolution:module_core',
        'bigreactors:reprocessorcasing', 'bigreactors:blutonium_ingot', 'bigreactors:ludicrite_ingot',
        'bigreactors:ridiculite_ingot', 'bigreactors:inanite_ingot', 'bigreactors:magentite_ingot',
        'ae2:cell_component_64k', 'ae2:cell_component_256k', 'ae2:singularity', 'ae2:quantum_ring',
        'ae2:quantum_link', 'ae2:spatial_io_port', 'ae2:me_p2p_tunnel', 'ae2:spatial_cell_component_2'].concat(
        // Reliquary's Apothecary potions (was 6, owner decision 2026-12-02): Resistance V, no damage at all, sits with
        // the MekaSuit
        RELIQUARY_POTIONS),
      // Extreme Reactors' Reprocessor recipes for the four ingots above: the output filter can't read that machine's
      // results, so they stayed once the mod opened at Tier 6 (found by /bloodpool audit at Tier 6, 2026-12-04). The
      // Reprocessor's casing is sealed here too, so only one kept from Part I could have run them.
      tags: [], recipes: ['reliquary:tipped_arrow', COMPAT(10),
        /^bigreactors:reprocessor\/(cyanite_to_blutonium|blutonium_to_ludicrite|ludicrite_to_ridiculite|ridiculite_to_inanite)$/] } },

  { tier: 11, name: 'An Ocean', drops: 2400000, unlocks: {
      mods: [],
      items: [
        'mekanism:pellet_antimatter', 'mekanism:sps_casing', 'mekanism:sps_port',
        'mekanism:supercharged_coil', 'mekanism:antiprotonic_nucleosynthesizer',
        'mekanismgenerators:fusion_reactor_controller', 'mekanismgenerators:fusion_reactor_frame',
        'draconicevolution:awakened_draconium_ingot', 'draconicevolution:awakened_core',
        'draconicevolution:awakened_crafting_injector', 'draconicevolution:draconic_energy_core',
        'draconicevolution:chaotic_core', 'draconicevolution:chaotic_crafting_injector',
        'draconicevolution:chaos_shard', 'draconicevolution:large_chaos_frag', 'draconicevolution:medium_chaos_frag',
        'advanced_ae:quantum_alloy', 'advanced_ae:shattered_singularity',
        'advanced_ae:quantum_processor', 'advanced_ae:quantum_core', 'advanced_ae:quantum_unit',
        'mysticalagriculture:awakening_altar', 'mysticalagriculture:awakening_pedestal',
        'mysticalagriculture:essence_vessel', 'mysticalagriculture:awakened_supremium_essence',
        'mysticalagriculture:awakened_supremium_ingot',
        'evilcraft:garmonbozia', 'evilcraft:sanguinary_environmental_accumulator', 'evilcraft:mace_of_destruction',
        'numina:battery_ultimate', 'numina:component_ion_thruster',
        'extrautilitiesreborn:ender_quarry', 'extrautilitiesreborn:rainbow_generator',
        'alexsmobs:dimensional_carver', 'alexscaves:tremorzilla_egg', 'alexscaves:nuclear_bomb'].concat(
        // Mystical Agriculture's Awakened Supremium gear, with its ingots (a 29-damage sword), named so its locks hold
        // (owner decision 2026-11-29)
        MA_GEAR('awakened_supremium')),
      tags: [],
      recipes: [/^mekanism:nucleosynthesizing\//, MA_GEAR_RECIPES('awakened_supremium'), COMPAT(11)] } },

  // Tier 12 unlocks no recipes. It's the last seal, and it begins the final act (STORY.md, Act V).
  { tier: 12, name: 'Full Measure', drops: 4400000, unlocks: { mods: [], items: [], tags: [], recipes: [] } },
]
// Dimensions (part2/dimension_gates.js): the Nether opens at this tier, the End at this one.
const NETHER_TIER = 3
const END_TIER = 9
const DROPS_PER_TROLL_POINT = 1        // each Troll Log point
const DROPS_PER_COIN = 1000            // each donated Hush Coin
// The Potato Tithe: /bloodpool tithe. POTATOES_PER_DROP potatoes make one Drop (4 = 4,000 potatoes per 1,000 Drops).
const POTATOES_PER_DROP = 4
const POTATO_DROPS_CAP_PER_DAY = 30000  // most Drops the WHOLE SERVER can tithe in a day; 0 = no cap
const POTATO_DROPS_CAP_PER_PLAYER = 0   // and per player per day; 0 = off (turn on if the server cap becomes a race)
const TITHE_ZONE = 'America/Chicago'    // the tithe day starts at TITHE_RESET_HOUR in this time zone
const TITHE_RESET_HOUR = 4
const POTATO_WORTH = {                  // what the tithe and the war chest accept, in potatoes. The crates are 3x3 = 9.
  'minecraft:potato': 1,
  'quark:potato_crate': 9,
  'farmersdelight:potato_crate': 9,
  'thermal:potato_block': 9,
  'kubejs:enchanted_potato': 160,          // the Potato Press (startup_scripts/potato_press.js)
  'kubejs:enchanted_baked_potato': 25600,  // the Potato Oven: 160 Enchanted Potatoes
}
// Potatoes pay only part of each tier (owner decision, 2026-11-15). The tithe fills only the tier after the open one,
// and only until potatoes have paid this share of that tier's Drops (its threshold minus the last one's). The rest
// has to be blood: the Troll Log, donated Hush Coins, bosses. Blood tops the tier up past the share; potatoes never
// fill a tier past its threshold, and a full tier waits for its seal to break before the tithe takes more.
const POTATO_SHARE = { 1: 1, 2: 1, 3: 1, 4: 0.75, 5: 0.75, 6: 0.75, 7: 0.5, 8: 0.5, 9: 0.5, 10: 0.25, 11: 0.25, 12: 0.25 }

// --- The price revealed (owner decision, 2026-11-15; STORY.md) ---
// When the Pool opens REVEAL_TIER, the Blood God reveals that the Potato War was never about potatoes: every potato is
// power, and that power is all that holds the Ministry back. From then on the Potato War's numbers count in UNITS:
// the ranks, upgrade-tree nodes and tithe of Tiers 6-8 in Enchanted Potatoes, of Tiers 9-12 in Enchanted Baked
// Potatoes. The numbers themselves don't change. Before the reveal everything counts in potatoes; nothing priced in
// a unit can be bought before it anyway (ranks wait for the Pool, nodes need their tier).
const REVEAL_TIER = 5
const UNITS = [                          // from: the first tier priced in it. worth: in potatoes (POTATO_WORTH)
  { from: 6, item: 'kubejs:enchanted_potato', worth: 160, one: 'Enchanted Potato', many: 'Enchanted Potatoes' },
  { from: 9, item: 'kubejs:enchanted_baked_potato', worth: 25600, one: 'Enchanted Baked Potato', many: 'Enchanted Baked Potatoes' },
]
const POTATO_UNIT = { from: 0, item: 'minecraft:potato', worth: 1, one: 'potato', many: 'potatoes' }
const REVEAL_STAGE = 'potato_war_revealed'  // every player gets it once the price is revealed (the quest book's late nodes wait for it)
const OVEN_TIER = 8                         // the Potato Oven's tier (TIERS), announced when it opens
const REVEAL_TITLE = { title: 'IT WAS NEVER POTATOES', subtitle: 'The price is revealed' }
const REVEAL_LINES = [
  'You fed me potatoes. Did you think that was all they were?',
  'Every potato in Techno\'s war chest is power, and my power is all that holds back the Ministry. Every seal you break wakes more of it, and it is hungry.',
  'From the Fifth Seal on, the war chest counts in Enchanted Potatoes, and at the end in Enchanted Baked Potatoes. The numbers have not changed. Only what they count.',
]
const REVEAL_WAR_LINE = 'The Potato Press is yours to craft: 160 potatoes make one Enchanted Potato. Ranks, upgrade-tree nodes and the tithe for Tiers 6 to 8 are paid in them; from Tier 9, in Enchanted Baked Potatoes.'
const OVEN_WAR_LINE = 'The Potato Oven can be crafted: 160 Enchanted Potatoes bake into one Enchanted Baked Potato. From Tier 9 the war chest counts nothing less.'
// Full Measure (owner decision, 2026-11-15): when the Pool opens this tier, the Blood God's power is full. Every
// player can craft every tier at a table (as if catch-up reached it), and every upgrade-tree node is granted.
const OPEN_ALL_TIER = 12
// The machines' recipes, sealed with their items' tiers above and crafted without a Potato War rank (they're the Blood
// God's gift: a rank priced in Enchanted Potatoes can't wait for the machine that makes them).
const MACHINE_RECIPES = [
  { id: 'kubejs:potato_press', pattern: ['CCC', 'PBP', 'III'],
    key: { C: ['quark:potato_crate', 'farmersdelight:potato_crate', 'thermal:potato_block'], P: 'minecraft:piston', B: 'minecraft:barrel', I: 'minecraft:iron_ingot' } },
  { id: 'kubejs:potato_oven', pattern: ['EEE', 'EFE', 'EPE'],
    key: { E: 'kubejs:enchanted_potato', F: 'minecraft:blast_furnace', P: 'kubejs:potato_press' } },
]

// --- The Potato War: each player's Potato Standing ---
// /potatowar offer: potatoes (and crates, by POTATO_WORTH) go to Techno's war chest. They count only toward the
// giver's Standing, never the Pool; the tithe counts only toward the Pool. Standing is the lifetime total, no cap.
// STANDING[n - 1]: lifetime potatoes for rank n. Rank n lets a player craft Tier n's items at a crafting table
// (once the Pool has opened that tier). Owner decisions, 2026-11-09: ranks 1-3 are the first ladder's (250 to
// 2,500), ranks 4 and 5 are 25,000 and 50,000, and ranks 6 and up are 20x the first ladder (400,000 to 4,400,000).
// Raising a threshold can take a rank away: stages follow the new ladder at /reload (players online) or at login.
// Tree nodes already bought stay, and catch-up still opens crafting up to Tier T-2.
const STANDING = [250, 1000, 2500, 25000, 50000, 400000, 700000, 1200000, 2000000, 3000000, 4400000]
// The Blood Pool caps rank: a player's rank can be at most RANK_LEAD above the open Pool tier, so rank n needs Tier
// n - RANK_LEAD (owner decision, 2026-11-09). Potatoes offered past the cap still count, and the rank they've earned
// comes (with its rank-up line) when the tier opens. Ranks players already held above the cap when it first loaded
// are kept (see db()). null = no cap.
const RANK_LEAD = 1
// RANKS[n]: the name of rank n (RANKS[0] = no rank yet).
const RANKS = ['Unenlisted', 'Potato Farmer', 'Potato Peeler', 'Potato Recruit', 'Potato Private', 'Potato Soldier',
  'Potato Sergeant', 'Potato Lieutenant', 'Potato Captain', 'Potato General', 'Potato Warlord', 'Potato Emperor']
// true: crafting-table recipes (minecraft:crafting_shaped / crafting_shapeless) of open tiers need the rank when a
// player crafts them (a crafting table, the inventory grid, or a mod's crafting grid the player has open: the result
// stays empty without the rank). Autocrafters have no player, and a script can't tell whose machine it is, so they
// only make what every player can already craft (see openToAllTier); placing one needs a rank (AUTOCRAFTERS).
// false = rank only gates the black market.
const STANDING_CRAFTING = true
const STAGE_PREFIX = 'potato_standing_'  // the KubeJS stage for rank n is potato_standing_<n>
// Mods' own crafting-table recipe formats, which the rank check can't see. Each is rebuilt as a KubeJS shaped recipe
// with the same id, pattern, ingredients and result (no mirroring), so it gets the rank check too. Nothing about what
// it needs or makes changes. Mekanism tier upgrades (an input already carries data: a lower tier of the same item,
// a factory, or anything another mek_data recipe makes) are left as they are, so upgrading keeps contents and
// installed upgrades. Owner decision. [] = convert nothing.
// Cucumber's gear-upgrade format (TRANSFER_TYPE: Mystical Agriculture's essence gear, each piece made from the one
// below it) joined the list on 2026-12-04: it had no rank check, so anyone could craft Prudentium gear once Tier 6
// opened. Its result takes over the first damageable item in the grid: with "transfer_nbt" the whole of its data
// (enchantments, augments, damage, name), else only its damage. A rebuilt recipe would lose that, so its result check
// does the same after the rank check (transferGate). It keeps mirroring, and is only rebuilt while it needs a rank.
const CONVERT_RECIPE_TYPES = ['cucumber:shaped_no_mirror', 'cucumber:shaped_tag', 'cucumber:shaped_transfer_damage', 'mekanism:mek_data']
const TRANSFER_TYPE = 'cucumber:shaped_transfer_damage'
// Byproducts Tinkers' ore melting may not give, at any tier (a regex on the byproduct's fluid or tag). The Foundry also
// makes molten debris when it melts diamond ore, and debris casts into netherite scrap: netherite from diamonds, with
// no Nether trip. Owner decision. The ore still melts into molten diamond. null = leave every byproduct on.
const STRIP_BYPRODUCTS = /molten_debris$/
// /bloodpool audit: the next /reload writes this report (every crafting-type recipe without the rank check, and
// every recipe whose result is still sealed). The request is kept in AUDIT_FLAG_FILE until then.
const AUDIT_FILE = 'kubejs/progression_audit.json'
const AUDIT_FLAG_FILE = 'kubejs/progression_audit_request.json'
// Autocrafters: only a player of the block's own tier's rank (or higher) may place one. rank: a fixed rank instead.
// Ops and creative players are exempt. Machines placed by something other than a player aren't checked.
const AUTOCRAFTERS = {
  'create:mechanical_crafter': { name: 'Mechanical Crafter' },          // Tier 4
  'mekanism:formulaic_assemblicator': { name: 'Formulaic Assemblicator' }, // Tier 4
  'enderio:crafter': { name: 'Crafter' },                                // Tier 5
  'ae2:molecular_assembler': { name: 'Molecular Assembler' },            // Tier 6
  'rftoolsutility:crafter1': { name: 'Crafter' },                        // Tier 7
  'rftoolsutility:crafter2': { name: 'Crafter' },
  'rftoolsutility:crafter3': { name: 'Crafter' },
  'advanced_ae:quantum_crafter': { name: 'Quantum Crafter' },            // Tier 8
  // Cheap or early ones, at the first rank with proper autocrafters (owner decision).
  'quark:crafter': { name: 'Crafter', rank: 4 },
  'botania:crafty_crate': { name: 'Crafty Crate', rank: 4 },
  'bluepower:auto_project_table': { name: 'Auto Project Table' },        // Tier 7
}
// Autocrafters no check can reach, because they read a recipe's result themselves: Bibliocraft's Fancy Crafters fill
// their result slot with it, and the Ars Nouveau Wixie collects recipes on its own. They could make anything in an open
// tier for anyone, so they're out of the game (owner's rule: an autocrafter can't make what a player hasn't unlocked).
// Their recipes are removed, and placing or using one is refused; a Wixie Charm turns a plain cauldron into a Wixie
// Cauldron, so it's refused too. Ops and creative players are exempt. Take an id out of this list to allow it again.
const BANNED_CRAFTERS = { 'ars_nouveau:wixie_cauldron': 'Wixie Cauldron', 'ars_nouveau:wixie_charm': 'Wixie Charm' }
;['acacia', 'bamboo', 'birch', 'cherry', 'crimson', 'dark_oak', 'jungle', 'mangrove', 'oak', 'spruce', 'warped'].forEach(w => {
  BANNED_CRAFTERS['bibliocraft:' + w + '_fancy_crafter'] = 'Fancy Crafter'
})
// The one banned item that works by being used on a block. The others are blocks: they're refused when placed, so
// holding one doesn't stop a player using anything else.
const BANNED_USE_ITEM = 'ars_nouveau:wixie_charm'
// Use, place and spawn locks: for sealed things players brought from Part I. Every other lock is crafting only, but
// players kept their whole Part I inventory (STORY.md), so a sealed item made in Part I would otherwise work from day
// one. Each item's tier is its own in TIERS (its id, tag or mod), so it works again the moment that tier opens.
// Creative players are exempt; ops in survival are not. Take an id out to let it work again.
//
// USE_LOCKS: items that can't be used until their tier opens. id -> where the click is refused:
//   'use'    right-clicking with it (in the air, or on a block or mob that doesn't take the click);
//   'block'  that, and right-clicking a block with it (tools that act on the block they're used on);
//   'mob'    that, and right-clicking a mob with it (items used on a mob).
// Only for items that work by being used. Weapons, tools and armour are held by WEAR_LOCKS and WIELD_LOCKS (below).
const USE_LOCKS = {
  // Guns and bows
  'immersiveengineering:railgun': 'use', 'immersiveengineering:revolver': 'use',
  'immersiveengineering:chemthrower': 'use',                                                  // Tier 3
  'mekanism:electric_bow': 'use', 'mekanism:flamethrower': 'use',                             // Tier 4
  'alexscaves:raygun': 'use', 'alexscaves:dreadbow': 'use', 'ae2:matter_cannon': 'use',       // Tier 6
  'redstone_arsenal:flux_bow': 'use', 'redstone_arsenal:flux_trident': 'use',                 // Tier 7
  'mekanism_weaponry:railgun': 'use', 'mekanism_weaponry:tesla_minigun': 'use',
  'reliquary:handgun': 'use',                                                                 // Tier 8
  'draconicevolution:wyvern_bow': 'use', 'draconicevolution:draconic_bow': 'use',
  'draconicevolution:chaotic_bow': 'use',                                                     // Tier 9
  // Staffs, maces and grenades
  'evilcraft:necromancer_staff': 'use', 'evilcraft:mace_of_distortion': 'use',
  'evilcraft:lightning_grenade': 'use',                                                       // Tier 2
  'alexscaves:galena_gauntlet': 'use',                                                        // Tier 6
  'reliquary:pyromancer_staff': 'use',                                                        // Tier 9
  'evilcraft:mace_of_destruction': 'use',                                                     // Tier 11
  // Travel and flight
  'evilcraft:broom': 'use', 'botania:tornado_rod': 'use',                                     // Tier 2
  'mekanism:portable_teleporter': 'use',                                                      // Tier 4
  'enderio:staff_of_travelling': 'use',                                                       // Tier 5
  'reliquary:rending_gale': 'use',                                                            // Tier 6
  'draconicevolution:dislocator': 'use', 'reliquary:ender_staff': 'use',                      // Tier 9
  'alexsmobs:dimensional_carver': 'use',                                                      // Tier 11
  // Used on blocks or mobs
  'botania:dirt_rod': 'block', 'botania:skydirt_rod': 'block', 'botania:terraform_rod': 'use',
  'botania:exchange_rod': 'block',                                                            // Tier 2
  'ae2:entropy_manipulator': 'block', 'alexscaves:totem_of_possession': 'mob',                // Tier 6
  // Added with the rest of the sealed gear (25 November 2026; see WEAR_LOCKS below)
  'iceandfire:gorgon_head': 'use', 'iceandfire:cockatrice_scepter': 'use', 'iceandfire:lich_staff': 'use',
  'iceandfire:siren_flute': 'use', 'alexscaves:sea_staff': 'use', 'alexscaves:sugar_staff': 'use',
  'hexerei:willow_broom': 'use', 'hexerei:witch_hazel_broom': 'use', 'reliquary:rod_of_lyssa': 'use',       // Tier 6
  'twilightforest:twilight_scepter': 'use', 'twilightforest:lifedrain_scepter': 'use',
  'twilightforest:zombie_scepter': 'use', 'twilightforest:fortification_scepter': 'use',
  'rftoolsutility:charged_porter': 'use', 'rftoolsutility:advanced_charged_porter': 'use',
  'redstone_arsenal:flux_crossbow': 'use', 'redstone_arsenal:flux_controller': 'use',                         // Tier 7
  'hexerei:mahogany_broom': 'use', 'mekanism_weaponry:plasma_rifle': 'use',                                  // Tier 8
  'botania:missile_rod': 'use', 'botania:king_key': 'use', 'botania:flugel_eye': 'use',
  'draconicevolution:advanced_dislocator': 'use', 'draconicevolution:player_dislocator': 'use',               // Tier 9
}
// Mystical Agriculture's essence bows and crossbows above Inferium, Tiers 6 to 11 (owner decision 2026-11-29; MA_LOCKED)
TOOLS('mysticalagriculture', MA_LOCKED, MA_DRAWS).forEach(id => { USE_LOCKS[id] = 'use' })
// Reliquary by item (owner decision 2026-12-02): the Holy Hand Grenade (Tier 6), the Serpent Staff (9) and the
// Apothecary's potions, drunk or thrown (10). Its two snowball staffs and the Destruction Catalyst, now Tier 2 and
// weak, left this list.
EACH('reliquary', ['holy_hand_grenade', 'serpent_staff', 'potion', 'splash_potion', 'lingering_potion'])
  .forEach(id => { USE_LOCKS[id] = 'use' })
// Extra Utilities' Magical Apple, eaten (Tier 8, 2026-12-03): Resistance III for 45 seconds.
USE_LOCKS['extrautilitiesreborn:magical_apple'] = 'use'
// PLACE_LOCKS: blocks that can't be placed until their tier opens, by a player, a fake player (a Deployer) or any
// other entity.
const PLACE_LOCKS = ['evilcraft:spirit_reanimator',                                                  // Tier 9
  'alexscaves:nuclear_bomb', 'alexscaves:tremorzilla_egg', 'extrautilitiesreborn:ender_quarry']        // Tier 11
// OPEN_LOCKS: blocks that can't be opened (right-clicked) until their tier opens, for one placed before it was sealed.
// Hoppers and pipes still reach it. The Spirit Reanimator (Tier 9) was open from Tier 2 until 2026-12-03.
const OPEN_LOCKS = ['evilcraft:spirit_reanimator']
// SPAWN_LOCKS: entity type -> the item whose tier decides. The entity is stopped from coming into the world while
// that item is sealed. A dispenser fires a Nuclear Bomb as a primed bomb (Alex's Caves' own dispenser behaviour),
// with no block placed, so the placement lock alone can't stop it. The dispenser still uses up the bomb.
const SPAWN_LOCKS = { 'alexscaves:nuclear_bomb': 'alexscaves:nuclear_bomb' }
// Wear and wield locks (owner decision 2026-11-22, for the Aether and Deeper and Darker, whose dungeons hand some
// sealed gear out as loot that crafting locks can't touch; research/AETHER_DEEPERDARKER.md). For gear that's worn or
// swung, where USE_LOCKS only covers right-clicks. Each item works again the moment its tier opens: its own in TIERS,
// or a later one in LOCK_TIERS. Creative players are exempt, ops in survival are not, and kit items handed out by the
// Gladiator Arena, the Purge and the Shrine's night (KIT_MARKS) are never held.
// Since 25 November 2026 (owner decision: "lock all sealed gear") they cover every sealed item with a real power, from
// the gear check in research/GEAR_BALANCE.md: Part I inventories, loot, drops and trades put these in hands before their
// tier. Weak gear (no better than netherite and no ability) is left alone. Families are built with SETS, EACH and TOOLS
// (top of the settings).
// WEAR_LOCKS: armour and worn accessories (Curios slots too). A sealed piece found worn is taken off into the inventory,
// or dropped at the player's feet if it's full, checked every WEAR_CHECK_TICKS and at once when it's put on.
const WEAR_LOCKS = [
  'aether:gravitite_helmet', 'aether:gravitite_chestplate', 'aether:gravitite_leggings', 'aether:gravitite_boots',
  'aether:gravitite_gloves',                                                                  // Tier 4
  'aether:netherite_gloves',                                                                  // Tier 5
  'deeperdarker:resonarium_helmet', 'deeperdarker:resonarium_chestplate', 'deeperdarker:resonarium_leggings',
  'deeperdarker:resonarium_boots',                                                            // Tier 7 (6 until 2026-11-26)
  'deeperdarker:warden_helmet', 'deeperdarker:warden_chestplate', 'deeperdarker:warden_leggings',
  'deeperdarker:warden_boots',                                                                // Tier 7
].concat(
  // Tier 6: dragon scale (26 armour, 8 toughness, breath x0.3), troll leather (arrows x0.3), fiery (burns attackers)
  // and yeti (chills attackers), terrasteel (20 / 12, knockback immune), the cloak and hood of darkness (flight),
  // rainbounce boots (no fall damage), the Ring of Far Reach.
  SETS('iceandfire', DRAGON_SCALES),
  SETS('iceandfire', ['forest_troll_leather', 'frost_troll_leather', 'mountain_troll_leather']),
  SETS('twilightforest', ['fiery', 'yeti']), SETS('botania', ['terrasteel']),
  EACH('alexscaves', ['cloak_of_darkness', 'hood_of_darkness', 'rainbounce_boots']), EACH('botania', ['reach_ring']),
  // Tier 7: sea serpent armour (23 / 10, Strength IV in rain or water); Redstone Arsenal's flux armour (each piece
  // cancels a whole hit every 30 s) and elytra; Powersuits' armour.
  SETS('iceandfire', SEA_SERPENTS),
  EACH('redstone_arsenal', ['flux_helmet', 'flux_chestplate', 'flux_leggings', 'flux_boots', 'flux_elytra']),
  EACH('powersuits', ['powerarmor_head', 'powerarmor_torso', 'powerarmor_legs', 'powerarmor_feet']),
  // Tier 8: refined obsidian armour (31 / 20 / 0.8), the tarantula hawk elytra.
  SETS('mekanismtools', ['refined_obsidian']), ['alexsmobs:tarantula_hawk_elytra'],
  // Tier 9: dragonsteel armour (30 / 20, capped), the flight tiara, Botania's cloaks, pendants, belt and Ring of Odin.
  SETS('iceandfire', DRAGONSTEEL),
  EACH('botania', ['flight_tiara', 'holy_cloak', 'unholy_cloak', 'balance_cloak', 'super_cloud_pendant', 'super_lava_pendant',
    'super_travel_belt', 'odin_ring']),
  // Tiers 10 and 11: the MekaSuit (100% of most damage absorbed), Draconic chestpieces (shields, flight; also worn in
  // the Curios body slot).
  EACH('mekanism', ['mekasuit_helmet', 'mekasuit_bodyarmor', 'mekasuit_pants', 'mekasuit_boots']),
  EACH('draconicevolution', ['wyvern_chestpiece', 'draconic_chestpiece', 'chaotic_chestpiece']),
  // Tiers 6 to 11: Mystical Agriculture's essence armour above Inferium, from Prudentium (like fiery's) to Awakened
  // Supremium (owner decision 2026-11-29; MA_LOCKED).
  SETS('mysticalagriculture', MA_LOCKED))
// Worn pieces whose power also works from main inventory slot 3 (the 4th hotbar slot), worn or not: Deeper and
// Darker's warden armour clears Blindness and Darkness in inventoryTick when its slot index is 3, and Forge counts that
// index within each part of the inventory, so the worn helmet and that hotbar slot both match (WardenArmorItem,
// read with javap). A sealed one is moved out of that slot, and pieces taken off are never put back there.
const SLOT_3_LOCKS = ['deeperdarker:warden_helmet', 'deeperdarker:warden_chestplate', 'deeperdarker:warden_leggings',
  'deeperdarker:warden_boots']
// WIELD_LOCKS: weapons and tools. With one in either hand a hit does nothing, with one in the main hand no block can be
// broken, and right-clicking with it (a gravitite tool floating a block, the sonorous staff's beam, throwing a spear,
// raising a shield) is refused, in either hand.
const WIELD_LOCKS = [
  'aether:gravitite_sword', 'aether:gravitite_pickaxe', 'aether:gravitite_axe', 'aether:gravitite_shovel',
  'aether:gravitite_hoe', 'deeperdarker:resonarium_sword', 'deeperdarker:resonarium_pickaxe',
  'deeperdarker:resonarium_axe', 'deeperdarker:resonarium_shovel', 'deeperdarker:resonarium_hoe',     // Tier 4
  'aether:zanite_sword',                                                                      // Tier 5
  'deeperdarker:warden_sword', 'deeperdarker:warden_pickaxe', 'deeperdarker:warden_axe', 'deeperdarker:warden_shovel',
  'deeperdarker:warden_hoe',                                                                  // Tier 7
  'deeperdarker:sonorous_staff',                                                              // Tier 9
].concat(
  // Tier 5: Ars Nouveau's enchanter's sword (netherite's numbers), Twilight's giant sword and pickaxe (+2.5 reach).
  ['ars_nouveau:enchanters_sword'], EACH('twilightforest', ['giant_sword', 'giant_pickaxe']),
  // Tier 6: Ice and Fire's troll weapons (17 a hit), elemental dragonbone swords, tide trident (13), and the
  // shield-breaking and sweeping weapons; Twilight's fiery sword and pickaxe; the Terra Blade, Thundercaller and
  // Starcaller, the Terra Shatterer and Terra Truncator; Alex's Caves' weapons.
  EACH('iceandfire', ['tide_trident', 'amphithere_macuahuitl', 'hippocampus_slapper', 'hippogryph_sword',
    'dragonbone_sword_fire', 'dragonbone_sword_ice', 'dragonbone_sword_lightning', 'troll_weapon_axe', 'troll_weapon_column',
    'troll_weapon_column_forest', 'troll_weapon_column_frost', 'troll_weapon_hammer', 'troll_weapon_trunk', 'troll_weapon_trunk_frost']),
  EACH('twilightforest', ['fiery_sword', 'fiery_pickaxe']),
  EACH('botania', ['terra_sword', 'thunder_sword', 'star_sword', 'terra_pick', 'terra_axe']),
  EACH('alexscaves', ['desolate_dagger', 'ortholance', 'primitive_club', 'frostmint_spear', 'limestone_spear',
    'sharpened_candy_cane', 'resistor_shield']),
  // Tier 7: Redstone Arsenal's flux weapons, tools and shield; the power fist; the Atomic Disassembler (21 a hit, mines
  // anything). (Extra Utilities' Healing Axe works from the inventory, so it moved to CARRY_LOCKS, 2026-12-03.)
  EACH('redstone_arsenal', ['flux_sword', 'flux_axe', 'flux_pickaxe', 'flux_shovel', 'flux_sickle', 'flux_hammer',
    'flux_excavator', 'flux_wrench', 'flux_shield']),
  ['powersuits:powerfist', 'mekanism:atomic_disassembler'],
  // Tier 8: Ice and Fire's dread knight sword (17 a hit), the dread queen's and the ghost sword (22 a second plus
  // spectral swords); Tinker's Rapier and estoc; Create's sabers (parry); the gauntlet; Mekanism Tools' refined obsidian
  // gear and its paxels (axe damage at sword speed).
  EACH('iceandfire', ['dread_knight_sword', 'dread_queen_sword', 'ghost_sword']),
  EACH('tinker_rapier', ['rapier_tic', 'estoc_tic']),
  EACH('create_sabers', ['copper_saber', 'brass_saber', 'zinc_saber', 'brass_saber_galaxy', 'double_copper_saber',
    'double_brass_saber', 'double_zinc_saber']),
  // Reliquary's Magicbane (6 until 2026-12-02: 1 more damage for every enchantment level on it). Its Cross of Mercy,
  // now Tier 2 and weaker than a Smite diamond sword, left this list.
  ['mekanism_weaponry:gauntlet', 'reliquary:magicbane'],
  TOOLS('mekanismtools', ['refined_obsidian'], ['sword', 'axe', 'pickaxe', 'shovel', 'hoe', 'paxel']),
  TOOLS('mekanismtools', ['osmium', 'steel', 'bronze'], ['axe', 'paxel']),
  TOOLS('mekanismtools', ['netherite', 'diamond', 'iron', 'stone'], ['paxel']),
  // Tier 9: dragonsteel weapons and tools (25 to 30 a hit), Kikoku (14 at 3.2 a second, unbreakable), the Etheric
  // Sword (no swing cooldown), the extinction spear.
  TOOLS('iceandfire', DRAGONSTEEL, ['sword', 'axe', 'pickaxe', 'shovel', 'hoe']),
  EACH('extrautilitiesreborn', ['kikoku', 'etheric_sword']), ['alexscaves:extinction_spear'],
  // Tiers 10 and 11: the Meka-Tool, Draconic tools, weapons and staffs (damage modules: see tools/serverconfig/ModuleStats.cfg).
  ['mekanism:meka_tool'],
  TOOLS('draconicevolution', ['wyvern', 'draconic', 'chaotic'], ['sword', 'axe', 'pickaxe', 'shovel', 'hoe']),
  EACH('draconicevolution', ['draconic_staff', 'chaotic_staff']),
  // Tiers 6 to 11: Mystical Agriculture's essence weapons and tools above Inferium, a 10- to 29-damage sword (owner
  // decision 2026-11-29; MA_LOCKED). Their bows and crossbows are in USE_LOCKS.
  TOOLS('mysticalagriculture', MA_LOCKED, MA_HITS))
// CARRY_LOCKS: items that work from the inventory or a Curios slot, without being worn or held: death prevention, fall
// and fire immunity, keeping the inventory on death. Nothing stops them but taking them out, so a sealed one found on a
// player goes into their ender chest (or is dropped at their feet if that's full), checked with the wear lock.
// Reliquary's follow its items' tiers since 2026-12-02 (research/RELIQUARY_TIERS.md): the Kraken Shell (Tier 2, only
// drowning) left the list, and the Infernal Chalice and Mob Charms joined it. Extra Utilities' follow theirs since
// 2026-12-03: the ring's fall immunity at Tier 5 (was 7), and the Healing Axe, which feeds whoever carries it.
const CARRY_LOCKS = [
  'reliquary:angelic_feather', 'reliquary:infernal_claws',                                                   // Tier 4
  'reliquary:infernal_chalice', 'extrautilitiesreborn:advanced_chicken_wing_ring',                           // Tier 5
  'reliquary:phoenix_down', 'reliquary:angelheart_vial', 'reliquary:witherless_rose',
  'reliquary:mob_charm', 'reliquary:mob_charm_belt',                                                         // Tier 6
  'extrautilitiesreborn:healing_axe', 'twilightforest:charm_of_keeping_3',                                   // Tier 7
  'reliquary:salamander_eye', 'reliquary:twilight_cloak',                                                    // Tier 9
]
// PROJECTILE_LOCKS: projectile entity -> its item. Its hit does nothing while the item is sealed (a sealed arrow fired
// from an open bow): Ice and Fire's dragonbone arrow (30 a shot from any bow, Tier 8) and hydra arrow (15, Tier 6).
// Reliquary's tipped arrows carry its Apothecary potions (Tier 10, since 2026-12-02).
const PROJECTILE_LOCKS = { 'iceandfire:dragon_arrow': 'iceandfire:dragonbone_arrow', 'iceandfire:hydra_arrow': 'iceandfire:hydra_arrow',
  'reliquary:tipped_arrow': 'reliquary:tipped_arrow' }
// LOCK_TIERS: items whose locks wait for a later tier than their own in TIERS. A whole mod sealed by namespace gives
// its gear the namespace's tier, but some of that gear needs a later tier's materials: dragonsteel (Ice and Fire, 6) its
// Tier 9 ingots, Botania's (2) terrasteel or Gaia spirits, the MekaSuit's other pieces (Mekanism, 4) polonium,
// Draconic's (9) wyvern and awakened cores. Crafting is held by those materials already; this only times the locks.
const LOCK_TIERS = {}
const lockAt = (tier, ids) => ids.forEach(id => { LOCK_TIERS[id] = tier })
lockAt(6, SETS('botania', ['terrasteel']).concat(EACH('botania', ['terra_pick', 'terra_axe', 'reach_ring', 'thunder_sword',
  'star_sword'])))
lockAt(7, ['mekanism:atomic_disassembler'])
lockAt(9, SETS('iceandfire', DRAGONSTEEL).concat(TOOLS('iceandfire', DRAGONSTEEL, ['sword', 'axe', 'pickaxe', 'shovel', 'hoe']),
  EACH('botania', ['holy_cloak', 'unholy_cloak', 'balance_cloak', 'super_cloud_pendant', 'super_lava_pendant',
    'super_travel_belt', 'odin_ring', 'missile_rod', 'king_key', 'flugel_eye']),
  ['reliquary:salamander_eye']))
lockAt(10, EACH('mekanism', ['mekasuit_helmet', 'mekasuit_pants', 'mekasuit_boots']).concat(
  EACH('draconicevolution', ['wyvern_chestpiece', 'wyvern_bow']), TOOLS('draconicevolution', ['wyvern'], ['sword', 'axe', 'pickaxe', 'shovel', 'hoe'])))
lockAt(11, EACH('draconicevolution', ['draconic_chestpiece', 'chaotic_chestpiece', 'draconic_bow', 'chaotic_bow',
  'draconic_staff', 'chaotic_staff']).concat(TOOLS('draconicevolution', ['draconic', 'chaotic'], ['sword', 'axe', 'pickaxe', 'shovel', 'hoe'])))
// Kit items the events hand out for a match and take back after (their NBT marks): never held by these locks.
const KIT_MARKS = ['GladiatorKit', 'PurgeKit', 'ShrineKit']
const WEAR_CHECK_TICKS = 20
const RANKUP_PUBLIC = true               // announce rank-ups to everyone (and Discord, with TO_DISCORD)
// Catch-up: when the Pool opens Tier T, every player can craft Tiers 1..T-CATCH_UP_GAP whatever their rank (their
// rank's name still comes from potatoes only, and the black market uses that). part2/potato_tree.js uses the same
// gap for the upgrade tree. 0 = off.
const CATCH_UP_GAP = 2
const TIER_STAGE_PREFIX = 'blood_pool_tier_' // every player gets blood_pool_tier_<n> for each open tier (FTB Quests checks it)

const TO_DISCORD = true                // public Pool lines with tellraw @a (posted to Discord); false = in game only
const TIER_FILE = 'kubejs/blood_pool_tier.json'
const RELOAD_DELAY_TICKS = 20          // /bloodpool unlock reloads this long after announcing
// Breaking the seal by vote (owner decision, 2026-11-10): once the Pool reaches the next tier, players open it with
// /bloodpool vote. VOTES_TO_BREAK different players' votes open it, one tier at a time. Votes are saved (they add up
// across sessions) and start again when a tier opens. Ops can still open it at once with /bloodpool unlock.
// 0 = no voting (ops only).
const VOTES_TO_BREAK = 5
// Relics break the seals (owner decisions 2026-11-20, STORY.md #37): from Tier RELIC_SEALS.from, a seal also needs one
// more of the Regalia's relics restored at the Shrine (Tier 5: 1 ... Tier 11: 7), at most RELIC_SEALS.max (the Crown
// isn't one: it's the final act's). part2/shrine.js counts them (global.Regalia.restoredForSeals); without it, no seal
// waits on relics. /bloodpool unlock force, /bloodpool settier and the Shrine's own openTo still open a tier.
const RELIC_SEALS = { from: 5, max: 7 }
const LOGIN_NOTICE_DELAY_TICKS = 100   // while a tier is ready, each player is told at login, after the join messages

const VOICE_BLOOD = { tag: '[BLOOD GOD]', tagColor: 'dark_red', textColor: 'red' }
const VOICE_POOL = { tag: '[Blood Pool]', tagColor: 'dark_red', textColor: 'gray' }
const VOICE_WAR = { tag: '[POTATO WAR]', tagColor: 'gold', textColor: 'yellow' }
const LINES = {
  ready: 'The Blood Pool overflows. Tier %n (%name) waits for the Ministry\'s seal to break.',
  unlocked: 'The seal breaks. Tier %n (%name) is open. Blood for the Blood God.',
}


// ===================== STATE =====================

const DATA_KEY = 'blood_pool'

let Serializer = null, StringArg = null
try { Serializer = Java.loadClass('net.minecraft.network.chat.Component$Serializer') } catch (e) { }
try { StringArg = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType') } catch (e) { }

function onlinePlayers(server) {
  const list = server.players, out = []
  for (let i = 0; i < list.size(); i++) out.push(list.get(i))
  return out
}
function nameOf(p) { return String(p.getGameProfile().getName()) }
function uuidOf(e) {
  try { return String(e.getStringUuid()).toLowerCase() } catch (err) { }
  return String(e.getStringUUID()).toLowerCase()
}
function isOp(p) { try { return p.hasPermissions(2) } catch (e) { return false } }
function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }
function comp(parts) {
  const json = JSON.stringify([''].concat(parts))
  if (Serializer) {
    try { return Serializer.fromJsonLenient(json) } catch (e) { }
  }
  return Text.of(parts.map(p => (typeof p == 'string' ? p : p.text || '')).join(''))
}
function voiceParts(voice, text) {
  return [{ text: voice.tag, color: voice.tagColor, bold: true }, { text: ' ' + text, color: voice.textColor }]
}
function tell(p, voice, text) { try { p.tell(comp(voiceParts(voice, text))) } catch (e) { } }
function announce(server, voice, text) {
  const parts = voiceParts(voice, text)
  if (TO_DISCORD) {
    try { server.runCommandSilent('tellraw @a ' + JSON.stringify([''].concat(parts))); return } catch (e) { }
  }
  const c = comp(parts)
  onlinePlayers(server).forEach(p => { try { p.tell(c) } catch (e) { } })
}
function line(key, T) { return LINES[key].replace('%n', T.tier).replace('%name', T.name) }
function tierDef(n) { return TIERS.filter(T => T.tier == n)[0] || null }


// ===================== SAVED DATA =====================
// server.persistentData['blood_pool'] = JSON { v, drops, tier, announced: { n: true }, from: { troll, coins, potatoes, op },
//   contributors: { uuid: { name, drops, coins } }, unlocks: [ { tier, t, by } ],
//   potatoDay: 'YYYY-MM-DD' (the tithe day), potatoDrops: Drops tithed that day, potatoByPlayer: { uuid: Drops },
//   standing: { uuid: { name, potatoes } } (the Potato War: lifetime potatoes' worth offered),
//   rankFloor: { uuid: rank } (ranks kept from before the Pool cap), rankFloorSince: when that snapshot was taken,
//   potatoByTier: { tier: Drops the tithe gave it } (POTATO_SHARE), pending: ['reveal', 'oven'] (story lines that play
//   after the reload a tier opening starts) }

let DB = null
function db() {
  if (DB) return DB
  let raw = ''
  try { raw = String(Utils.server.persistentData.getString(DATA_KEY) || '') } catch (e) { }
  let parsed = null
  if (raw) {
    try { parsed = JSON.parse(raw) } catch (e) {
      try { Utils.server.persistentData.putString(DATA_KEY + '_unreadable_' + Date.now(), raw) } catch (e2) { }
      console.error('[BloodPool] Saved data could not be read (' + e + '); a copy was kept and it starts fresh.')
    }
  }
  DB = parsed && parsed.v ? parsed : { v: 1 }
  if (!DB.drops) DB.drops = 0
  if (!DB.tier) DB.tier = 0
  if (!DB.announced) DB.announced = {}
  if (!DB.from) DB.from = { troll: 0, coins: 0, op: 0 }
  if (!DB.contributors) DB.contributors = {}
  if (!DB.unlocks) DB.unlocks = []
  if (!DB.potatoDay) DB.potatoDay = ''
  if (!DB.potatoDrops) DB.potatoDrops = 0
  if (!DB.potatoByPlayer) DB.potatoByPlayer = {}
  if (!DB.standing) DB.standing = {}
  if (!DB.rankFloor) DB.rankFloor = {}
  if (!DB.potatoByTier) DB.potatoByTier = {}
  if (!DB.pending) DB.pending = []
  // Ranks players already held above the Pool cap (RANK_LEAD) when it first loaded are kept (owner decision,
  // 2026-11-09). One snapshot, from their potatoes, saved with the time it was taken; later ranks follow the cap.
  if (RANK_LEAD != null && !DB.rankFloorSince) {
    let cap = Math.max(0, Math.min(STANDING.length, (DB.tier || 0) + RANK_LEAD)), kept = []
    Object.keys(DB.standing).forEach(u => {
      let n = standingTierOf(DB.standing[u].potatoes || 0)
      if (n > cap) { DB.rankFloor[u] = n; kept.push(DB.standing[u].name + ' (' + rankName(n) + ')') }
    })
    DB.rankFloorSince = Date.now()
    console.info('[BloodPool] Potato War: ranks now wait for the Blood Pool (Tier ' + (DB.tier || 0) + ' allows up to ' + rankName(cap) +
      '). Kept from before: ' + (kept.length ? kept.join(', ') : 'nobody was above that'))
    save()
  }
  return DB
}
function save() {
  try { Utils.server.persistentData.putString(DATA_KEY, JSON.stringify(db())) } catch (e) { console.error('[BloodPool] Save failed: ' + e) }
}

// The open tier in TIER_FILE, or null if it's missing or unreadable.
function readTierFile() {
  try {
    let m = JsonIO.read(TIER_FILE)
    if (m == null) return null
    let v = typeof m.get == 'function' ? m.get('tier') : m.tier
    let n = Number(v)
    return isFinite(n) && n >= 0 ? Math.floor(n) : null
  } catch (e) { return null }
}
// The open tier, as the recipe event sees it. Missing or unreadable = 0 (everything stays locked).
function tierFromFile() { const n = readTierFile(); return n == null ? 0 : n }
function writeTierFile(n) {
  try { JsonIO.write(TIER_FILE, { tier: String(n) }); return true } catch (e) {
    console.error('[BloodPool] Could not write ' + TIER_FILE + ' (recipes will stay locked after a restart): ' + e)
    return false
  }
}


// ===================== WHAT EACH TIER LOCKS =====================
// An item listed in a tier wins over its tag, which wins over its mod.

const ITEM_TIER = {}, MOD_TIER = {}, TAG_TIERS = []
TIERS.forEach(T => {
  const u = T.unlocks || {}
  ;(u.items || []).forEach(id => { ITEM_TIER[String(id)] = T.tier })
  ;(u.mods || []).forEach(m => { if (MOD_TIER[m] == null) MOD_TIER[String(m)] = T.tier })
  ;(u.tags || []).forEach(t => TAG_TIERS.push({ tag: String(t).replace(/^#/, ''), tier: T.tier }))
})

function hasTag(obj, tag) {
  if (!obj) return false
  try { return !!obj.hasTag(tag) } catch (e) { return false }
}
// The tier that opens this item/block (0 = not in any tier). obj: the stack or block, for tag checks.
function tierOf(id, obj) {
  id = String(id || '')
  if (!id || id == 'minecraft:air') return 0
  if (ITEM_TIER[id] != null) return ITEM_TIER[id]
  for (let i = 0; i < TAG_TIERS.length; i++) if (hasTag(obj, TAG_TIERS[i].tag)) return TAG_TIERS[i].tier
  const m = MOD_TIER[id.split(':')[0]]
  return m != null ? m : 0
}
function isLocked(id, obj) { return tierOf(id, obj) > db().tier }


// ===================== RECIPES =====================

// The Potato War: every crafting-table recipe left in an open tier gets that tier's result check, so only players of
// that rank can craft it (a machine, with no player, never can). A recipe's tier is the highest that locks it, the same rules the removal below uses: its
// result (item, then tag, then the result's mod), its own mod (unless its result is listed by id) and the recipe
// id rules. One pass over the crafting recipes.
const CRAFTING_TYPES = [{ type: 'minecraft:crafting_shaped' }, { type: 'minecraft:crafting_shapeless' }]
// The player a mod's grid has named to Forge while it assembles. The Tinkers Crafting Station and Create's Blueprint
// have no window KubeJS can see, so they're only found this way. Machines may name a fake player, which isn't online,
// so they still count as autocrafters.
let ForgeHooks = null
try { ForgeHooks = Java.loadClass('net.minecraftforge.common.ForgeHooks') } catch (e) { }
function forgeCraftingPlayer() {
  let p = null
  try { p = ForgeHooks ? ForgeHooks.getCraftingPlayer() : null } catch (e) { }
  if (!p || !Utils.server) return null
  return onlinePlayers(Utils.server).filter(o => o == p)[0] || null
}
// Who is crafting: the player at a crafting table or inventory grid, else the player named to Forge, else the online
// player whose open window is this grid's (a mod's crafting grid). null = no player: an autocrafter.
function crafterOf(grid) {
  let p = null
  try { p = grid.getPlayer() } catch (e) { }
  if (p) return p
  p = forgeCraftingPlayer()
  if (p) return p
  let menu = null
  try { menu = grid.getMenu() } catch (e) { }
  if (!menu || !Utils.server) return null
  return onlinePlayers(Utils.server).filter(o => { try { return menu.equals(o.containerMenu) } catch (e) { return false } })[0] || null
}
function hasRank(p, n) {
  try { return !!p.stages.has(STAGE_PREFIX + n) } catch (e) { }
  return craftAccess(uuidOf(p)) >= n
}
// One result check per rank, shared by every recipe of that tier. Errors give the result (never eat a craft).
let gateErrors = 0
function rankGate(n) {
  return (grid, result) => {
    try {
      let p = crafterOf(grid)
      return p && hasRank(p, n) ? result : Item.empty
    } catch (e) {
      if (gateErrors++ < 3) console.error('[BloodPool] Potato War crafting check (the craft was allowed): ' + e)
      return result
    }
  }
}
const RANK_GATES = {}
STANDING.forEach((need, i) => { RANK_GATES[i + 1] = rankGate(i + 1) })
// What Cucumber's gear-upgrade recipe does to its result (TRANSFER_TYPE): the first damageable item in the grid gives
// the result its whole data, or only its damage.
function carryOver(grid, result, wholeData) {
  let slots = 9
  try { slots = grid.getWidth() * grid.getHeight() } catch (e) { }
  for (let i = 0; i < slots; i++) {
    let s = grid.get(i)
    if (!s || s.isEmpty() || !s.isDamageableItem()) continue
    if (wholeData) {
      let tag = s.nbt
      if (tag != null) result.setNbt(tag.copy())
    } else result.setDamageValue(s.getDamageValue())
    break
  }
  return result
}
// The rank check, then the carry-over. An error in either gives the result (never eat a craft).
function transferGate(n, wholeData) {
  return (grid, result) => {
    try {
      let p = crafterOf(grid)
      if (!(p && hasRank(p, n))) return Item.empty
    } catch (e) {
      if (gateErrors++ < 3) console.error('[BloodPool] Potato War crafting check (the craft was allowed): ' + e)
    }
    try { return carryOver(grid, result, wholeData) } catch (e) {
      if (gateErrors++ < 3) console.error('[BloodPool] Gear upgrade: the data of the old piece was not carried over: ' + e)
      return result
    }
  }
}
const TRANSFER_GATES = {}                       // one check per rank and kind, shared by its recipes
function transferGateFor(n, wholeData) {
  const k = n + (wholeData ? ':data' : ':damage')
  if (!TRANSFER_GATES[k]) TRANSFER_GATES[k] = transferGate(n, wholeData)
  return TRANSFER_GATES[k]
}
function ruleMatches(rule, id) { return typeof rule == 'string' ? rule == id : rule.test(id) }
function recipeTier(r, open) {
  let out = null
  try { out = r.getOriginalRecipeResult() } catch (e) { }
  return recipeTierFor(String(r.getId()), out && !out.isEmpty() ? String(out.id) : '', out, open)
}
function recipeTierFor(id, outId, out, open) {
  let t = 0
  if (outId) t = tierOf(outId, out)
  if (!(outId && ITEM_TIER[outId] != null)) t = Math.max(t, MOD_TIER[id.split(':')[0]] || 0)
  TIERS.forEach(T => {
    if (T.tier <= t || T.tier > open) return
    if (((T.unlocks || {}).recipes || []).some(rule => ruleMatches(rule, id))) t = T.tier
  })
  return t
}
let GATED = {}                                  // recipe ids given the rank check this reload (for the audit)
let GATED_BY_TIER = {}
function gate(r, id, t) {
  r.modifyResult(RANK_GATES[t])
  GATED[id] = t
  GATED_BY_TIER[t] = (GATED_BY_TIER[t] || 0) + 1
}
// KubeJS only runs a result check on its own crafting recipes, and RecipeJS.createRecipe picks a recipe's serializer
// from its type. So a vanilla recipe ignores modifyResult (seen in game) unless its type is switched first. The recipe
// stays where it is with the same JSON, so its id, group, category, custom ingredients, result and mirroring don't change.
function useKubeJSType(event, r) {
  r.type = String(r.getType()) == 'minecraft:crafting_shapeless' ? event.shapeless : event.shaped
}
// Every player can craft up to this tier through catch-up, so recipes up to it need no check: they stay as the mod wrote
// them, and any machine can make them. Above it, some players haven't unlocked the recipe. A script can't tell whose
// machine is crafting (KubeJS gives the check the grid's items and window, nothing about the block), so no player means
// no result: an autocrafter can't make what anyone hasn't unlocked, and the two newest tiers are crafted by hand.
// At OPEN_ALL_TIER every tier is open to all.
function openToAllTier(open) {
  if (open >= OPEN_ALL_TIER) return STANDING.length
  return CATCH_UP_GAP > 0 ? Math.max(0, open - CATCH_UP_GAP) : 0
}
const MACHINE_IDS = {}
MACHINE_RECIPES.forEach(M => { MACHINE_IDS[M.id] = true })
// The Potato Press and Oven, once their tier is open. (event.remove doesn't reach a recipe added in the same event,
// seen on the test server, so a sealed one is never added.)
function addMachineRecipes(event, open) {
  MACHINE_RECIPES.forEach(M => {
    try {
      if (tierOf(M.id, null) > open) return            // sealed
      if (Item.of(M.id).isEmpty()) return            // startup_scripts/potato_press.js isn't installed
      event.shaped(M.id, M.pattern, M.key).id(M.id)
    } catch (e) { console.error('[BloodPool] ' + M.id + ' recipe: ' + e) }
  })
}
function stageCrafting(event, open) {
  let staged = 0, failed = 0
  const counts = {}
  try {
    event.forEachRecipe(CRAFTING_TYPES, r => {
      if (MACHINE_IDS[String(r.getId())]) return     // no rank needed (MACHINE_RECIPES)
      let t = 0
      try { t = recipeTier(r, open) } catch (e) { failed++; return }
      if (!(t > openToAllTier(open) && t <= open && t <= STANDING.length)) return
      try { useKubeJSType(event, r); gate(r, String(r.getId()), t); staged++; counts[t] = (counts[t] || 0) + 1 } catch (e) { failed++ }
    })
  } catch (e) { console.error('[BloodPool] Potato War: crafting recipes could not be given a rank check (rank does not gate crafting): ' + e); return }
  console.info('[BloodPool] Potato War: ' + staged + ' crafting recipes need a rank (' +
    Object.keys(counts).map(k => 'rank ' + k + ': ' + counts[k]).join(', ') + ')' + (failed ? '; ' + failed + ' could not be given one' : ''))
}

// ----- Mods' own crafting-table formats (CONVERT_RECIPE_TYPES) -----
function jsonItems(node, out) {
  if (Array.isArray(node)) node.forEach(x => jsonItems(x, out))
  else if (node && typeof node == 'object') {
    if (typeof node.item == 'string') out.push(node.item)
    Object.keys(node).forEach(k => { if (k != 'item' && node[k] && typeof node[k] == 'object') jsonItems(node[k], out) })
  }
  return out
}
// A recipe key entry as a KubeJS ingredient, or null if it uses something only the mod understands.
function keyIngredient(v) {
  if (Array.isArray(v)) {
    let parts = v.map(keyIngredient)
    return parts.some(x => x == null || typeof x != 'string') ? null : parts
  }
  if (!v || typeof v != 'object') return null
  const keys = Object.keys(v)
  if (keys.length == 1 && keys[0] == 'item') return String(v.item)
  if (keys.length == 1 && keys[0] == 'tag') return '#' + v.tag
  return null
}
function family(id) { return String(id).split(':')[1].replace(/^(basic|advanced|elite|ultimate)_/, '') }
function isMekUpgrade(j, outId, dataItems) {
  if (/factory/.test(outId)) return true
  return jsonItems(j.key || {}, []).some(i => /^mekanism/.test(i) && (family(i) == family(outId) || dataItems[i]))
}
let CONVERTED = { done: 0, upgrades: 0, skipped: 0, sealed: 0, failed: 0 }
function convertRecipes(event, open) {
  CONVERTED = { done: 0, upgrades: 0, skipped: 0, sealed: 0, failed: 0 }
  if (!CONVERT_RECIPE_TYPES.length) return
  const found = [], dataItems = {}
  try {
    event.forEachRecipe(CONVERT_RECIPE_TYPES.map(t => ({ type: t })), r => {
      try { found.push({ id: String(r.getId()), type: String(r.getType()), j: JSON.parse(String(r.json)) }) } catch (e) { CONVERTED.failed++ }
    })
  } catch (e) { console.error('[BloodPool] Mod crafting recipes could not be read (left as they are): ' + e); return }
  found.forEach(f => { if (f.type == 'mekanism:mek_data' && f.j.result && f.j.result.item) dataItems[f.j.result.item] = true })
  found.forEach(f => {
    try {
      let res = f.j.result || {}, outId = res.item ? String(res.item) : ''
      if (!outId && res.tag) {
        let ids = Ingredient.of('#' + res.tag).getItemIds().toArray()
        if (!ids.length) { CONVERTED.skipped++; return }
        outId = String(ids[0])
      }
      if (!outId || !f.j.pattern || !f.j.key) { CONVERTED.skipped++; return }
      let t = recipeTierFor(f.id, outId, null, open)
      if (t > open) { event.remove({ id: f.id }); CONVERTED.sealed++; return }   // missed by the removal (a tag result): seal it now
      if (t <= openToAllTier(open)) return                                       // open to everyone: left as it is
      if (f.type == 'mekanism:mek_data' && isMekUpgrade(f.j, outId, dataItems)) { CONVERTED.upgrades++; return }
      let gated = STANDING_CRAFTING && t >= 1 && t <= open && t <= STANDING.length
      let transfer = f.type == TRANSFER_TYPE
      if (transfer && !gated) return             // no rank to check: Cucumber's own recipe stays, and carries the data itself
      let key = {}, ok = true
      Object.keys(f.j.key).forEach(k => { let v = keyIngredient(f.j.key[k]); if (v == null) ok = false; else key[k] = v })
      if (!ok) { CONVERTED.skipped++; return }
      let count = Number(res.count) || 1
      let result = res.nbt ? Item.of(outId, count, typeof res.nbt == 'string' ? res.nbt : JSON.stringify(res.nbt)) : Item.of(outId, count)
      // The result item is not registered, so the recipe cannot make anything and needs no rank check.
      // Mystical Agriculture ships three of these: essence/chisel/{marble,basalt,limestone} are guarded by
      // forge:mod_loaded for chisel, which passes, but Chisel 2.0.0 for 1.20.1 no longer has those stone
      // types, so chisel:marble/raw and friends do not exist. Handing event.shaped an empty result logged
      // "ItemStack 'result' can't be empty!" on every reload and left the server on "KubeJS errors found [3]".
      if (result.isEmpty()) { CONVERTED.skipped++; return }
      let nr = event.shaped(result, f.j.pattern, key)
      if (!transfer) nr.noMirror()               // Cucumber's transfer recipe is an ordinary shaped one, so it mirrors
      nr.id(f.id)
      event.remove({ id: f.id })
      CONVERTED.done++
      if (transfer) {
        nr.modifyResult(transferGateFor(t, f.j.transfer_nbt === true))
        GATED[f.id] = t
        GATED_BY_TIER[t] = (GATED_BY_TIER[t] || 0) + 1
      } else if (gated) gate(nr, f.id, t)
    } catch (e) { CONVERTED.failed++ }
  })
  console.info('[BloodPool] Mod crafting recipes: ' + CONVERTED.done + ' rebuilt with the rank check; ' + CONVERTED.upgrades +
    ' Mekanism upgrades left as they are; ' + CONVERTED.skipped + ' skipped (unusual ingredients, an empty tag, or a result item that is not registered)' +
    (CONVERTED.sealed ? '; ' + CONVERTED.sealed + ' sealed (their tier is not open)' : '') +
    (CONVERTED.failed ? '; ' + CONVERTED.failed + ' failed (left as they are)' : ''))
}

// ----- /bloodpool audit -----
const TABLE_TYPES = /(crafting|shaped|shapeless|mek_data|copy_nbt|nbt_output|armor_upgrade|mana_upgrade|turn_and_copy|_upgrade$|_fluid$)/
const NOT_TABLE = { 'tconstruct:material_fluid': 1, 'create:mechanical_crafting': 1, 'draconicevolution:fusion_crafting': 1,
  'enderio:fire_crafting': 1, 'twilightforest:uncrafting': 1 }
function auditRequested() {
  try {
    let m = JsonIO.read(AUDIT_FLAG_FILE)
    if (m == null) return false
    let v = typeof m.get == 'function' ? m.get('requested') : m.requested
    return String(v) == 'true'
  } catch (e) { return false }
}
function outputsOf(j) {
  const out = []
  Object.keys(j || {}).forEach(k => { if (/^(result|results|output|outputs)$/.test(k)) jsonItems(j[k], out) })
  return out
}
function runAudit(event, open) {
  const ungated = [], survivors = []
  let total = 0
  event.forEachRecipe('*', r => {
    total++
    let id = String(r.getId()), type = String(r.getType())
    let out = null
    try { out = r.getOriginalRecipeResult() } catch (e) { }
    let outId = out && !out.isEmpty() ? String(out.id) : ''
    if (TABLE_TYPES.test(type.split(':')[1] || '') && !NOT_TABLE[type] && GATED[id] == null && CRAFTING_TYPES.every(c => c.type != type)) {
      let t = 0
      try { t = recipeTierFor(id, outId, out, open) } catch (e) { }
      if (t > openToAllTier(open) && ungated.length < 1000) ungated.push({ type: type, id: id, result: outId, tier: t })
    }
    let j = null
    try { j = JSON.parse(String(r.json)) } catch (e) { }
    outputsOf(j).forEach(o => {
      let t = tierOf(o, null)
      if (t > open && survivors.length < 1000) survivors.push({ id: id, type: type, item: o, tier: t, kubejsSeesIt: o == outId })
    })
  })
  const report = { open: open, recipes: total, gatedByTier: GATED_BY_TIER, converted: CONVERTED,
    ungatedCraftingRecipes: ungated, sealedItemsStillMade: survivors }
  try { JsonIO.write(AUDIT_FILE, report) } catch (e) { console.error('[BloodPool] Audit: could not write ' + AUDIT_FILE + ': ' + e) }
  try { JsonIO.write(AUDIT_FLAG_FILE, { requested: 'false' }) } catch (e) { }
  console.info('[BloodPool] Audit (tier ' + open + ', ' + total + ' recipes): ' + Object.keys(GATED).length + ' crafting recipes carry the rank check; ' +
    ungated.length + ' crafting-type recipes in a tier do not; ' + survivors.length + ' recipes still make a sealed item. Written to ' + AUDIT_FILE)
}

// ----- /bloodpool gatecheck -----
// The recipes the game holds now, not what this script tried: of those given a rank check on the last reload, how many
// have it. GATED alone can't tell: it recorded every attempt while most of them did nothing.
function gateCheck(server) {
  const seen = {}, inert = []
  let live = 0
  server.getRecipeManager().getRecipes().forEach(r => {
    let id = String(r.getId())
    if (GATED[id] == null) return
    seen[id] = true
    let has = false
    try { has = r.kjs$getModifyResult() != null } catch (e) { }
    if (has) live++
    else inert.push(id)
  })
  return { total: Object.keys(GATED).length, live: live, inert: inert, missing: Object.keys(GATED).filter(id => !seen[id]) }
}

// Create's Mixer, Press and Mechanical Crafter don't all run a recipe's check (the first two only read its result), but
// they all respect this list of Create's. Only recipes with a check use KubeJS's types, so these machines skip exactly
// those, and pick a recipe up once catch-up puts it back to vanilla.
ServerEvents.tags('minecraft:recipe_serializer', event => {
  if (STANDING_CRAFTING) event.add('create:automation_ignore', ['kubejs:shaped', 'kubejs:shapeless'])
})

// Rebuilds ore melting recipes without the byproducts in STRIP_BYPRODUCTS: the same id, ingredient, result, heat and time.
// (A recipe that loaded has already passed its conditions, so they aren't kept.)
function stripByproducts(event) {
  if (!STRIP_BYPRODUCTS) return
  const found = []
  event.forEachRecipe({ type: 'tconstruct:ore_melting' }, r => {
    try {
      let j = JSON.parse(String(r.json))
      let all = j.byproducts || []
      let keep = all.filter(b => !STRIP_BYPRODUCTS.test(String(b.fluid || b.tag || '')))
      if (keep.length == all.length) return
      if (keep.length) j.byproducts = keep
      else delete j.byproducts
      delete j.conditions
      found.push({ id: String(r.getId()), j: j })
    } catch (e) { console.error('[BloodPool] Byproducts: ' + e) }
  })
  found.forEach(f => {
    try {
      event.remove({ id: f.id })
      event.custom(f.j).id(f.id)
    } catch (e) { console.error('[BloodPool] Byproducts: ' + f.id + ': ' + e) }
  })
  console.info('[BloodPool] Byproducts removed from ' + found.length + ' ore melting recipes')
}
ServerEvents.recipes(event => {
  const open = tierFromFile()
  let removed = 0
  addMachineRecipes(event, open)
  TIERS.forEach(T => {
    if (T.tier <= open) return
    const u = T.unlocks || {}
    ;(u.mods || []).forEach(m => {
      // Items of this mod that open earlier (and are open now) keep their recipes.
      let keep = Object.keys(ITEM_TIER).filter(id => id.split(':')[0] == m && ITEM_TIER[id] <= open)
      let filter = keep.length ? { output: '@' + m, not: { output: keep } } : { output: '@' + m }
      event.remove(filter)
      event.remove(keep.length ? { mod: m, not: { output: keep } } : { mod: m })
      removed++
    })
    ;(u.items || []).forEach(id => { event.remove({ output: id }); removed++ })
    ;(u.tags || []).forEach(t => { event.remove({ output: '#' + String(t).replace(/^#/, '') }); removed++ })
    ;(u.recipes || []).forEach(r => { event.remove({ id: r }); removed++ })   // exact id or regex
  })
  if (STANDING_CRAFTING) Object.keys(BANNED_CRAFTERS).forEach(id => event.remove({ output: id }))
  console.info('[BloodPool] Recipes: tier ' + open + ' open; ' + removed + ' locked entries removed')
  try { stripByproducts(event) } catch (e) { console.error('[BloodPool] Byproducts: ' + e) }
  GATED = {}
  GATED_BY_TIER = {}
  convertRecipes(event, open)
  if (STANDING_CRAFTING) stageCrafting(event, open)
  if (auditRequested()) { try { runAudit(event, open) } catch (e) { console.error('[BloodPool] Audit failed: ' + e) } }
})


// ===================== FILLING THE POOL =====================

function credit(uuid, name, drops, coins) {
  if (!uuid) return
  const C = db().contributors
  if (!C[uuid]) C[uuid] = { name: name || '?', drops: 0, coins: 0 }
  if (name) C[uuid].name = name
  C[uuid].drops += drops
  C[uuid].coins += coins || 0
}
// The next tiers the Pool has reached are announced once each (an op still has to unlock them).
function checkReady(server) {
  const D = db()
  TIERS.forEach(T => {
    if (T.tier <= D.tier || D.announced[T.tier] || D.drops < T.drops) return
    D.announced[T.tier] = true
    if (!server) return
    announce(server, VOICE_BLOOD, line('ready', T))
    if (T.tier == D.tier + 1 && relicsShort(T) > 0) announce(server, VOICE_BLOOD, sealHolds(T))
    if (VOTES_TO_BREAK > 0 && T.tier == D.tier + 1) onlinePlayers(server).forEach(o => tell(o, VOICE_POOL, readyNotice(T, o)))
    onlinePlayers(server).filter(isOp).forEach(o => tell(o, VOICE_POOL, 'Tier ' + T.tier + ' is ready. ' +
      (VOTES_TO_BREAK > 0 ? 'Players break the seal with /bloodpool vote (' + VOTES_TO_BREAK + ' votes), or open it now with /bloodpool unlock.' : 'Unlock it with /bloodpool unlock (one tier at a time).')))
    console.info('[BloodPool] Tier ' + T.tier + ' is ready (' + D.drops + ' Drops)')
  })
}
function addDrops(n, source, uuid, name, coins) {
  n = Math.max(0, Math.round(Number(n) || 0))
  if (!n) return 0
  const D = db()
  D.drops += n
  D.from[source] = (D.from[source] || 0) + n
  credit(uuid, name, n, coins)
  checkReady(Utils.server)
  save()
  return n
}
function nextTier() { return tierDef(db().tier + 1) }
// Potatoes' share of tier T (POTATO_SHARE): { span (its Drops), allowed (what potatoes may pay), paid (what they have) }.
function potatoShare(T) {
  const prev = tierDef(T.tier - 1), span = T.drops - (prev ? prev.drops : 0)
  const share = POTATO_SHARE[T.tier] != null ? POTATO_SHARE[T.tier] : 1
  return { span: span, allowed: Math.floor(span * share), paid: db().potatoByTier[T.tier] || 0 }
}
function statusText() {
  const D = db(), cur = tierDef(D.tier), next = nextTier()
  let t = 'The Blood Pool: ' + fmt(D.drops) + ' Drops. ' + (cur ? 'Tier ' + cur.tier + ' (' + cur.name + ') is open.' : 'No tier is open yet.')
  if (!next) return t + ' Every tier is open.'
  t += ' Next: Tier ' + next.tier + ' (' + next.name + ') at ' + fmt(next.drops)
  if (D.drops < next.drops) {
    let S = potatoShare(next)
    return t + ' (' + fmt(next.drops - D.drops) + ' to go).' + (S.allowed < S.span ? ' Potatoes may pay ' + fmt(S.allowed) + ' of its ' +
      fmt(S.span) + ' Drops (' + fmt(S.paid) + ' paid); the rest must be blood.' : '')
  }
  if (relicsShort(next) > 0) return t + ': ready, but its seal holds until ' + relicsShort(next) + ' more of the Blood God\'s Regalia ' + (relicsShort(next) == 1 ? 'is' : 'are') +
    ' restored at his Shrine (' + relicsRestored() + ' of ' + relicsNeeded(next) + '; /regalia).'
  return t + (VOTES_TO_BREAK > 0 ? ': ready. ' + voteCount(next) + ' of ' + VOTES_TO_BREAK + ' votes to break the seal (/bloodpool vote).' : ': ready, waiting for the seal to break.')
}

// ----- Breaking the seal by vote (VOTES_TO_BREAK) -----
// db().vote = { tier, voters: { uuid: name } }: the votes for the next tier. Any tier change clears it (setTier).
function readyTier() { const D = db(), next = nextTier(); return next && D.drops >= next.drops ? next : null }
function votersFor(T) { const V = db().vote; return V && T && V.tier == T.tier && V.voters ? V.voters : {} }
function voteCount(T) { return Object.keys(votersFor(T)).length }
// ----- Relics break the seals (RELIC_SEALS) -----
function relicsNeeded(T) { return T && T.tier >= RELIC_SEALS.from ? Math.min(RELIC_SEALS.max, T.tier - RELIC_SEALS.from + 1) : 0 }
// How many seal relics are restored: -1 without part2/shrine.js (then no seal waits on them).
function relicsRestored() {
  const R = global.Regalia
  if (!R || typeof R.restoredForSeals != 'function') return -1
  try { return Number(R.restoredForSeals()) } catch (e) { return -1 }
}
function relicsShort(T) { const need = relicsNeeded(T), have = relicsRestored(); return need && have >= 0 ? Math.max(0, need - have) : 0 }
function sealHolds(T) { return 'The seal on Tier ' + T.tier + ' holds. Bring me ' + relicsShort(T) + (relicsRestored() > 0 ? ' more' : '') + ' of my Regalia.' }
// A relic restored (part2/shrine.js): if the ready tier's seal no longer waits on relics, the vote opens; if it still
// does, everyone hears how many more.
function relicsChanged(server) {
  const T = readyTier()
  if (!T || !server) return
  if (relicsShort(T) > 0) { announce(server, VOICE_BLOOD, sealHolds(T)); return }
  if (!relicsNeeded(T)) return
  announce(server, VOICE_BLOOD, 'The seal on Tier ' + T.tier + ' (' + T.name + ') can break now.')
  if (VOTES_TO_BREAK > 0) onlinePlayers(server).forEach(o => tell(o, VOICE_POOL, readyNotice(T, o)))
  onlinePlayers(server).filter(isOp).forEach(o => tell(o, VOICE_POOL, 'Tier ' + T.tier + '\'s relics are restored: /bloodpool unlock opens it now.'))
  console.info('[BloodPool] Tier ' + T.tier + '\'s seal no longer waits on relics (' + relicsRestored() + ' restored)')
}
function readyNotice(T, p) {
  if (relicsShort(T) > 0) return 'The Blood Pool overflows: Tier ' + T.tier + ' (' + T.name + ') is ready, but its seal holds until ' + relicsShort(T) + ' more of the Blood God\'s Regalia ' +
    (relicsShort(T) == 1 ? 'is' : 'are') + ' restored at his Shrine (/regalia).'
  const mine = p && votersFor(T)[uuidOf(p)]
  return 'The Blood Pool overflows: Tier ' + T.tier + ' (' + T.name + ') is ready. ' + voteCount(T) + ' of ' + VOTES_TO_BREAK +
    ' votes break the Ministry\'s seal. ' + (mine ? 'You have voted.' : 'Vote with /bloodpool vote.')
}
// A player's vote. { bad, text } for the reply. The last vote opens the tier through setTier, as /bloodpool unlock does.
function castVote(server, p) {
  if (!(VOTES_TO_BREAK > 0)) return { bad: true, text: 'Only the Ministry\'s overseers (ops) can break the seal.' }
  const D = db(), T = readyTier(), next = nextTier()
  if (!next) return { bad: true, text: 'Every tier is already open.' }
  if (!T) return { bad: true, text: 'Tier ' + next.tier + ' (' + next.name + ') isn\'t ready: the Pool needs ' + fmt(next.drops - D.drops) + ' more Drops.' }
  if (relicsShort(T) > 0) return { bad: true, text: sealHolds(T) + ' (' + relicsRestored() + ' of ' + relicsNeeded(T) + ' relics restored at the Shrine; /regalia)' }
  const u = uuidOf(p)
  if (!D.vote || D.vote.tier != T.tier) D.vote = { tier: T.tier, voters: {} }
  if (D.vote.voters[u]) return { bad: true, text: 'You have already voted to break the seal on Tier ' + T.tier + ' (' + voteCount(T) + ' of ' + VOTES_TO_BREAK + ').' }
  D.vote.voters[u] = nameOf(p)
  save()
  const n = voteCount(T)
  console.info('[BloodPool] ' + nameOf(p) + ' voted to break the seal on Tier ' + T.tier + ' (' + n + ' of ' + VOTES_TO_BREAK + ')')
  if (n < VOTES_TO_BREAK) {
    onlinePlayers(server).forEach(o => tell(o, VOICE_POOL, nameOf(p) + ' voted to break the seal on Tier ' + T.tier + ' (' + T.name + '): ' +
      n + ' of ' + VOTES_TO_BREAK + '. /bloodpool vote'))
    return { text: 'Your vote is counted: ' + n + ' of ' + VOTES_TO_BREAK + '.' }
  }
  const names = Object.keys(D.vote.voters).map(k => D.vote.voters[k])
  announce(server, VOICE_BLOOD, names.length + ' voices broke the Ministry\'s seal: ' + names.join(', ') + '.')
  setTier(server, T.tier, 'a vote (' + names.join(', ') + ')', true)
  const again = readyTier()
  if (again) onlinePlayers(server).forEach(o => tell(o, VOICE_POOL, 'The Pool already fills Tier ' + again.tier + ' too. A new vote: /bloodpool vote'))
  return { text: 'Yours was the vote that broke the seal. Tier ' + T.tier + ' (' + T.name + ') is open.' }
}
// A player takes their vote back while the seal still holds (once it breaks, the vote is spent).
function withdrawVote(server, p) {
  const D = db(), next = nextTier(), u = uuidOf(p)
  if (!next) return { bad: true, text: 'Every tier is already open.' }
  if (!D.vote || D.vote.tier != next.tier || !D.vote.voters || !D.vote.voters[u])
    return { bad: true, text: 'You haven\'t voted on Tier ' + next.tier + ' (' + next.name + '), so there is no vote to take back.' }
  delete D.vote.voters[u]
  save()
  const n = voteCount(next)
  console.info('[BloodPool] ' + nameOf(p) + ' withdrew a vote on Tier ' + next.tier + ' (' + n + ' of ' + VOTES_TO_BREAK + ')')
  onlinePlayers(server).forEach(o => tell(o, VOICE_POOL, nameOf(p) + ' withdrew a vote to break the seal on Tier ' + next.tier + ' (' + next.name + '): ' +
    n + ' of ' + VOTES_TO_BREAK + '.'))
  return { text: 'Your vote is withdrawn: ' + n + ' of ' + VOTES_TO_BREAK + '. You can vote again with /bloodpool vote.' }
}
function contents(T) {
  const u = T.unlocks || {}, parts = []
  if ((u.mods || []).length) parts.push('mods: ' + u.mods.join(', '))
  if ((u.items || []).length) parts.push(u.items.length + ' item' + (u.items.length == 1 ? '' : 's'))
  if ((u.tags || []).length) parts.push('tags: ' + u.tags.join(', '))
  if ((u.recipes || []).length) parts.push(u.recipes.length + ' recipe rule' + (u.recipes.length == 1 ? '' : 's'))
  if (T.tier == NETHER_TIER) parts.push('the Nether')
  if (T.tier == END_TIER) parts.push('the End')
  return parts.length ? parts.join('; ') : (T.tier == 12 ? 'the last seal' : 'nothing listed yet')
}

// Opens tier n (and everything below): saved, written to TIER_FILE, announced, then /reload brings the recipes back.
function setTier(server, n, by, announceIt) {
  const D = db()
  const rankBefore = {}, tierBefore = D.tier
  Object.keys(D.standing).forEach(u => { rankBefore[u] = standingOf(u).tier })
  D.tier = Math.max(0, Math.min(TIERS.length, n))
  D.vote = null                                   // votes to break the seal start again for the next tier
  D.unlocks.push({ tier: D.tier, t: Date.now(), by: by })
  Object.keys(D.announced).forEach(k => { if (Number(k) <= D.tier) delete D.announced[k] })
  if (tierBefore < REVEAL_TIER && D.tier >= REVEAL_TIER) {
    repriceRanks()
    if (announceIt) D.pending.push('reveal')
  }
  if (announceIt && tierBefore < OVEN_TIER && D.tier >= OVEN_TIER) D.pending.push('oven')
  save()
  writeTierFile(D.tier)
  const T = tierDef(D.tier)
  if (announceIt && T) {
    try {
      server.runCommandSilent('title @a times 10 80 20')
      server.runCommandSilent('title @a subtitle ' + JSON.stringify({ text: 'Tier ' + T.tier + ': ' + T.name, color: 'red' }))
      server.runCommandSilent('title @a title ' + JSON.stringify({ text: 'THE BLOOD POOL', color: 'dark_red', bold: true }))
      server.runCommandSilent('playsound minecraft:entity.wither.spawn master @a ~ ~ ~ 100 0.7')
    } catch (e) { }
    announce(server, VOICE_BLOOD, line('unlocked', T))
  }
  checkReady(server)
  save()
  const G = global.DimensionGates
  if (G) { try { G.sync(server, announceIt) } catch (e) { console.error('[BloodPool] dimension gates: ' + e) } }
  const K = global.BloodTank
  if (K) { try { K.sync(server, true) } catch (e) { console.error('[BloodPool] tank: ' + e) } }
  onlinePlayers(server).forEach(p => { try { syncStages(p) } catch (e) { } })
  // Ranks the Pool was holding back (RANK_LEAD) come now, with their rank-up lines.
  if (announceIt) Object.keys(rankBefore).forEach(u => {
    let after = standingOf(u).tier
    if (after > rankBefore[u]) { try { rankUp(server, playerByUuid(server, u), D.standing[u].name, after) } catch (e) { console.error('[BloodPool] rank-up: ' + e) } }
  })
  const PT = global.PotatoTree
  if (PT) { try { PT.catchUp(server) } catch (e) { console.error('[BloodPool] potato tree catch-up: ' + e) } }
  if (announceIt && T) onlinePlayers(server).forEach(p => { try { tierMessage(p, T) } catch (e) { console.error('[BloodPool] tier message: ' + e) } })
  console.info('[BloodPool] Tier set to ' + D.tier + ' by ' + by + '; reloading')
  server.scheduleInTicks(RELOAD_DELAY_TICKS, () => { try { server.runCommandSilent('reload') } catch (e) { console.error('[BloodPool] reload: ' + e) } })
}

// Each player, privately: what the new tier means for them (crafting by rank or catch-up, nodes now buyable).
function tierMessage(p, T) {
  const uuid = uuidOf(p), s = standingOf(uuid), acc = craftAccess(uuid)
  let text = 'Tier ' + T.tier + ' (' + T.name + ') is open.'
  if (T.tier <= STANDING.length) {
    if (acc >= T.tier) text += ' You can craft its items at a crafting table.'
    else text += ' Crafting its items at a table needs ' + rankName(T.tier) + ': ' + amountText(rankNeed(T.tier) - s.potatoes, T.tier) +
      ' more (/potatowar offer), or it comes to you by catch-up at Tier ' + Math.min(T.tier + CATCH_UP_GAP, OPEN_ALL_TIER) + '.'
  }
  const PT = global.PotatoTree
  if (PT) {
    let ready = []
    try { ready = PT.buyable(p) } catch (e) { }
    if (ready.length) text += ' Ready in the upgrade tree (/potatowar tree): ' + ready.join(', ') + '.'
  }
  tell(p, VOICE_WAR, text)
}

// The saved data is the authority; keep the file in step (a restart then loads the right recipes).
function syncFile(server) {
  const D = db(), f = readTierFile()
  if (f == D.tier) return
  writeTierFile(D.tier)
  if (f == null && D.tier == 0) return                         // first run: nothing was open anyway
  console.warn('[BloodPool] ' + TIER_FILE + ' said tier ' + f + ', the saved data says ' + D.tier + '; file fixed. Run /reload to apply the recipes.')
  onlinePlayers(server).filter(isOp).forEach(o => tell(o, VOICE_POOL, 'The tier file was out of step (' + f + ' vs ' + D.tier + '); fixed. Run /reload so recipes match.'))
}


// ----- The price revealed (REVEAL_TIER) -----
const PENDING_DELAY_TICKS = 120        // after the reload a tier opening starts, so the tier's own title has played
function revealed() { return db().tier >= REVEAL_TIER }
// The unit a tier's Potato War numbers count in: potatoes, or (after the reveal) Enchanted or Enchanted Baked Potatoes.
function unitFor(tier) {
  if (!revealed()) return POTATO_UNIT
  let u = POTATO_UNIT
  UNITS.forEach(x => { if (tier >= x.from) u = x })
  return u
}
// A number of potatoes' worth in a tier's unit, rounded up (what it takes): '1,200 Enchanted Potatoes'.
function amountText(potatoes, tier) {
  const u = unitFor(tier), n = Math.ceil(Math.max(0, potatoes) / u.worth)
  return fmt(n) + ' ' + (n == 1 ? u.one : u.many)
}
// Potatoes' worth rank n needs: its number (STANDING), in its tier's unit.
function rankNeed(n) { return STANDING[n - 1] * unitFor(n).worth }
// At the reveal, ranks are priced in their units. A rank's peak (kept when potatoes are stolen) can't stay above what
// a player could hold before the reveal (REVEAL_TIER: the Pool held the rest back), unless their offerings still buy
// it, or it was kept from before the cap (rankFloor).
function repriceRanks() {
  const D = db(), changed = []
  Object.keys(D.standing).forEach(u => {
    const r = D.standing[u], before = r.peak != null ? r.peak : 0
    r.peak = Math.max(Math.min(before, REVEAL_TIER), standingTierOf(r.potatoes || 0), D.rankFloor[u] || 0)
    if (r.peak < before) changed.push(r.name + ' ' + before + '->' + r.peak)
  })
  console.info('[BloodPool] The price is revealed: ranks above ' + REVEAL_TIER + ' now count ' + UNITS.map(x => x.many).join(' and ') +
    '. Peaks lowered: ' + (changed.length ? changed.join(', ') : 'none'))
  save()
}
function revealPrice(server) {
  try {
    server.runCommandSilent('title @a times 10 120 30')
    server.runCommandSilent('title @a subtitle ' + JSON.stringify({ text: REVEAL_TITLE.subtitle, color: 'gold' }))
    server.runCommandSilent('title @a title ' + JSON.stringify({ text: REVEAL_TITLE.title, color: 'dark_red', bold: true }))
    server.runCommandSilent('playsound minecraft:entity.elder_guardian.curse master @a ~ ~ ~ 100 0.6')
  } catch (e) { }
  REVEAL_LINES.forEach(l => announce(server, VOICE_BLOOD, l))
  announce(server, VOICE_WAR, REVEAL_WAR_LINE)
  console.info('[BloodPool] The price was revealed to the server')
}
// Story lines a tier opening queued (the reveal, the Oven) play once the reload it started is done.
function playPending(server) {
  const D = db()
  if (!D.pending.length) return
  const list = D.pending.slice()
  D.pending = []
  save()
  server.scheduleInTicks(PENDING_DELAY_TICKS, () => {
    list.forEach(k => {
      try {
        if (k == 'reveal') revealPrice(server)
        else if (k == 'oven') announce(server, VOICE_WAR, OVEN_WAR_LINE)
      } catch (e) { console.error('[BloodPool] ' + k + ': ' + e) }
    })
  })
}

// The saved data is the authority for the open tier; the file only follows it.
ServerEvents.loaded(event => { syncFile(event.server); playPending(event.server) })
if (Utils.server) { syncFile(Utils.server); playPending(Utils.server) }


// ===================== THE POTATO TITHE =====================

let ZonedDateTime = null, ZoneId = null
try { ZonedDateTime = Java.loadClass('java.time.ZonedDateTime'); ZoneId = Java.loadClass('java.time.ZoneId') } catch (e) { }
// The tithe day: a date that turns over at TITHE_RESET_HOUR in TITHE_ZONE (daylight saving included).
function titheDay() {
  if (ZonedDateTime && ZoneId) {
    try { return String(ZonedDateTime.now(ZoneId.of(TITHE_ZONE)).minusHours(TITHE_RESET_HOUR).toLocalDate().toString()) } catch (e) { }
  }
  return new Date(Date.now() - 9 * 3600000).toISOString().slice(0, 10)   // fallback: about 4 am Central
}
function potatoToday(uuid) {
  const D = db(), day = titheDay()
  if (D.potatoDay != day) { D.potatoDay = day; D.potatoDrops = 0; D.potatoByPlayer = {} }
  return { server: D.potatoDrops || 0, player: D.potatoByPlayer[uuid] || 0 }
}
// Drops this player may still tithe today; -1 = no limit.
function potatoRoom(uuid) {
  if (POTATO_DROPS_CAP_PER_DAY <= 0 && POTATO_DROPS_CAP_PER_PLAYER <= 0) return -1
  const t = potatoToday(uuid)
  let room = -1
  if (POTATO_DROPS_CAP_PER_DAY > 0) room = POTATO_DROPS_CAP_PER_DAY - t.server
  if (POTATO_DROPS_CAP_PER_PLAYER > 0) {
    let mine = POTATO_DROPS_CAP_PER_PLAYER - t.player
    room = room < 0 ? mine : Math.min(room, mine)
  }
  return Math.max(0, room)
}
// Main inventory and hotbar (slots 0-35), the same slots the black market takes coins from.
function potatoWorth(s) {
  if (!s || s.isEmpty()) return 0
  // Marked items aren't ordinary potatoes: the Shrine's Potato King's Potatoes (part2/shrine.js) are for its altar only.
  try { if (s.nbt != null && s.nbt.contains('trollcraft')) return 0 } catch (e) { }
  return POTATO_WORTH[String(s.id)] || 0
}
function countPotatoes(p) {
  const inv = p.inventory
  let n = 0
  for (let i = 0; i < 36; i++) { let s = inv.getItem(i), w = potatoWorth(s); if (w) n += w * s.getCount() }
  return n
}
// Every worth in POTATO_WORTH, smallest first.
const WORTHS = Object.keys(POTATO_WORTH).map(k => POTATO_WORTH[k]).filter((w, i, a) => a.indexOf(w) == i).sort((a, b) => a - b)
const KIND_NAMES = { 1: ['loose potato', 'loose potatoes'], 9: ['crate', 'crates'], 160: ['Enchanted Potato', 'Enchanted Potatoes'],
  25600: ['Enchanted Baked Potato', 'Enchanted Baked Potatoes'] }
// Takes n potatoes' worth, the smallest kinds first (loose potatoes, crates, Enchanted, Enchanted Baked). Change from
// the last one broken comes back as Enchanted Potatoes and potatoes.
function takePotatoes(p, n) {
  const inv = p.inventory
  let left = n
  WORTHS.forEach(worth => {
    for (let i = 0; i < 36 && left > 0; i++) {
      let s = inv.getItem(i)
      if (potatoWorth(s) != worth) continue
      let use = Math.min(s.getCount(), Math.ceil(left / worth))
      s.shrink(use)
      left -= use * worth
    }
  })
  if (left < 0) giveChange(p, -left)
  return left <= 0
}
function giveChange(p, n) {
  ;[[POTATO_WORTH['kubejs:enchanted_potato'], 'kubejs:enchanted_potato'], [1, 'minecraft:potato']].forEach(c => {
    let k = Math.floor(n / c[0])
    n -= k * c[0]
    while (k > 0) { let m = Math.min(64, k); p.give(Item.of(c[1], m)); k -= m }
  })
}
// For a price that's paid exactly (the upgrade tree's nodes, part2/potato_tree.js): what a player carries that fits in
// `need` potatoes' worth, the biggest kinds first. A kind worth more than what's still needed is left alone, so no change
// is ever given, and loose potatoes fill the last of it (owner decision, 2026-11-25). Only kinds worth a whole number of
// `unit` (what the price counts, in potatoes) are taken: a price in Enchanted Potatoes takes no crates.
// { worth: the potatoes' worth it would take, kinds: [{ name, worth, count }] taken, left: the kinds the player still
//   carries that didn't fit, take(), putBack() (the same stacks, if the price couldn't be paid after all) }
function exactPotatoes(p, need, unit) {
  const inv = p.inventory, picks = [], kinds = [], left = []
  let worth = 0
  WORTHS.slice().reverse().forEach(w => {
    if (w % unit != 0) return
    let used = 0, kept = 0
    for (let i = 0; i < 36; i++) {
      let s = inv.getItem(i)
      if (potatoWorth(s) != w) continue
      let use = Math.min(s.getCount(), Math.max(0, Math.floor((need - worth) / w)))
      if (use > 0) { picks.push({ slot: i, count: use }); worth += use * w; used += use }
      kept += s.getCount() - use
    }
    const name = KIND_NAMES[w] || ['potato item', 'potato items']
    if (used > 0) kinds.push({ name: used == 1 ? name[0] : name[1], worth: w, count: used })
    if (kept > 0) left.push({ name: name[1], worth: w, count: kept })
  })
  const taken = []
  return {
    worth: worth, kinds: kinds, left: left,
    take: () => picks.forEach(k => {
      const s = inv.getItem(k.slot), copy = s.copy()
      copy.setCount(k.count)
      taken.push(copy)
      s.shrink(k.count)
    }),
    putBack: () => taken.splice(0, taken.length).forEach(c => p.give(c)),
  }
}


// ===================== THE POTATO WAR =====================

function standingTierOf(potatoes) {
  let n = 0
  STANDING.forEach((need, i) => { if (potatoes >= rankNeed(i + 1)) n = i + 1 })
  return n
}
function rankName(n) { return RANKS[n] || ('Potato rank ' + n) }
// The highest rank a player's potatoes have bought (kept when potatoes are lost). A record from before `peak` existed
// starts at the rank its potatoes buy now, so nobody's rank changed when it was added.
function peakOf(r) {
  if (!r) return 0
  if (r.peak != null) return r.peak
  return standingTierOf(r.potatoes || 0)
}
// The Pool tier rank n needs (RANK_LEAD), and the highest rank the open tier allows.
function tierForRank(n) { return RANK_LEAD == null ? 0 : Math.max(0, n - RANK_LEAD) }
function rankCap() { return RANK_LEAD == null ? STANDING.length : Math.max(0, Math.min(STANDING.length, db().tier + RANK_LEAD)) }
// { potatoes, tier (the rank: capped by the Pool, or kept from before the cap), rank (its name), next (potatoes for the
//   next rank, 0 = top), nextRank, earned (the rank the potatoes alone would give), held (the Pool tier the next rank
//   waits for, 0 = none), kept (true when the rank is above the cap because it was held before the cap) }
// earned is the highest rank the potatoes have ever bought (the peak): losing potatoes (a Purge's Potato Heist) never
// lowers a rank. Only an op's /potatowar set resets the peak. A kept rank never exceeds what was earned.
function standingOf(uuid) {
  const D = db(), r = D.standing[uuid]
  const potatoes = r ? r.potatoes || 0 : 0, earned = Math.max(standingTierOf(potatoes), peakOf(r)), capped = Math.min(earned, rankCap())
  const tier = Math.max(capped, Math.min(D.rankFloor[uuid] || 0, earned))
  const top = tier >= STANDING.length
  return { potatoes: potatoes, tier: tier, rank: rankName(tier), next: top ? 0 : rankNeed(tier + 1), nextRank: top ? '' : rankName(tier + 1),
    earned: earned, held: !top && tier >= rankCap() ? tierForRank(tier + 1) : 0, kept: tier > capped }
}
// What a player has offered: potatoes, or after the reveal their worth (Enchanted ones count 160 and 25,600).
function worthText(potatoes) { return fmt(potatoes) + (revealed() ? ' potatoes\' worth' : ' potatoes') }
function standingText(s) {
  const nt = s.tier + 1
  let t = worthText(s.potatoes) + ' offered: ' + s.rank + (s.kept ? ' (kept from before ranks waited for the Blood Pool)' : '') + '.'
  if (!s.next) return t + ' The highest rank there is.'
  if (s.held) return t + ' ' + s.nextRank + ' waits for the Blood Pool to open Tier ' + s.held +
    (s.potatoes >= s.next ? ' (your offerings already cover it).' : ', and needs ' + amountText(s.next, nt) + ' (' + amountText(s.next - s.potatoes, nt) + ' to go).')
  return t + ' ' + s.nextRank + ' at ' + amountText(s.next, nt) + ' (' + amountText(s.next - s.potatoes, nt) + ' to go).'
}
function playerByUuid(server, uuid) { return onlinePlayers(server).filter(o => uuidOf(o) == uuid)[0] || null }
// Gives the player the stages for every rank they hold and takes away the rest (an op may lower a rank).
// The tiers a player can craft at a table: their rank, or the catch-up tier if that's higher.
function catchUpTier() {
  if (db().tier >= OPEN_ALL_TIER) return STANDING.length      // Full Measure opens every tier to everyone
  return CATCH_UP_GAP > 0 ? Math.max(0, Math.min(STANDING.length, db().tier - CATCH_UP_GAP)) : 0
}
function craftAccess(uuid) { return Math.max(standingOf(uuid).tier, catchUpTier()) }
function setStage(st, p, stage, on) {
  try {
    if (on) { if (!st.has(stage)) st.add(stage) }
    else if (st.has(stage)) st.remove(stage)
  } catch (e) { console.error('[BloodPool] stage ' + stage + ' for ' + nameOf(p) + ': ' + e) }
}
// Gives the player the stages for every rank they can craft at (rank or catch-up) and every open Pool tier, and
// takes away the rest (an op may lower a rank or the tier).
function syncStages(p) {
  let st = null
  try { st = p.stages } catch (e) { }
  if (!st) return
  const n = craftAccess(uuidOf(p)), open = db().tier
  for (let i = 1; i <= STANDING.length; i++) setStage(st, p, STAGE_PREFIX + i, i <= n)
  for (let i = 1; i <= TIERS.length; i++) setStage(st, p, TIER_STAGE_PREFIX + i, i <= open)
  setStage(st, p, REVEAL_STAGE, revealed())
}
function rankUp(server, p, name, n) {
  if (p) {
    try {
      server.runCommandSilent('title ' + name + ' times 10 70 20')
      server.runCommandSilent('title ' + name + ' subtitle ' + JSON.stringify({ text: 'Techno\'s Potato War', color: 'yellow' }))
      server.runCommandSilent('title ' + name + ' title ' + JSON.stringify({ text: rankName(n), color: 'gold', bold: true }))
      server.runCommandSilent('playsound minecraft:ui.toast.challenge_complete master ' + name + ' ~ ~ ~ 1 1')
    } catch (e) { }
    tell(p, VOICE_WAR, 'You are now a ' + rankName(n) + '. You can craft Tier ' + n + '\'s items at a crafting table once the Blood Pool opens it.')
  }
  if (RANKUP_PUBLIC) announce(server, VOICE_WAR, name + ' has risen to ' + rankName(n) + ' in Techno\'s Potato War.')
  console.info('[BloodPool] Potato War: ' + name + ' is now rank ' + n + ' (' + rankName(n) + ')')
}
// Sets a player's lifetime offered potatoes. Online players get their stages at once (offline ones at login).
// resetPeak: an op setting a player's total may lower their rank; offers, hand-ins, /potatowar add and Heist thefts
// never do (the peak keeps it).
function setStanding(server, uuid, name, potatoes, announceIt, resetPeak) {
  const D = db(), before = standingOf(uuid).tier, peakBefore = standingOf(uuid).earned
  if (!D.standing[uuid]) D.standing[uuid] = { name: name || '?', potatoes: 0 }
  if (name) D.standing[uuid].name = name
  D.standing[uuid].potatoes = Math.max(0, Math.round(potatoes))
  const bought = standingTierOf(D.standing[uuid].potatoes)
  D.standing[uuid].peak = resetPeak ? bought : Math.max(peakBefore, bought)
  save()
  const after = standingOf(uuid).tier
  const p = server ? playerByUuid(server, uuid) : null
  if (p) syncStages(p)
  if (announceIt && server && after > before) rankUp(server, p, D.standing[uuid].name, after)
  return after
}
// A player by name: online, or one the Potato War already knows. { uuid, name } or null.
function standingTarget(server, name) {
  const low = String(name).toLowerCase()
  const p = onlinePlayers(server).filter(o => nameOf(o).toLowerCase() == low)[0]
  if (p) return { uuid: uuidOf(p), name: nameOf(p) }
  const S = db().standing, u = Object.keys(S).filter(k => String(S[k].name).toLowerCase() == low)[0]
  return u ? { uuid: u, name: S[u].name } : null
}

PlayerEvents.loggedIn(event => { try { syncStages(event.player) } catch (e) { console.error('[BloodPool] login stages: ' + e) } })
// While the next tier is ready, everyone who logs on is told, with the vote count (after the join messages).
PlayerEvents.loggedIn(event => {
  const p = event.player
  if (!p || !(VOTES_TO_BREAK > 0) || !Utils.server) return
  try {
    Utils.server.scheduleInTicks(LOGIN_NOTICE_DELAY_TICKS, () => {
      try { let T = readyTier(); if (T) tell(p, VOICE_POOL, readyNotice(T, p)) } catch (e) { }
    })
  } catch (e) { }
})

// The rank needed to place this block (an autocrafter), or 0.
function autocrafterRank(id) {
  const a = Object.prototype.hasOwnProperty.call(AUTOCRAFTERS, id) ? AUTOCRAFTERS[id] : null
  if (!a) return 0
  const n = Number(a.rank) > 0 ? Number(a.rank) : tierOf(id, null)
  return Math.max(0, Math.min(STANDING.length, n))
}
// After a refused placement the client thinks the item was used and takes it off the screen. The server still holds it
// and never corrects the client, because its own copy didn't change, so the whole window has to be sent again. KubeJS's
// sendInventoryUpdate only sends changes, which isn't enough. A tick later, once the refusal has finished.
function resyncInventory(p) {
  try {
    Utils.server.scheduleInTicks(1, () => { try { p.containerMenu.sendAllDataToRemote() } catch (e) { } })
  } catch (e) { }
}
function bannedFor(p, id) {
  if (!p || !Object.prototype.hasOwnProperty.call(BANNED_CRAFTERS, id) || isOp(p)) return false
  try { if (p.isCreative()) return false } catch (e) { }
  return true
}
function tellBanned(p, id) { tell(p, VOICE_WAR, 'The ' + BANNED_CRAFTERS[id] + ' can\'t be used in the Potato War: it would craft things for players who haven\'t unlocked them.') }
BlockEvents.rightClicked(event => {
  if (!STANDING_CRAFTING) return
  const p = event.player
  let id = String(event.block.id)
  if (!bannedFor(p, id)) {
    let s = event.item
    id = s && !s.isEmpty() ? String(s.id) : ''
    if (id != BANNED_USE_ITEM || !bannedFor(p, id)) return
  }
  tellBanned(p, id)
  resyncInventory(p)
  event.cancel()
})
BlockEvents.placed(event => {
  if (!STANDING_CRAFTING) return
  const p = event.player
  if (!p) return
  const id = String(event.block.id)
  if (bannedFor(p, id)) { tellBanned(p, id); resyncInventory(p); event.cancel() }
  if (global.PotatoTree && global.PotatoTree.handlesPlacing) return   // the upgrade tree decides (part2/potato_tree.js)
  const need = autocrafterRank(id)
  if (!need || isOp(p)) return
  try { if (p.isCreative()) return } catch (e) { }
  const mine = standingOf(uuidOf(p))
  if (mine.tier >= need) return
  tell(p, VOICE_WAR, 'Only a ' + rankName(need) + ' or higher knows how to set up a ' + AUTOCRAFTERS[id].name + '. You are ' + mine.rank + '. (/potatowar)')
  resyncInventory(p)
  event.cancel()
})

// Use, place and spawn locks (USE_LOCKS, PLACE_LOCKS, SPAWN_LOCKS). A refused click stops the item's own use before
// it starts, so nothing happens on the server. The client has already started it on its own screen (and may have
// spent ammo there: the raygun reloads with a Uranium Rod), so the inventory is sent again.
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k)
const PLACE_LOCKED = {}, OPEN_LOCKED = {}
PLACE_LOCKS.forEach(id => { PLACE_LOCKED[String(id)] = true })
OPEN_LOCKS.forEach(id => { OPEN_LOCKED[String(id)] = true })
// The tier a use, wear, wield, carry or projectile lock waits for: the item's own (tierOf), or a later one in
// LOCK_TIERS.
function lockTierOf(id, s) {
  const t = tierOf(id, s)
  return own(LOCK_TIERS, id) && LOCK_TIERS[id] > t ? LOCK_TIERS[id] : t
}
function lockedNow(id, s) { return lockTierOf(id, s) > db().tier }
// A kit item the Gladiator Arena, the Purge or the Shrine's night handed out for a match (KIT_MARKS): never held.
function eventKit(s) {
  let t = null
  try { t = s.nbt } catch (e) { }
  if (t == null) return false
  try { return KIT_MARKS.some(k => !!t.contains(k)) } catch (e) { }
  const str = String(t)
  return KIT_MARKS.some(k => str.indexOf(k + ':1b') >= 0)
}
Object.keys(USE_LOCKS).forEach(id => {
  if (['use', 'block', 'mob'].indexOf(USE_LOCKS[id]) < 0) console.warn('[BloodPool] USE_LOCKS: ' + id + ': "' + USE_LOCKS[id] + '" should be use, block or mob')
  if (!lockTierOf(id, null)) console.warn('[BloodPool] USE_LOCKS: ' + id + ' is in no tier, so it is never locked')
})
PLACE_LOCKS.forEach(id => { if (!tierOf(id, null)) console.warn('[BloodPool] PLACE_LOCKS: ' + id + ' is in no tier, so it is never locked') })
OPEN_LOCKS.forEach(id => { if (!tierOf(id, null)) console.warn('[BloodPool] OPEN_LOCKS: ' + id + ' is in no tier, so it is never locked') })
Object.keys(SPAWN_LOCKS).forEach(t => { if (!tierOf(SPAWN_LOCKS[t], null)) console.warn('[BloodPool] SPAWN_LOCKS: ' + SPAWN_LOCKS[t] + ' is in no tier, so ' + t + ' is never stopped') })
Object.keys(PROJECTILE_LOCKS).forEach(t => { if (!lockTierOf(PROJECTILE_LOCKS[t], null)) console.warn('[BloodPool] PROJECTILE_LOCKS: ' + PROJECTILE_LOCKS[t] + ' is in no tier, so ' + t + ' is never stopped') })
const WEAR_LOCKED = {}, WIELD_LOCKED = {}, CARRY_LOCKED = {}
function listLocks(list, name, into) {
  list.forEach(id => {
    into[String(id)] = true
    if (!lockTierOf(id, null)) console.warn('[BloodPool] ' + name + ': ' + id + ' is in no tier, so it is never locked')
  })
}
listLocks(WEAR_LOCKS, 'WEAR_LOCKS', WEAR_LOCKED)
listLocks(WIELD_LOCKS, 'WIELD_LOCKS', WIELD_LOCKED)
listLocks(CARRY_LOCKS, 'CARRY_LOCKS', CARRY_LOCKED)
function heldBy(locked, s) {
  if (!s || s.isEmpty()) return false
  const id = String(s.id)
  return own(locked, id) && lockedNow(id, s) && !eventKit(s)
}
function wearLocked(s) { return heldBy(WEAR_LOCKED, s) }
function wieldLocked(s) { return heldBy(WIELD_LOCKED, s) }
function carryLocked(s) { return heldBy(CARRY_LOCKED, s) }
// The click modes an item is refused in: 'use' everywhere it's used; 'block' or 'mob' also when clicked on one. A
// wield-locked item is refused in the air and on blocks. A wear-locked one is refused in the air, where a right-click
// puts armour (or Curios gloves) on.
function useLockOf(s, where) {
  if (!s || s.isEmpty()) return ''
  const id = String(s.id)
  if (own(WIELD_LOCKED, id)) return (where == 'use' || where == 'block') && wieldLocked(s) ? 'block' : ''
  if (own(WEAR_LOCKED, id)) return where == 'use' && wearLocked(s) ? 'use' : ''
  if (!own(USE_LOCKS, id)) return ''
  const mode = USE_LOCKS[id]
  if (where != 'use' && mode != where) return ''
  return lockedNow(id, s) && !eventKit(s) ? mode : ''
}
function exemptFromSeals(p) {
  try { return !!(p.isCreative() || p.isSpectator()) } catch (e) { return false }
}
// The item's own name, translated on the player's screen (a renamed item keeps its real name here).
function itemKey(s) {
  let key = ''
  try { key = String(s.getDescriptionId()) } catch (e) { }
  return key || 'item.' + String(s.id).replace(':', '.')
}
// "The <name> is sealed until the Blood Pool opens Tier n (name)." on the action bar (chat if that fails), with any
// extra words after it.
function tellSealed(p, key, n, extra) {
  const T = tierDef(n)
  const parts = [{ text: 'The ', color: 'red' }, { translate: key, color: 'red' },
    { text: ' is sealed until the Blood Pool opens Tier ' + n + (T ? ' (' + T.name + ')' : '') + '.' + (extra || ''), color: 'red' }]
  let shown = false
  try { p.setStatusMessage(comp(parts)); shown = true } catch (e) { }
  if (!shown) { try { p.tell(comp(parts)) } catch (e) { } }
  resyncInventory(p)
}
function refuseUse(event, where) {
  const p = event.player, s = event.item
  if (!p || !useLockOf(s, where) || exemptFromSeals(p)) return
  tellSealed(p, itemKey(s), lockTierOf(String(s.id), s))
  event.cancel()
}
ItemEvents.rightClicked(event => refuseUse(event, 'use'))
BlockEvents.rightClicked(event => refuseUse(event, 'block'))
ItemEvents.entityInteracted(event => refuseUse(event, 'mob'))
BlockEvents.placed(event => {
  const id = String(event.block.id)
  if (!own(PLACE_LOCKED, id) || !isLocked(id, null)) return
  const p = event.player
  if (p && exemptFromSeals(p)) return
  if (p) tellSealed(p, 'block.' + id.replace(':', '.'), tierOf(id, null))
  event.cancel()
})
// A sealed machine placed before its seal (OPEN_LOCKS) can't be opened, by a player or a Deployer.
BlockEvents.rightClicked(event => {
  const id = String(event.block.id)
  if (!own(OPEN_LOCKED, id) || !isLocked(id, null)) return
  const p = event.player
  if (!p || exemptFromSeals(p)) return
  tellSealed(p, 'block.' + id.replace(':', '.'), tierOf(id, null))
  event.cancel()
})
function entityType(e) {
  try { let t = e.getEncodeId(); if (t != null) return String(t) } catch (err) { }
  try { return String(e.type) } catch (err) { return '' }
}
// Wield locks (WIELD_LOCKS): a hit with a sealed weapon in either hand does nothing, and no block breaks under one.
// Either hand, because Better Combat (in the pack) lets two one-handed weapons take turns: its off-hand swing swaps the
// off-hand weapon's damage in, and only Minecraft's own attack code sees that item as the main hand
// (PlayerEntityMixin.getMainHandStack_Redirect, read with javap), so the main hand alone would let a sealed sword
// strike from the off hand.
function attackerOf(source) {
  if (!source) return null
  let p = null
  try { p = source.player } catch (e) { }
  if (p) return p
  try { let a = source.actual; if (a && a.isPlayer()) return a } catch (e) { }
  return null
}
// A sealed projectile (PROJECTILE_LOCKS) fired by a player does nothing either: the hit's direct entity is the arrow.
function sealedShot(source) {
  let d = null
  try { d = source.directEntity } catch (e) { }
  if (!d) return ''
  const t = entityType(d)
  return own(PROJECTILE_LOCKS, t) && lockedNow(PROJECTILE_LOCKS[t], null) ? PROJECTILE_LOCKS[t] : ''
}
EntityEvents.hurt(event => {
  let source = null
  try { source = event.source } catch (e) { return }
  const p = attackerOf(source)
  if (!p || exemptFromSeals(p)) return
  let s = null, o = null
  try { s = p.mainHandItem } catch (e) { return }
  try { o = p.offHandItem } catch (e) { }
  const shot = sealedShot(source)
  const held = shot ? null : wieldLocked(s) ? s : wieldLocked(o) ? o : null
  if (!shot && !held) return
  if (shot) tellSealed(p, 'item.' + shot.replace(':', '.'), lockTierOf(shot, null))
  else tellSealed(p, itemKey(held), lockTierOf(String(held.id), held))
  event.cancel()
})
BlockEvents.broken(event => {
  const p = event.player
  if (!p || exemptFromSeals(p)) return
  let s = null
  try { s = p.mainHandItem } catch (e) { return }
  if (!wieldLocked(s)) return
  tellSealed(p, itemKey(s), lockTierOf(String(s.id), s))
  event.cancel()
})
// Wear locks (WEAR_LOCKS): every WEAR_CHECK_TICKS, a sealed piece found in an armour or Curios slot is taken off into
// the inventory, or dropped at the player's feet if it's full.
let CuriosApi = null
try { CuriosApi = Java.loadClass('top.theillusivec4.curios.api.CuriosApi') } catch (e) {
  console.warn('[BloodPool] Curios not found, so sealed gear in Curios slots (the Aether\'s gloves) is not taken off: ' + e)
}
function curiosOf(p) {
  if (!CuriosApi) return null
  try {
    let opt = CuriosApi.getCuriosInventory(p).resolve()
    if (opt.isPresent()) return opt.get().getEquippedCurios()
  } catch (e) { }
  return null
}
function noItem() { try { return Item.empty } catch (e) { return Item.of('minecraft:air') } }
const SLOT_3_LOCKED = {}
SLOT_3_LOCKS.forEach(id => { SLOT_3_LOCKED[String(id)] = true })
// A piece taken off goes back into the main inventory, but never into slot 3 (see SLOT_3_LOCKS); with no room it's
// dropped at the player's feet.
function putBack(p, s) {
  const inv = p.inventory
  for (let i = 9; i < 36; i++) { if (inv.getItem(i).isEmpty()) { inv.setItem(i, s); return } }
  for (let i = 0; i < 9; i++) { if (i != 3 && inv.getItem(i).isEmpty()) { inv.setItem(i, s); return } }
  let dropped = false
  try { p.drop(s, false); dropped = true } catch (e) { }
  if (!dropped) p.give(s)
}
// A sealed item that works by being carried (CARRY_LOCKS) goes into the player's ender chest; with no room there it's
// dropped at their feet. Returns where it went.
function stash(p, s) {
  let ec = null
  try { ec = p.enderChestInventory } catch (e) { }
  let size = 0
  try { if (ec) size = Number(ec.getContainerSize()) } catch (e) { }
  for (let i = 0; i < size; i++) {
    let cur = null
    try { cur = ec.getItem(i) } catch (e) { }
    if (cur && cur.isEmpty()) { ec.setItem(i, s); return 'ender' }
  }
  let dropped = false
  try { p.drop(s, false); dropped = true } catch (e) { }
  if (!dropped) p.give(s)
  return 'feet'
}
// The wear and carry locks: sealed armour comes off (armour slots, Curios, and main slot 3 for SLOT_3_LOCKS) back
// into the inventory, and sealed carried items (main inventory, off hand, Curios) go to the ender chest.
function enforceSeals(p) {
  if (exemptFromSeals(p)) return 0
  const off = [], carried = []
  const inv = p.inventory
  for (let i = 36; i <= 39; i++) {
    let s = inv.getItem(i)
    if (!wearLocked(s)) continue
    inv.setItem(i, noItem())
    off.push(s)
  }
  const s3 = inv.getItem(3)
  if (wearLocked(s3) && own(SLOT_3_LOCKED, String(s3.id))) {
    inv.setItem(3, noItem())
    off.push(s3)
  }
  for (let i = 0; i <= 40; i++) {
    if (i >= 36 && i <= 39) continue
    let s = inv.getItem(i)
    if (!carryLocked(s)) continue
    inv.setItem(i, noItem())
    carried.push(s)
  }
  const cur = curiosOf(p)
  if (cur) {
    for (let i = 0; i < Number(cur.getSlots()); i++) {
      let s = cur.getStackInSlot(i)
      let worn = wearLocked(s)
      if (!worn && !carryLocked(s)) continue
      cur.setStackInSlot(i, noItem())
      if (worn) off.push(s)
      else carried.push(s)
    }
  }
  off.forEach(s => putBack(p, s))
  let where = ''
  carried.forEach(s => { where = stash(p, s) })
  if (off.length) {
    tellSealed(p, itemKey(off[0]), lockTierOf(String(off[0].id), off[0]))
    console.info('[BloodPool] Took sealed gear off ' + nameOf(p) + ': ' + off.map(s => String(s.id)).join(', '))
  }
  if (carried.length) {
    tellSealed(p, itemKey(carried[0]), lockTierOf(String(carried[0].id), carried[0]),
      where == 'ender' ? ' It\'s in your ender chest.' : ' It was dropped at your feet.')
    console.info('[BloodPool] Put sealed carried items of ' + nameOf(p) + ' away (' + where + '): ' + carried.map(s => String(s.id)).join(', '))
  }
  return off.length + carried.length
}
// Sealed armour put on from the inventory screen or by a dispenser comes off at once, not at the next check: a piece's
// powers (a resonarium set's damage cut, warden leggings' speed) must not work for the second in between. A sealed
// carried item goes away as soon as it's picked up. The event hands over a copy of the changed item, so the real slots
// are checked. Curios slots aren't part of the player's inventory, so they wait for the check every WEAR_CHECK_TICKS.
PlayerEvents.inventoryChanged(event => {
  if (!wearLocked(event.item) && !carryLocked(event.item)) return
  try { enforceSeals(event.player) } catch (e) { console.error('[BloodPool] Wear lock: ' + e) }
})
let wearTicks = 0
ServerEvents.tick(event => {
  wearTicks++
  if (wearTicks % WEAR_CHECK_TICKS) return
  const server = event.server || Utils.server
  if (!server) return
  onlinePlayers(server).forEach(p => { try { enforceSeals(p) } catch (e) { console.error('[BloodPool] Wear lock: ' + e) } })
})
EntityEvents.spawned(event => {
  const t = entityType(event.entity)
  if (!own(SPAWN_LOCKS, t) || !isLocked(SPAWN_LOCKS[t], null)) return
  console.info('[BloodPool] Stopped ' + t + ' from spawning: ' + SPAWN_LOCKS[t] + ' is sealed until Tier ' + tierOf(SPAWN_LOCKS[t], null))
  event.cancel()
})
if (Utils.server) onlinePlayers(Utils.server).forEach(p => { try { syncStages(p) } catch (e) { } })


// ===================== API FOR OTHER SCRIPTS =====================

global.BloodPool = {
  drops: () => db().drops,
  tier: () => db().tier,
  // source: 'troll', 'coins', 'op' or another script's name. uuid/name: who to credit.
  addDrops: (n, source, uuid, name) => addDrops(Number(n) * (source == 'troll' ? DROPS_PER_TROLL_POINT : 1), source || 'other', uuid ? String(uuid) : '', name ? String(name) : ''),
  isLocked: (id, obj) => isLocked(id, obj),          // true = can't be crafted yet
  tierOf: (id, obj) => tierOf(id, obj),
  lockTierOf: (id, obj) => lockTierOf(id, obj),       // the tier a use, wear, wield or carry lock on it waits for
  lockTiers: JSON.parse(JSON.stringify(LOCK_TIERS)),  // id -> a lock's later tier (for the tooltip generator)
  tierCount: TIERS.length,
  relicsNeeded: n => relicsNeeded(tierDef(Number(n))),  // relics a seal needs (RELIC_SEALS): part2/shrine.js's messages
  relicsChanged: server => relicsChanged(server || Utils.server),
  netherTier: NETHER_TIER,                           // part2/dimension_gates.js
  endTier: END_TIER,
  // The Potato War. standing(player) = { potatoes, tier (rank number, 0 = none), rank (its name), next, nextRank }.
  standing: player => standingOf(uuidOf(player)),
  rankName: n => rankName(Number(n)),
  rankCount: STANDING.length,
  rankTier: n => tierForRank(Number(n)),             // the Pool tier rank n needs (RANK_LEAD); 0 = none
  rankCap: () => rankCap(),                           // the highest rank the open tier allows
  // Adds potatoes handed in elsewhere (part2/potato_tree.js's quest costs) to the player's Standing, with rank-ups.
  creditStanding: (player, n) => {
    n = Math.floor(Number(n) || 0)
    if (!(n > 0)) return
    const u = uuidOf(player)
    setStanding(player.server || Utils.server, u, nameOf(player), standingOf(u).potatoes + n, true)
    console.info('[BloodPool] Potato War: ' + nameOf(player) + ' handed in ' + n + ' potatoes (upgrade tree)')
  },
  // The same by UUID, for an owner who is offline (a Task Screen finishing a node's price; part2/potato_tree.js).
  creditStandingOf: (uuid, name, n) => {
    uuid = String(uuid).toLowerCase()
    n = Math.floor(Number(n) || 0)
    if (!(n > 0)) return
    setStanding(Utils.server, uuid, name ? String(name) : '', standingOf(uuid).potatoes + n, true)
    console.info('[BloodPool] Potato War: ' + (name || uuid) + ' handed in ' + n + ' potatoes (upgrade tree, offline)')
  },
  // Paying a price exactly with whatever kinds of potato fit (part2/potato_tree.js): see exactPotatoes above.
  exactPotatoes: (player, need, unit) => exactPotatoes(player, Number(need), Number(unit)),
  // By UUID, for players who may be offline (part2/purge.js's Potato Heist).
  standingOfUuid: uuid => standingOf(String(uuid).toLowerCase()),
  // Takes up to n potatoes from a player's total. Their rank is kept (the peak). Returns how many were taken.
  takeStanding: (uuid, name, n) => {
    uuid = String(uuid).toLowerCase()
    n = Math.floor(Number(n) || 0)
    const have = standingOf(uuid).potatoes, take = Math.min(have, n)
    if (!(take > 0)) return 0
    setStanding(Utils.server, uuid, name ? String(name) : '', have - take, false, false)
    console.info('[BloodPool] Potato War: ' + (name || uuid) + ' lost ' + take + ' potatoes (Purge)')
    return take
  },
  // Adds n potatoes to a player's total (online or not), with rank-ups.
  giveStanding: (uuid, name, n) => {
    uuid = String(uuid).toLowerCase()
    n = Math.floor(Number(n) || 0)
    if (!(n > 0)) return
    setStanding(Utils.server, uuid, name ? String(name) : '', standingOf(uuid).potatoes + n, true)
    console.info('[BloodPool] Potato War: ' + (name || uuid) + ' gained ' + n + ' potatoes (Purge)')
  },
  craftAccess: player => craftAccess(uuidOf(player)),   // the highest tier this player can craft (rank or catch-up)
  // Opens every tier up to n at once, announced as /bloodpool unlock does (then the reload), with no vote: for story
  // events (part2/shrine.js's Awakening). Never lowers the tier. Returns the tier now open.
  openTo: (n, by) => {
    n = Math.min(TIERS.length, Math.floor(Number(n) || 0))
    if (!(n > db().tier) || !Utils.server) return db().tier
    setTier(Utils.server, n, by ? String(by) : 'a story event', true)
    return db().tier
  },
  tiers: TIERS,                                        // read-only: the tier lists (tools, the quest generator, the audit)
  useLocks: USE_LOCKS,                                 // read-only: id -> 'use'/'block'/'mob' (the quest generator's client script)
  standingThresholds: STANDING,
  autocrafters: AUTOCRAFTERS,
  resyncInventory: resyncInventory,
  catchUpGap: CATCH_UP_GAP,
  syncStages: player => syncStages(player),
  // The price revealed: true once the Pool reaches REVEAL_TIER; unitFor(tier) = { item, worth, one, many } its numbers count.
  revealed: () => revealed(),
  revealTier: REVEAL_TIER,
  revealStage: REVEAL_STAGE,
  units: UNITS,
  unitFor: tier => unitFor(Number(tier)),
  openAllTier: OPEN_ALL_TIER,                          // every tier and tree node opens for everyone here
  potatoWorth: POTATO_WORTH,
  potatoShare: POTATO_SHARE,
}


// ===================== COMMANDS =====================

ServerEvents.commandRegistry(event => {
  const Commands = event.commands
  const Arguments = event.arguments
  const reply = (ctx, text, bad) => {
    ctx.source.sendSystemMessage(comp([{ text: '[Blood Pool] ', color: 'dark_red' }, { text: text, color: bad ? 'red' : 'gray' }]))
    return bad ? 0 : 1
  }
  const safe = fn => ctx => {
    try { return fn(ctx) } catch (e) {
      console.error('[BloodPool] ' + e)
      return reply(ctx, 'Error: ' + e, true)
    }
  }
  const int = name => Commands.argument(name, Arguments.INTEGER.create(event))
  const num = (ctx, name) => Number(Arguments.INTEGER.getResult(ctx, name))
  const op = src => src.hasPermission(2)
  const me = ctx => ctx.source.getPlayer()
  const who = ctx => { const p = me(ctx); return p ? nameOf(p) : 'the console' }
  // What a player carries, in a unit: '1,234 potatoes (crates count as 9)' or '12 Enchanted Potatoes' worth'.
  const carried = (have, u) => u.worth == 1 ? fmt(have) + ' potatoes (crates count as 9)' :
    fmt(Math.floor(have / u.worth)) + ' ' + u.many + '\' worth (loose potatoes and crates count too)'
  // asked: how many of the tithe's unit (potatoes, or after the reveal Enchanted / Enchanted Baked Potatoes); 0 = all
  // you carry; a negative number is refused (it would mean "everything").
  const tithe = (ctx, asked) => {
    const p = me(ctx)
    if (!p) return reply(ctx, 'Players only.', true)
    if (asked < 0) return reply(ctx, 'What is spilled into the Pool stays in the Pool.', true)
    const D = db(), T = nextTier(), uuid = uuidOf(p)
    if (!T) return reply(ctx, 'Every tier is open. The Blood Pool wants nothing more from the fields.', true)
    if (D.drops >= T.drops) return reply(ctx, 'Tier ' + T.tier + ' (' + T.name + ') is full. Its seal must break before the Pool takes more potatoes.', true)
    const S = potatoShare(T)
    if (S.paid >= S.allowed) return reply(ctx, 'Potatoes have paid all they may toward Tier ' + T.tier + ' (' + fmt(S.allowed) + ' of its ' + fmt(S.span) +
      ' Drops). The rest must be blood: trolls, Hush Coins, bosses.', true)
    const u = unitFor(T.tier), perDrop = POTATOES_PER_DROP * u.worth, have = countPotatoes(p)
    if (asked * u.worth > have) return reply(ctx, 'You only carry ' + carried(have, u) + '.', true)
    let drops = Math.floor((asked > 0 ? asked * u.worth : have) / perDrop)
    if (drops < 1) return reply(ctx, 'The Blood God takes ' + u.many + ' in fours at the least. You carry ' + carried(have, u) + '.', true)
    const room = potatoRoom(uuid)
    if (room == 0) return reply(ctx, 'The Pool has drunk its fill of potatoes today. The tithe opens again at ' + TITHE_RESET_HOUR + ' am.', true)
    let why = ''
    if (room > 0 && drops >= room) { drops = room; why = ' That fills the day\'s tithe.' }
    if (drops >= S.allowed - S.paid) { drops = S.allowed - S.paid; why = ' That is all potatoes may pay toward Tier ' + T.tier + '; the rest must be blood.' }
    if (drops >= T.drops - D.drops) { drops = T.drops - D.drops; why = ' That fills Tier ' + T.tier + '.' }
    const spend = drops * perDrop
    if (!takePotatoes(p, spend)) return reply(ctx, 'The potatoes slipped away. Nothing was tithed.', true)
    D.potatoDrops = (D.potatoDrops || 0) + drops
    D.potatoByPlayer[uuid] = (D.potatoByPlayer[uuid] || 0) + drops
    D.potatoByTier[T.tier] = (D.potatoByTier[T.tier] || 0) + drops
    addDrops(drops, 'potatoes', uuid, nameOf(p), 0)
    console.info('[BloodPool] ' + nameOf(p) + ' tithed ' + spend + ' potatoes\' worth (' + drops + ' Drops) toward Tier ' + T.tier)
    const msg = amountText(spend, T.tier) + ' spilled into the Pool: ' + fmt(drops) + ' Drops. (Tithes don\'t raise your rank in the Potato War: /potatowar offer does.)'
    return reply(ctx, msg + why + ' ' + statusText())
  }
  const unlock = (ctx, force) => {
    const D = db(), next = nextTier()
    if (!next) return reply(ctx, 'Every tier is already open.', true)
    if (!force && D.drops < next.drops) return reply(ctx, 'Tier ' + next.tier + ' needs ' + fmt(next.drops) + ' Drops; the Pool has ' + fmt(D.drops) + '. (/bloodpool unlock force to open it anyway.)', true)
    if (!force && relicsShort(next) > 0) return reply(ctx, 'Tier ' + next.tier + '\'s seal waits on the Regalia: ' + relicsRestored() + ' of ' + relicsNeeded(next) +
      ' relics restored at the Shrine. (/bloodpool unlock force to open it anyway.)', true)
    setTier(ctx.source.server, next.tier, who(ctx), true)
    return reply(ctx, 'Tier ' + next.tier + ' (' + next.name + ') unlocked: ' + contents(next) + '. Reloading so its recipes come back.')
  }

  event.register(Commands.literal('bloodpool')
    .executes(safe(ctx => reply(ctx, statusText())))
    .then(Commands.literal('vote').executes(safe(ctx => {
      const p = me(ctx)
      if (!p) return reply(ctx, 'Players only.', true)
      const r = castVote(ctx.source.server, p)
      return reply(ctx, r.text, r.bad)
    })))
    .then(Commands.literal('unvote').executes(safe(ctx => {
      const p = me(ctx)
      if (!p) return reply(ctx, 'Players only.', true)
      const r = withdrawVote(ctx.source.server, p)
      return reply(ctx, r.text, r.bad)
    })))
    .then(Commands.literal('donate').then(int('coins').executes(safe(ctx => {
      const p = me(ctx), e = global.Economy, n = Math.floor(num(ctx, 'coins'))
      if (!p) return reply(ctx, 'Players only.', true)
      if (!e) return reply(ctx, 'The Blood Pool can\'t take coins right now.', true)
      if (!(n >= 1)) return reply(ctx, 'Give at least one coin.', true)
      const have = e.countCoins(p)
      if (have < n) return reply(ctx, 'You only carry ' + have + ' Hush Coin' + (have == 1 ? '' : 's') + '.', true)
      e.takeCoins(p, n)
      addDrops(n * DROPS_PER_COIN, 'coins', uuidOf(p), nameOf(p), n)
      console.info('[BloodPool] ' + nameOf(p) + ' gave ' + n + ' coins')
      return reply(ctx, n + ' Hush Coin' + (n == 1 ? '' : 's') + ' given to the Blood Pool (' + fmt(n * DROPS_PER_COIN) + ' Drops). ' + statusText())
    }))))
    .then(Commands.literal('tithe')
      .executes(safe(ctx => tithe(ctx, 0)))
      .then(int('potatoes').executes(safe(ctx => tithe(ctx, Math.floor(num(ctx, 'potatoes')))))))
    .then(Commands.literal('top').executes(safe(ctx => {
      const C = db().contributors, list = Object.keys(C).sort((a, b) => C[b].drops - C[a].drops).slice(0, 10)
      if (!list.length) return reply(ctx, 'Nobody has given blood yet.')
      reply(ctx, 'The Blood Pool\'s greatest contributors:')
      list.forEach((u, i) => reply(ctx, '  ' + (i + 1) + '. ' + C[u].name + ': ' + fmt(C[u].drops) + ' Drops' + (C[u].coins ? ' (' + C[u].coins + ' coins)' : '')))
      return 1
    }))
      // Op only, for the test server between rehearsals: empties the contributors list. The Drops, the tiers and the
      // Potato War stay as they are. Needs the word confirm.
      .then(Commands.literal('clear').requires(op)
        .executes(safe(ctx => reply(ctx, 'This empties the contributors list (/bloodpool top) for everyone. The Drops, the tiers and the Potato War stay. ' +
          'To do it: /bloodpool top clear confirm', true)))
        .then(Commands.literal('confirm').executes(safe(ctx => {
          const D = db(), n = Object.keys(D.contributors).length
          D.contributors = {}
          save()
          console.info('[BloodPool] The contributors list was cleared by ' + who(ctx) + ' (' + n + ' players)')
          return reply(ctx, 'The contributors list is empty (' + n + ' player' + (n == 1 ? '' : 's') + ' cleared). The Drops and the tiers are as they were.')
        })))))
    .then(Commands.literal('tiers').executes(safe(ctx => {
      const D = db()
      TIERS.forEach(T => reply(ctx, 'Tier ' + T.tier + ' · ' + T.name + ' · ' + fmt(T.drops) + ' Drops · ' + contents(T) + ' · ' +
        (T.tier <= D.tier ? 'OPEN' : D.drops >= T.drops ? 'READY' : 'sealed') +
        (POTATO_SHARE[T.tier] != null && POTATO_SHARE[T.tier] < 1 ? ' · potatoes pay up to ' + Math.round(POTATO_SHARE[T.tier] * 100) + '%' : '') +
        (STANDING_CRAFTING && T.tier <= STANDING.length ? ' · crafting needs ' + rankName(T.tier) : '')))
      return 1
    })))
    .then(Commands.literal('check').executes(safe(ctx => {
      const p = me(ctx)
      if (!p) return reply(ctx, 'Players only.', true)
      const s = p.mainHandItem
      if (!s || s.isEmpty()) return reply(ctx, 'Hold the item to check.', true)
      const n = tierOf(s.id, s), T = tierDef(n)
      if (!n) return reply(ctx, String(s.id) + ' isn\'t in any tier: it can always be crafted.')
      let rank = ''
      if (STANDING_CRAFTING && n <= STANDING.length) {
        let mine = standingOf(uuidOf(p))
        rank = ' At a crafting table it also needs ' + rankName(n) + ' in the Potato War (you: ' + mine.rank + ').'
        let PT = global.PotatoTree, node = PT && PT.handlesPlacing ? PT.placeNode(String(s.id)) : null
        let place = autocrafterRank(String(s.id))
        if (node) rank += ' Placing it needs ' + node + ' (/potatowar tree).'
        else if (place && !(PT && PT.handlesPlacing)) rank += ' Placing it needs ' + rankName(place) + '.'
      }
      const id = String(s.id)
      const how = own(USE_LOCKS, id) || own(WIELD_LOCKED, id) ? 'using' : own(WEAR_LOCKED, id) ? 'wearing' :
        own(CARRY_LOCKED, id) ? 'carrying' : own(PLACE_LOCKED, id) ? (own(OPEN_LOCKED, id) ? 'placing or opening' : 'placing') :
        own(OPEN_LOCKED, id) ? 'opening' : ''
      // A lock that waits for a later tier than the recipe (LOCK_TIERS) says so.
      const lt = how && how != 'placing' ? lockTierOf(id, s) : n
      const LT = tierDef(lt)
      const later = lt > n ? ' ' + how.charAt(0).toUpperCase() + how.slice(1) + ' one waits for Tier ' + lt + (LT ? ' (' + LT.name + ')' : '') +
        (lt <= db().tier ? ', open now.' : ', however it was got.') : ''
      return reply(ctx, id + ' can be crafted from Tier ' + n + (T ? ' (' + T.name + ')' : '') + ': ' +
        (n <= db().tier ? 'open now.' : how && lt == n ? 'sealed for now, and so is ' + how + ' one, however it was got.' :
          'sealed for now' + (how ? '.' : ' (found ones still work).')) + later + rank)
    })))
    .then(Commands.literal('audit').requires(op).executes(safe(ctx => {
      try { JsonIO.write(AUDIT_FLAG_FILE, { requested: 'true' }) } catch (e) { return reply(ctx, 'Could not write ' + AUDIT_FLAG_FILE + ': ' + e, true) }
      ctx.source.server.scheduleInTicks(RELOAD_DELAY_TICKS, () => { try { ctx.source.server.runCommandSilent('reload') } catch (e) { } })
      return reply(ctx, 'Reloading. The report goes to ' + AUDIT_FILE + ' (a summary in the server log).')
    })))
    .then(Commands.literal('gatecheck').requires(op).executes(safe(ctx => {
      const c = gateCheck(ctx.source.server)
      if (c.inert.length) console.error('[BloodPool] Gate check: these recipes ignore their rank check: ' + c.inert.join(', '))
      if (c.missing.length) console.warn('[BloodPool] Gate check: these recipes failed to load: ' + c.missing.join(', '))
      return reply(ctx, c.live + ' of ' + c.total + ' rank checks are live.' +
        (c.inert.length ? ' Ignored by ' + c.inert.length + ': ' + c.inert.slice(0, 5).join(', ') + '.' : '') +
        (c.missing.length ? ' Failed to load, ' + c.missing.length + ': ' + c.missing.slice(0, 5).join(', ') + '.' : ''), c.inert.length > 0)
    })))
    .then(Commands.literal('unlock').requires(op)
      .executes(safe(ctx => unlock(ctx, false)))
      .then(Commands.literal('force').executes(safe(ctx => unlock(ctx, true)))))
    .then(Commands.literal('settier').requires(op).then(int('tier').executes(safe(ctx => {
      const n = num(ctx, 'tier')
      if (!(n >= 0 && n <= TIERS.length)) return reply(ctx, 'A tier from 0 (everything sealed) to ' + TIERS.length + '.', true)
      setTier(ctx.source.server, n, who(ctx), false)
      return reply(ctx, 'Open tier set to ' + n + ' (quietly). Reloading.')
    }))))
    .then(Commands.literal('add').requires(op).then(int('drops').executes(safe(ctx => {
      addDrops(num(ctx, 'drops'), 'op', '', '')
      return reply(ctx, statusText())
    }))))
    .then(Commands.literal('set').requires(op).then(int('drops').executes(safe(ctx => {
      const D = db()
      D.drops = Math.max(0, num(ctx, 'drops'))
      Object.keys(D.announced).forEach(k => { let T = tierDef(Number(k)); if (T && D.drops < T.drops) delete D.announced[k] })
      checkReady(ctx.source.server)
      save()
      return reply(ctx, statusText())
    })))))

  // ----- The Potato War -----
  const war = (ctx, text, bad) => {
    ctx.source.sendSystemMessage(comp([{ text: '[Potato War] ', color: 'gold' }, { text: text, color: bad ? 'red' : 'yellow' }]))
    return bad ? 0 : 1
  }
  const word = name => Commands.argument(name, StringArg.word())
  const str = (ctx, name) => String(StringArg.getString(ctx, name))
  // asked: how many of the unit the player's next rank counts in (potatoes, or after the reveal Enchanted / Enchanted
  // Baked Potatoes); 0 = all you carry. Every kind counts at its worth.
  const offer = (ctx, asked) => {
    const p = me(ctx)
    if (!p) return war(ctx, 'Players only.', true)
    if (asked < 0) return war(ctx, 'Techno\'s war chest takes potatoes. It doesn\'t hand them out.', true)
    const u = uuidOf(p), unit = unitFor(Math.min(STANDING.length, standingOf(u).tier + 1)), have = countPotatoes(p)
    if (asked * unit.worth > have) return war(ctx, 'You only carry ' + carried(have, unit) + '.', true)
    const n = asked > 0 ? asked * unit.worth : have
    if (n < 1) return war(ctx, 'You carry no potatoes. Crates count as 9' + (revealed() ? ', Enchanted Potatoes 160, Enchanted Baked Potatoes 25,600.' : '.'), true)
    if (!takePotatoes(p, n)) return war(ctx, 'The potatoes slipped away. Nothing was offered.', true)
    setStanding(ctx.source.server, u, nameOf(p), standingOf(u).potatoes + n, true)
    console.info('[BloodPool] Potato War: ' + nameOf(p) + ' offered ' + n + ' potatoes\' worth')
    return war(ctx, worthText(n) + ' offered to Techno\'s war chest. ' + standingText(standingOf(u)))
  }
  const opSet = (ctx, add) => {
    const t = standingTarget(ctx.source.server, str(ctx, 'player'))
    if (!t) return war(ctx, 'Nobody by that name is online or has offered potatoes.', true)
    const n = num(ctx, 'potatoes'), cur = standingOf(t.uuid).potatoes
    setStanding(ctx.source.server, t.uuid, t.name, add ? cur + n : n, true, !add)   // set may lower the rank; add never does
    console.info('[BloodPool] Potato War: ' + who(ctx) + (add ? ' added ' : ' set ') + n + ' potatoes for ' + t.name)
    return war(ctx, t.name + ': ' + standingText(standingOf(t.uuid)))
  }
  const payNode = () => {
    const arg = word('node')
    try {
      return arg.suggests((ctx, builder) => {
        const p = me(ctx), PT = global.PotatoTree
        if (p && PT && PT.payable) PT.payable(p).forEach(id => builder.suggest(id))
        return builder.buildFuture()
      })
    } catch (e) { return arg }
  }
  const payFor = (ctx, count) => {
    const p = me(ctx), PT = global.PotatoTree
    if (!p) return war(ctx, 'Players only.', true)
    if (!PT || !PT.pay) return war(ctx, 'The upgrade tree isn\'t installed.', true)
    if (count < 0) return war(ctx, 'Techno\'s war chest takes potatoes. It doesn\'t hand them out.', true)
    const r = PT.pay(p, str(ctx, 'node'), count)
    return war(ctx, r.text, !r.ok)
  }
  event.register(Commands.literal('potatowar')
    .executes(safe(ctx => {
      const p = me(ctx)
      if (!p) return war(ctx, 'Players only.', true)
      const s = standingOf(uuidOf(p)), acc = craftAccess(uuidOf(p))
      let extra = acc > s.tier ? ' Crafting access: Tier ' + acc + ' (catch-up: the Blood Pool is at Tier ' + db().tier + ').' : ''
      return war(ctx, standingText(s) + extra + ' Offer potatoes with /potatowar offer [count]; they raise your rank, not the Blood Pool.')
    }))
    .then(Commands.literal('next').executes(safe(ctx => {
      const p = me(ctx)
      if (!p) return war(ctx, 'Players only.', true)
      const s = standingOf(uuidOf(p)), acc = craftAccess(uuidOf(p)), open = Math.min(db().tier, STANDING.length)
      war(ctx, standingText(s))
      if (open < 1) war(ctx, 'The Blood Pool hasn\'t opened a tier yet.')
      else if (acc >= open) war(ctx, 'You can craft everything the Blood Pool has opened (Tier ' + db().tier + ').')
      else war(ctx, 'Crafting access: Tier ' + acc + (acc > s.tier ? ' (catch-up)' : '') + ' of ' + open + ' open. ' + rankName(open) + ' crafts it all: ' +
        amountText(rankNeed(open) - s.potatoes, open) + ' to go.')
      const PT = global.PotatoTree
      if (PT) {
        let st = PT.status(p)
        war(ctx, st.ready.length ? 'Ready in the upgrade tree (/potatowar tree): ' + st.ready.join(', ') + '. Pay potatoes in the book or with /potatowar pay.' : 'Nothing in the upgrade tree is ready to buy yet.')
        st.soon.slice(0, 5).forEach(x => war(ctx, '  Next: ' + x.name + ' (needs ' + x.missing.join(', ') + ')'))
      }
      return 1
    })))
    .then(Commands.literal('tree').executes(safe(ctx => {
      const p = me(ctx), PT = global.PotatoTree
      if (!p) return war(ctx, 'Players only.', true)
      if (!PT) return war(ctx, 'The upgrade tree isn\'t installed.', true)
      PT.open(p)
      return 1
    })))
    // Potatoes for an upgrade-tree node, in any kind that fits (part2/potato_tree.js). No node: what can be paid toward.
    .then(Commands.literal('pay')
      .executes(safe(ctx => {
        const p = me(ctx), PT = global.PotatoTree
        if (!p) return war(ctx, 'Players only.', true)
        if (!PT || !PT.payList) return war(ctx, 'The upgrade tree isn\'t installed.', true)
        return war(ctx, PT.payList(p))
      }))
      .then(payNode().executes(safe(ctx => payFor(ctx, 0)))
        .then(int('count').executes(safe(ctx => payFor(ctx, Math.floor(num(ctx, 'count'))))))))
    .then(Commands.literal('offer')
      .executes(safe(ctx => offer(ctx, 0)))
      .then(int('potatoes').executes(safe(ctx => offer(ctx, Math.floor(num(ctx, 'potatoes')))))))
    .then(Commands.literal('top').executes(safe(ctx => {
      const S = db().standing, list = Object.keys(S).filter(u => S[u].potatoes > 0).sort((a, b) => S[b].potatoes - S[a].potatoes).slice(0, 10)
      if (!list.length) return war(ctx, 'Nobody has offered a potato yet.')
      war(ctx, 'Techno\'s Potato War, by ' + (revealed() ? 'potatoes\' worth' : 'potatoes') + ' offered:')
      list.forEach((u, i) => war(ctx, '  ' + (i + 1) + '. ' + S[u].name + ': ' + standingOf(u).rank + ' (' + fmt(S[u].potatoes) + ')'))
      return 1
    })))
    .then(Commands.literal('ranks').executes(safe(ctx => {
      STANDING.forEach((need, i) => war(ctx, (i + 1) + '. ' + rankName(i + 1) + ': ' + fmt(need) + ' ' + unitFor(i + 1).many +
        (STANDING_CRAFTING ? ' · crafts Tier ' + (i + 1) + ' (' + (tierDef(i + 1) || { name: '?' }).name + ')' : '') +
        (tierForRank(i + 1) ? ' · needs the Blood Pool at Tier ' + tierForRank(i + 1) : '')))
      return 1
    })))
    .then(Commands.literal('check').requires(op).then(word('player').executes(safe(ctx => {
      const t = standingTarget(ctx.source.server, str(ctx, 'player'))
      if (!t) return war(ctx, 'Nobody by that name is online or has offered potatoes.', true)
      return war(ctx, t.name + ': ' + standingText(standingOf(t.uuid)))
    }))))
    .then(Commands.literal('add').requires(op).then(word('player').then(int('potatoes').executes(safe(ctx => opSet(ctx, true))))))
    .then(Commands.literal('set').requires(op).then(word('player').then(int('potatoes').executes(safe(ctx => opSet(ctx, false)))))))
})

})()
