// Run with: node tools/tests/run_all.js otherside   (or node tools/tests/suites/otherside.test.js)
// part2/otherside.js: the Minister's lair. The alarm and what it brings, tougher monsters, the pay, the commands.
const REPO_ROOT = require('path').resolve(__dirname, '..', '..', '..')
const fs = require('fs')
const SRC = fs.readFileSync(REPO_ROOT + '/tools/kubejs/server_scripts/part2/otherside.js', 'utf8')
const SKIES = fs.readFileSync(REPO_ROOT + '/tools/kubejs/server_scripts/part2/harsh_skies.js', 'utf8')
let fails = 0
const ok = (l, c, e) => { console.log((c ? 'ok   ' : 'FAIL ') + l + (!c && e !== undefined ? '  ' + e : '')); if (!c) fails++ }

const OS = 'deeperdarker:otherside', OW = 'minecraft:overworld'
const jlist = a => ({ size: () => a.length, get: i => a[i] })
const ATTR = { MAX_HEALTH: 'max_health', ATTACK_DAMAGE: 'attack_damage', MOVEMENT_SPEED: 'movement_speed', FLYING_SPEED: 'flying_speed',
  FOLLOW_RANGE: 'follow_range', KNOCKBACK_RESISTANCE: 'knockback_resistance' }
// Base stats read from Deeper and Darker's classes (createAttributes).
const STATS = {
  'deeperdarker:shattered': { max_health: 50, attack_damage: 6, movement_speed: 0.2, follow_range: 10, knockback_resistance: 0 },
  'deeperdarker:stalker': { max_health: 200, attack_damage: 22, movement_speed: 0.3, follow_range: 16, knockback_resistance: 1 },
  'deeperdarker:sculk_centipede': { max_health: 20, attack_damage: 3, movement_speed: 0.2, follow_range: 16, knockback_resistance: 0 },
  'deeperdarker:sludge': { max_health: 16, attack_damage: 4, movement_speed: 0.6, follow_range: 16, knockback_resistance: 0 },
  'deeperdarker:sculk_snapper': { max_health: 12, attack_damage: 3, movement_speed: 0.3, follow_range: 16, knockback_resistance: 0 },
  'minecraft:warden': { max_health: 500, attack_damage: 30, movement_speed: 0.3, follow_range: 24, knockback_resistance: 1 },
}
let uuidN = 0

