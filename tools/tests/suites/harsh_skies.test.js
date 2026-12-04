// Run with: node tools/tests/run_all.js harsh_skies   (or node tools/tests/suites/harsh_skies.test.js)
// part2/harsh_skies.js: tougher Blue Skies monsters, packs, Elites, their pay, the bosses' pay once a dungeon, the conquest.
const REPO_ROOT = require('path').resolve(__dirname, '..', '..', '..')
const fs = require('fs')
const SRC = fs.readFileSync(REPO_ROOT + '/tools/kubejs/server_scripts/part2/harsh_skies.js', 'utf8')
const BOSS_BLOOD = fs.readFileSync(REPO_ROOT + '/tools/kubejs/server_scripts/part2/boss_blood.js', 'utf8')
const CHESTS = fs.readFileSync(REPO_ROOT + '/tools/kubejs/server_scripts/part2/twilight_bosses.js', 'utf8')
let fails = 0
const ok = (l, c, e) => { console.log((c ? 'ok   ' : 'FAIL ') + l + (!c && e !== undefined ? '  ' + e : '')); if (!c) fails++ }

const EB = 'blue_skies:everbright', ED = 'blue_skies:everdawn', OW = 'minecraft:overworld'
const jlist = a => ({ size: () => a.length, get: i => a[i] })
const flat = (a, b) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.z - b.z) * (a.z - b.z))
const ATTR = { MAX_HEALTH: 'max_health', ATTACK_DAMAGE: 'attack_damage', MOVEMENT_SPEED: 'movement_speed', FLYING_SPEED: 'flying_speed',
  FOLLOW_RANGE: 'follow_range', KNOCKBACK_RESISTANCE: 'knockback_resistance' }
// Base stats read from Blue Skies' classes (the rest: Minecraft's defaults).
const STATS = {
  'blue_skies:polargeist': { max_health: 26, attack_damage: 4.5, movement_speed: 0.23, follow_range: 16, knockback_resistance: 0 },
  'blue_skies:nyctofly': { max_health: 20, attack_damage: 2, flying_speed: 0.6, movement_speed: 0.3, follow_range: 40, knockback_resistance: 0 },
}
const DEFAULT_STATS = { max_health: 20, attack_damage: 3, movement_speed: 0.25, follow_range: 16, knockback_resistance: 0 }
let uuidN = 0

