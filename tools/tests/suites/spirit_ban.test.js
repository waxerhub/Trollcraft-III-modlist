// Run with: node tools/tests/run_all.js spirit_ban   (or node tools/tests/suites/spirit_ban.test.js)
const REPO_ROOT = require('path').resolve(__dirname, '..', '..', '..')
const fs = require('fs')
const SRC = fs.readFileSync(REPO_ROOT + '/tools/kubejs/server_scripts/spirit_ban.js', 'utf8')
const CONFIG = fs.readFileSync(REPO_ROOT + '/tools/serverconfig/evilcraft-common.toml', 'utf8')
let fails = 0
const ok = (l, c, e) => { console.log((c ? 'ok   ' : 'FAIL ') + l + (!c && e !== undefined ? '  ' + e : '')); if (!c) fails++ }

class Exit extends Error {}
const jlist = a => ({ size: () => a.length, get: i => a[i] })
// A CompoundTag: contains, getCompound, getString, remove, isEmpty.
function tag(obj) {
  const t = { obj: obj || {} }
  t.contains = k => Object.prototype.hasOwnProperty.call(t.obj, k)
  t.getCompound = k => (t.obj[k] && t.obj[k].obj ? t.obj[k] : tag({}))
  t.getString = k => (typeof t.obj[k] == 'string' ? t.obj[k] : '')
  t.remove = k => { delete t.obj[k] }
  t.isEmpty = () => !Object.keys(t.obj).length
  return t
}
function clone(t) {
  if (!t) return null
  const o = {}
  Object.keys(t.obj).forEach(k => { o[k] = t.obj[k] && t.obj[k].obj ? clone(t.obj[k]) : t.obj[k] })
  return tag(o)
}
// An item as KubeJS shows it: its data is `nbt` (and setNbt). Minecraft's getTag() and setTag() can't be reached from a
// script (checked on the test server, 3 December 2026), so the mock has neither.
function stack(id, t) {
  const s = { id, count: id ? 1 : 0, t: t || null }
  Object.defineProperty(s, 'nbt', { get: () => s.t })
  s.setNbt = x => { s.t = x }
  s.isEmpty = () => !s.id
  s.copy = () => stack(s.id, clone(s.t))
  return s
}
const EMPTY = () => stack('')
const BOX = 'evilcraft:box_of_eternal_closure'
// A box holding a mob's spirit (EvilCraft keeps it under spiritTag.innerEntity), or a player's.
const boxOf = (mob, more) => stack(BOX, tag(Object.assign({ spiritTag: tag({ innerEntity: mob, remainingLife: 100 }) }, more || {})))
const playerBox = () => stack(BOX, tag({ spiritTag: tag({ playerId: 'uuid-x', playerName: 'X' }), playerId: 'uuid-x', playerName: 'X' }))
const held = s => s.isEmpty() ? '' : s.id + (s.t && s.t.contains('spiritTag') ? '[' + s.t.getCompound('spiritTag').getString('innerEntity') + ']' : '')
function inv(n) {
  const items = []
  for (let i = 0; i < n; i++) items.push(EMPTY())
  return { items, getContainerSize: () => n, getItem: i => items[i], setItem: (i, s) => { items[i] = s } }
}