function world(opts) {
  opts = opts || {}
  const W = { handlers: {}, cmds: [], entities: [], players: [], dropped: [], paid: [], coins: [], persistent: {}, queue: [], tick: 0,
    now: 1.8e12, mspt: 20, warns: [], errors: [], rand: () => 0.5, started: false, global: opts.global || {} }
  W.ground = (dim, x, z) => 63
  W.biome = (dim, x, y, z) => (dim == OS ? 'deeperdarker:echoing_forest' : 'minecraft:plains')
  W.blockId = (dim, x, y, z) => (y <= W.ground(dim, x, z) ? 'minecraft:stone' : 'minecraft:air')
  const levels = {}
  ;[OS, OW].forEach(d => {
    levels[d] = {
      dimension: d,   // like the live server: the id itself, not a method
      getBlock: (x, y, z) => {
        const id = W.blockId(d, x, y, z)
        return { id, biomeId: W.biome(d, x, y, z), blockState: { blocksMotion: () => !/air|water|lava/.test(id), getFluidState: () => ({ isEmpty: () => !/water|lava/.test(id) }) } }
      },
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
    const attrs = Object.assign({}, o.stats || STATS[type] || { max_health: 20, attack_damage: 3, movement_speed: 0.25, follow_range: 16, knockback_resistance: 0 })
    const e = {
      type, x, y, z, alive: true, removed: false, uuid: 'e' + (++uuidN), health: attrs.max_health, attrs, tags,
      level: levels[dim], getEncodeId: () => type, getType: () => type,
      entityType: { getCategory: () => o.category || 'MONSTER' },
      getTags: () => ({ contains: t => tags.indexOf(t) >= 0 }), addTag: t => { if (tags.indexOf(t) < 0) tags.push(t); return true },
      getAttribute: a => (a in attrs ? { getBaseValue: () => attrs[a], setBaseValue: v => { attrs[a] = v } } : null),
      getMaxHealth: () => attrs.max_health, setMaxHealth: v => { attrs.max_health = v },
      setHealth: h => { e.health = h }, isAlive: () => e.alive && !e.removed, isRemoved: () => e.removed, isPlayer: () => false,
      getX: () => e.x, getY: () => e.y, getZ: () => e.z, getStringUuid: () => e.uuid,
      get block() { return { popItem: st => W.dropped.push({ by: e, id: st.id, n: st.count }) } },
    }
    return e
  }
  W.spawn = (type, dim, x, z, o) => { const e = W.entity(type, dim, x, 64, z, o); W.entities.push(e); W.fire('spawned', { entity: e }); return e }
  W.player = (name, dim, x, z, o) => {
    o = o || {}
    const slots = {}
    const p = { name, dim, x, y: 64, z, yaw: 0, creative: false, online: true, op: !!o.op, alive: true, afk: false, sprint: false, crouch: false, inbox: [],
      get level() { return levels[p.dim] }, getGameProfile: () => ({ getName: () => name }), getStringUuid: () => 'uuid-' + name.toLowerCase(),
      isCreative: () => p.creative, isSpectator: () => false, isPlayer: () => true, isAlive: () => p.alive,
      isSprinting: () => p.sprint, isCrouching: () => p.crouch,
      inventory: { getItem: i => ({ id: slots[i] || 'minecraft:air' }) }, wear: id => { slots[36] = id },
      getX: () => p.x, getY: () => p.y, getZ: () => p.z, getYRot: () => p.yaw,
      tell: c => p.inbox.push(textOf(c)), server: W.server }
    W.players.push(p)
    return p
  }
  W.kill = (e, killer, msgId) => { e.alive = false; W.fire('death', { entity: e, server: W.server, source: { getMsgId: () => msgId || 'player', getActual: () => killer || null } }) }
  W.hurt = (victim, attacker) => W.fire('hurt', { entity: victim, source: { getActual: () => attacker || null, getMsgId: () => 'mob' } })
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
    const tagList = (m[6].match(/Tags:\[([^\]]*)\]/) || [null, ''])[1]
    const tags = tagList.split(',').filter(Boolean).map(s => s.replace(/"/g, ''))
    const e = W.entity(m[2], m[1], +m[3], +m[4], +m[5], { tags })
    e.summonNbt = m[6]
    W.entities.push(e)
    W.fire('spawned', { entity: e })
    return 1
  }
  return 1
}
function load(W, src) {
  const on = name => f => { (W.handlers[name] = W.handlers[name] || []).push(f) }
  const Java = { loadClass: name => {
    if (name == 'net.minecraft.network.chat.Component$Serializer') return { fromJsonLenient: s => ({ json: s }) }
    if (name == 'net.minecraft.world.entity.ai.attributes.Attributes') return ATTR
    throw new Error('no class ' + name)
  } }
  const g = W.global
  if (!('Economy' in g)) g.Economy = { isAfk: p => !!p.afk, giveCoins: (p, n, why) => W.coins.push({ name: p.name, n, why }), coinText: n => n + (n == 1 ? ' Hush Coin' : ' Hush Coins') }
  if (!('BloodPool' in g)) g.BloodPool = { addDrops: (n, source, u, nm) => { W.paid.push({ n, source, u, name: nm }); return n } }
  const M = {}
  Object.getOwnPropertyNames(Math).forEach(k => { if (k != 'PI') M[k] = Math[k] })   // like Rhino: no Math.PI
  M.random = () => W.rand()
  const env = {
    EntityEvents: { spawned: on('spawned'), death: on('death'), hurt: on('hurt') },
    BlockEvents: { broken: on('broken') },
    LevelEvents: { afterExplosion: on('explosion') },
    ServerEvents: { loaded: on('loaded'), commandRegistry: on('commandRegistry'), genericLootTables: on('genericLootTables') },
    PlayerEvents: { loggedIn: on('loggedIn') },
    Java, Utils: { get server() { return W.started ? W.server : null } },
    Item: { of: (id, n) => ({ id, count: n }), exists: id => !(W.missing && W.missing[id]) },
    Text: { of: s => s },
    console: { info: () => {}, warn: m => W.warns.push(String(m)), error: m => W.errors.push(String(m)) },
    global: g, Math: M,
  }
  const realNow = Date.now
  Date.now = () => W.now
  try { new Function(...Object.keys(env), src || SRC)(...Object.values(env)) } finally { Date.now = realNow }
}
function commands(W) {
  const node = (n, kind) => ({ n, kind, ch: [], then(c) { this.ch.push(c); return this }, requires(f) { this.req = f; return this }, executes(f) { this.f = f; return this } })
  W.roots = {}
  const ev = { commands: { literal: n => node(n, 'lit'), argument: n => node(n, 'arg') },
    arguments: { PLAYER: { create: () => 'player', getResult: (ctx, n) => ctx.args[n] }, INTEGER: { create: () => 'int', getResult: (ctx, n) => ctx.args[n] } },
    register: r => { W.roots[r.n] = r } }
  W.fire('commandRegistry', ev)
}
function inTime(W, f) { const realNow = Date.now; Date.now = () => W.now; try { return f() } finally { Date.now = realNow } }
function start(W) { W.started = true; inTime(W, () => W.fire('loaded', { server: W.server })) }
function adv(W, ticks) { inTime(W, () => W.advance(ticks)) }
function cmd(W, line, who) {
  const toks = line.split(' ')
  let n = W.roots[toks[0]]
  const args = {}, out = []
  const src = { server: W.server, hasPermission: () => !who || !!who.op, getPlayer: () => who || null, sendSystemMessage: m => out.push(textOf(m)) }
  for (let i = 1; i < toks.length; i++) {
    let next = n.ch.find(c => c.kind == 'lit' && c.n == toks[i]) || n.ch.find(c => c.kind == 'arg')
    if (!next) throw new Error('no command ' + line)
    if (next.req && !next.req(src)) return 'DENIED'
    if (next.kind == 'arg') args[next.n] = /^-?\d+$/.test(toks[i]) ? Number(toks[i]) : W.players.find(p => p.name == toks[i])
    n = next
  }
  inTime(W, () => n.f({ source: src, args }))
  return out
}
function setup(opts) { const W = world(opts); load(W); commands(W); start(W); return W }
const db = W => JSON.parse(W.persistent.otherside || '{}')
const A = W => W.global.Otherside
const hunters = W => W.entities.filter(e => e.tags.indexOf('otherside_hunt') >= 0)
const near = (a, b, r) => Math.abs(a - b) <= r
const flat = (a, b) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.z - b.z) * (a.z - b.z))