function world(opts) {
  opts = opts || {}
  const W = { handlers: {}, cmds: [], entities: [], players: [], dropped: [], paid: [], coins: [], loot: [], progression: {},
    persistent: {}, queue: [], tick: 0, now: 1.7e12, mspt: 20, difficulty: 'NORMAL', pearls: [], dungeon: false, missing: {},
    warns: [], errors: [], infos: [], rand: () => 0.5, started: false, global: opts.global || {} }
  W.ground = (dim, x, z) => 63
  W.biome = (dim, x, y, z) => (dim == EB ? 'blue_skies:brightlands' : dim == ED ? 'blue_skies:searing_grassland' : 'minecraft:plains')
  W.blockId = (dim, x, y, z) => (y <= W.ground(dim, x, z) ? 'minecraft:stone' : 'minecraft:air')
  const levels = {}
  ;[EB, ED, OW].forEach(d => {
    levels[d] = {
      dimension: d,   // like the live server: the id itself, not a method
      getBlock: (x, y, z) => {
        const id = W.blockId(d, x, y, z)
        return { id, biomeId: W.biome(d, x, y, z), blockState: { blocksMotion: () => !/air|water|lava|short_grass/.test(id), getFluidState: () => ({ isEmpty: () => !/water|lava/.test(id) }) } }
      },
      getDifficulty: () => W.difficulty,
    }
  })
  W.levels = levels
  W.server = {
    get players() { return jlist(W.players.filter(p => p.online)) },
    get entities() { return jlist(W.entities.filter(e => !e.removed)) },
    persistentData: { getString: k => W.persistent[k] || '', putString: (k, v) => { W.persistent[k] = v } },
    runCommandSilent: c => exec(W, c),
    scheduleInTicks: (n, f) => W.queue.push({ at: W.tick + n, f }),
    getAverageTickTime: () => W.mspt,
  }
  W.advance = n => {
    for (let i = 0; i < n; i++) {
      W.tick++
      W.now += 50
      const due = W.queue.filter(q => q.at <= W.tick)
      W.queue = W.queue.filter(q => q.at > W.tick)
      due.forEach(q => q.f())
    }
  }
  W.fire = (name, ev) => (W.handlers[name] || []).forEach(h => h(ev))
  W.entity = (type, dim, x, y, z, o) => {
    o = o || {}
    const tags = (o.tags || []).slice()
    const stats = Object.assign({}, o.stats || STATS[type] || DEFAULT_STATS)
    const attrs = {}
    Object.keys(stats).forEach(k => { attrs[k] = stats[k] })
    const e = {
      type, x, y, z, alive: true, removed: false, uuid: 'e' + (++uuidN), health: stats.max_health || 20, attrs, tags,
      level: levels[dim], getEncodeId: () => type, getType: () => type,
      entityType: { getCategory: () => o.category || 'MONSTER' },
      getTags: () => ({ contains: t => tags.indexOf(t) >= 0 }), addTag: t => { if (tags.indexOf(t) < 0) tags.push(t); return true },
      getAttribute: a => (a in attrs ? { getBaseValue: () => attrs[a], setBaseValue: v => { attrs[a] = v } } : null),
      getMaxHealth: () => ('max_health' in attrs ? attrs.max_health : 20), setMaxHealth: v => { attrs.max_health = v },
      setHealth: h => { e.health = h }, isAlive: () => e.alive && !e.removed, isRemoved: () => e.removed, isPlayer: () => false,
      getX: () => e.x, getY: () => e.y, getZ: () => e.z, getStringUuid: () => e.uuid,
      get block() { return { popItem: st => W.dropped.push({ by: e, id: st.id, n: st.count }) } },
    }
    Object.assign(e, o.extra || {})
    return e
  }
  W.spawn = (type, dim, x, z, o) => { const e = W.entity(type, dim, x, 64, z, o); W.entities.push(e); W.fire('spawned', { entity: e }); return e }
  W.boss = (type, dim, x, z, info) => {
    info = info || {}
    const home = info.home || [x, 64, z]
    const extra = info.noMethods ? { nbt: info.nbt } : { isDungeonSpawned: () => info.dungeon !== false, isBossRespawned: () => !!info.respawned,
      getHome: () => ({ getX: () => home[0], getY: () => home[1], getZ: () => home[2] }) }
    return W.spawn(type, dim, x, z, { extra, stats: { max_health: 500 } })
  }
  W.player = (name, dim, x, z, o) => {
    o = o || {}
    const p = { name, dim, x, y: 64, z, yaw: 0, creative: false, online: true, op: !!o.op, alive: true, afk: false, inbox: [],
      get level() { return levels[p.dim] }, getGameProfile: () => ({ getName: () => name }), getStringUuid: () => 'uuid-' + name.toLowerCase(),
      isCreative: () => p.creative, isSpectator: () => false, isPlayer: () => true, isAlive: () => p.alive,
      getX: () => p.x, getY: () => p.y, getZ: () => p.z, getYRot: () => p.yaw,
      blockPosition: () => ({ getX: () => Math.floor(p.x), getY: () => Math.floor(p.y), getZ: () => Math.floor(p.z) }),
      tell: c => p.inbox.push(textOf(c)), server: W.server }
    W.players.push(p)
    return p
  }
  W.kill = (e, killer, msgId) => { e.alive = false; W.fire('death', { entity: e, server: W.server, source: { getMsgId: () => msgId || 'player', getActual: () => killer || null } }) }
  return W
}
function textOf(c) {
  if (c && c.json) return JSON.parse(c.json).map(p => (typeof p == 'string' ? p : p.text)).join('')
  return String(c)
}
function exec(W, c) {
  W.cmds.push(c)
  let m
  if ((m = c.match(/^execute in (\S+) run summon (\S+) (\S+) (\S+) (\S+) (\{.*\})$/))) {
    if (W.summonFails) return 0
    const tagList = (m[6].match(/Tags:\[([^\]]*)\]/) || [null, ''])[1]
    const tags = tagList.split(',').filter(Boolean).map(s => s.replace(/"/g, ''))
    const e = W.entity(m[2], m[1], +m[3], +m[4], +m[5], { tags })
    e.summonNbt = m[6]
    W.entities.push(e)
    W.fire('spawned', { entity: e })
    return 1
  }
  if ((m = c.match(/^execute as (\S+) run blue_skies set_progression (everbright|everdawn) (\d)$/))) {
    if (W.progressionFails) return 0
    if (!W.players.some(p => p.online && p.getStringUuid() == m[1])) return 0
    W.progression[m[1]] = W.progression[m[1]] || {}
    W.progression[m[1]][m[2]] = +m[3]
    return 1
  }
  if ((m = c.match(/^execute in (\S+) run loot spawn (\S+) (\S+) (\S+) loot (\S+)$/))) { W.loot.push({ dim: m[1], x: +m[2], y: +m[3], z: +m[4], table: m[5] }); return 1 }
  return 1
}
function load(W, opts) {
  opts = opts || {}
  W.handlers = {}
  const on = name => f => { (W.handlers[name] = W.handlers[name] || []).push(f) }
  const Java = { loadClass: name => {
    if (name == 'net.minecraft.network.chat.Component$Serializer') return { fromJsonLenient: s => ({ json: s }) }
    if (name == 'net.minecraft.world.entity.ai.attributes.Attributes') { if (opts.noAttributes) throw new Error('no class'); return ATTR }
    if (name == 'com.legacy.blue_skies.util.EntityUtil') {
      if (opts.noBlueSkies) throw new Error('no class')
      return {
        isInDungeon: (lvl, bp) => !!W.dungeon,
        // Like the live server: the stream's toArray() works, but the list toList() gives (Java's hidden ImmutableCollections
        // class) can't be read from Rhino (IllegalAccessException, test server 2026-11-28).
        getPoisInCircle: (ent, key, r) => {
          const found = W.pearls.filter(q => q.dim == ent.dim && flat(q, ent) <= r).map(q => ({ getPos: () => ({ getX: () => q.x, getY: () => q.y, getZ: () => q.z }) }))
          const hidden = () => { throw new Error('java.lang.IllegalAccessException: cannot access a member of class java.util.ImmutableCollections$ListN') }
          return { toArray: () => found, toList: () => ({ size: hidden, get: hidden }), findAny: () => ({ isPresent: () => found.length > 0 }) }
        },
      }
    }
    if (name == 'com.legacy.blue_skies.registries.SkiesPoiTypes') return { WARDING_PEARL: { getKey: () => 'blue_skies:warding_pearl' } }
    throw new Error('no class ' + name)
  } }
  const g = W.global
  if (!opts.keepGlobals) {
    if (!('Economy' in g)) g.Economy = { isAfk: p => !!p.afk, giveCoins: (p, n, why) => W.coins.push({ name: p.name, n, why }),
      coinText: n => n + (n == 1 ? ' Hush Coin' : ' Hush Coins') }
    if (!('BloodPool' in g)) g.BloodPool = { addDrops: (n, source, u, nm) => { W.paid.push({ n, source, u, name: nm }); return n } }
  }
  const M = {}
  Object.getOwnPropertyNames(Math).forEach(k => { if (k != 'PI') M[k] = Math[k] })   // like Rhino: no Math.PI
  M.random = () => W.rand()
  const env = {
    EntityEvents: { spawned: on('spawned'), death: on('death') },
    ServerEvents: { loaded: on('loaded'), commandRegistry: on('commandRegistry'), genericLootTables: on('genericLootTables') },
    PlayerEvents: { loggedIn: on('loggedIn') },
    Java, Utils: { get server() { return W.started ? W.server : null } },
    Item: { of: (id, n) => ({ id, count: n }), exists: id => !W.missing[id] },
    Text: { of: s => s },
    console: { info: m => W.infos.push(String(m)), warn: m => W.warns.push(String(m)), error: m => W.errors.push(String(m)) },
    global: g, Math: M,
  }
  const realNow = Date.now
  Date.now = () => W.now
  try { new Function(...Object.keys(env), SRC)(...Object.values(env)) } finally { Date.now = realNow }
  // Commands: a Brigadier-ish tree.
  const node = (n, kind) => ({ n, kind, ch: [], then(c) { this.ch.push(c); return this }, requires(f) { this.req = f; return this }, executes(f) { this.f = f; return this } })
  const ev = { commands: { literal: n => node(n, 'lit'), argument: (n) => node(n, 'arg') },
    arguments: { PLAYER: { create: () => 'player', getResult: (ctx, n) => ctx.args[n] } }, register: r => { W.root = r } }
  W.fire('commandRegistry', ev)
}
// Runs with Date.now as the world's clock (the script reads it when its handlers run).
function inTime(W, f) { const realNow = Date.now; Date.now = () => W.now; try { return f() } finally { Date.now = realNow } }
function start(W) { W.started = true; inTime(W, () => W.fire('loaded', { server: W.server })) }
function adv(W, ticks) { inTime(W, () => W.advance(ticks)) }
function cmd(W, line, who) {
  const toks = line.split(' ')
  let n = W.root
  const args = {}, out = []
  const src = { server: W.server, hasPermission: () => !who || !!who.op, getPlayer: () => who || null, sendSystemMessage: m => out.push(textOf(m)) }
  for (let i = 1; i < toks.length; i++) {
    let next = n.ch.find(c => c.kind == 'lit' && c.n == toks[i]) || n.ch.find(c => c.kind == 'arg')
    if (!next) throw new Error('no command ' + line)
    if (next.req && !next.req(src)) return 'DENIED'
    if (next.kind == 'arg') args[next.n] = W.players.find(p => p.name == toks[i])
    n = next
  }
  inTime(W, () => n.f({ source: src, args }))
  return out
}
const db = W => JSON.parse(W.persistent.harsh_skies || '{}')
const summons = W => W.cmds.filter(c => / run summon /.test(c))
const packMobs = W => W.entities.filter(e => e.tags.indexOf('harsh_skies_pack') >= 0)
const near = (a, b, r) => Math.abs(a - b) <= r

// ===================== TOUGHER MONSTERS =====================
let W = world()
load(W); start(W)
let pg = W.spawn('blue_skies:polargeist', EB, 0, 0)
ok('a Polargeist in the Everbright: twice the health (26 to 52), and at full health', pg.attrs.max_health == 52 && pg.health == 52, JSON.stringify(pg.attrs) + ' ' + pg.health)
ok('... hits 1.5x as hard (4.5 to 6.75), 15% faster, and sees 32 blocks (from 16)', near(pg.attrs.attack_damage, 6.75, 1e-9) && near(pg.attrs.movement_speed, 0.2645, 1e-9) && pg.attrs.follow_range == 32, JSON.stringify(pg.attrs))
ok('... and is marked, so it isn\'t done twice', pg.tags.indexOf('harsh_skies') >= 0)
W.fire('spawned', { entity: pg })
ok('its chunk loading again changes nothing', pg.attrs.max_health == 52 && near(pg.attrs.attack_damage, 6.75, 1e-9))
const nf = W.spawn('blue_skies:nyctofly', ED, 0, 0)
ok('a Nyctofly in the Everdawn: flying speed too (0.6 to 0.69); a sight range above 32 stays (40)', near(nf.attrs.flying_speed, 0.69, 1e-9) && nf.attrs.follow_range == 40 && nf.attrs.max_health == 40, JSON.stringify(nf.attrs))
const owPg = W.spawn('blue_skies:polargeist', OW, 0, 0)
ok('a Blue Skies monster in the Overworld: left alone', owPg.attrs.max_health == 26 && owPg.tags.length == 0)
const zed = W.spawn('minecraft:zombie', EB, 0, 0)
ok('a zombie in the Everbright: left alone (only Blue Skies\' own)', zed.attrs.max_health == 20)
const az = W.spawn('blue_skies:azulfo', EB, 0, 0, { category: 'CREATURE' })
ok('a Blue Skies animal: left alone', az.attrs.max_health == 20)
const sm = W.boss('blue_skies:summoner', EB, 500, 500)
ok('a boss: left alone', sm.attrs.max_health == 500 && sm.tags.length == 0)
const ns = W.spawn('blue_skies:nested_spider', ED, 0, 0)
ok('a boss\'s summons (a Nested Spider): left alone', ns.attrs.max_health == 20 && ns.tags.length == 0)
const crusher = W.boss('blue_skies:starlit_crusher', EB, 1000, 1000)
const spewNear = W.spawn('blue_skies:spewter', EB, 1030, 1000)
const spewFar = W.spawn('blue_skies:spewter', EB, 1100, 1000)
ok('a Spewter 30 blocks from a living Starlit Crusher (its summons): left alone; 100 blocks off: tougher', spewNear.attrs.max_health == 20 && spewFar.attrs.max_health == 40)
crusher.alive = false
const spewAfter = W.spawn('blue_skies:spewter', EB, 1030, 1000)
ok('... once the boss is dead, monsters there are tougher again', spewAfter.attrs.max_health == 40)
const noDmg = W.spawn('blue_skies:whistleshell_crab', EB, 0, 0, { stats: { max_health: 26, movement_speed: 0.3, follow_range: 16 } })
ok('a monster without an attack attribute: its health still doubles, nothing breaks', noDmg.attrs.max_health == 52 && W.errors.length == 0 && !W.warns.some(w => /Toughening/.test(w)), W.warns.join(' | '))
ok('/harshskies off (op) turns it off', /] Off:/.test(cmd(W, 'harshskies off')[0]) && db(W).enabled === false)
const offPg = W.spawn('blue_skies:polargeist', EB, 0, 0)
ok('... off: a new Polargeist is left as it is', offPg.attrs.max_health == 26)
cmd(W, 'harshskies on')
ok('... on again', W.spawn('blue_skies:polargeist', EB, 0, 0).attrs.max_health == 52 && db(W).enabled === true)