function setup(opts) {
  opts = opts || {}
  const W = { saved: Object.assign({}, opts.saved || {}), handlers: {}, roots: {}, logs: [] }
  W.server = { persistentData: { getString: k => W.saved[k] || '', putString: (k, v) => { W.saved[k] = v } } }
  W.player = name => {
    const p = { name, inbox: [], inventory: inv(41), enderChestInventory: inv(27), carried: EMPTY(), getGameProfile: () => ({ getName: () => name }),
      tell(c) { this.inbox.push(c.json || String(c)) } }
    p.containerMenu = { getCarried: () => p.carried, setCarried: s => { p.carried = s } }
    return p
  }
  const on = n => f => { W.handlers[n] = f }
  const node = (n, t) => ({ n, t, ch: [], then(c) { this.ch.push(c); return this }, requires(f) { this.req = f; return this }, executes(f) { this.f = f; return this } })
  const ev = { commands: { literal: n => node(n, 'lit') }, register: r => { W.roots[r.n] = r } }
  W.cmd = (line, op) => {
    const toks = line.split(' '); let n = W.roots[toks[0]]; const out = []
    for (let i = 1; i < toks.length; i++) n = n.ch.find(c => c.n == toks[i])
    const src = { server: W.server, hasPermission: () => op !== false, sendSystemMessage: m => out.push(m.json || String(m)) }
    if (n.req && !n.req(src)) return 'DENIED'
    n.f({ source: src }); return out
  }
  const Java = { loadClass: name => {
    if (/Serializer/.test(name)) return { fromJsonLenient: s => ({ json: s }) }
    if (/EntityType$/.test(name)) return { getKey: t => t.key }
    throw new Error('no class ' + name)
  } }
  const consoleStub = { info: m => W.logs.push('info ' + m), warn: m => W.logs.push('warn ' + m), error: m => W.logs.push('error ' + m) }
  const g = {}
  new Function('PlayerEvents', 'EntityEvents', 'ServerEvents', 'Java', 'Utils', 'Text', 'console', 'global', SRC)(
    { inventoryChanged: on('changed'), loggedIn: on('login'), inventoryOpened: on('opened') }, { spawned: on('spawned') },
    { commandRegistry: f => f(ev) }, Java, { server: W.server }, { of: t => String(t) }, consoleStub, g)
  W.global = g
  W.fire = (n, e) => { e.cancel = () => { throw new Exit() }; try { W.handlers[n](e) } catch (err) { if (err instanceof Exit) e.cancelled = true; else throw err } return e }
  return W
}
const D = W => JSON.parse(W.saved.spirit_ban || '{}')

// ----- The list -----
let W = setup()
const SB = W.global.SpiritBan
const banned = id => SB.isBanned(id)
ok('the Twilight bosses, the Wither, the Warden and evokers are banned', ['twilightforest:naga', 'twilightforest:snow_queen', 'twilightforest:ur_ghast',
  'twilightforest:knight_phantom', 'minecraft:wither', 'minecraft:warden', 'minecraft:evoker', 'minecraft:ender_dragon'].every(banned))
ok('... and the other mods\' bosses: Blue Skies, the Aether, Mowzie\'s Mobs, Ice and Fire, Alex\'s Caves and Mobs, Botania, Ars Nouveau, Deeper and Darker, Draconic',
  ['blue_skies:arachnarch', 'aether:sun_spirit', 'mowziesmobs:frostmaw', 'iceandfire:fire_dragon', 'iceandfire:hydra', 'iceandfire:gorgon', 'alexscaves:luxtructosaurus',
    'alexsmobs:void_worm', 'botania:doppleganger', 'ars_nouveau:wilden_boss', 'deeperdarker:stalker', 'draconicevolution:draconic_guardian'].every(banned))
ok('the patterns match whole ids only, as EvilCraft reads them: a wither skeleton, a vindicator, a zombie and a lich minion are fine',
  ['minecraft:wither_skeleton', 'minecraft:vindicator', 'minecraft:zombie', 'twilightforest:lich_minion', 'xminecraft:wither', 'iceandfire:dragon_egg', ''].every(id => !banned(id)))
