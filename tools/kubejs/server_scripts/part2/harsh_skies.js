// Part II: Harsh Skies. Blue Skies' two dimensions, the Everbright and the Everdawn, made deadlier and worth the trip for
// mid-game players (owner decision, 2026-11-28: "Yes, all of it"). Players' own gear works poorly there (Blue Skies caps
// other mods' weapons at 7 a hit), so the danger is sized to Blue Skies' own gear and the pay to what players chase.
//  - Tougher monsters: every Blue Skies monster that comes into either dimension gets more health, harder hits, a little
//    more speed and a longer sight range (TOUGHER). The bosses and what they summon are left as Blue Skies made them.
//    Their melee goes through their attack damage; their spit, other projectiles and special attacks are raised
//    (OTHER_DAMAGE) through startup_scripts/harsh_skies_hooks.js, which needs a restart to go in.
//  - Packs: Blue Skies' monsters pass only 1 spawn try in 150 on the surface (1 in 50 in caves below sea level), built
//    into the mod, so they're rare. Every PACK_SECONDS a small pack of the biome's own monsters comes in behind each
//    survival player there, up to PACK_CAP nearby. Never within PEARL_RADIUS of a Warding Pearl, in a Blue Skies dungeon,
//    near a living boss, for an AFK player, or while ticks are slow.
//  - Elites: ELITE_CHANCE of the monsters in a pack are Elites: named, glowing, ELITE.health times the health, Strength
//    and Speed.
//  - Pay: a pack monster killed by a player sometimes drops a potato crate (CRATE_CHANCE); an Elite drops Enchanted
//    Potatoes and its killer gets Hush Coins. Only pack monsters pay, so spawners and spawn eggs can't be farmed.
//  - The bosses (Summoner, Alchemist, Starlit Crusher, Arachnarch) pay like the Twilight Forest bosses they rank with
//    (research/DIMENSIONS_INTEGRATION.md): potato crates and spoils spill out where the boss dies, Drops of Blood go into
//    the Pool (the credit split among the fighters within FIGHTER_RADIUS, as in boss_blood.js), and the Anamian Axe and
//    the Deepdelver's Maul take Souls and Grit through bossPays below. Once a dungeon: a boss summoned again with its arc,
//    or with bought keys at a dungeon that has paid, pays nothing more.
//  - The conquest: Blue Skies weakens other mods' gear in its dimensions until a player's progression is 3 in both, which
//    its four bosses (1 and 2 a dimension) never give. A player who has helped kill all four is given it
//    (/blue_skies set_progression), so their own gear works there at full strength.
// Commands: /harshskies (anyone: their own conquest); ops: /harshskies status, on, off, pack [elite], conquer <player>,
// unconquer <player>, log.
// Needs Blue Skies. Uses part2/blood_pool.js (Drops) and economy/black_market.js (Hush Coins, AFK) when they're there.
// Copy to <server>/kubejs/server_scripts/part2/ and run /reload. See tools/kubejs/HARSH_SKIES.md.
// KubeJS 6 (Rhino): no template strings; `let` inside nested blocks.

