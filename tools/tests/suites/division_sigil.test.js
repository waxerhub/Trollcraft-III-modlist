// division_sigil.js: Extra Utilities' Division Sigil drops only for a real Wither, not for anything named "Wither".
// Run with: node tools/tests/run_all.js division_sigil   (or node tools/tests/suites/division_sigil.test.js)
const fs = require('fs')
const paths = require('../lib/paths')
const src = fs.readFileSync(paths.server('division_sigil.js'), 'utf8')
let fails = 0
const ok = (l, c, e) => { console.log((c ? 'ok   ' : 'FAIL ') + l + (!c && e !== undefined ? '  ' + e : '')); if (!c) fails++ }

// ---------- the mock ----------
// modFirst models the order the two death listeners run in: the mod's (which spawns the sigil) before this script's,
// or after it. The real order isn't known, so both are tested.
let tick = 0
const world = []          // item entities in the world
const logs = []
const handlers = {}
const SIGIL = 'extrautilitiesreborn:devision_sigil'
class Cancel extends Error {}
let queue = []
const server = { getTickCount: () => tick, scheduleInTicks: (n, fn) => queue.push([tick + n, fn]) }
// A tick passes: what was scheduled for it runs.
function nextTick() { tick++; const due = queue.filter(q => q[0] <= tick); queue = queue.filter(q => q[0] > tick); due.forEach(q => q[1]()) }
function mob(type, name, x, y, z, dim) {
  const e = {
    // entity.getType() is the id as text (CLAUDE.md); level.dimension is the id itself, not a method.
    getType: () => type, getX: () => x, getY: () => y, getZ: () => z,
    level: { dimension: dim || 'minecraft:overworld' },
    getDisplayName: () => ({ getString: () => name }),
  }
  return e
}
function itemEntity(id, x, y, z, dim) {
  const e = mob('minecraft:item', 'Item', x, y, z, dim)
  e.getItem = () => ({ id: id })
  e.removed = false
  e.discard = () => { e.removed = true }
  return e
}
// An item entity joins the world, unless the script cancels it.
function spawn(e) {
  let cancelled = false
  const ev = { entity: e, server, cancel() { cancelled = true; throw new Cancel() } }
  try { handlers.spawned(ev) } catch (err) { if (!(err instanceof Cancel)) throw err }
  if (!cancelled) world.push(e)
  return !cancelled
}
// What the mod does on a death: a sigil where the mob died, if its name is "Wither" or "Enderdragon".
function modHears(e) {
  const n = e.getDisplayName().getString()
  if (n == 'Wither' || n == 'Enderdragon') spawn(itemEntity(SIGIL, e.getX(), e.getY(), e.getZ(), e.level.dimension))
}
function die(e, modFirst) {
  if (modFirst) modHears(e)
  handlers.death({ entity: e, server })
  if (!modFirst) modHears(e)
}
const sigils = () => world.filter(e => !e.removed && e.getItem().id == SIGIL).length
const reset = () => { world.length = 0; logs.length = 0 }
const global = {}
new Function('EntityEvents', 'Utils', 'console', 'global', src)(
  { death: h => { handlers.death = h }, spawned: h => { handlers.spawned = h } },
  { server },
  { info: m => logs.push(m), warn: m => logs.push('WARN ' + m), error: m => logs.push('ERR ' + m) },
  global)
const DS = global.DivisionSigil

ok('the script loads and is switched on', !!DS && DS.enabled === true && typeof handlers.death == 'function' && typeof handlers.spawned == 'function')

// ---------- a real Wither keeps its sigil ----------
;[true, false].forEach(modFirst => {
  const order = modFirst ? 'the mod hears the death first' : 'this script hears it first'
  reset(); tick++
  die(mob('minecraft:wither', 'Wither', 10, 64, 10), modFirst)
  ok('a real Wither drops its sigil (' + order + ')', sigils() == 1 && DS.taken() == 0, sigils() + ' sigils, ' + DS.taken() + ' taken')
})

reset(); tick++
die(mob('minecraft:wither', 'Wither', 10, 64, 10), true)
const heldNow = DS.waiting().sigils
nextTick()
ok('a real Wither\'s sigil is remembered for that tick only, then let go', heldNow == 1 && DS.waiting().sigils == 0 && sigils() == 1, heldNow + ' then ' + DS.waiting().sigils)