// ===================== TOUGHER MONSTERS =====================
let W = setup()
let sh = W.spawn('deeperdarker:shattered', OS, 0, 0)
ok('a Shattered in the Otherside: 100 health (from 50), hits for 9 (from 6), sees 20 blocks (from 10), a little faster', sh.attrs.max_health == 100 && sh.health == 100 && sh.attrs.attack_damage == 9 && sh.attrs.follow_range == 20 && near(sh.attrs.movement_speed, 0.22, 1e-9), JSON.stringify(sh.attrs))
ok('... marked with Harsh Skies\' toughened mark, so its damage hook covers it too', sh.tags.indexOf('harsh_skies') >= 0)
W.fire('spawned', { entity: sh })
ok('its chunk loading again changes nothing', sh.attrs.max_health == 100)
ok('a Shattered in the Overworld: left alone', W.spawn('deeperdarker:shattered', OW, 0, 0).attrs.max_health == 50)
ok('a Stalker (a mini-boss), a Sculk Snapper (tameable) and a Warden: left alone', W.spawn('deeperdarker:stalker', OS, 0, 0).attrs.max_health == 200 &&
  W.spawn('deeperdarker:sculk_snapper', OS, 0, 0).attrs.max_health == 12 && W.spawn('minecraft:warden', OS, 0, 0).attrs.max_health == 500)
ok('Centipedes and Sludge: tougher too', W.spawn('deeperdarker:sculk_centipede', OS, 0, 0).attrs.max_health == 40 && W.spawn('deeperdarker:sludge', OS, 0, 0).attrs.max_health == 32)
// The ranged hook: Harsh Skies' hurtAmount sees these monsters' marks.
load(W, SKIES)
const vic = W.player('Vic', OS, 0, 0)
const proj = W.entity('minecraft:arrow', OS, 0, 64, 0, { category: 'MISC' })
ok('Harsh Skies\' damage hook raises a toughened Shattered\'s non-melee hits (2 to 3), not its melee', W.global.HarshSkies.hurtAmount(vic, { getActual: () => sh, getImmediate: () => proj, getMsgId: () => 'arrow' }, 2) == 3 &&
  W.global.HarshSkies.hurtAmount(vic, { getActual: () => sh, getImmediate: () => sh, getMsgId: () => 'mob' }, 9) === null)