(function () {

// ===================== SETTINGS =====================

const DIMS = ['blue_skies:everbright', 'blue_skies:everdawn']
const DIM_NAMES = { 'blue_skies:everbright': 'the Everbright', 'blue_skies:everdawn': 'the Everdawn' }

// Every Blue Skies monster in those dimensions: multipliers on its own base values, and the least sight range in blocks.
const TOUGHER = { health: 2.0, damage: 1.5, speed: 1.15, followRange: 32 }
// Every other way a toughened monster deals damage, which its attack damage doesn't reach (a Venom Spider's spit and other
// projectiles, special attacks): multiplied by this, before armour, through startup_scripts/harsh_skies_hooks.js. Its
// ordinary melee hit is left alone, since TOUGHER.damage (and an Elite's Strength) already raised it. Elites get more
// here because Strength doesn't reach projectiles.
const OTHER_DAMAGE = { ordinary: 1.5, elite: 2.0 }
// Elites: their health instead of TOUGHER's (damage and speed as above, plus the effects), and knockback resistance.
const ELITE_CHANCE = 0.1                 // of each monster in a pack
const ELITE = { health: 4.0, knockbackResistance: 0.6, prefix: 'Elite ', nameColor: 'gold',
  effects: [[5, 0], [1, 0], [24, 0]] }   // [effect number, amplifier], never ending: Strength I, Speed I, Glowing
// Left as Blue Skies made them: the bosses (BOSSES) and their summons, and anything that comes in this close to a living
// boss (the Starlit Crusher's Spewters and owls).
const MINIONS = ['blue_skies:artificial_golem', 'blue_skies:nested_spider', 'blue_skies:ent_root', 'blue_skies:ent_wall',
  'blue_skies:ent_leaf']
const BOSS_RADIUS = 48

// Packs
const PACK_SECONDS = 60                  // about this often for each player (give or take PACK_JITTER of it)
const PACK_JITTER = 0.25
const PACK_SIZE = [2, 3]
const PACK_CAP = 8                       // no pack while this many Blue Skies monsters are within PACK_COUNT_RADIUS
const PACK_COUNT_RADIUS = 32
const PACK_DISTANCE = [16, 28]           // blocks from the player, behind them (within PACK_SPREAD degrees of straight back)
const PACK_SPREAD = 70
const PACK_GAP = 12                      // never closer than this to any player
const PACK_TRIES = 12                    // spots tried for a pack
const PACK_MAX_TICK_MS = 40              // no packs while the average tick takes longer (a tick has 50 ms)
const PEARL_RADIUS = 25                  // a Warding Pearl's reach (Blue Skies' own, for natural spawns)
const CHECK_TICKS = 100                  // how often the packs are looked at
// What comes, by biome: Blue Skies' own monster spawn lists and weights, without the Seclam (a clam that never moves).
const FROST = [['blue_skies:armored_frost_spirit', 3], ['blue_skies:polargeist', 2], ['blue_skies:diophyde_prowler', 1]]
const FROST_HORNED = FROST.concat([['blue_skies:crynocerous', 1]])
const SHORE = [['blue_skies:armored_frost_spirit', 25], ['blue_skies:whistleshell_crab', 20]]
const DAWN = [['blue_skies:venom_spider', 7], ['blue_skies:emberback', 7], ['blue_skies:infested_swarmer', 7]]
const DAWN_WOODS = [['blue_skies:venom_spider', 7], ['blue_skies:infested_swarmer', 7]]
const DAWN_DARK = [['blue_skies:venom_spider', 7], ['blue_skies:nyctofly', 5], ['blue_skies:infested_swarmer', 7]]
const BIOME_PACKS = {
  'blue_skies:brightlands': FROST_HORNED, 'blue_skies:snow_covered_pines': FROST_HORNED,
  'blue_skies:brisk_meadow': FROST, 'blue_skies:calming_skies': FROST, 'blue_skies:frostbitten_forest': FROST,
  'blue_skies:frostbitten_forest_clearing': FROST,
  'blue_skies:polar_highland': [['blue_skies:armored_frost_spirit', 3], ['blue_skies:diophyde_prowler', 2], ['blue_skies:polargeist', 1]],
  'blue_skies:slushlands': [['blue_skies:armored_frost_spirit', 3], ['blue_skies:polargeist', 2], ['blue_skies:shrumpty', 2]],
  'blue_skies:brumble_forest': SHORE, 'blue_skies:peeking_ocean': SHORE, 'blue_skies:deep_peeking_ocean': SHORE,
  'blue_skies:midday_shore': [['blue_skies:whistleshell_crab', 20]],
  'blue_skies:crystal_dunes': DAWN, 'blue_skies:crystal_dunes_spikes': DAWN, 'blue_skies:crystal_roughs': DAWN,
  'blue_skies:searing_grassland': DAWN, 'blue_skies:sunset_maple_forest': DAWN, 'blue_skies:unorthodox_valley': DAWN,
  'blue_skies:crescent_orchard': DAWN_WOODS, 'blue_skies:crescent_orchard_lake': DAWN_WOODS,
  'blue_skies:moonlit_reservoir': DAWN_DARK, 'blue_skies:shaded_woodlands': DAWN_DARK,
  'blue_skies:rising_creek': [['blue_skies:infested_swarmer', 5]],
}
const DIM_PACKS = { 'blue_skies:everbright': FROST_HORNED, 'blue_skies:everdawn': DAWN.concat([['blue_skies:nyctofly', 5]]) }
// For Elites' names (Blue Skies' own English names).
const NAMES = { 'blue_skies:armored_frost_spirit': 'Armored Frost Spirit', 'blue_skies:polargeist': 'Polargeist',
  'blue_skies:diophyde_prowler': 'Diophyde Prowler', 'blue_skies:crynocerous': 'Crynoceros', 'blue_skies:shrumpty': 'Shrumpty',
  'blue_skies:whistleshell_crab': 'Whistleshell Crab', 'blue_skies:venom_spider': 'Venom Spider', 'blue_skies:emberback': 'Emberback',
  'blue_skies:infested_swarmer': 'Infested Swarmer', 'blue_skies:nyctofly': 'Nyctofly' }

// Pay for pack monsters (killed by a player who's online: not a machine)
const CRATE = 'farmersdelight:potato_crate'   // 9 potatoes (POTATO_WORTH in blood_pool.js)
const CRATE_CHANCE = 0.1                      // an ordinary pack monster: one crate
const ENCHANTED_POTATO = 'kubejs:enchanted_potato'   // 160 potatoes (startup_scripts/potato_press.js)
const ELITE_POTATOES = [1, 2]                 // an Elite: this many Enchanted Potatoes where it dies ...
const ELITE_COINS = [1, 2]                    // ... and this many Hush Coins to its killer

// The bosses, each paid like the Twilight Forest boss it ranks with (boss_blood.js and twilight_bosses.js): Drops of
// Blood into the Pool, and potato crates and spoils where it dies. step: the progression its kill gives in its dimension.
// The Anamian Axe's Souls and the Deepdelver's Maul's Grit for them are in those scripts (BOSS_SOULS, BOSS_GRIT).
const BOSSES = {
  'blue_skies:summoner': { name: 'the Summoner', dim: 'blue_skies:everbright', step: 1, peer: 'the Lich', drops: 400,
    crates: [20, 40], rolls: 3, spoils: [
      { item: 'minecraft:lapis_lazuli', count: [8, 16], weight: 20 },
      { item: 'minecraft:experience_bottle', count: [12, 16], weight: 20 },
      { book: [20, 30], weight: 20 },
      { item: 'minecraft:emerald', count: [6, 10], weight: 15 },
      { item: 'minecraft:diamond', count: [2, 4], weight: 15 }] },
  'blue_skies:alchemist': { name: 'the Alchemist', dim: 'blue_skies:everdawn', step: 1, peer: 'the Knight Phantoms', drops: 500,
    crates: [24, 48], rolls: 3, spoils: [
      { item: 'minecraft:diamond', count: [3, 5], weight: 20 },
      { item: 'minecraft:experience_bottle', count: [16, 24], weight: 20 },
      { book: [25, 30], weight: 20 },
      { item: 'minecraft:emerald_block', count: [1, 2], weight: 15 },
      { item: 'minecraft:golden_apple', count: [3, 5], weight: 15 }] },
  'blue_skies:starlit_crusher': { name: 'the Starlit Crusher', dim: 'blue_skies:everbright', step: 2, peer: 'the Hydra', drops: 650,
    crates: [32, 48], rolls: 3, spoils: [
      { item: 'minecraft:diamond', count: [4, 6], weight: 20 },
      { item: 'minecraft:experience_bottle', count: [24, 32], weight: 20 },
      { book: [30, 30], treasure: true, weight: 20 },
      { item: 'minecraft:emerald_block', count: [1, 3], weight: 15 },
      { item: 'minecraft:golden_apple', count: [4, 6], weight: 10 },
      { item: 'minecraft:enchanted_golden_apple', count: [1, 1], weight: 3 }] },
  'blue_skies:arachnarch': { name: 'the Arachnarch', dim: 'blue_skies:everdawn', step: 2, peer: 'the Ur-Ghast', drops: 800,
    crates: [40, 56], rolls: 4, spoils: [
      { item: 'minecraft:diamond', count: [4, 8], weight: 20 },
      { item: 'minecraft:experience_bottle', count: [32, 32], weight: 20 },
      { book: [30, 30], treasure: true, weight: 20 },
      { item: 'minecraft:emerald_block', count: [2, 3], weight: 15 },
      { item: 'minecraft:golden_apple', count: [4, 8], weight: 10 },
      { item: 'minecraft:enchanted_golden_apple', count: [1, 1], weight: 5 }] },
}
const LOOT_PREFIX = 'trollcraft:harsh_skies/'   // each boss's crates and spoils: a loot table made below
const FIGHTER_RADIUS = 64                 // survival players this close when a boss dies are its fighters
const NO_PAY_DAMAGE = ['genericKill', 'outOfWorld']   // /kill and the void

// The conquest: the progression given in both dimensions once a player has helped kill all four bosses, and what
// /harshskies unconquer sets back (the most the bosses themselves give).
const CONQUEST_LEVEL = 3
const TAKEN_BACK_LEVEL = 2
const INTRO = true                        // tell each player once, the first time they're in either dimension
const LOG_SIZE = 20
const DATA_KEY = 'harsh_skies'
const TAG_TOUGH = 'harsh_skies'           // toughened already (a chunk loading again doesn't do it twice)
const TAG_PACK = 'harsh_skies_pack'       // came with a pack: the only monsters that pay
const TAG_ELITE = 'harsh_skies_elite'
const SKIES_VOICE = { tag: '[THE SKIES]', tagColor: 'dark_aqua', textColor: 'aqua' }
const BLOOD_VOICE = { tag: '[BLOOD GOD]', tagColor: 'dark_red', textColor: 'red' }

// ===================== STATE =====================

let Serializer = null, Attributes = null, EntityUtil = null, PearlKey = null
try { Serializer = Java.loadClass('net.minecraft.network.chat.Component$Serializer') } catch (e) { }
try { Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes') } catch (e) {
  console.warn('[HarshSkies] Attributes can\'t be loaded: monsters get only their health raised (' + e + ')')
}
try {
  EntityUtil = Java.loadClass('com.legacy.blue_skies.util.EntityUtil')
  PearlKey = Java.loadClass('com.legacy.blue_skies.registries.SkiesPoiTypes').WARDING_PEARL.getKey()
} catch (e) { console.warn('[HarshSkies] Blue Skies\' Warding Pearls and dungeons can\'t be looked up, so packs ignore them (' + e + ')') }

// Kept across /reload: the loop's token, the bosses alive, each player's next pack.
if (!global.harshSkies) global.harshSkies = { token: 0, bosses: {}, next: {} }
const S = global.harshSkies
S.token++
const W = { warned: {} }
let data = null

function server0() { return Utils.server }
function fresh() {
  return { enabled: true, dungeons: {}, conquest: {}, intro: {}, log: [],
    stats: { packs: 0, monsters: 0, elites: 0, eliteKills: 0, crates: 0, potatoes: 0, coins: 0, bossKills: 0, bossPays: 0 } }
}
// The saved data, read once the server has started (S.ready): read any earlier, it could come up empty and then be
// saved over the real one.
function db() {
  if (data) return data
  if (!S.ready || !server0()) return fresh()
  data = fresh()
  let raw = ''
  try { raw = String(server0().persistentData.getString(DATA_KEY) || '') } catch (e) { }
  if (raw) {
    try {
      let d = JSON.parse(raw)
      if (d && d.dungeons && d.conquest && d.stats) {
        let f = fresh()
        Object.keys(f).forEach(k => { if (d[k] == null) d[k] = f[k] })
        Object.keys(f.stats).forEach(k => { if (d.stats[k] == null) d.stats[k] = 0 })
        data = d
      }
    } catch (e) {
      console.error('[HarshSkies] Saved data could not be read; a copy is kept')
      try { server0().persistentData.putString(DATA_KEY + '_unreadable_' + Date.now(), raw) } catch (e2) { }
    }
  }
  return data
}
function save() {
  if (!data) return                    // nothing read yet (the server is still starting)
  try { server0().persistentData.putString(DATA_KEY, JSON.stringify(data)) } catch (e) { console.error('[HarshSkies] Save failed: ' + e) }
}
function warnOnce(key, text) {
  if (W.warned[key]) return
  W.warned[key] = true
  console.warn('[HarshSkies] ' + text)
}

// ===================== HELPERS =====================

function typeOf(e) { try { let id = e.getEncodeId(); return id == null ? '' : String(id) } catch (err) { return '' } }
function nameOf(p) { return String(p.getGameProfile().getName()) }
function uuidOf(e) {
  try { return String(e.getStringUuid()).toLowerCase() } catch (err) { }
  return String(e.getStringUUID()).toLowerCase()
}
function levelOf(e) { const l = e.level; return typeof l == 'function' ? e.level() : l }
function dimOf(e) {
  let d = levelOf(e).dimension
  if (typeof d == 'function') d = levelOf(e).dimension()
  if (d != null && typeof d.location == 'function') d = d.location()
  return String(d)
}
function pos(e) {
  try { return { x: Number(e.getX()), y: Number(e.getY()), z: Number(e.getZ()) } } catch (err) { }
  return { x: Number(e.x), y: Number(e.y), z: Number(e.z) }
}
function dist(a, b) { const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z; return Math.sqrt(dx * dx + dy * dy + dz * dz) }
function flat(a, b) { const dx = a.x - b.x, dz = a.z - b.z; return Math.sqrt(dx * dx + dz * dz) }
function list(javaList) { const out = []; for (let i = 0; i < javaList.size(); i++) out.push(javaList.get(i)); return out }
function hasTag(e, t) { try { return e.getTags().contains(t) } catch (err) { return false } }
function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }
function r2(n) { return String(Math.round(n * 100) / 100) }
function randInt(range) { return range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1)) }
function pickWeighted(kinds) {
  const total = kinds.reduce((a, k) => a + k[1], 0)
  let r = Math.random() * total
  for (let i = 0; i < kinds.length; i++) {
    r -= kinds[i][1]
    if (r < 0) return kinds[i][0]
  }
  return kinds[kinds.length - 1][0]
}
function plural(n, one, many) { return n + ' ' + (n == 1 ? one : many) }
function names(arr) {
  if (arr.length <= 1) return arr.join('')
  return arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1]
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1) }
function snbtString(s) { return "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'" }
function comp(parts) {
  const json = JSON.stringify([''].concat(parts))
  if (Serializer) { try { return Serializer.fromJsonLenient(json) } catch (e) { } }
  return Text.of(parts.map(p => (typeof p == 'string' ? p : p.text || '')).join(''))
}
function voiced(v, text) { return comp([{ text: v.tag, color: v.tagColor, bold: true }, { text: ' ' + text, color: v.textColor }]) }
function tellAll(server, c) { list(server.players).forEach(p => { try { p.tell(c) } catch (e) { } }) }
function damageType(source) {
  try { return String(typeof source.getMsgId == 'function' ? source.getMsgId() : source.getType()) } catch (e) { return '' }
}
function killerOf(source) {
  try { return typeof source.getActual == 'function' ? source.getActual() : source.getEntity() } catch (e) { return null }
}
function isPlayer(e) { try { return !!e && e.isPlayer() } catch (err) { return false } }
// A player who's online, so not a machine's fake player (a Deployer is never in the player list).
function onlinePlayer(server, e) {
  if (!isPlayer(e)) return null
  const u = uuidOf(e)
  return list(server.players).filter(p => uuidOf(p) == u)[0] || null
}
function inSkies(e) { return DIMS.indexOf(dimOf(e)) >= 0 }
function survival(p) {
  try { if (p.isCreative() || p.isSpectator()) return false } catch (err) { }
  return true
}
function isMonster(e) {
  try { return String(e.entityType.getCategory()).toLowerCase().indexOf('monster') >= 0 } catch (err) { }
  try { return !!e.isMonster() } catch (err) { return false }
}
function alive(e) {
  try { if (e.isRemoved()) return false } catch (err) { }
  try { return !!e.isAlive() } catch (err) { return true }
}
function itemExists(id) { try { return Item.exists(id) } catch (e) { return true } }
function drop(e, id, n) {
  if (n <= 0) return false
  if (!itemExists(id)) { warnOnce('item ' + id, 'no item ' + id + ' in this pack: none dropped'); return false }
  try { e.block.popItem(Item.of(id, n)); return true } catch (err) { console.warn('[HarshSkies] Drop failed: ' + err); return false }
}
function fightersNear(server, e) {
  const d = dimOf(e), here = pos(e)
  return list(server.players).filter(p => survival(p) && dimOf(p) == d && dist(pos(p), here) <= FIGHTER_RADIUS)
}