// ---------- an impostor gets none ----------
let taken = DS.taken()
;[true, false].forEach(modFirst => {
  const order = modFirst ? 'the mod hears the death first' : 'this script hears it first'
  reset(); tick++
  die(mob('minecraft:chicken', 'Wither', 5.5, 70, -3.5), modFirst)
  ok('a chicken named "Wither" drops no sigil (' + order + ')', sigils() == 0 && DS.taken() == taken + 1, sigils() + ' sigils, ' + DS.taken() + ' taken')
  ok('... and the log says what it was and where', logs.some(l => /No sigil for a minecraft:chicken named like a Wither, at 5 70 -4 in minecraft:overworld/.test(l)), logs.join(' | '))
  ok('... nothing is left waiting for a pair', DS.waiting().deaths == 0 && DS.waiting().sigils == 0, JSON.stringify(DS.waiting()))
  taken = DS.taken()
})
;[true, false].forEach(modFirst => {
  reset(); tick++
  die(mob('minecraft:zombie', 'Enderdragon', 0, 64, 0), modFirst)
  ok('a zombie named "Enderdragon" drops none either (' + (modFirst ? 'mod first' : 'script first') + ')', sigils() == 0 && DS.taken() == taken + 1)
  taken = DS.taken()
})
reset(); tick++
die(mob('minecraft:player', 'Wither', 1, 64, 1), true)
ok('a player called "Wither" drops none', sigils() == 0 && DS.taken() == taken + 1)
taken = DS.taken()

// ---------- nothing else is touched ----------
reset(); tick++
die(mob('minecraft:chicken', 'Bob', 0, 64, 0), true)
ok('a chicken with another name: nothing happens', sigils() == 0 && DS.taken() == taken && logs.length == 0)
reset(); tick++
die(mob('minecraft:ender_dragon', 'Ender Dragon', 0, 80, 0), false)
ok('a real Ender Dragon is left to the mod (which drops none: its name is "Ender Dragon")', sigils() == 0 && DS.taken() == taken)
reset(); tick++
die(mob('minecraft:ender_dragon', 'Enderdragon', 0, 80, 0), true)
ok('... and one named "Enderdragon" keeps the sigil the mod gives it', sigils() == 1 && DS.taken() == taken)
reset(); tick++
ok('a sigil a player throws down joins the world', spawn(itemEntity(SIGIL, 3, 64, 3)) && sigils() == 1)
ok('another item where an impostor died joins the world',
  (handlers.death({ entity: mob('minecraft:chicken', 'Wither', 8, 64, 8), server }), spawn(itemEntity('minecraft:feather', 8, 64, 8))) && world.length == 2)

// ---------- pairing: by place, dimension and tick ----------
reset(); tick++
const bait = itemEntity(SIGIL, 20, 64, 20)
spawn(bait)                                                 // a sigil dropped on the ground beforehand, same tick
die(mob('minecraft:chicken', 'Wither', 22, 64, 20), true)   // an impostor dies two blocks away
ok('a sigil lying two blocks from an impostor\'s death is left alone; the impostor\'s own is taken', !bait.removed && sigils() == 1, sigils() + ' sigils')
reset(); tick++
spawn(itemEntity(SIGIL, 0, 64, 0, 'minecraft:the_nether'))
handlers.death({ entity: mob('minecraft:chicken', 'Wither', 0, 64, 0, 'minecraft:overworld'), server })
ok('the same spot in another dimension is not a pair', sigils() == 1)
reset(); tick++
const old = itemEntity(SIGIL, 30, 64, 30)
spawn(old)
tick++
taken = DS.taken()
handlers.death({ entity: mob('minecraft:chicken', 'Wither', 30, 64, 30), server })
ok('a sigil from an earlier tick is not taken by a later death on the same spot', !old.removed && DS.taken() == taken)
ok('... and that death is forgotten a tick later (a later sigil there stays)', (tick++, spawn(itemEntity(SIGIL, 30, 64, 30))) && DS.waiting().deaths == 0)
reset(); tick++
taken = DS.taken()
;[0, 1, 2].forEach(() => die(mob('minecraft:chicken', 'Wither', 40, 64, 40), true))
ok('three impostors dying on one spot in one tick: all three sigils are taken', sigils() == 0 && DS.taken() == taken + 3, sigils() + ' sigils')
reset(); tick++
taken = DS.taken()
die(mob('minecraft:wither', 'Wither', 50, 64, 50), true)
die(mob('minecraft:chicken', 'Wither', 60, 64, 60), false)
ok('a real Wither and an impostor in the same tick, apart: one sigil stays, one is taken', sigils() == 1 && DS.taken() == taken + 1)

// ---------- odd entities don't break it ----------
reset(); tick++
let threw = false
try {
  handlers.death({ entity: null, server })
  handlers.death({ entity: { getType: () => 'minecraft:bat', level: { dimension: 'minecraft:overworld' }, getX: () => 0, getY: () => 0, getZ: () => 0, getDisplayName: () => { throw new Error('no name') } }, server })
  handlers.spawned({ entity: { getType: () => 'minecraft:item', level: { dimension: 'minecraft:overworld' }, getX: () => 0, getY: () => 0, getZ: () => 0, getItem: () => { throw new Error('no item') } }, server, cancel() { throw new Cancel() } })
} catch (err) { threw = true }
ok('an entity with no name, or an item entity with no item, is ignored', !threw)
ok('no errors or warnings logged', !logs.some(l => /^(ERR|WARN)/.test(l)), logs.filter(l => /^(ERR|WARN)/.test(l)).join('; '))

console.log(fails ? fails + ' FAILED' : 'ALL PASSED')
process.exit(fails ? 1 : 0)