// ===================== THE ALARM =====================
W = setup()
let ann = W.player('Ann', OS, 0.5, 0.5)
const alarm = p => A(W).alarmOf(p.getStringUuid())
ann.sprint = true
adv(W, 20 * 5)
ok('sprinting in the Otherside: +2 a second, less the fade of 0.5 (5 s: 7.5)', near(alarm(ann), 7.5, 0.01), alarm(ann))
ann.sprint = false
adv(W, 20 * 5)
ok('walking: it fades by 0.5 a second', near(alarm(ann), 5, 0.01), alarm(ann))
ann.crouch = true
adv(W, 20 * 2)
ok('sneaking: it fades four times faster', near(alarm(ann), 1, 0.01), alarm(ann))
ann.crouch = false
ann.wear('deeperdarker:warden_boots')
ann.sprint = true
adv(W, 20 * 4)
ok('in Warden boots, sprinting makes no sound', alarm(ann) == 0, alarm(ann))
ann.sprint = false
ann.wear('minecraft:air')
inTime(W, () => { for (let i = 0; i < 5; i++) W.fire('broken', { player: ann }) })
ok('mining: +1 a block', alarm(ann) == 5, alarm(ann))
const sh2 = W.spawn('deeperdarker:shattered', OS, 3, 3)
inTime(W, () => { W.hurt(sh2, ann); W.hurt(ann, sh2) })
ok('a hit dealt and a hit taken: +3 each', alarm(ann) == 11, alarm(ann))
inTime(W, () => W.fire('explosion', { level: W.levels[OS], x: 10, y: 64, z: 0, server: W.server }))
inTime(W, () => W.fire('explosion', { level: W.levels[OS], x: 100, y: 64, z: 0, server: W.server }))
ok('an explosion within 16 blocks: +12; one 100 blocks off: nothing', alarm(ann) == 23, alarm(ann))
let bo = W.player('Bo', OW, 0, 0)
inTime(W, () => { W.fire('broken', { player: bo }); bo.sprint = true })
adv(W, 40)
ok('in the Overworld: nothing is heard', alarm(bo) == 0)
bo.dim = OS; bo.sprint = false; bo.creative = true
inTime(W, () => W.fire('broken', { player: bo }))
ok('creative: nothing is heard', alarm(bo) == 0)