// ===================== TOUGHER MONSTERS =====================

// Multiplies one attribute's base value (saved with the creature, so it lasts), or raises it to at least `least`.
function scaleBase(e, name, mult, least) {
  if (!Attributes) return false
  let inst = null
  try { inst = e.getAttribute(Attributes[name]) } catch (err) { return false }
  if (!inst) return false
  let v = Number(inst.getBaseValue()) * mult
  if (least != null && v < least) v = least
  inst.setBaseValue(v)
  return true
}
function toughen(e, elite) {
  const hp = elite ? ELITE.health : TOUGHER.health
  if (!scaleBase(e, 'MAX_HEALTH', hp)) {
    try { e.setMaxHealth(Number(e.getMaxHealth()) * hp) } catch (err) { }
  }
  scaleBase(e, 'ATTACK_DAMAGE', TOUGHER.damage)
  scaleBase(e, 'MOVEMENT_SPEED', TOUGHER.speed)
  scaleBase(e, 'FLYING_SPEED', TOUGHER.speed)
  scaleBase(e, 'FOLLOW_RANGE', 1, TOUGHER.followRange)
  if (elite) scaleBase(e, 'KNOCKBACK_RESISTANCE', 1, ELITE.knockbackResistance)
  try { e.setHealth(e.getMaxHealth()) } catch (err) { }
  e.addTag(TAG_TOUGH)
}
// The damage hook's question (startup_scripts/harsh_skies_hooks.js, Forge's LivingHurtEvent): what a hit by a toughened
// monster becomes, or null to leave it. Toughened monsters keep this even while the system is off, as they keep the rest.
function hurtAmount(target, source, amount) {
  const a = killerOf(source)
  if (!a || !hasTag(a, TAG_TOUGH)) return null
  let d = null
  try { d = typeof source.getImmediate == 'function' ? source.getImmediate() : source.getDirectEntity() } catch (err) { }
  let melee = false
  try { melee = !!d && uuidOf(d) == uuidOf(a) && damageType(source) == 'mob' } catch (err) { }
  if (melee) return null
  return Number(amount) * (hasTag(a, TAG_ELITE) ? OTHER_DAMAGE.elite : OTHER_DAMAGE.ordinary)
}
function trackBoss(e) { S.bosses[uuidOf(e)] = e }
function nearBoss(e) {
  const d = dimOf(e), here = pos(e)
  return Object.keys(S.bosses).some(k => {
    let b = S.bosses[k]
    if (!alive(b)) { delete S.bosses[k]; return false }
    return dimOf(b) == d && dist(pos(b), here) <= BOSS_RADIUS
  })
}