// The shipped EvilCraft config names the same mobs (and keeps EvilCraft's own five).
const line = (CONFIG.match(/^\s*entityBlacklist = \[(.*)\]\s*$/m) || [])[1] || ''
const listed = (line.match(/"[^"]*"/g) || []).map(s => s.slice(1, -1))
const DEFAULTS = ['evilcraft:vengeance_spirit', 'evilcraft:controlled_zombie', 'evilcraft:werewolf', 'minecraft:ender_dragon', 'farmingforblockheads:merchant']
ok('tools/serverconfig/evilcraft-common.toml: EvilCraft\'s own five entries kept', DEFAULTS.every(d => listed.indexOf(d) >= 0), listed.join(', '))
ok('... and the rest are exactly the script\'s BANNED, so the two stay in step',
  JSON.stringify(listed.filter(s => DEFAULTS.indexOf(s) < 0).sort()) == JSON.stringify(SB.banned.slice().sort()), listed.join(', '))
ok('... and every entry compiles as a Java-style pattern', listed.every(s => { try { new RegExp('^(?:' + s + ')$'); return true } catch (e) { return false } }))
ok('nothing logged at load', !W.logs.length, W.logs.join(' | '))

// ----- Boxes -----
ok('a box\'s mob is read from spiritTag.innerEntity', SB.boxed(boxOf('minecraft:evoker')) == 'minecraft:evoker' && SB.boxed(boxOf('minecraft:zombie')) == 'minecraft:zombie')
ok('... an empty box, a player\'s spirit and other items hold none', SB.boxed(stack(BOX)) == '' && SB.boxed(playerBox()) == '' && SB.boxed(stack('minecraft:stone')) == '' && SB.boxed(EMPTY()) == '')

// ----- A player's inventory: as it changes -----
W = setup()
let p = W.player('Ann')
p.inventory.items[0] = boxOf('twilightforest:snow_queen')
p.inventory.items[5] = boxOf('minecraft:zombie')
p.inventory.items[7] = boxOf('minecraft:evoker', { display: tag({ Name: '"Totem farm"' }) })
p.inventory.items[9] = stack(BOX)
p.inventory.items[40] = boxOf('minecraft:wither')
W.fire('changed', { player: p, item: boxOf('minecraft:zombie').copy(), slot: 5 })
ok('a box with a zombie\'s spirit changing in the inventory: nothing happens', held(p.inventory.items[0]) == BOX + '[twilightforest:snow_queen]' && !p.inbox.length)
W.fire('changed', { player: p, item: boxOf('twilightforest:snow_queen').copy(), slot: 0 })
ok('a box with a banned spirit: every banned box in the inventory is emptied, the off hand too',
  held(p.inventory.items[0]) == BOX && held(p.inventory.items[7]) == BOX && held(p.inventory.items[40]) == BOX, p.inventory.items.map(held).filter(Boolean).join(', '))
ok('... the zombie\'s box and the empty one are left alone', held(p.inventory.items[5]) == BOX + '[minecraft:zombie]' && held(p.inventory.items[9]) == BOX)
ok('... an emptied box keeps its other data (a name) and loses only the spirit', p.inventory.items[7].t && p.inventory.items[7].t.contains('display') && !p.inventory.items[7].t.contains('spiritTag'))
ok('... and a box with nothing else left has no data at all', p.inventory.items[0].t === null)
ok('... the player is told, each mob\'s name translated on their screen (player.tell)', p.inbox.length == 1 &&
  /Spirits slipped out of your Boxes of Eternal Closure: /.test(p.inbox[0]) && /"translate":"entity\.twilightforest\.snow_queen"/.test(p.inbox[0]) &&
  /"translate":"entity\.minecraft\.evoker"/.test(p.inbox[0]) && /"translate":"entity\.minecraft\.wither"/.test(p.inbox[0]) && /can't be held on this server/.test(p.inbox[0]), p.inbox[0])
ok('... saved: 3 released, logged with who and where', D(W).released == 3 && D(W).log.length == 3 && D(W).log.every(r => r.who == 'Ann' && r.where == 'inventory'))
W.fire('changed', { player: p, item: stack('minecraft:stone'), slot: 3 })
ok('another item changing: nothing more', p.inbox.length == 1)
// One box: "A spirit ... Box".
W = setup(); p = W.player('Bo')
p.inventory.items[2] = boxOf('deeperdarker:stalker')
W.fire('changed', { player: p, item: boxOf('deeperdarker:stalker'), slot: 2 })
ok('one box: "A spirit slipped out of your Box of Eternal Closure: <Stalker>."', /A spirit slipped out of your Box of Eternal Closure: /.test(p.inbox[0]) && /entity\.deeperdarker\.stalker/.test(p.inbox[0]), p.inbox[0])
// A box held on the cursor.
W = setup(); p = W.player('Cy')
p.carried = boxOf('minecraft:evoker')
W.fire('changed', { player: p, item: boxOf('minecraft:evoker'), slot: 0 })
ok('a banned box on the cursor is emptied too', held(p.carried) == BOX && D(W).released == 1)

// ----- At login: the inventory and the ender chest -----
W = setup(); p = W.player('Dee')
p.inventory.items[12] = boxOf('iceandfire:ice_dragon')
p.enderChestInventory.items[3] = boxOf('botania:doppleganger')
p.enderChestInventory.items[4] = boxOf('minecraft:cow')
W.fire('login', { player: p })
ok('at login: banned boxes in the inventory and the ender chest are emptied; a cow\'s is kept',
  held(p.inventory.items[12]) == BOX && held(p.enderChestInventory.items[3]) == BOX && held(p.enderChestInventory.items[4]) == BOX + '[minecraft:cow]')
ok('... logged as "login", one message', D(W).log.every(r => r.where == 'login') && p.inbox.length == 1)
W.fire('login', { player: W.player('Eve') })
ok('a login with nothing to let go: no message, nothing saved', D(W).released == 2)

// ----- A container a player opens (a Spirit Furnace, a chest) -----
W = setup(); p = W.player('Fay')
const slots = [boxOf('twilightforest:hydra'), stack('evilcraft:dark_gem'), boxOf('minecraft:pig')].map(s => {
  const sl = { s }
  sl.getItem = () => sl.s
  sl.set = x => { sl.s = x }
  return sl
})
const menu = { slots: jlist(slots), carried: boxOf('aether:slider'), getCarried() { return this.carried }, setCarried(x) { this.carried = x } }
W.fire('opened', { player: p, inventoryContainer: menu })
ok('opening a container: its banned boxes are emptied (the furnace\'s slot), others kept, the cursor too',
  held(slots[0].s) == BOX && held(slots[1].s) == 'evilcraft:dark_gem' && held(slots[2].s) == BOX + '[minecraft:pig]' && held(menu.carried) == BOX)
ok('... logged as "a container", and the player told', D(W).log.every(r => r.where == 'a container') && D(W).released == 2 && p.inbox.length == 1)
W.fire('opened', { player: p, inventoryContainer: { slots: jlist([]), getCarried: () => EMPTY(), setCarried() {} } })
ok('a container with nothing banned: no message', p.inbox.length == 1)

// ----- Spirits that appear -----
W = setup()
const spirit = (key, viaNbt) => viaNbt
  ? { getEncodeId: () => 'evilcraft:vengeance_spirit', getNbt: () => tag({ innerEntity: key }) }
  : { getEncodeId: () => 'evilcraft:vengeance_spirit', getInnerEntityType: () => ({ key }) }
ok('a Snow Queen\'s spirit is stopped as it appears (or as its chunk loads), and counted', W.fire('spawned', { entity: spirit('twilightforest:snow_queen') }).cancelled && D(W).stopped == 1)
ok('... an evoker\'s too, read from its saved data when the method isn\'t there', W.fire('spawned', { entity: spirit('minecraft:evoker', true) }).cancelled && D(W).stopped == 2)
ok('... a zombie\'s spirit, a spirit with no mob and other entities come as usual',
  !W.fire('spawned', { entity: spirit('minecraft:zombie') }).cancelled && !W.fire('spawned', { entity: { getEncodeId: () => 'evilcraft:vengeance_spirit', getInnerEntityType: () => null } }).cancelled &&
  !W.fire('spawned', { entity: { getEncodeId: () => 'minecraft:evoker' } }).cancelled && !W.fire('spawned', { entity: { getEncodeId: () => { throw new Error('x') } } }).cancelled)

// ----- /spiritban, saved data -----
const out = W.cmd('spiritban')
ok('/spiritban: the list and the counts', out.length >= 2 && /twilightforest:\(naga/.test(out[0]) && /2 spirits stopped from appearing, 0 let out of boxes/.test(out[1]), out.join(' | '))
ok('... ops only', W.cmd('spiritban', false) == 'DENIED')
W = setup({ saved: { spirit_ban: '{broken' } })
W.fire('spawned', { entity: spirit('minecraft:wither') })
ok('unreadable saved data: a copy is kept, counting starts again', Object.keys(W.saved).some(k => /^spirit_ban_unreadable_/.test(k)) && D(W).stopped == 1 &&
  W.logs.some(l => /^error .*could not be read/.test(l)))
W = setup({ saved: { spirit_ban: JSON.stringify({ released: 4, stopped: 1, log: [] }) } })
W.fire('spawned', { entity: spirit('minecraft:wither') })
ok('saved counts carry over a restart', D(W).stopped == 2 && D(W).released == 4)

console.log(fails ? fails + ' FAILED' : 'ALL PASSED')