// ===================== WHAT THE ALARM BRINGS =====================
W = setup()
ann = W.player('Ann', OS, 0.5, 0.5)
const summons = () => W.cmds.filter(c => / run summon /.test(c))
const fx = () => W.cmds.filter(c => /^effect give uuid-ann minecraft:darkness/.test(c))
A(W).setAlarm('uuid-ann', 31)
adv(W, 20)
ok('30: a pulse of Darkness, a heartbeat, and a whisper', fx().length == 1 && W.cmds.some(c => /playsound minecraft:entity\.warden\.heartbeat/.test(c)) && W.cmds.some(c => /^title uuid-ann actionbar .*The Otherside is listening\./.test(c)), W.cmds.slice(-4).join(' | '))
ok('... the first time there, the player is told what the Otherside is', ann.inbox.length == 1 && /The Otherside is listening\. Below the buried city the Minister's pet keeps watch/.test(ann.inbox[0]))
adv(W, 20 * 3)
ok('... only once while it stays up', fx().length == 1)
A(W).setAlarm('uuid-ann', 10)
adv(W, 20)
A(W).setAlarm('uuid-ann', 31)
adv(W, 20)
ok('... and again once it has fallen 15 below and risen', fx().length == 2)
A(W).setAlarm('uuid-ann', 56)
adv(W, 20)
let hs = hunters(W)
ok('55: a hunting pack of 2-4 from behind (she faces +z, they come from -z), 14-24 blocks off', hs.length >= 2 && hs.length <= 4 && hs.every(e => e.z < ann.z - 5 && flat(e, ann) >= 11 && flat(e, ann) <= 27), hs.map(e => e.type + '@' + e.x + ',' + e.z).join(' '))
ok('... of the biome\'s own monsters (the Echoing Forest: Shattered), toughened', hs.every(e => e.type == 'deeperdarker:shattered' && e.attrs.max_health == 100))
ok('... with a whisper', W.cmds.some(c => /actionbar .*They heard you\./.test(c)))
W.biome = () => 'deeperdarker:blooming_caverns'
A(W).setAlarm('uuid-ann', 30)
adv(W, 20 * 100)
A(W).setAlarm('uuid-ann', 56)
adv(W, 20)
ok('in the Blooming Caverns: Sludge and Shattered, never Snappers or fish', hunters(W).length > hs.length && hunters(W).every(e => /^deeperdarker:(sludge|shattered)$/.test(e.type)), hunters(W).map(e => e.type).join())
A(W).setAlarm('uuid-ann', 81)
adv(W, 20)
const stalkers = () => W.entities.filter(e => e.type == 'deeperdarker:stalker')
ok('80: a Stalker comes from behind, 18-26 blocks off, and the player is told something follows', stalkers().length == 1 && flat(stalkers()[0], ann) >= 15 && flat(stalkers()[0], ann) <= 29 && W.cmds.some(c => /actionbar .*Something is following you\./.test(c)))
ok('... marked as the alarm\'s (never paid as a temple Stalker), and not toughened', stalkers()[0].tags.indexOf('otherside_hunt') >= 0 && stalkers()[0].attrs.max_health == 200)
A(W).setAlarm('uuid-ann', 50)
adv(W, 20)
A(W).setAlarm('uuid-ann', 81)
adv(W, 20)
ok('... not again within its 10 minutes, even re-armed', stalkers().length == 1)
A(W).setAlarm('uuid-ann', 100)
adv(W, 20)
const wardens = () => W.entities.filter(e => e.type == 'minecraft:warden')
ok('100: a Warden rises 10-16 blocks away, the Minister\'s pet', wardens().length == 1 && flat(wardens()[0], ann) >= 7 && flat(wardens()[0], ann) <= 19 && W.cmds.some(c => /actionbar .*The Minister's pet has woken\./.test(c)))
ok('... with Darkness for 15 s and the emerging sound', W.cmds.some(c => /^effect give uuid-ann minecraft:darkness 15/.test(c)) && W.cmds.some(c => /playsound minecraft:entity\.warden\.emerge/.test(c)))
ok('... and the alarm drops to 40, room to run', near(A(W).alarmOf('uuid-ann'), 40, 0.6), A(W).alarmOf('uuid-ann'))
ok('/otherside stage warden while one is near: refused', /Nothing came: a Warden is already near/.test(cmd(W, 'otherside stage warden', Object.assign(ann, { op: true }))[0]))
// At the top again with that Warden still near: the next stage down that can act comes instead.
W.queue.forEach(q => { q.at = W.tick + 1 })
const huntsBefore = hunters(W).length
W.now += 20 * 60 * 1000                  // past the Warden's and Stalker's cooldowns
A(W).setAlarm('uuid-ann', 10)
adv(W, 20)
A(W).setAlarm('uuid-ann', 100)
adv(W, 20)
ok('at 100 again with a Warden still near: the Stalker comes instead', stalkers().length == 2 && wardens().length == 1, stalkers().length + ' ' + wardens().length + ' ' + (hunters(W).length - huntsBefore))
// Straight to 100: the highest stage first.
W = setup()
let cy = W.player('Cy', OS, 0.5, 0.5)
A(W).setAlarm('uuid-cy', 100)
adv(W, 20)
ok('jumping straight to 100: the Warden first, nothing else that beat', W.entities.filter(e => e.type == 'minecraft:warden').length == 1 && !W.entities.some(e => e.type == 'deeperdarker:stalker') && !W.cmds.some(c => /minecraft:darkness 8/.test(c)))
// Who it never hunts.
function stagesFor(setupFn) {
  const w = setup()
  const p = w.player('Dee', OS, 0.5, 0.5)
  setupFn(w, p)
  w.global.Otherside.setAlarm('uuid-dee', 100)
  adv(w, 20)
  return w.cmds.filter(c => / run summon /.test(c)).length
}
ok('while ticks are slow (45 ms): nothing is brought', stagesFor(w => { w.mspt = 45 }) == 0)
ok('AFK: nothing is brought', stagesFor((w, p) => { p.afk = true }) == 0)
ok('a normal heartbeat: something is', stagesFor(() => {}) == 1)
W = setup()
let dee = W.player('Dee', OS, 0.5, 0.5)
ok('/otherside off: no alarm and no toughening', /^\[Otherside\] Off:/.test(cmd(W, 'otherside off')[0]) && (inTime(W, () => W.fire('broken', { player: dee })), A(W).alarmOf('uuid-dee') == 0) && W.spawn('deeperdarker:shattered', OS, 0, 0).attrs.max_health == 50)
cmd(W, 'otherside on')

// ===================== PAY =====================
W = setup()
let ed = W.player('Ed', OS, 0.5, 0.5, { op: true })
let fe = W.player('Fe', OS, 3, 3)
W.player('Far', OS, 500, 500)
W.rand = () => 0.05   // every hunt monster an Elite
ok('/otherside stage hunt (op, in the Otherside): a pack', /Hunt brought: \d monsters \(\d Elites\)\./.test(cmd(W, 'otherside stage hunt', ed)[0]))
let el = W.entities.find(e => e.tags.indexOf('harsh_skies_elite') >= 0)
ok('an Elite: named "Elite Shattered" in gold, glowing, four times the health', /CustomName:'\{"text":"Elite Shattered","color":"gold","italic":false\}'/.test(el.summonNbt) && /\{Id:24,Amplifier:0b,Duration:-1/.test(el.summonNbt) && el.attrs.max_health == 200, el.summonNbt)
W.rand = () => 0.99
W.kill(el, fe)
ok('an Elite killed: 2 Enchanted Potatoes and 1 echo shard where it dies, and 2 Hush Coins to the killer', W.dropped.map(d => d.id + ' x' + d.n).join() == 'kubejs:enchanted_potato x2,minecraft:echo_shard x1' && W.coins.length == 1 && W.coins[0].name == 'Fe' && W.coins[0].n == 2, JSON.stringify(W.dropped) + JSON.stringify(W.coins))
ok('... and told so', fe.inbox.some(m => /Elite Shattered slain: \+2 Enchanted Potatoes, \+1 echo shard, \+2 Hush Coins\./.test(m)), fe.inbox.join(' | '))
W.rand = () => 0.5
cmd(W, 'otherside stage hunt', ed)
let plain = W.entities.filter(e => e.tags.indexOf('otherside_hunt') >= 0 && e.tags.indexOf('harsh_skies_elite') < 0 && e.alive)
W.rand = () => 0.05
W.kill(plain[0], fe)
ok('an ordinary hunt monster: a potato crate on a roll under 10%', W.dropped.slice(-1)[0].id == 'farmersdelight:potato_crate')
const nd = W.dropped.length
W.kill(W.spawn('deeperdarker:shattered', OS, 9, 9), fe)
ok('a natural monster (not the alarm\'s): nothing, even on a lucky roll', W.dropped.length == nd)
W.kill(plain[1] || plain[0], { isPlayer: () => true, getStringUuid: () => 'fake', getGameProfile: () => ({ getName: () => '[Deployer]' }) })
ok('a machine\'s fake player: nothing', W.dropped.length == nd)
// Stalkers.
W.rand = () => 0.99
cmd(W, 'otherside stage stalker', ed)
let huntSt = W.entities.find(e => e.type == 'deeperdarker:stalker' && e.alive)
W.kill(huntSt, fe)
ok('a Stalker the alarm brought: the Elite pay, no Drops (noise can\'t farm the Pool)', W.paid.length == 0 && W.coins.length == 2 && fe.inbox.some(m => /^\[THE DEEP\] Stalker slain:/.test(m)))
let templeSt = W.spawn('deeperdarker:stalker', OS, 1, 1)
W.kill(templeSt, ed)
ok('a temple Stalker: 250 Drops, split between the two fighters nearby (the killer first)', W.paid.map(p => p.name + ' ' + p.n + ' ' + p.source).join(', ') == 'Ed 125 boss, Fe 125 boss', W.paid.map(p => p.name + ' ' + p.n).join(', '))
ok('... announced by the Blood God, by player.tell', W.players.every(p => p.inbox.some(m => /A Stalker of the deep has fallen to Ed and Fe\. \+250 Drops of Blood\./.test(m))) && !W.cmds.some(c => /tellraw/.test(c)))
W.kill(W.spawn('deeperdarker:stalker', OS, 1, 1), ed, 'genericKill')
ok('/kill: nothing', W.paid.length == 2)
// Wardens: each player's first.
const p0 = W.paid.length
W.kill(W.spawn('minecraft:warden', OS, 2, 2), fe)
ok('a Warden: 500 Drops to each fighter killing one for the first time (Ed and Fe)', W.paid.slice(p0).map(p => p.name + ' ' + p.n).join(', ') == 'Ed 500, Fe 500', W.paid.slice(p0).map(p => p.name + ' ' + p.n).join(', '))
ok('... "The Minister\'s pet bleeds."', W.players.some(p => p.inbox.some(m => /The Minister's pet bleeds\. Ed and Fe have slain a Warden for the first time: \+500 Drops of Blood each\./.test(m))))
const gi = W.player('Gi', OS, 4, 4)
const p1 = W.paid.length
W.kill(W.spawn('minecraft:warden', OS, 2, 2), ed)
ok('another Warden: only Gi, whose first it is', W.paid.slice(p1).map(p => p.name + ' ' + p.n).join() == 'Gi 500')
W.kill(W.spawn('minecraft:warden', OW, 2, 2), ed)
ok('... and Wardens anywhere count (an Overworld one pays nobody here: all three have had theirs)', W.paid.length == p1 + 1)
ok('/otherside tells a player whether their first Warden has paid', /has paid the Pool already/.test(cmd(W, 'otherside', gi)[2]))

// ===================== COMMANDS, SAVING, STARTING =====================
r = cmd(W, 'otherside alarm Gi 77', ed)
ok('/otherside alarm (op) sets one', /Gi's alarm is now 77\./.test(r[0]) && A(W).alarmOf('uuid-gi') == 77)
ok('... not for everyone', cmd(W, 'otherside alarm Gi 5', gi) == 'DENIED')
r = cmd(W, 'otherside', gi)
ok('/otherside: how loud you are, and which stages that reaches', /The Otherside hears you: 77 \/ 100\. ● 30 darkness, ● 55 hunt, ○ 80 stalker, ○ 100 warden\./.test(r[0]), r[0])
r = cmd(W, 'otherside status', ed)
ok('/otherside status (op): settings, counts, who is in the Otherside and how loud', /^\[Otherside\] On\. Stages: 30 darkness, 55 hunt, 80 stalker, 100 warden\./.test(r[0]) && /2 temple Stalkers? and 3 first Wardens paid the Pool|1 temple Stalkers and 3 first Wardens paid the Pool/.test(r[1]) && /Gi 77/.test(r[2]), r.join(' | '))
ok('/otherside log (op)', /a temple Stalker: \+250 Drops/.test(cmd(W, 'otherside log', ed).join()))
ok('the first Wardens are saved', Object.keys(db(W).wardens).sort().join() == 'uuid-ed,uuid-fe,uuid-gi')
ok('/otherside stage outside the Otherside: refused', /Only in the Otherside/.test(cmd(W, 'otherside stage hunt', W.player('Op2', OW, 0, 0, { op: true }))[0]))
// /reload keeps the records and runs one loop.
const before = W.queue.length
load(W); commands(W)
adv(W, 60)
ok('after /reload: one heartbeat waiting, not two, and the records kept', before == 1 && W.queue.length == 1 && W.global.Otherside.firstWarden('uuid-gi'), before + ' ' + W.queue.length)
// The saved data isn't read before the server has started.
W = world()
W.persistent.otherside = JSON.stringify({ enabled: true, wardens: { 'uuid-old': { name: 'Old', t: 1 } }, intro: {}, log: [], stats: { hunts: 4 } })
const saved = W.persistent.otherside
load(W); commands(W)
const zz = W.player('Zz', OS, 0, 0)
W.kill(W.spawn('minecraft:warden', OS, 1, 1), zz)
ok('a Warden killed while the server is still starting: the saved records aren\'t touched', W.persistent.otherside == saved)
start(W)
ok('... and once it has started they\'re all there', W.global.Otherside.firstWarden('uuid-old') && W.global.Otherside.stats().stats.hunts == 4)
ok('no errors logged', W.errors.length == 0, W.errors.join(' | '))

console.log(fails ? fails + ' FAILED' : 'ALL PASSED')