EntityEvents.spawned(event => {
  const e = event.entity
  const id = typeOf(e)
  if (id.indexOf('blue_skies:') != 0) return
  if (BOSSES[id]) { trackBoss(e); return }
  if (!db().enabled || hasTag(e, TAG_TOUGH) || MINIONS.indexOf(id) >= 0) return
  if (!inSkies(e) || !isMonster(e) || nearBoss(e)) return
  try { toughen(e, hasTag(e, TAG_ELITE)) } catch (err) { console.warn('[HarshSkies] Toughening ' + id + ' failed: ' + err) }
})

// ===================== PACKS =====================

function isAfk(p) {
  const E = global.Economy
  if (!E || typeof E.isAfk != 'function') return false
  try { return !!E.isAfk(p) } catch (err) { return false }
}
function inDungeon(p) {
  if (!EntityUtil) return false
  try { return !!EntityUtil.isInDungeon(levelOf(p), p.blockPosition()) } catch (err) { warnOnce('dungeon', 'the dungeon check failed: ' + err); return false }
}
// Warding Pearls near a player: [{ x, y, z }]. The stream is read with toArray: Stream.toList() gives one of Java's own
// hidden list classes, whose methods Rhino can't call (IllegalAccessException, checked on the test server, 2026-11-28).
function pearlsNear(p) {
  if (!EntityUtil || !PearlKey) return []
  try {
    let found = EntityUtil.getPoisInCircle(p, PearlKey, PEARL_RADIUS + PACK_DISTANCE[1]).toArray()
    let out = []
    for (let i = 0; i < found.length; i++) {
      let b = found[i].getPos()
      out.push({ x: Number(b.getX()), y: Number(b.getY()), z: Number(b.getZ()) })
    }
    return out
  } catch (err) { warnOnce('pearls', 'the Warding Pearl lookup failed, so packs ignore them: ' + err); return [] }
}
function peaceful(level) {
  try { return String(level.getDifficulty()).toUpperCase() == 'PEACEFUL' } catch (err) { return false }
}
// Can a pack monster stand here? Something solid underneath, nothing solid or wet where it stands.
function solid(b) { try { return !!b.blockState.blocksMotion() } catch (err) { return false } }
function wet(b) {
  try { if (!b.blockState.getFluidState().isEmpty()) return true } catch (err) { }
  return /water|lava/.test(String(b.id))
}
function standable(level, x, y, z) {
  const below = level.getBlock(x, y - 1, z), feet = level.getBlock(x, y, z), head = level.getBlock(x, y + 1, z)
  return solid(below) && !wet(below) && !solid(feet) && !wet(feet) && !solid(head) && !wet(head)
}
function yawOf(p) {
  try { return Number(p.getYRot()) } catch (err) { }
  try { return Number(p.yaw) || 0 } catch (err) { return 0 }
}
// Far enough from every player (others: their positions) and outside every Warding Pearl's reach.
function clearOf(c, pearls, others) {
  return !others.some(o => dist(o, c) < PACK_GAP) && !pearls.some(q => flat(q, c) <= PEARL_RADIUS)
}
// A spot behind the player, out of their sight, clear of every player and Warding Pearl, or null.
function findSpot(level, p, pearls, others) {
  const here = pos(p)
  for (let i = 0; i < PACK_TRIES; i++) {
    // Minecraft's yaw: 0 faces +z and 90 faces -x, so a look is (-sin, cos). Behind is 180 degrees round.
    let a = (yawOf(p) + 180 + (Math.random() * 2 - 1) * PACK_SPREAD) * 0.017453292519943295
    let r = PACK_DISTANCE[0] + Math.random() * (PACK_DISTANCE[1] - PACK_DISTANCE[0])
    let x = Math.floor(here.x - Math.sin(a) * r), z = Math.floor(here.z + Math.cos(a) * r)
    let spot = null
    for (let y = Math.floor(here.y) + 6; y >= Math.floor(here.y) - 10 && !spot; y--) {
      if (standable(level, x, y, z)) spot = { x: x, y: y, z: z }
    }
    if (spot && clearOf({ x: x + 0.5, y: spot.y, z: z + 0.5 }, pearls, others)) return spot
  }
  return null
}
function packKinds(level, p) {
  const here = pos(p)
  let biome = ''
  try { biome = String(level.getBlock(Math.floor(here.x), Math.floor(here.y), Math.floor(here.z)).biomeId) } catch (err) { }
  return BIOME_PACKS[biome] || DIM_PACKS[dimOf(p)]
}
function monsterNbt(id, elite) {
  let nbt = '{Tags:["' + TAG_PACK + '"' + (elite ? ',"' + TAG_ELITE + '"' : '') + ']'
  if (elite) {
    nbt += ',CustomName:' + snbtString(JSON.stringify({ text: ELITE.prefix + (NAMES[id] || id), color: ELITE.nameColor, italic: false })) +
      ',CustomNameVisible:1b,ActiveEffects:[' +
      ELITE.effects.map(f => '{Id:' + f[0] + ',Amplifier:' + f[1] + 'b,Duration:-1,ShowParticles:0b,Ambient:1b}').join(',') + ']'
  }
  return nbt + '}'
}
function summon(server, dim, id, x, y, z, elite) {
  let r = 0
  try { r = server.runCommandSilent('execute in ' + dim + ' run summon ' + id + ' ' + r2(x) + ' ' + y + ' ' + r2(z) + ' ' + monsterNbt(id, elite)) } catch (err) { console.warn('[HarshSkies] Summon failed: ' + err) }
  return r > 0
}
// The Blue Skies monsters alive now: [{ dim, x, y, z }].
function skiesMonsters(server) {
  const out = []
  list(server.entities).forEach(e => {
    if (typeOf(e).indexOf('blue_skies:') != 0 || !isMonster(e) || !alive(e)) return
    let d = dimOf(e)
    if (DIMS.indexOf(d) < 0) return
    let q = pos(e)
    out.push({ dim: d, x: q.x, y: q.y, z: q.z })
  })
  return out
}
// Sends one pack at a player: { sent, elites, why }. force: from /harshskies pack (ignores the cap).
function sendPack(server, p, monsters, force, forceElite) {
  const d = dimOf(p), here = pos(p), level = levelOf(p)
  const near = monsters.filter(m => m.dim == d && dist(m, here) <= PACK_COUNT_RADIUS).length
  let room = force ? PACK_SIZE[1] : PACK_CAP - near
  if (room <= 0) return { sent: 0, elites: 0, why: near + ' monsters are already near' }
  if (peaceful(level)) return { sent: 0, elites: 0, why: 'the difficulty is Peaceful' }
  const kinds = packKinds(level, p)
  if (!kinds || !kinds.length) return { sent: 0, elites: 0, why: 'no monsters for this place' }
  const pearls = pearlsNear(p), others = list(server.players).filter(o => dimOf(o) == d).map(o => pos(o))
  const anchor = findSpot(level, p, pearls, others)
  if (!anchor) return { sent: 0, elites: 0, why: 'no clear ground behind them' }
  const n = Math.min(room, randInt(PACK_SIZE))
  let sent = 0, elites = 0
  for (let i = 0; i < n; i++) {
    // Each one within 2 blocks of the first, where it can stand and is as clear as the first; else on the first's spot.
    let x = anchor.x + Math.floor(Math.random() * 5) - 2, z = anchor.z + Math.floor(Math.random() * 5) - 2, y = anchor.y
    if (!standable(level, x, y, z) || !clearOf({ x: x + 0.5, y: y, z: z + 0.5 }, pearls, others)) { x = anchor.x; z = anchor.z }
    let id = pickWeighted(kinds)
    let elite = (forceElite && i == 0) || Math.random() < ELITE_CHANCE
    if (summon(server, d, id, x + 0.5, y, z + 0.5, elite)) {
      sent++
      if (elite) elites++
      monsters.push({ dim: d, x: x + 0.5, y: y, z: z + 0.5 })
    }
  }
  if (sent) {
    let st = db().stats
    st.packs++
    st.monsters += sent
    st.elites += elites
    save()
  }
  return { sent: sent, elites: elites, why: sent ? '' : 'the summons failed' }
}
// Who gets packs: survival players alive in either dimension, not AFK, not in a dungeon or near a boss.
function eligible(p) {
  if (!inSkies(p) || !survival(p)) return false
  try { if (!p.isAlive()) return false } catch (err) { }
  return !isAfk(p) && !inDungeon(p) && !nearBoss(p)
}
function jittered() { return PACK_SECONDS * 1000 * (1 + (Math.random() * 2 - 1) * PACK_JITTER) }
function intro(p) {
  const D = db(), u = uuidOf(p)
  if (!INTRO || D.intro[u]) return
  D.intro[u] = Date.now()
  save()
  try {
    p.tell(voiced(SKIES_VOICE, 'The Skies have turned harsh. Monsters come in packs, and Elites (named, glowing) carry Enchanted ' +
      'Potatoes and Hush Coins. Each dungeon\'s boss pays into the Blood Pool once, and helping kill all four bosses frees ' +
      'your own gear here. Their arcs work in every dimension. /harshskies shows your progress.'))
  } catch (err) { }
}
function packTick(server) {
  const D = db(), now = Date.now()
  let monsters = null
  let slow = null
  list(server.players).forEach(p => {
    let u = uuidOf(p)
    if (!D.enabled || !eligible(p)) { delete S.next[u]; return }
    intro(p)
    if (S.next[u] == null) { S.next[u] = now + jittered(); return }   // just arrived: one period first
    if (now < S.next[u]) return
    S.next[u] = now + jittered()
    if (slow == null) { try { slow = Number(server.getAverageTickTime()) > PACK_MAX_TICK_MS } catch (err) { slow = false } }
    if (slow) return
    if (!monsters) monsters = skiesMonsters(server)
    sendPack(server, p, monsters, false, false)
  })
}
function loop(server) {
  const token = S.token
  const tick = () => {
    if (token != S.token) return          // a /reload started a new one
    try { packTick(server) } catch (e) { console.error('[HarshSkies] Packs: ' + e) }
    server.scheduleInTicks(CHECK_TICKS, tick)
  }
  server.scheduleInTicks(CHECK_TICKS, tick)
}
ServerEvents.loaded(event => { S.ready = true; S.next = {}; loop(event.server) })
// A /reload (the server is running, its data loaded), including the first install without a restart.
try { if (Utils.server) { S.ready = true; loop(Utils.server) } } catch (e) { }

