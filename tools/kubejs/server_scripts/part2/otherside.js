// Part II: the Otherside, the Minister's lair (owner decision, 2026-11-28: STORY.md, "The Otherside is the Minister's
// lair"). Deeper and Darker's dimension, under the ancient cities, made a central plot point and much more lethal.
//  - The Otherside listens: every player there has an alarm (0-100). Sprinting, mining, hits dealt or taken and
//    explosions raise it; it fades with time, faster while sneaking, and Warden boots silence sprinting. As it climbs
//    (STAGES): a pulse of Darkness and a heartbeat, then a hunting pack from behind, then a Stalker that follows, then a
//    Warden, the Minister's pet. Each stage fires once and re-arms when the alarm has fallen well below it; the Stalker
//    and the Warden have long cooldowns. Hunts never come for an AFK player or while ticks are slow.
//  - Tougher monsters: Deeper and Darker's monsters there (TOUGH_IDS) get more health, harder hits, a little more speed
//    and a longer sight range. They carry Harsh Skies' toughened marks, so its damage hook (startup_scripts/
//    harsh_skies_hooks.js) raises their ranged and special attacks too. ELITE_CHANCE of a hunting pack are Elites.
//  - Pay: a hunt monster killed by a player sometimes drops a potato crate; an Elite, or a Stalker the alarm brought,
//    drops Enchanted Potatoes and an echo shard and gives its killer Hush Coins. Only hunt monsters pay, so spawners
//    and natural spawns can't be farmed. A Stalker from the temples (not one the alarm brought) pays STALKER_DROPS into
//    the Blood Pool, split among the fighters as in boss_blood.js; and each player's first Warden kill, anywhere, pays
//    them WARDEN_DROPS.
//  - The Deep Records turn up in the Otherside's temples (part2/deep_records.js).
// Commands: /otherside (anyone: how loud you are); ops: /otherside status, on, off, alarm <player> <0-100>,
// stage <darkness|hunt|stalker|warden> (at yourself), log.
// Needs Deeper and Darker. Uses part2/blood_pool.js (Drops), economy/black_market.js (Hush Coins, AFK) when there.
// Copy to <server>/kubejs/server_scripts/part2/ and run /reload. See tools/kubejs/OTHERSIDE.md.
// KubeJS 6 (Rhino): no template strings; `let` inside nested blocks.