// Without Minecraft's Attributes class: only the health (KubeJS's setMaxHealth), with a warning.
W = world()
load(W, { noAttributes: true }); start(W)
const pg2 = W.spawn('blue_skies:polargeist', EB, 0, 0)
ok('without the Attributes class: the health still doubles, with a warning at load', pg2.attrs.max_health == 52 && pg2.attrs.attack_damage == 4.5 && W.warns.some(w => /Attributes can't be loaded/.test(w)))

// ===================== PACKS =====================
W = world()
load(W); start(W)
let ann = W.player('Ann', EB, 0.5, 0.5)
adv(W, 100)
ok('a survival player in the Everbright: told once what\'s changed', ann.inbox.length == 1 && /The Skies have turned harsh/.test(ann.inbox[0]) && /\/harshskies/.test(ann.inbox[0]), ann.inbox.join(' | '))
ok('... and no pack the moment they arrive', summons(W).length == 0)
adv(W, 1100)
ok('... none yet 55 seconds in', summons(W).length == 0)
adv(W, 200)
let pack = packMobs(W)
ok('about a minute in: a pack of 3 comes', summons(W).length == 3 && pack.length == 3, summons(W).join(' | '))
ok('... of the biome\'s own monsters (the Brightlands: frost spirits, Polargeists, Prowlers, Crynoceros)', pack.every(e => /^blue_skies:(armored_frost_spirit|polargeist|diophyde_prowler|crynocerous)$/.test(e.type)), pack.map(e => e.type).join())
ok('... behind her (she faces +z: they come from -z), 16-28 blocks off, on the ground', pack.every(e => e.z < ann.z - 10 && flat(e, ann) >= 15 && flat(e, ann) <= 31 && e.y == 64), pack.map(e => e.x + ',' + e.y + ',' + e.z).join(' '))
ok('... tougher like any other, and marked as a pack', pack.every(e => e.tags.indexOf('harsh_skies') >= 0 && e.tags.indexOf('harsh_skies_pack') >= 0 && e.tags.indexOf('harsh_skies_elite') < 0))
ok('... told only once', ann.inbox.length == 1)
const s1 = summons(W).length
adv(W, 1250)
ok('the next minute: 3 more (6 near her, under the cap of 8)', summons(W).length == s1 + 3, summons(W).length)
adv(W, 1250)
ok('... then 2 more, up to the cap of 8', summons(W).length == s1 + 5 && packMobs(W).length == 8, summons(W).length)
adv(W, 1250)
ok('... and none while 8 are near', summons(W).length == s1 + 5)
packMobs(W).forEach(e => { e.removed = true })
adv(W, 1250)
ok('they\'re gone (killed or wandered off): packs come again', summons(W).length == s1 + 8)

// Who doesn't get packs.
function packsFor(setup, label) {
  const w = world()
  load(w); start(w)
  const p = w.player('Bo', EB, 0.5, 0.5)
  setup(w, p)
  adv(w, 100 + 1200 * 3)
  return summons(w).length
}
ok('AFK: no packs', packsFor((w, p) => { p.afk = true }) == 0)
ok('creative: no packs', packsFor((w, p) => { p.creative = true }) == 0)
ok('in the Overworld: no packs', packsFor((w, p) => { p.dim = OW }) == 0)
ok('in a Blue Skies dungeon: no packs', packsFor(w => { w.dungeon = true }) == 0)
ok('near a living boss: no packs', packsFor(w => { w.boss('blue_skies:alchemist', EB, 20, 0) }) == 0)
ok('while ticks are slow (45 ms): no packs', packsFor(w => { w.mspt = 45 }) == 0)
ok('on Peaceful: no packs', packsFor(w => { w.difficulty = 'PEACEFUL' }) == 0)
ok('nowhere to stand (open air, no ground): no packs', packsFor(w => { w.ground = () => -100 }) == 0)
ok('the same in the Everdawn: packs come', packsFor((w, p) => { p.dim = ED }) > 0)

// Warding Pearls: nothing comes within 25 blocks of one.
W = world()
load(W); start(W)
let wp = W.player('Cy', EB, 0.5, 0.5, { op: true })
W.pearls.push({ dim: EB, x: 0, y: 64, z: -22 })    // right where the packs would come
W.rand = Math.random                               // many packs, every way round
for (let i = 0; i < 40; i++) cmd(W, 'harshskies pack', wp)
let near25 = packMobs(W).filter(e => flat(e, { x: 0, z: -22 }) <= 25)
ok('a Warding Pearl behind the player: 40 packs, and none of them within 25 blocks of it', packMobs(W).length > 20 && near25.length == 0, packMobs(W).length + ' sent, ' + near25.length + ' too close: ' + near25.map(e => e.x + ',' + e.z).join(' '))
W.pearls.length = 0
W.player('Dot', EB, 0.5, -20)                     // another player standing where they'd come
const beforeDot = packMobs(W).length
for (let i = 0; i < 40; i++) cmd(W, 'harshskies pack', wp)
ok('... and none within 12 blocks of any player either', packMobs(W).length > beforeDot && packMobs(W).slice(beforeDot).every(e => flat(e, { x: 0.5, z: -20 }) >= 12 && flat(e, wp) >= 12), packMobs(W).slice(beforeDot).filter(e => flat(e, { x: 0.5, z: -20 }) < 12).length)
W = world()
load(W, { noBlueSkies: true }); start(W)
ok('without Blue Skies\' classes: a warning, and packs ignore pearls and dungeons', W.warns.some(w => /Warding Pearls and dungeons can't be looked up/.test(w)))

// Elites, by command (and the odds): named, glowing, four times the health.
W = world()
load(W); start(W)
let op = W.player('Admin', EB, 0.5, 0.5, { op: true })
let r = cmd(W, 'harshskies pack elite', op)
const elites = W.entities.filter(e => e.tags.indexOf('harsh_skies_elite') >= 0)
ok('/harshskies pack elite (op): a pack with an Elite at its head', /Sent 3 monsters \(1 Elite\) behind you/.test(r[0]) && elites.length == 1, r.join())
const el = elites[0]
ok('... named "Elite <its name>" in gold, the name always shown', /CustomName:'\{"text":"Elite [A-Z][a-zA-Z ]+","color":"gold","italic":false\}',CustomNameVisible:1b/.test(el.summonNbt), el.summonNbt)
ok('... with Strength I, Speed I and Glowing, never ending, no particles', /ActiveEffects:\[\{Id:5,Amplifier:0b,Duration:-1,ShowParticles:0b,Ambient:1b\},\{Id:1,Amplifier:0b,Duration:-1,ShowParticles:0b,Ambient:1b\},\{Id:24,Amplifier:0b,Duration:-1,ShowParticles:0b,Ambient:1b\}\]/.test(el.summonNbt), el.summonNbt)
const base = STATS[el.type] || DEFAULT_STATS
ok('... four times its health, hits 1.5x as hard, and shrugs off knockback (0.6)', el.attrs.max_health == base.max_health * 4 && near(el.attrs.attack_damage, base.attack_damage * 1.5, 1e-9) && el.attrs.knockback_resistance == 0.6, JSON.stringify(el.attrs))
ok('... the others in the pack are ordinary', W.entities.filter(e => e.tags.indexOf('harsh_skies_pack') >= 0 && e.tags.indexOf('harsh_skies_elite') < 0).every(e => e.attrs.max_health == (STATS[e.type] || DEFAULT_STATS).max_health * 2))
ok('/harshskies pack is for ops, in the Skies', cmd(W, 'harshskies pack', W.player('Pleb', EB, 5, 5)) == 'DENIED' && /Only in the Everbright or the Everdawn/.test(cmd(W, 'harshskies pack', Object.assign(W.player('Op2', OW, 0, 0, { op: true })))[0]))
W.rand = () => 0.05   // below ELITE_CHANCE
r = cmd(W, 'harshskies pack', op)
ok('the odds: a roll under 10% makes each one an Elite', /Sent (\d) monsters \(\1 Elites\)/.test(r[0]), r[0])
W.rand = () => 0.5
W.summonFails = true
ok('summons failing: "No pack" and why', /No pack: the summons failed/.test(cmd(W, 'harshskies pack', op)[0]))
W.summonFails = false
W.biome = () => 'blue_skies:midday_shore'
cmd(W, 'harshskies pack', op)
ok('on the Midday Shore: Whistleshell Crabs (Seclams never come: they never move)', W.entities.slice(-3).every(e => e.type == 'blue_skies:whistleshell_crab'), W.entities.slice(-3).map(e => e.type).join())
W.biome = () => 'some_mod:odd_biome'
cmd(W, 'harshskies pack', op)
ok('a biome it doesn\'t know: the dimension\'s own list', W.entities.slice(-3).every(e => /^blue_skies:(armored_frost_spirit|polargeist|diophyde_prowler|crynocerous)$/.test(e.type)))

// ===================== PAY: PACK MONSTERS =====================
W = world()
load(W); start(W)
op = W.player('Admin', EB, 0.5, 0.5, { op: true })
let dee = W.player('Dee', EB, 3, 3)
cmd(W, 'harshskies pack elite', op)
const elite = W.entities.find(e => e.tags.indexOf('harsh_skies_elite') >= 0)
const plain = W.entities.filter(e => e.tags.indexOf('harsh_skies_pack') >= 0 && e.tags.indexOf('harsh_skies_elite') < 0)
W.rand = () => 0.99
W.kill(elite, dee)
ok('an Elite killed by a player: 2 Enchanted Potatoes where it dies', W.dropped.length == 1 && W.dropped[0].id == 'kubejs:enchanted_potato' && W.dropped[0].n == 2 && W.dropped[0].by === elite, JSON.stringify(W.dropped.map(d => d.id + ' x' + d.n)))
ok('... and 2 Hush Coins to the killer (Economy.giveCoins)', W.coins.length == 1 && W.coins[0].name == 'Dee' && W.coins[0].n == 2, JSON.stringify(W.coins))
ok('... the killer is told what it paid', dee.inbox.some(m => /Elite [A-Za-z ]+ slain: \+2 Enchanted Potatoes, \+2 Hush Coins\./.test(m)), dee.inbox.join(' | '))
W.rand = () => 0.05
W.kill(plain[0], dee)
ok('an ordinary pack monster: a potato crate on a roll under 10%', W.dropped.length == 2 && W.dropped[1].id == 'farmersdelight:potato_crate' && W.dropped[1].n == 1)
W.rand = () => 0.5
W.kill(plain[1], dee)
ok('... nothing on a higher roll', W.dropped.length == 2)
W.rand = () => 0.05
const natural = W.spawn('blue_skies:polargeist', EB, 10, 10)
W.kill(natural, dee)
ok('a monster that didn\'t come with a pack (natural, a spawner, an egg): no pay, even on a lucky roll', W.dropped.length == 2)
cmd(W, 'harshskies pack elite', op)
const e2 = W.entities.filter(e => e.tags.indexOf('harsh_skies_elite') >= 0 && e.alive).pop()
W.kill(e2, { isPlayer: () => true, getStringUuid: () => 'fake-deployer', getGameProfile: () => ({ getName: () => '[Deployer]' }) })
ok('an Elite killed by a machine\'s fake player (not online): no pay', W.dropped.length == 2 && W.coins.length == 1)
const e3 = W.entities.filter(e => e.tags.indexOf('harsh_skies_elite') >= 0 && e.alive).pop() || (cmd(W, 'harshskies pack elite', op), W.entities.filter(e => e.tags.indexOf('harsh_skies_elite') >= 0 && e.alive).pop())
W.kill(e3, dee, 'genericKill')
ok('... nor /kill', W.dropped.length == 2 && W.coins.length == 1)
W.missing['kubejs:enchanted_potato'] = true
cmd(W, 'harshskies pack elite', op)
W.rand = () => 0.01
W.kill(W.entities.filter(e => e.tags.indexOf('harsh_skies_elite') >= 0 && e.alive).pop(), dee)
ok('without the Potato Press script (no Enchanted Potato item): coins only, and one warning', W.dropped.length == 2 && W.coins.length == 2 && W.coins[1].n == 1 && W.warns.filter(w => /no item kubejs:enchanted_potato/.test(w)).length == 1, W.warns.join(' | '))
const st = db(W).stats
ok('the stats keep count', st.eliteKills == 2 && st.potatoes == 2 && st.coins == 3 && st.crates == 1, JSON.stringify(st))

// ===================== THE BOSSES =====================
W = world()
load(W); start(W)
ann = W.player('Ann', EB, 5, 0)
let bob = W.player('Bob', EB, 0, 30)
W.player('Far', EB, 500, 0)
let lootDone = []
W.fire('genericLootTables', { addGeneric: (id, f) => { const t = { pools: [], addPool(g) { const pool = { entries: [], setUniformRolls(a, b) { this.rolls = [a, b] }, addEntry(j) { this.entries.push(j) } }; g(pool); this.pools.push(pool) } }; f(t); lootDone.push({ id, t }) } })
ok('four hoard tables, one a boss', lootDone.map(l => l.id).join() == 'trollcraft:harsh_skies/summoner,trollcraft:harsh_skies/alchemist,trollcraft:harsh_skies/starlit_crusher,trollcraft:harsh_skies/arachnarch', lootDone.map(l => l.id).join())
const arT = lootDone[3].t
ok('... the Arachnarch\'s: 40-56 potato crates, then 4 spoils with treasure books and enchanted golden apples', arT.pools[0].entries[0].name == 'farmersdelight:potato_crate' && JSON.stringify(arT.pools[0].entries[0].functions[0].count) == '{"type":"minecraft:uniform","min":40,"max":56}' && arT.pools[1].rolls.join() == '4,4' && arT.pools[1].entries.some(j => j.functions && j.functions[0].function == 'minecraft:enchant_with_levels' && j.functions[0].treasure) && arT.pools[1].entries.some(j => j.name == 'minecraft:enchanted_golden_apple'))

let summ = W.boss('blue_skies:summoner', EB, 0, 0, { home: [10, 60, 10] })
W.kill(summ, bob)
ok('a key-summoned Summoner falls: its hoard spills out where it died', W.loot.length == 1 && W.loot[0].table == 'trollcraft:harsh_skies/summoner' && W.loot[0].dim == EB && W.loot[0].x == 0 && W.loot[0].z == 0, JSON.stringify(W.loot))
ok('... 400 Drops into the Pool, split between the two fighters nearby (the killer first), none for the player 500 blocks off', W.paid.map(p => p.name + ' ' + p.n + ' ' + p.source).join(', ') == 'Bob 200 boss, Ann 200 boss', W.paid.map(p => p.name + ' ' + p.n).join(', '))
ok('... everyone is told, by player.tell (never tellraw @a)', W.players.every(p => p.inbox.some(m => /The Summoner has fallen to Bob and Ann\. \+400 Drops of Blood, and its hoard spills out\./.test(m))) && !W.cmds.some(c => /tellraw/.test(c)))
ok('... logged for /harshskies log', /Summoner: \+400 Drops \(Bob, Ann\)/.test(cmd(W, 'harshskies log')[0]))
let summ2 = W.boss('blue_skies:summoner', EB, 0, 0, { home: [10, 60, 10] })
W.kill(summ2, bob)
ok('the same dungeon\'s boss again (bought keys): no hoard, no Drops', W.loot.length == 1 && W.paid.length == 2)
ok('... the fighters are told why', bob.inbox.some(m => /was summoned again, or its dungeon has paid already: it counts toward the conquest, but pays nothing more/.test(m)))
let arc = W.boss('blue_skies:summoner', EB, 300, 300, { home: [300, 60, 300], respawned: true })
ann.x = 300; ann.z = 300
W.kill(arc, ann)
ok('a boss summoned again with its arc: nothing, even in a dungeon that hasn\'t paid', W.loot.length == 1 && W.paid.length == 2)
let key3 = W.boss('blue_skies:summoner', EB, 300, 300, { home: [300, 60, 300] })
W.kill(key3, ann)
ok('... and that dungeon still pays its first key-summoned kill', W.loot.length == 2 && W.paid.length == 3 && W.paid[2].n == 400)
let egg = W.boss('blue_skies:summoner', EB, 300, 300, { home: [301, 60, 300], dungeon: false })
W.kill(egg, ann)
ok('a boss from a spawn egg or /summon (not dungeon-spawned): nothing', W.loot.length == 2)
let killed = W.boss('blue_skies:arachnarch', ED, 0, 0, { home: [5, 40, 5] })
W.kill(killed, null, 'genericKill')
ok('/kill: nothing, and its dungeon can still pay', W.loot.length == 2 && !Object.keys(db(W).dungeons).some(k => /^blue_skies:everdawn/.test(k)))
// The Axe and the Maul ask first (their handlers can run before this one): the same boss gets the same answer.
const H = W.global.HarshSkies
let ar = W.boss('blue_skies:arachnarch', ED, 0, 0, { home: [5, 40, 5] })
const cy = W.player('Cy', ED, 3, 3)
const asked1 = H.bossPays(ar), asked2 = H.bossPays(ar)
W.kill(ar, cy)
ok('the Axe or Maul asking about the Arachnarch first: yes, yes, and the kill still pays (800 to Cy)', asked1 && asked2 && W.loot.length == 3 && W.paid[W.paid.length - 1].n == 800)
ok('... another boss at that dungeon: no', H.bossPays(W.boss('blue_skies:arachnarch', ED, 0, 0, { home: [5, 40, 5] })) === false)
ok('... a monster that isn\'t one of the four: no', H.bossPays(W.spawn('blue_skies:polargeist', EB, 0, 0)) === false)
// Blue Skies' methods missing: its saved data (BossHomePos as X, Y, Z).
const nbtOf = o => ({ getBoolean: k => !!o[k], getCompound: k => ({ contains: x => o[k] && x in o[k], getInt: x => o[k][x] }), getIntArray: () => null })
let fromNbt = W.boss('blue_skies:alchemist', ED, 50, 50, { noMethods: true, nbt: nbtOf({ DungeonSpawned: true, BossRespawned: false, BossHomePos: { X: 50, Y: 40, Z: 50 } }) })
const before = W.loot.length
cy.x = 50; cy.z = 50
W.kill(fromNbt, cy)
ok('read from its saved data instead (DungeonSpawned, BossRespawned, BossHomePos): pays', W.loot.length == before + 1 && Object.keys(db(W).dungeons).indexOf('blue_skies:everdawn|50,40,50') >= 0, Object.keys(db(W).dungeons).join())
W.kill(W.boss('blue_skies:alchemist', ED, 50, 50, { noMethods: true, nbt: nbtOf({ DungeonSpawned: true, BossRespawned: true, BossHomePos: { X: 50, Y: 40, Z: 50 } }) }), cy)
ok('... and an arc summon read the same way doesn\'t', W.loot.length == before + 1)
W.players.forEach(p => { p.creative = true })
W.kill(W.boss('blue_skies:starlit_crusher', EB, 700, 700, { home: [700, 60, 700] }), null)
ok('no survival player near: nothing paid, and its dungeon can still pay', !Object.keys(db(W).dungeons).some(k => /700,60,700/.test(k)))
W.players.forEach(p => { p.creative = false })
// Without the Blood Pool: the hoard, no Drops, one warning.
W = world({ global: { BloodPool: undefined } })
load(W); start(W)
W.player('Eve', EB, 3, 3)
W.kill(W.boss('blue_skies:summoner', EB, 0, 0), W.players[0])
W.kill(W.boss('blue_skies:summoner', EB, 900, 900, { home: [900, 60, 900] }), (W.players[0].x = 900, W.players[0].z = 900, W.players[0]))
ok('without blood_pool.js: the hoards still spill, no Drops, one warning', W.loot.length == 2 && W.paid.length == 0 && W.warns.filter(w => /blood_pool\.js is not installed/.test(w)).length == 1 && W.players[0].inbox.some(m => /The Summoner has fallen to Eve\. its hoard spills out\./.test(m)), W.players[0].inbox.join(' | '))

// Paid like the Twilight bosses they rank with: boss_blood.js's Drops, twilight_bosses.js's crates and rolls.
const bb = {}
new Function('EntityEvents', 'ServerEvents', 'Java', 'Utils', 'Text', 'console', 'global', BOSS_BLOOD)({ death: () => {} }, { commandRegistry: () => {} }, { loadClass: () => ({}) }, { server: null }, { of: t => t }, { info() {}, warn() {}, error() {} }, bb)
const tb = {}
new Function('ServerEvents', 'Item', 'console', 'global', CHESTS)({ entityLootTables: () => {}, chestLootTables: () => {} }, { exists: () => true }, { info() {}, error() {} }, tb)
const HB = W.global.HarshSkies.bosses
const PEERS = { 'blue_skies:summoner': 'twilightforest:lich', 'blue_skies:alchemist': 'twilightforest:knight_phantom', 'blue_skies:starlit_crusher': 'twilightforest:hydra', 'blue_skies:arachnarch': 'twilightforest:ur_ghast' }
ok('each boss pays the Drops of the Twilight boss it ranks with (Lich, Knight Phantoms, Hydra, Ur-Ghast)', Object.keys(PEERS).every(id => HB[id].drops == bb.BossBlood.bosses[PEERS[id]].drops), Object.keys(PEERS).map(id => HB[id].drops + '/' + bb.BossBlood.bosses[PEERS[id]].drops).join())
ok('... and its crates and spoil rolls', Object.keys(PEERS).every(id => { const t = tb.TwilightBosses.BOSSES.find(b => b.id == PEERS[id] || (PEERS[id] == 'twilightforest:knight_phantom' && b.name == 'Knight Phantoms')); return t && t.crates.join() == HB[id].crates.join() && t.rolls == HB[id].rolls }))
ok('... with no Twilight Forest items among the spoils', Object.keys(HB).every(id => HB[id].spoils.every(s => !s.item || /^minecraft:/.test(s.item))))

// ===================== THE CONQUEST =====================
W = world()
load(W); start(W)
ann = W.player('Ann', EB, 0, 0)
bob = W.player('Bob', EB, 100, 100)
op = W.player('Admin', OW, 0, 0, { op: true })
const killAt = (id, dim, p, info) => { p.dim = dim; const b = W.boss(id, dim, p.x + 2, p.z, info); W.kill(b, p); return b }
killAt('blue_skies:summoner', EB, ann)
killAt('blue_skies:starlit_crusher', EB, ann, { respawned: true })     // an arc summon counts toward it
killAt('blue_skies:alchemist', ED, ann)
ok('three bosses down: not yet', !W.progression['uuid-ann'] && !db(W).conquest['uuid-ann'].granted)
ok('/harshskies shows her progress: three ✔, one ✘', (() => { const out = cmd(W, 'harshskies', ann); return out.filter(l => /] ✔/.test(l)).length == 3 && out.some(l => /] ✘ The Arachnarch \(the Everdawn\)/.test(l)) })(), cmd(W, 'harshskies', ann).join(' | '))
killAt('blue_skies:arachnarch', ED, ann)
ok('the fourth: Blue Skies\' progression 3 in both dimensions (through its own command, as her)', W.progression['uuid-ann'] && W.progression['uuid-ann'].everbright == 3 && W.progression['uuid-ann'].everdawn == 3 && W.cmds.some(c => c == 'execute as uuid-ann run blue_skies set_progression everbright 3'), JSON.stringify(W.progression))
ok('... everyone is told she has conquered the Skies', W.players.every(p => p.inbox.some(m => /Ann has conquered the Everbright and the Everdawn\. Blue Skies no longer weakens their gear there\./.test(m))))
ok('... and /harshskies says so', /You have conquered the Skies/.test(cmd(W, 'harshskies', ann)[0]))
ok('Bob, never near: nothing', !W.progression['uuid-bob'])
// A failed command is tried again at login.
W.progressionFails = true
bob.x = 0; bob.z = 0
;['blue_skies:summoner', 'blue_skies:starlit_crusher'].forEach(id => killAt(id, EB, bob))
;['blue_skies:alchemist', 'blue_skies:arachnarch'].forEach(id => killAt(id, ED, bob))
ok('Bob beats all four, but Blue Skies\' command fails: not yet given, kept for later', !W.progression['uuid-bob'] && db(W).conquest['uuid-bob'].pending === true && !db(W).conquest['uuid-bob'].granted)
W.progressionFails = false
inTime(W, () => W.fire('loggedIn', { player: bob }))
adv(W, 41)
ok('... given when he next logs in', W.progression['uuid-bob'] && W.progression['uuid-bob'].everdawn == 3 && db(W).conquest['uuid-bob'].granted === true)
// The op commands.
const cyp = W.player('Cy', EB, 5000, 5000)
ok('/harshskies conquer is for ops', cmd(W, 'harshskies conquer Cy', cyp) == 'DENIED')
ok('/harshskies conquer Cy: given at once, and announced', /Cy has conquered the Skies\./.test(cmd(W, 'harshskies conquer Cy', op)[0]) && W.progression['uuid-cy'].everbright == 3 && db(W).conquest['uuid-cy'].by == 'Admin')
ok('... a second time: already', /already/.test(cmd(W, 'harshskies conquer Cy', op)[0]))
ok('/harshskies unconquer Cy: back to progression 2 in both, so Blue Skies weakens his gear again', /taken back: progression 2 in both dimensions/.test(cmd(W, 'harshskies unconquer Cy', op)[0]) && W.progression['uuid-cy'].everbright == 2 && W.progression['uuid-cy'].everdawn == 2 && db(W).conquest['uuid-cy'].granted === false)
ok('the API answers who has conquered', W.global.HarshSkies.conquered('UUID-ANN') && !W.global.HarshSkies.conquered('uuid-cy'))

// ===================== STATUS, SAVING, RELOAD, STARTING =====================
r = cmd(W, 'harshskies status', op)
ok('/harshskies status (op): the settings, the counts, the conquerors, pearls respected', /] On\. Monsters: x2 health, x1\.5 damage, x1\.15 speed\. Packs of 2-3 about every 60 s, up to 8 nearby; 10% Elites \(x4 health\)\./.test(r[0]) && /8 boss kills, 2 paid \(2 dungeons\)/.test(r[1]) && /Conquerors: Ann, Bob\./.test(r[2]) && /Warding Pearls are respected/.test(r[3]), r.join(' | '))
ok('... not for everyone', cmd(W, 'harshskies status', ann) == 'DENIED')
ok('/harshskies from the console: points to status', /status/.test(cmd(W, 'harshskies')[0]))
// /reload: the same global, a new copy of the script: the old loop stops, the records stay.
const W2 = W
W2.players.forEach(p => { if (p.name != 'Ann') p.online = false })
ann.dim = EB; ann.x = 0.5; ann.z = 0.5; ann.afk = false
const queuedBefore = W2.queue.length
load(W2)
adv(W2, 100 + 1300)
ok('after /reload: the old loop stops and the new one runs: one callback waiting, not two', queuedBefore == 1 && W2.queue.length == 1, queuedBefore + ' then ' + W2.queue.length)
ok('... and packs keep coming (one in the first minute and a bit)', packMobs(W2).filter(e => e.alive).length == 3, packMobs(W2).length)
ok('... and the records are kept', W2.global.HarshSkies.conquered('uuid-ann') && db(W2).stats.bossPays == 2)
// Starting: the saved data isn't read before the server has started, so it can't be saved over.
W = world()
W.persistent.harsh_skies = JSON.stringify({ enabled: true, dungeons: { 'x|1,2,3': { boss: 'old', id: 'blue_skies:summoner', t: 1 } }, conquest: { 'uuid-zed': { name: 'Zed', bosses: {}, granted: true } }, intro: {}, log: [], stats: { packs: 7 } })
const savedBefore = W.persistent.harsh_skies
load(W)
const zz = W.player('Zara', EB, 0, 0)
W.kill(W.boss('blue_skies:summoner', EB, 0, 0, { home: [1, 2, 3] }), zz)
ok('a boss killed while the server is still starting: the saved records aren\'t touched', W.persistent.harsh_skies == savedBefore)
start(W)
const sNow = W.global.HarshSkies.stats()
ok('... and once it has started they\'re all there (old conquerors, dungeons, counts), with new counts at 0', W.global.HarshSkies.conquered('uuid-zed') && !!sNow.dungeons['x|1,2,3'] && sNow.stats.packs == 7 && sNow.stats.bossPays == 0 && Object.keys(sNow.dungeons).length == 1, JSON.stringify(sNow))
// Installed with /reload on a running server (no restart, so no "loaded" event): it works at once.
W = world()
W.started = true
load(W)
let fi = W.player('Fia', EB, 0.5, 0.5)
adv(W, 100 + 1300)
W.kill(W.boss('blue_skies:summoner', EB, 2, 0), fi)
ok('installed with /reload, no restart: packs come and the boss\'s payout is saved', packMobs(W).length == 3 && db(W).stats.bossPays == 1, packMobs(W).length + ' ' + JSON.stringify(db(W).stats))
// Unreadable saved data: a copy is kept, and it starts afresh.
W = world()
W.persistent.harsh_skies = '{not json'
load(W); start(W)
W.spawn('blue_skies:polargeist', EB, 0, 0)
ok('unreadable saved data: a copy is kept and it starts afresh', Object.keys(W.persistent).some(k => /^harsh_skies_unreadable_/.test(k)) && W.global.HarshSkies.enabled() === true)
ok('no errors logged along the way, apart from that one', W.errors.length == 1 && /could not be read/.test(W.errors[0]), W.errors.join(' | '))

// ===================== RANGED AND SPECIAL ATTACKS (the startup hook) =====================
const HOOK = fs.readFileSync(REPO_ROOT + '/tools/kubejs/startup_scripts/harsh_skies_hooks.js', 'utf8')
W = world()
load(W); start(W)
const HS = W.global.HarshSkies
const victim = W.player('Vic', ED, 0, 0)
const spider = W.spawn('blue_skies:venom_spider', ED, 3, 0)
const eliteSpider = W.spawn('blue_skies:venom_spider', ED, 4, 0, { tags: ['harsh_skies_pack', 'harsh_skies_elite'] })
const wildSpider = W.spawn('blue_skies:venom_spider', OW, 3, 0)          // never toughened (the Overworld)
const spit = W.entity('blue_skies:venom_spit', ED, 3, 64, 0, { category: 'MISC' })
// A damage source as KubeJS shows it: the attacker (getActual), what touched (getImmediate), its type's message id.
const src = (attacker, direct, msg) => ({ getActual: () => attacker, getImmediate: () => direct, getMsgId: () => msg })
ok('a toughened Venom Spider\'s spit (a fixed 3): x1.5, so 4.5', HS.hurtAmount(victim, src(spider, spit, 'venomSpit'), 3) == 4.5)
ok('... an Elite\'s: x2, so 6 (Strength never reaches projectiles)', HS.hurtAmount(victim, src(eliteSpider, spit, 'venomSpit'), 3) == 6)
ok('its ordinary melee hit: left alone (its attack damage is raised already), so nothing doubles', HS.hurtAmount(victim, src(spider, spider, 'mob'), 4.5) === null)
ok('a special attack of its own, of another type (magic, say): x1.5', HS.hurtAmount(victim, src(spider, spider, 'magic'), 4) == 6)
ok('an untoughened monster, a player, or no attacker at all (a fall): left alone', HS.hurtAmount(victim, src(wildSpider, spit, 'venomSpit'), 3) === null &&
  HS.hurtAmount(spider, src(victim, victim, 'player'), 8) === null && HS.hurtAmount(victim, src(null, null, 'fall'), 3) === null)
cmd(W, 'harshskies off')
ok('off: monsters toughened already keep it, as they keep the rest', HS.hurtAmount(victim, src(spider, spit, 'venomSpit'), 3) == 4.5)
cmd(W, 'harshskies on')
r = cmd(W, 'harshskies status', W.player('Op9', OW, 0, 0, { op: true }))
ok('/harshskies status says when the hook isn\'t installed, and that it needs a restart', /Ranged and special attacks are NOT raised: startup_scripts\/harsh_skies_hooks\.js isn't installed \(it needs a restart\)/.test(r[3]), r[3])
// The hook itself, against the same global.
const forge = {}, hookLogs = []
new Function('ForgeEvents', 'global', 'console', HOOK)({ onEvent: (name, h) => { forge[name.split('.').pop()] = h } }, W.global,
  { info: m => hookLogs.push('INFO ' + m), warn: m => hookLogs.push('WARN ' + m), error: m => hookLogs.push('ERROR ' + m) })
ok('the hook listens to Forge\'s LivingHurtEvent and marks itself installed, logging nothing at start', typeof forge.LivingHurtEvent == 'function' && W.global.harshSkiesHooksInstalled === 1 && hookLogs.length == 0)
r = cmd(W, 'harshskies status', W.player('Op8', OW, 0, 0, { op: true }))
ok('... /harshskies status then says ranged and special attacks are x1.5 (Elites x2)', /Ranged and special attacks: x1\.5 \(Elites x2\)\./.test(r[3]), r[3])
const hurt = (attacker, direct, msg, amount) => { const ev = { set: null, getEntity: () => victim, getSource: () => src(attacker, direct, msg), getAmount: () => amount, setAmount(n) { this.set = n } }; forge.LivingHurtEvent(ev); return ev.set }
ok('... the spit hits for 4.5 through it, the melee hit is untouched', hurt(spider, spit, 'venomSpit', 3) == 4.5 && hurt(spider, spider, 'mob', 6.75) === null)
const keep = W.global.HarshSkies
W.global.HarshSkies = undefined
ok('... without the server script it does nothing', hurt(spider, spit, 'venomSpit', 3) === null)
W.global.HarshSkies = { hurtAmount: () => { throw new Error('boom') } }
ok('... and a failing server script only warns (never an error, never the hit lost)', hurt(spider, spit, 'venomSpit', 3) === null && hookLogs.some(l => /^WARN \[HarshSkies\] Hurt hook: Error: boom/.test(l)) && !hookLogs.some(l => /^ERROR/.test(l)))
W.global.HarshSkies = keep

console.log(fails ? fails + ' FAILED' : 'ALL PASSED')