// ===================== PAY: PACK MONSTERS =====================

function payMonster(event, e) {
  if (!hasTag(e, TAG_PACK)) return
  if (NO_PAY_DAMAGE.indexOf(damageType(event.source)) >= 0) return
  const server = event.server || Utils.server
  const killer = onlinePlayer(server, killerOf(event.source))
  if (!killer) return
  const st = db().stats
  if (hasTag(e, TAG_ELITE)) {
    let n = randInt(ELITE_POTATOES), c = randInt(ELITE_COINS), got = []
    if (drop(e, ENCHANTED_POTATO, n)) { got.push('+' + plural(n, 'Enchanted Potato', 'Enchanted Potatoes')); st.potatoes += n }
    let E = global.Economy
    if (c > 0 && E && typeof E.giveCoins == 'function') {
      try {
        E.giveCoins(killer, c, 'Harsh Skies Elite')
        got.push('+' + (typeof E.coinText == 'function' ? String(E.coinText(c)) : c + ' Hush Coins'))
        st.coins += c
      } catch (err) { console.warn('[HarshSkies] Coins failed: ' + err) }
    }
    st.eliteKills++
    save()
    let label = ELITE.prefix + (NAMES[typeOf(e)] || typeOf(e))
    try { killer.tell(voiced(SKIES_VOICE, label + ' slain' + (got.length ? ': ' + got.join(', ') + '.' : '.'))) } catch (err) { }
    return
  }
  if (Math.random() < CRATE_CHANCE && drop(e, CRATE, 1)) { st.crates++; save() }
}