(function () {

// ===================== SETTINGS =====================

const DIM = 'deeperdarker:otherside'

// The alarm: what raises it, and how fast it fades (all per player).
const ALARM = { sprintPerSecond: 2, perBlockMined: 1, perHitDealt: 3, perHitTaken: 3, perExplosion: 12, explosionRadius: 16,
  fadePerSecond: 0.5, sneakFadePerSecond: 2, max: 100 }
const QUIET_BOOTS = 'deeperdarker:warden_boots'   // they silence your steps (Deeper and Darker): sprinting adds nothing
// What the alarm brings. at: the level; rearm: fires again only after falling this far below it; cooldown: seconds;
// after: the alarm drops to this once it fires (the Warden's leaves room to run).
const STAGES = [
  { kind: 'darkness', at: 30, rearm: 15, cooldown: 0, whisper: 'The Otherside is listening.' },
  { kind: 'hunt', at: 55, rearm: 15, cooldown: 90, whisper: 'They heard you.' },
  { kind: 'stalker', at: 80, rearm: 20, cooldown: 600, whisper: 'Something is following you.' },
  { kind: 'warden', at: 100, rearm: 30, cooldown: 900, after: 40, whisper: 'The Minister\'s pet has woken.' },
]
const DARKNESS_SECONDS = 8

// Tougher monsters (Deeper and Darker's own, in the Otherside): multipliers on their base values, and the least sight
// range. Left alone: the Stalker (a mini-boss), the Sculk Snapper (it can be tamed), the Stalker's leeches, and fish.
const TOUGH_IDS = ['deeperdarker:shattered', 'deeperdarker:sculk_centipede', 'deeperdarker:sludge', 'deeperdarker:shriek_worm']
const TOUGHER = { health: 2.0, damage: 1.5, speed: 1.1, followRange: 20 }
const ELITE_CHANCE = 0.1                 // of each monster in a hunting pack
const ELITE = { health: 4.0, knockbackResistance: 0.6, prefix: 'Elite ', nameColor: 'gold',
  effects: [[5, 0], [1, 0], [24, 0]] }   // [effect number, amplifier], never ending: Strength I, Speed I, Glowing
// The marks: Harsh Skies' own toughened marks (so its damage hook covers these too), and this script's hunt mark.
const TAG_TOUGH = 'harsh_skies', TAG_ELITE = 'harsh_skies_elite', TAG_HUNT = 'otherside_hunt'

// Hunting packs: what comes, by biome (Deeper and Darker's own spawn weights, without the Snapper and the fish).
const HUNT_SIZE = [2, 4]
const HUNT_CAP = 10                      // no pack while this many of its monsters are within HUNT_COUNT_RADIUS
const HUNT_COUNT_RADIUS = 32
const HUNT_DISTANCE = [14, 24]           // blocks behind the player (within HUNT_SPREAD degrees of straight back)
const HUNT_SPREAD = 70
const STALKER_DISTANCE = [18, 26]
const WARDEN_DISTANCE = [10, 16]
const WARDEN_CLEAR = 48                  // no Warden while another is this close
const PLAYER_GAP = 10                    // nothing comes this close to any player
const SPOT_TRIES = 12
const MAX_TICK_MS = 40                   // nothing is brought while the average tick takes longer (a tick has 50 ms)
const BIOME_HUNTS = {
  'deeperdarker:deeplands': [['deeperdarker:shattered', 5], ['deeperdarker:sculk_centipede', 6]],
  'deeperdarker:echoing_forest': [['deeperdarker:shattered', 17]],
  'deeperdarker:blooming_caverns': [['deeperdarker:sludge', 6], ['deeperdarker:shattered', 3]],
}
const DEFAULT_HUNT = [['deeperdarker:shattered', 5], ['deeperdarker:sculk_centipede', 3], ['deeperdarker:sludge', 2]]
const NAMES = { 'deeperdarker:shattered': 'Shattered', 'deeperdarker:sculk_centipede': 'Sculk Centipede', 'deeperdarker:sludge': 'Sludge',
  'deeperdarker:shriek_worm': 'Shriek Worm', 'deeperdarker:stalker': 'Stalker' }
const STALKER = 'deeperdarker:stalker', WARDEN = 'minecraft:warden'

// Pay (kills by a player who's online: not a machine)
const CRATE = 'farmersdelight:potato_crate', CRATE_CHANCE = 0.1     // an ordinary hunt monster
const ENCHANTED_POTATO = 'kubejs:enchanted_potato'
const ELITE_PAY = { potatoes: [1, 2], coins: [1, 2], shards: [1, 1] } // an Elite, or a Stalker the alarm brought
const SHARD = 'minecraft:echo_shard'
const STALKER_DROPS = 250                // a Stalker from the temples (the Minoshroom's rank in boss_blood.js)
const WARDEN_DROPS = 500                 // each player's first Warden, anywhere (the Knight Phantoms' rank)
const FIGHTER_RADIUS = 64
const NO_PAY_DAMAGE = ['genericKill', 'outOfWorld']

const CHECK_TICKS = 20                   // the alarm's heartbeat
const INTRO = true                       // tell each player once, the first time they're there
const LOG_SIZE = 20
const DATA_KEY = 'otherside'
const DEEP_VOICE = { tag: '[THE DEEP]', tagColor: 'dark_aqua', textColor: 'dark_gray' }
const BLOOD_VOICE = { tag: '[BLOOD GOD]', tagColor: 'dark_red', textColor: 'red' }

// ===================== STATE =====================

let Serializer = null, Attributes = null
try { Serializer = Java.loadClass('net.minecraft.network.chat.Component$Serializer') } catch (e) { }
try { Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes') } catch (e) {
  console.warn('[Otherside] Attributes can\'t be loaded: monsters get only their health raised (' + e + ')')
}
// Kept across /reload: the loop's token, each player's alarm, armed stages and cooldowns.
if (!global.otherside) global.otherside = { token: 0, alarm: {}, armed: {}, cool: {} }
const S = global.otherside
S.token++
const W = { warned: {} }
let data = null

function server0() { return Utils.server }
function fresh() {
  return { enabled: true, wardens: {}, intro: {}, log: [],
    stats: { darkness: 0, hunts: 0, monsters: 0, elites: 0, stalkers: 0, wardensRisen: 0, eliteKills: 0, crates: 0, potatoes: 0,
      coins: 0, shards: 0, stalkerPays: 0, wardenPays: 0 } }
}
// Read once the server has started (S.ready): any earlier, it could come up empty and be saved over the real one.
function db() {
  if (data) return data
  if (!S.ready || !server0()) return fresh()
  data = fresh()
  let raw = ''
  try { raw = String(server0().persistentData.getString(DATA_KEY) || '') } catch (e) { }
  if (raw) {
    try {
      let d = JSON.parse(raw)
      if (d && d.wardens && d.stats) {
        let f = fresh()
        Object.keys(f).forEach(k => { if (d[k] == null) d[k] = f[k] })
        Object.keys(f.stats).forEach(k => { if (d.stats[k] == null) d.stats[k] = 0 })
        data = d
      }
    } catch (e) {
      console.error('[Otherside] Saved data could not be read; a copy is kept')
      try { server0().persistentData.putString(DATA_KEY + '_unreadable_' + Date.now(), raw) } catch (e2) { }
    }
  }
  return data
}
function save() {
  if (!data) return
  try { server0().persistentData.putString(DATA_KEY, JSON.stringify(data)) } catch (e) { console.error('[Otherside] Save failed: ' + e) }
}
function warnOnce(key, text) {
  if (W.warned[key]) return
  W.warned[key] = true
  console.warn('[Otherside] ' + text)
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
function onlinePlayer(server, e) {
  if (!isPlayer(e)) return null
  const u = uuidOf(e)
  return list(server.players).filter(p => uuidOf(p) == u)[0] || null
}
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
function inDeep(e) { try { return dimOf(e) == DIM } catch (err) { return false } }
function itemExists(id) { try { return Item.exists(id) } catch (e) { return true } }
function drop(e, id, n) {
  if (n <= 0) return false
  if (!itemExists(id)) { warnOnce('item ' + id, 'no item ' + id + ' in this pack: none dropped'); return false }
  try { e.block.popItem(Item.of(id, n)); return true } catch (err) { console.warn('[Otherside] Drop failed: ' + err); return false }
}
function fightersNear(server, e) {
  const d = dimOf(e), here = pos(e)
  return list(server.players).filter(p => survival(p) && dimOf(p) == d && dist(pos(p), here) <= FIGHTER_RADIUS)
}
function run(server, cmd) { try { return Number(server.runCommandSilent(cmd)) } catch (e) { return 0 } }
function whisper(server, p, text) {
  run(server, 'title ' + uuidOf(p) + ' actionbar ' + JSON.stringify({ text: text, color: 'dark_aqua', italic: true }))
}
function sound(server, p, id, volume, pitch) {
  run(server, 'execute as ' + uuidOf(p) + ' at @s run playsound ' + id + ' hostile @s ~ ~ ~ ' + volume + ' ' + pitch)
}

// ===================== TOUGHER MONSTERS =====================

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
  scaleBase(e, 'FOLLOW_RANGE', 1, TOUGHER.followRange)
  if (elite) scaleBase(e, 'KNOCKBACK_RESISTANCE', 1, ELITE.knockbackResistance)
  try { e.setHealth(e.getMaxHealth()) } catch (err) { }
  e.addTag(TAG_TOUGH)
}

EntityEvents.spawned(event => {
  const e = event.entity
  const id = typeOf(e)
  if (TOUGH_IDS.indexOf(id) < 0) return
  if (!db().enabled || hasTag(e, TAG_TOUGH) || !inDeep(e) || !isMonster(e)) return
  try { toughen(e, hasTag(e, TAG_ELITE)) } catch (err) { console.warn('[Otherside] Toughening ' + id + ' failed: ' + err) }
})

// ===================== THE ALARM =====================

function alarmOf(u) { return Number(S.alarm[u] || 0) }
function setAlarm(u, v) { S.alarm[u] = Math.max(0, Math.min(ALARM.max, v)) }
function quietBoots(p) {
  try { return String(p.inventory.getItem(36).id) == QUIET_BOOTS } catch (err) { return false }
}
function sneaking(p) {
  try { return !!p.isCrouching() } catch (err) { }
  try { return !!p.isShiftKeyDown() } catch (err) { return false }
}
function sprinting(p) { try { return !!p.isSprinting() } catch (err) { return false } }
function listening(p) {
  if (!db().enabled || !inDeep(p) || !survival(p)) return false
  try { if (!p.isAlive()) return false } catch (err) { }
  return true
}
function noise(p, amount) {
  if (amount <= 0 || !listening(p)) return
  const u = uuidOf(p)
  setAlarm(u, alarmOf(u) + amount)
}

BlockEvents.broken(event => {
  const p = event.player
  if (!p) return
  noise(p, ALARM.perBlockMined)
})
EntityEvents.hurt(event => {
  const e = event.entity
  if (isPlayer(e)) noise(e, ALARM.perHitTaken)
  const a = killerOf(event.source)
  if (isPlayer(a) && a !== e) noise(a, ALARM.perHitDealt)
})
try {
  LevelEvents.afterExplosion(event => {
    let level = event.level, at = null
    try { if (String(level.dimension) != DIM) return } catch (err) { return }
    try { at = { x: Number(event.x), y: Number(event.y), z: Number(event.z) } } catch (err) { return }
    list(event.server ? event.server.players : Utils.server.players).forEach(p => {
      if (inDeep(p) && dist(pos(p), at) <= ALARM.explosionRadius) noise(p, ALARM.perExplosion)
    })
  })
} catch (e) { console.warn('[Otherside] Explosions can\'t be heard (' + e + ')') }

// ===================== WHAT THE ALARM BRINGS =====================

function isAfk(p) {
  const E = global.Economy
  if (!E || typeof E.isAfk != 'function') return false
  try { return !!E.isAfk(p) } catch (err) { return false }
}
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
// A spot behind the player, range [min, max] blocks off, clear of every player, or null.
function spotBehind(server, p, range) {
  const level = levelOf(p), here = pos(p), d = dimOf(p)
  const others = list(server.players).filter(o => dimOf(o) == d).map(o => pos(o))
  for (let i = 0; i < SPOT_TRIES; i++) {
    let a = (yawOf(p) + 180 + (Math.random() * 2 - 1) * HUNT_SPREAD) * 0.017453292519943295
    let r = range[0] + Math.random() * (range[1] - range[0])
    let x = Math.floor(here.x - Math.sin(a) * r), z = Math.floor(here.z + Math.cos(a) * r)
    let spot = null
    for (let y = Math.floor(here.y) + 6; y >= Math.floor(here.y) - 10 && !spot; y--) {
      if (standable(level, x, y, z)) spot = { x: x, y: y, z: z }
    }
    if (spot && !others.some(o => dist(o, { x: x + 0.5, y: spot.y, z: z + 0.5 }) < PLAYER_GAP)) return spot
  }
  return null
}
function monsterNbt(id, elite) {
  let nbt = '{Tags:["' + TAG_HUNT + '"' + (elite ? ',"' + TAG_ELITE + '"' : '') + ']'
  if (elite) {
    nbt += ',CustomName:' + snbtString(JSON.stringify({ text: ELITE.prefix + (NAMES[id] || id), color: ELITE.nameColor, italic: false })) +
      ',CustomNameVisible:1b,ActiveEffects:[' +
      ELITE.effects.map(f => '{Id:' + f[0] + ',Amplifier:' + f[1] + 'b,Duration:-1,ShowParticles:0b,Ambient:1b}').join(',') + ']'
  }
  return nbt + '}'
}
function summonAt(server, id, x, y, z, nbt) {
  return run(server, 'execute in ' + DIM + ' run summon ' + id + ' ' + r2(x) + ' ' + y + ' ' + r2(z) + ' ' + nbt) > 0
}
function huntersNear(server, p) {
  const here = pos(p)
  return list(server.entities).filter(e => hasTag(e, TAG_HUNT) && alive(e) && dimOf(e) == DIM && dist(pos(e), here) <= HUNT_COUNT_RADIUS).length
}
function wardenNear(server, p) {
  const here = pos(p)
  return list(server.entities).some(e => typeOf(e) == WARDEN && alive(e) && dimOf(e) == DIM && dist(pos(e), here) <= WARDEN_CLEAR)
}
function huntKinds(p) {
  let biome = ''
  try { let q = pos(p); biome = String(levelOf(p).getBlock(Math.floor(q.x), Math.floor(q.y), Math.floor(q.z)).biomeId) } catch (err) { }
  return BIOME_HUNTS[biome] || DEFAULT_HUNT
}
// Each stage's act: { done, why }. force: from /otherside stage (ignores the cap).
function actDarkness(server, p) {
  run(server, 'effect give ' + uuidOf(p) + ' minecraft:darkness ' + DARKNESS_SECONDS + ' 0 true')
  sound(server, p, 'minecraft:entity.warden.heartbeat', 2, 1)
  db().stats.darkness++
  return { done: true, why: '' }
}
function actHunt(server, p, force) {
  const near = huntersNear(server, p)
  let room = force ? HUNT_SIZE[1] : HUNT_CAP - near
  if (room <= 0) return { done: false, why: near + ' hunters are already near' }
  const anchor = spotBehind(server, p, HUNT_DISTANCE)
  if (!anchor) return { done: false, why: 'no ground behind them' }
  const kinds = huntKinds(p), n = Math.min(room, randInt(HUNT_SIZE))
  let sent = 0, elites = 0
  for (let i = 0; i < n; i++) {
    let x = anchor.x + Math.floor(Math.random() * 5) - 2, z = anchor.z + Math.floor(Math.random() * 5) - 2
    if (!standable(levelOf(p), x, anchor.y, z)) { x = anchor.x; z = anchor.z }
    let id = pickWeighted(kinds), elite = Math.random() < ELITE_CHANCE
    if (summonAt(server, id, x + 0.5, anchor.y, z + 0.5, monsterNbt(id, elite))) { sent++; if (elite) elites++ }
  }
  if (!sent) return { done: false, why: 'the summons failed' }
  const st = db().stats
  st.hunts++
  st.monsters += sent
  st.elites += elites
  sound(server, p, 'minecraft:entity.warden.listening_angry', 1.5, 0.8)
  return { done: true, why: '', sent: sent, elites: elites }
}
function actStalker(server, p) {
  const spot = spotBehind(server, p, STALKER_DISTANCE)
  if (!spot) return { done: false, why: 'no ground behind them' }
  if (!summonAt(server, STALKER, spot.x + 0.5, spot.y, spot.z + 0.5, '{Tags:["' + TAG_HUNT + '"]}')) return { done: false, why: 'the summon failed' }
  db().stats.stalkers++
  sound(server, p, 'minecraft:entity.warden.nearby_closer', 1.5, 0.6)
  return { done: true, why: '' }
}
function actWarden(server, p) {
  if (wardenNear(server, p)) return { done: false, why: 'a Warden is already near' }
  const spot = spotBehind(server, p, WARDEN_DISTANCE)
  if (!spot) return { done: false, why: 'no ground behind them' }
  if (!summonAt(server, WARDEN, spot.x + 0.5, spot.y, spot.z + 0.5, '{Tags:["' + TAG_HUNT + '"]}')) return { done: false, why: 'the summon failed' }
  list(server.players).filter(o => inDeep(o) && dist(pos(o), spot) <= 32).forEach(o => {
    run(server, 'effect give ' + uuidOf(o) + ' minecraft:darkness 15 0 true')
    sound(server, o, 'minecraft:entity.warden.emerge', 2, 1)
  })
  db().stats.wardensRisen++
  return { done: true, why: '' }
}
const ACTS = { darkness: actDarkness, hunt: actHunt, stalker: actStalker, warden: actWarden }
function stageOf(kind) { return STAGES.filter(s => s.kind == kind)[0] }

// One player's heartbeat: this beat's noise, then the stages, then the fade (fading first would keep a quiet player at
// the top, 100, from ever reaching the last stage).
function beat(server, p, now, slow) {
  const u = uuidOf(p)
  if (sprinting(p) && !quietBoots(p)) setAlarm(u, alarmOf(u) + ALARM.sprintPerSecond * CHECK_TICKS / 20)
  try { stages(server, p, u, now, slow) } finally {
    setAlarm(u, alarmOf(u) - (sneaking(p) ? ALARM.sneakFadePerSecond : ALARM.fadePerSecond) * CHECK_TICKS / 20)
  }
}
function stages(server, p, u, now, slow) {
  const a = alarmOf(u)
  if (!S.armed[u]) S.armed[u] = {}
  if (!S.cool[u]) S.cool[u] = {}
  const armed = S.armed[u], cool = S.cool[u]
  STAGES.forEach(st => {
    if (armed[st.kind] === false && a < st.at - st.rearm) armed[st.kind] = true
    if (armed[st.kind] === undefined) armed[st.kind] = true
  })
  // One stage a beat: the highest reached that can act now (a Warden already near, say, lets the Stalker come instead).
  // Nothing but the Darkness comes for an AFK player or while ticks are slow.
  const ready = STAGES.filter(st => a >= st.at && armed[st.kind] && now >= (cool[st.kind] || 0) && (st.kind == 'darkness' || (!slow && !isAfk(p))))
  for (let i = ready.length - 1; i >= 0; i--) {
    let st = ready[i]
    if (!ACTS[st.kind](server, p, false).done) continue
    armed[st.kind] = false
    cool[st.kind] = now + st.cooldown * 1000
    if (st.after != null) setAlarm(u, st.after)
    whisper(server, p, st.whisper)
    save()
    return
  }
}
function intro(p) {
  const D = db(), u = uuidOf(p)
  if (!INTRO || D.intro[u]) return
  D.intro[u] = Date.now()
  save()
  try {
    p.tell(voiced(DEEP_VOICE, 'The Otherside is listening. Below the buried city the Minister\'s pet keeps watch, and noise wakes what ' +
      'lives here: sprinting, fighting, digging, explosions. Sneak, or wear Warden boots, to stay quiet. What the noise brings pays: ' +
      'Elites carry Enchanted Potatoes, echo shards and Hush Coins; a temple Stalker and your first Warden pay the Blood Pool; and ' +
      'the Deep Records lie in its temples. /otherside shows how loud you are.'))
  } catch (err) { }
}
function tick(server) {
  const now = Date.now()
  let slow = null
  list(server.players).forEach(p => {
    if (!listening(p)) return
    intro(p)
    if (slow == null) { try { slow = Number(server.getAverageTickTime()) > MAX_TICK_MS } catch (err) { slow = false } }
    beat(server, p, now, slow)
  })
}
function loop(server) {
  const token = S.token
  const step = () => {
    if (token != S.token) return
    try { tick(server) } catch (e) { console.error('[Otherside] ' + e) }
    server.scheduleInTicks(CHECK_TICKS, step)
  }
  server.scheduleInTicks(CHECK_TICKS, step)
}
ServerEvents.loaded(event => { S.ready = true; S.alarm = {}; S.armed = {}; S.cool = {}; loop(event.server) })
// A /reload (the server is running, its data loaded), including the first install without a restart.
try { if (Utils.server) { S.ready = true; loop(Utils.server) } } catch (e) { }

// ===================== PAY =====================

function eliteLabel(e) { return (typeOf(e) == STALKER ? '' : ELITE.prefix) + (NAMES[typeOf(e)] || typeOf(e)) }
function payElite(server, e, killer) {
  const st = db().stats, got = []
  let n = randInt(ELITE_PAY.potatoes), s = randInt(ELITE_PAY.shards), c = randInt(ELITE_PAY.coins)
  if (drop(e, ENCHANTED_POTATO, n)) { got.push('+' + plural(n, 'Enchanted Potato', 'Enchanted Potatoes')); st.potatoes += n }
  if (drop(e, SHARD, s)) { got.push('+' + plural(s, 'echo shard', 'echo shards')); st.shards += s }
  const E = global.Economy
  if (c > 0 && E && typeof E.giveCoins == 'function') {
    try {
      E.giveCoins(killer, c, 'Otherside')
      got.push('+' + (typeof E.coinText == 'function' ? String(E.coinText(c)) : c + ' Hush Coins'))
      st.coins += c
    } catch (err) { console.warn('[Otherside] Coins failed: ' + err) }
  }
  st.eliteKills++
  save()
  try { killer.tell(voiced(DEEP_VOICE, eliteLabel(e) + ' slain' + (got.length ? ': ' + got.join(', ') + '.' : '.'))) } catch (err) { }
}
function payHunter(event, e) {
  if (NO_PAY_DAMAGE.indexOf(damageType(event.source)) >= 0) return
  const server = event.server || Utils.server
  const killer = onlinePlayer(server, killerOf(event.source))
  if (!killer) return
  if (hasTag(e, TAG_ELITE) || typeOf(e) == STALKER) { payElite(server, e, killer); return }
  if (Math.random() < CRATE_CHANCE && drop(e, CRATE, 1)) { db().stats.crates++; save() }
}
function addDrops(server, fighters, total, killer) {
  const BP = global.BloodPool
  if (!BP || typeof BP.addDrops != 'function') { warnOnce('pool', 'part2/blood_pool.js is not installed: no Drops paid'); return false }
  let k = -1
  if (killer) fighters.forEach((p, i) => { if (k < 0 && uuidOf(p) == uuidOf(killer)) k = i })
  const ordered = k > 0 ? [fighters[k]].concat(fighters.filter((p, i) => i != k)) : fighters.slice()
  const share = Math.floor(total / ordered.length), rest = total - share * ordered.length
  ordered.forEach((p, i) => { try { BP.addDrops(share + (i == 0 ? rest : 0), 'boss', uuidOf(p), nameOf(p)) } catch (err) { console.error('[Otherside] Drops: ' + err) } })
  return true
}
function logPay(what, drops, by) {
  const D = db()
  D.log.unshift({ t: Date.now(), what: what, drops: drops, by: by })
  if (D.log.length > LOG_SIZE) D.log.length = LOG_SIZE
  save()
}
// A Stalker from the temples (not one the alarm brought) pays the Pool, split among its fighters.
function payStalker(event, e) {
  if (NO_PAY_DAMAGE.indexOf(damageType(event.source)) >= 0) return
  const server = event.server || Utils.server
  const fighters = fightersNear(server, e)
  if (!fighters.length) return
  if (!addDrops(server, fighters, STALKER_DROPS, killerOf(event.source))) return
  db().stats.stalkerPays++
  logPay('a temple Stalker', STALKER_DROPS, fighters.map(nameOf))
  tellAll(server, voiced(BLOOD_VOICE, 'A Stalker of the deep has fallen to ' + names(fighters.map(nameOf)) + '. +' + fmt(STALKER_DROPS) + ' Drops of Blood.'))
}
// The Minister's pet: each player's first Warden kill, anywhere, pays them WARDEN_DROPS.
function payWarden(event, e) {
  if (NO_PAY_DAMAGE.indexOf(damageType(event.source)) >= 0) return
  const server = event.server || Utils.server
  const D = db()
  const firsts = fightersNear(server, e).filter(p => !D.wardens[uuidOf(p)])
  if (!firsts.length) return
  const BP = global.BloodPool
  if (!BP || typeof BP.addDrops != 'function') { warnOnce('pool', 'part2/blood_pool.js is not installed: no Drops paid'); return }
  firsts.forEach(p => {
    try { BP.addDrops(WARDEN_DROPS, 'boss', uuidOf(p), nameOf(p)) } catch (err) { console.error('[Otherside] Drops: ' + err) }
    D.wardens[uuidOf(p)] = { name: nameOf(p), t: Date.now() }
  })
  D.stats.wardenPays += firsts.length
  logPay('a Warden (first kills)', WARDEN_DROPS * firsts.length, firsts.map(nameOf))
  tellAll(server, voiced(BLOOD_VOICE, 'The Minister\'s pet bleeds. ' + names(firsts.map(nameOf)) + ' ' + (firsts.length == 1 ? 'has' : 'have') +
    ' slain a Warden for the first time: +' + fmt(WARDEN_DROPS) + ' Drops of Blood each.'))
}

EntityEvents.death(event => {
  const e = event.entity
  if (isPlayer(e)) return
  const id = typeOf(e)
  if (id == WARDEN) { payWarden(event, e); return }
  if (hasTag(e, TAG_HUNT)) { payHunter(event, e); return }
  if (id == STALKER) payStalker(event, e)
})

// ===================== COMMANDS =====================

ServerEvents.commandRegistry(event => {
  const Commands = event.commands, Arguments = event.arguments
  const reply = (ctx, text, bad) => { ctx.source.sendSystemMessage(comp([{ text: '[Otherside] ', color: 'dark_aqua' }, { text: text, color: bad ? 'red' : 'gray' }])); return bad ? 0 : 1 }
  const safe = fn => ctx => { try { return fn(ctx) } catch (e) { console.error('[Otherside] ' + e); return reply(ctx, 'Error: ' + e, true) } }
  const op = src => src.hasPermission(2)
  const setOn = on => safe(ctx => {
    db().enabled = on
    save()
    if (!on) { S.alarm = {}; S.armed = {} }
    return reply(ctx, on ? 'On: the Otherside listens, and its monsters are tougher.' :
      'Off: no alarm, no hunts, no tougher monsters (monsters toughened already stay so). Stalkers and first Wardens still pay.')
  })
  const stageCmd = kind => safe(ctx => {
    const p = ctx.source.getPlayer()
    if (!p) return reply(ctx, 'Run it in game, in the Otherside.', true)
    if (!inDeep(p)) return reply(ctx, 'Only in the Otherside.', true)
    const r = ACTS[kind](ctx.source.server, p, true)
    if (r.done) whisper(ctx.source.server, p, stageOf(kind).whisper)
    return r.done ? reply(ctx, cap(kind) + ' brought' + (r.sent ? ': ' + plural(r.sent, 'monster', 'monsters') + (r.elites ? ' (' + plural(r.elites, 'Elite', 'Elites') + ')' : '') : '') + '.') :
      reply(ctx, 'Nothing came: ' + r.why + '.', true)
  })
  const stage = Commands.literal('stage').requires(op)
  STAGES.forEach(st => { stage.then(Commands.literal(st.kind).executes(stageCmd(st.kind))) })
  event.register(Commands.literal('otherside')
    .executes(safe(ctx => {
      const p = ctx.source.getPlayer()
      if (!p) return reply(ctx, 'Run it in game for your own alarm; /otherside status for the system.')
      const a = Math.round(alarmOf(uuidOf(p)))
      reply(ctx, inDeep(p) ? 'The Otherside hears you: ' + a + ' / ' + ALARM.max + '. ' + STAGES.map(st => (a >= st.at ? '● ' : '○ ') + st.at + ' ' + st.kind).join(', ') + '.' :
        'You\'re not in the Otherside.')
      reply(ctx, 'Sprinting, digging, fighting and explosions are loud; sneaking quietens you faster, and Warden boots silence sprinting.')
      reply(ctx, db().wardens[uuidOf(p)] ? 'Your first Warden has paid the Pool already.' : 'Your first Warden kill pays the Blood Pool ' + fmt(WARDEN_DROPS) + ' Drops.')
      return 1
    }))
    .then(Commands.literal('status').requires(op).executes(safe(ctx => {
      const D = db(), st = D.stats, server = ctx.source.server
      reply(ctx, (D.enabled ? 'On' : 'Off') + '. Stages: ' + STAGES.map(s => s.at + ' ' + s.kind).join(', ') + '. Monsters: x' + TOUGHER.health + ' health, x' +
        TOUGHER.damage + ' damage; ' + Math.round(ELITE_CHANCE * 100) + '% of a hunt are Elites (x' + ELITE.health + ' health).')
      reply(ctx, 'So far: ' + fmt(st.darkness) + ' darkness pulses, ' + fmt(st.hunts) + ' hunts (' + fmt(st.monsters) + ' monsters, ' + fmt(st.elites) + ' Elites), ' +
        fmt(st.stalkers) + ' Stalkers, ' + fmt(st.wardensRisen) + ' Wardens risen; ' + fmt(st.eliteKills) + ' paid kills (' + fmt(st.potatoes) + ' Enchanted Potatoes, ' +
        fmt(st.shards) + ' echo shards, ' + fmt(st.coins) + ' Hush Coins), ' + fmt(st.crates) + ' crates; ' + fmt(st.stalkerPays) + ' temple Stalkers and ' +
        fmt(st.wardenPays) + ' first Wardens paid the Pool.')
      const loud = list(server.players).filter(p => inDeep(p)).map(p => nameOf(p) + ' ' + Math.round(alarmOf(uuidOf(p))))
      let t = 0
      try { t = Number(server.getAverageTickTime()) } catch (e) { }
      reply(ctx, 'In the Otherside now: ' + (loud.length ? loud.join(', ') : 'nobody') + '. Ticks: ' + Math.round(t * 10) / 10 + ' ms (hunts wait above ' + MAX_TICK_MS + ').')
      return 1
    })))
    .then(Commands.literal('on').requires(op).executes(setOn(true)))
    .then(Commands.literal('off').requires(op).executes(setOn(false)))
    .then(Commands.literal('alarm').requires(op).then(Commands.argument('player', Arguments.PLAYER.create(event))
      .then(Commands.argument('level', Arguments.INTEGER.create(event)).executes(safe(ctx => {
        const p = Arguments.PLAYER.getResult(ctx, 'player'), v = Number(Arguments.INTEGER.getResult(ctx, 'level'))
        setAlarm(uuidOf(p), v)
        return reply(ctx, nameOf(p) + '\'s alarm is now ' + Math.round(alarmOf(uuidOf(p))) + '.')
      })))))
    .then(stage)
    .then(Commands.literal('log').requires(op).executes(safe(ctx => {
      const D = db()
      if (!D.log.length) return reply(ctx, 'Nothing has paid the Pool yet.')
      D.log.forEach(k => reply(ctx, new Date(k.t).toISOString().slice(0, 16).replace('T', ' ') + ' ' + k.what + ': +' + fmt(k.drops) + ' Drops (' + k.by.join(', ') + ')'))
      return 1
    }))))
})
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1) }

// ===================== API =====================

global.Otherside = {
  alarmOf: u => alarmOf(String(u).toLowerCase()),
  setAlarm: (u, v) => setAlarm(String(u).toLowerCase(), Number(v)),
  stages: STAGES,
  enabled: () => db().enabled,
  firstWarden: u => !!db().wardens[String(u).toLowerCase()],
  stats: () => JSON.parse(JSON.stringify(db())),
}

})()