// ===================== PAY: THE BOSSES =====================

function homeFromNbt(n) {
  try {
    let c = n.getCompound('BossHomePos')
    if (c && c.contains('X')) return c.getInt('X') + ',' + c.getInt('Y') + ',' + c.getInt('Z')
  } catch (err) { }
  try {
    let a = n.getIntArray('BossHomePos')
    if (a && a.length == 3) return a[0] + ',' + a[1] + ',' + a[2]
  } catch (err) { }
  return null
}
// { dungeon, respawned, home }: Blue Skies' own record of how the boss came (ISkyBoss), or its saved data.
function bossInfo(e) {
  let dungeon = null, respawned = null, home = null
  try { dungeon = !!e.isDungeonSpawned() } catch (err) { }
  try { respawned = !!e.isBossRespawned() } catch (err) { }
  try { let h = e.getHome(); if (h) home = h.getX() + ',' + h.getY() + ',' + h.getZ() } catch (err) { }
  if (dungeon == null || respawned == null || home == null) {
    let n = null
    try { n = e.nbt } catch (err) { }
    if (n) {
      try { if (dungeon == null) dungeon = !!n.getBoolean('DungeonSpawned') } catch (err) { }
      try { if (respawned == null) respawned = !!n.getBoolean('BossRespawned') } catch (err) { }
      if (home == null) home = homeFromNbt(n)
    }
  }
  if (home == null) {
    // Last resort: the 64-block square it died in (a dungeon's arena never moves).
    warnOnce('home', 'a boss\'s dungeon couldn\'t be read; using the square it died in')
    let q = pos(e)
    home = 'area ' + Math.floor(q.x / 64) + ',' + Math.floor(q.z / 64)
  }
  return { dungeon: !!dungeon, respawned: !!respawned, home: home }
}
// Does this boss's death pay (crates, spoils, Drops, Souls, Grit)? Only a key-summoned boss in a dungeon, the first
// that dungeon has lost. Asked by this script and by the Axe and the Maul, in any order, as the boss dies: the first
// asker claims the dungeon for this boss, and every asker about the same boss gets the same answer.
function bossPays(e) {
  const id = typeOf(e)
  if (!BOSSES[id]) return false
  const info = bossInfo(e)
  if (!info.dungeon || info.respawned) return false
  const key = dimOf(e) + '|' + info.home, D = db(), u = uuidOf(e)
  if (D.dungeons[key]) return D.dungeons[key].boss == u
  D.dungeons[key] = { boss: u, id: id, t: Date.now() }
  save()
  return true
}
function lootId(id) { return LOOT_PREFIX + id.split(':')[1] }
function payBoss(server, e, id, B, fighters, killer) {
  const D = db(), here = pos(e), d = dimOf(e)
  D.stats.bossPays++
  try {
    server.runCommandSilent('execute in ' + d + ' run loot spawn ' + r2(here.x) + ' ' + r2(here.y + 0.5) + ' ' + r2(here.z) + ' loot ' + lootId(id))
  } catch (err) { console.error('[HarshSkies] ' + B.name + '\'s hoard: ' + err) }
  // Drops, as boss_blood.js does it: the Pool gets it all, the credit is split, the killer takes what's left over.
  let paid = 0
  const BP = global.BloodPool
  if (!BP || typeof BP.addDrops != 'function') warnOnce('pool', 'part2/blood_pool.js is not installed: bosses pay no Drops')
  else if (B.drops > 0) {
    let k = -1
    if (killer) fighters.forEach((p, i) => { if (k < 0 && uuidOf(p) == uuidOf(killer)) k = i })
    let ordered = k > 0 ? [fighters[k]].concat(fighters.filter((p, i) => i != k)) : fighters.slice()
    let share = Math.floor(B.drops / ordered.length), rest = B.drops - share * ordered.length
    ordered.forEach((p, i) => { try { BP.addDrops(share + (i == 0 ? rest : 0), 'boss', uuidOf(p), nameOf(p)) } catch (err) { console.error('[HarshSkies] Drops: ' + err) } })
    fighters = ordered
    paid = B.drops
  }
  D.log.unshift({ t: Date.now(), boss: id, drops: paid, by: fighters.map(nameOf) })
  if (D.log.length > LOG_SIZE) D.log.length = LOG_SIZE
  save()
  const who = names(fighters.map(nameOf))
  console.info('[HarshSkies] ' + B.name + ' fell to ' + who + ': its hoard, +' + paid + ' Drops')
  tellAll(server, voiced(BLOOD_VOICE, cap(B.name) + ' has fallen to ' + who + '. ' + (paid ? '+' + fmt(paid) + ' Drops of Blood, and ' : '') +
    'its hoard spills out.'))
}

// ===================== THE CONQUEST =====================

function beatenAll(c) { return Object.keys(BOSSES).every(id => !!c.bosses[id]) }
function setProgression(server, u, which, level) {
  try { return Number(server.runCommandSilent('execute as ' + u + ' run blue_skies set_progression ' + which + ' ' + level)) > 0 } catch (e) { return false }
}
// Gives the conquest to an online player: true once both dimensions took it.
function grant(server, u, c, by) {
  const ok = setProgression(server, u, 'everbright', CONQUEST_LEVEL) && setProgression(server, u, 'everdawn', CONQUEST_LEVEL)
  c.granted = ok
  if (!ok) { c.pending = true; return false }
  delete c.pending
  c.at = Date.now()
  if (by) c.by = by
  save()
  console.info('[HarshSkies] ' + c.name + ' has conquered the Skies' + (by ? ' (given by ' + by + ')' : ''))
  tellAll(server, voiced(SKIES_VOICE, c.name + ' has conquered the Everbright and the Everdawn. Blue Skies no longer weakens their gear there.'))
  return true
}
function record(u, name) {
  const D = db()
  let c = D.conquest[u]
  if (!c) { c = { name: name, bosses: {}, granted: false }; D.conquest[u] = c }
  c.name = name
  return c
}
// Every kill counts toward it, summoned again or not: the fighters nearby have beaten that boss.
function conquestCredit(server, id, fighters) {
  fighters.forEach(p => {
    let c = record(uuidOf(p), nameOf(p))
    if (!c.bosses[id]) c.bosses[id] = Date.now()
    if (!c.granted && beatenAll(c)) grant(server, uuidOf(p), c, null)
  })
  save()
}

EntityEvents.death(event => {
  const e = event.entity
  if (isPlayer(e)) return
  const id = typeOf(e)
  if (id.indexOf('blue_skies:') != 0) return
  const B = BOSSES[id]
  if (!B) { payMonster(event, e); return }
  delete S.bosses[uuidOf(e)]
  if (NO_PAY_DAMAGE.indexOf(damageType(event.source)) >= 0) return
  const server = event.server || Utils.server
  const fighters = fightersNear(server, e)
  if (!fighters.length) return
  db().stats.bossKills++
  conquestCredit(server, id, fighters)
  if (bossPays(e)) { payBoss(server, e, id, B, fighters, killerOf(event.source)); return }
  save()
  fighters.forEach(p => { try { p.tell(voiced(SKIES_VOICE, cap(B.name) + ' was summoned again, or its dungeon has paid already: it counts toward the conquest, but pays nothing more.')) } catch (err) { } })
})

// A conquest that couldn't be given (the command failed) is tried again when the player is back.
PlayerEvents.loggedIn(event => {
  const p = event.player, server = p.server || Utils.server
  if (!server) return
  const c = db().conquest[uuidOf(p)]
  if (c && c.pending && !c.granted) server.scheduleInTicks(40, () => { try { grant(server, uuidOf(p), c, c.by || null) } catch (e) { console.error('[HarshSkies] ' + e) } })
})

// ===================== THE BOSSES' HOARDS =====================

function uniform(range) { return { type: 'minecraft:uniform', min: range[0], max: range[1] } }
function spoilJson(B, s) {
  if (s.book) {
    return { type: 'minecraft:item', name: 'minecraft:book', weight: s.weight,
      functions: [{ function: 'minecraft:enchant_with_levels', levels: uniform(s.book), treasure: !!s.treasure }] }
  }
  if (!itemExists(s.item)) { console.error('[HarshSkies] ' + B.name + ': no item ' + s.item + '; not added'); return null }
  const j = { type: 'minecraft:item', name: s.item, weight: s.weight }
  if (s.count[0] != 1 || s.count[1] != 1) j.functions = [{ function: 'minecraft:set_count', count: uniform(s.count) }]
  return j
}
function addPools(B, table) {
  if (itemExists(CRATE)) {
    table.addPool(pool => {
      pool.setUniformRolls(1, 1)
      pool.addEntry({ type: 'minecraft:item', name: CRATE, functions: [{ function: 'minecraft:set_count', count: uniform(B.crates) }] })
    })
  } else console.error('[HarshSkies] no item ' + CRATE + '; no potato crates in the hoards')
  const entries = []
  B.spoils.forEach(s => { const j = spoilJson(B, s); if (j) entries.push(j) })
  if (!entries.length) return
  table.addPool(pool => {
    pool.setUniformRolls(B.rolls, B.rolls)
    entries.forEach(j => pool.addEntry(j))
  })
}
ServerEvents.genericLootTables(event => {
  Object.keys(BOSSES).forEach(id => {
    try { event.addGeneric(lootId(id), table => addPools(BOSSES[id], table)) } catch (e) { console.error('[HarshSkies] ' + BOSSES[id].name + '\'s hoard table: ' + e) }
  })
})

// ===================== COMMANDS =====================

function progressLines(u) {
  const c = db().conquest[u]
  const lines = []
  if (c && c.granted) lines.push('You have conquered the Skies: Blue Skies no longer weakens your gear in the Everbright and the Everdawn.')
  else lines.push('Help kill all four bosses (being within ' + FIGHTER_RADIUS + ' blocks when one dies counts), and Blue Skies stops weakening your gear there:')
  Object.keys(BOSSES).forEach(id => {
    let B = BOSSES[id]
    lines.push((c && c.bosses[id] ? '✔ ' : '✘ ') + cap(B.name) + ' (' + DIM_NAMES[B.dim] + ')')
  })
  return lines
}

ServerEvents.commandRegistry(event => {
  const Commands = event.commands, Arguments = event.arguments
  const reply = (ctx, text, bad) => { ctx.source.sendSystemMessage(comp([{ text: '[Harsh Skies] ', color: 'dark_aqua' }, { text: text, color: bad ? 'red' : 'gray' }])); return bad ? 0 : 1 }
  const safe = fn => ctx => { try { return fn(ctx) } catch (e) { console.error('[HarshSkies] ' + e); return reply(ctx, 'Error: ' + e, true) } }
  const op = src => src.hasPermission(2)
  const setOn = on => safe(ctx => {
    db().enabled = on
    save()
    if (!on) S.next = {}
    return reply(ctx, on ? 'On: tougher monsters, packs and Elites in the Everbright and the Everdawn.' :
      'Off: no tougher monsters, packs or Elites (monsters toughened already stay so). The bosses still pay, and still count toward the conquest.')
  })
  const packCmd = forceElite => safe(ctx => {
    const p = ctx.source.getPlayer()
    if (!p) return reply(ctx, 'Run it in game, in the Everbright or the Everdawn.', true)
    if (!inSkies(p)) return reply(ctx, 'Only in the Everbright or the Everdawn.', true)
    const server = ctx.source.server
    const r = sendPack(server, p, skiesMonsters(server), true, forceElite)
    return r.sent ? reply(ctx, 'Sent ' + plural(r.sent, 'monster', 'monsters') + (r.elites ? ' (' + plural(r.elites, 'Elite', 'Elites') + ')' : '') + ' behind you.') : reply(ctx, 'No pack: ' + r.why + '.', true)
  })
  const conquerCmd = give => safe(ctx => {
    const p = Arguments.PLAYER.getResult(ctx, 'player'), server = ctx.source.server, u = uuidOf(p), c = record(u, nameOf(p))
    if (give) {
      if (c.granted) return reply(ctx, nameOf(p) + ' has conquered the Skies already.')
      let by = 'an op'
      try { by = nameOf(ctx.source.getPlayer()) } catch (e) { }
      return grant(server, u, c, by) ? reply(ctx, nameOf(p) + ' has conquered the Skies.') : reply(ctx, 'Blue Skies\' set_progression command failed; it\'s tried again when ' + nameOf(p) + ' next logs in.', true)
    }
    // Back to 2, the most the bosses give: only the conquest's 3 is taken back. (Blue Skies' own progression can't be
    // read, and kills from before this script aren't in its records, so going lower could take away what was earned.)
    const ok = setProgression(server, u, 'everbright', TAKEN_BACK_LEVEL) && setProgression(server, u, 'everdawn', TAKEN_BACK_LEVEL)
    c.granted = false
    delete c.pending
    delete c.at
    delete c.by
    save()
    return ok ? reply(ctx, nameOf(p) + '\'s conquest is taken back: progression ' + TAKEN_BACK_LEVEL + ' in both dimensions, so Blue Skies weakens their gear again.') :
      reply(ctx, 'The record is cleared, but Blue Skies\' set_progression command failed.', true)
  })
  event.register(Commands.literal('harshskies')
    .executes(safe(ctx => {
      const p = ctx.source.getPlayer()
      if (!p) return reply(ctx, 'Run it in game for your own progress; /harshskies status for the system.')
      progressLines(uuidOf(p)).forEach(l => reply(ctx, l))
      return 1
    }))
    .then(Commands.literal('status').requires(op).executes(safe(ctx => {
      const D = db(), st = D.stats, server = ctx.source.server
      reply(ctx, (D.enabled ? 'On' : 'Off') + '. Monsters: x' + TOUGHER.health + ' health, x' + TOUGHER.damage + ' damage, x' + TOUGHER.speed +
        ' speed. Packs of ' + PACK_SIZE[0] + '-' + PACK_SIZE[1] + ' about every ' + PACK_SECONDS + ' s, up to ' + PACK_CAP + ' nearby; ' +
        Math.round(ELITE_CHANCE * 100) + '% Elites (x' + ELITE.health + ' health).')
      reply(ctx, 'So far: ' + fmt(st.packs) + ' packs (' + fmt(st.monsters) + ' monsters, ' + fmt(st.elites) + ' Elites); ' + fmt(st.eliteKills) +
        ' Elites slain for ' + fmt(st.potatoes) + ' Enchanted Potatoes and ' + fmt(st.coins) + ' Hush Coins; ' + fmt(st.crates) + ' crates; ' +
        fmt(st.bossKills) + ' boss kills, ' + fmt(st.bossPays) + ' paid (' + Object.keys(D.dungeons).length + ' dungeons).')
      const conq = Object.keys(D.conquest).filter(u => D.conquest[u].granted).map(u => D.conquest[u].name)
      reply(ctx, 'Conquerors: ' + (conq.length ? conq.join(', ') : 'none yet') + '.')
      let t = 0
      try { t = Number(server.getAverageTickTime()) } catch (e) { }
      reply(ctx, 'Ticks: ' + Math.round(t * 10) / 10 + ' ms (packs wait above ' + PACK_MAX_TICK_MS + '). Warding Pearls ' + (PearlKey ? 'are' : 'are NOT') + ' respected. ' +
        (global.harshSkiesHooksInstalled ? 'Ranged and special attacks: x' + OTHER_DAMAGE.ordinary + ' (Elites x' + OTHER_DAMAGE.elite + ').' :
          'Ranged and special attacks are NOT raised: startup_scripts/harsh_skies_hooks.js isn\'t installed (it needs a restart).'))
      return 1
    })))
    .then(Commands.literal('on').requires(op).executes(setOn(true)))
    .then(Commands.literal('off').requires(op).executes(setOn(false)))
    .then(Commands.literal('pack').requires(op).executes(packCmd(false)).then(Commands.literal('elite').executes(packCmd(true))))
    .then(Commands.literal('conquer').requires(op).then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(conquerCmd(true))))
    .then(Commands.literal('unconquer').requires(op).then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(conquerCmd(false))))
    .then(Commands.literal('log').requires(op).executes(safe(ctx => {
      const D = db()
      if (!D.log.length) return reply(ctx, 'No boss has paid yet.')
      D.log.forEach(k => reply(ctx, new Date(k.t).toISOString().slice(0, 16).replace('T', ' ') + ' ' + (BOSSES[k.boss] ? cap(BOSSES[k.boss].name) : k.boss) +
        ': +' + fmt(k.drops) + ' Drops (' + k.by.join(', ') + ')'))
      return 1
    }))))
})

// ===================== API =====================

global.HarshSkies = {
  // For the Anamian Axe and the Deepdelver's Maul: does this Blue Skies boss's death pay? (See bossPays above.)
  bossPays: e => bossPays(e),
  // For startup_scripts/harsh_skies_hooks.js: a hit's new amount, or null (see hurtAmount above).
  hurtAmount: (target, source, amount) => hurtAmount(target, source, amount),
  bosses: BOSSES,
  enabled: () => db().enabled,
  conquered: u => { const c = db().conquest[String(u).toLowerCase()]; return !!(c && c.granted) },
  stats: () => JSON.parse(JSON.stringify(db())),
}

})()
