// agricraft_only.js + startup_scripts/agricraft_only_hooks.js: Mystical Agriculture's crops grow only as AgriCraft plants.
// Run with: node tools/tests/run_all.js agricraft_only   (or node tools/tests/suites/agricraft_only.test.js)
const fs = require('fs')
const paths = require('../lib/paths')
const serverSrc = fs.readFileSync(paths.server('agricraft_only.js'), 'utf8')
const hookSrc = fs.readFileSync(paths.kubejs('startup_scripts/agricraft_only_hooks.js'), 'utf8')
let fails = 0
const ok = (l, c, e) => { console.log((c ? 'ok   ' : 'FAIL ') + l + (!c && e !== undefined ? '  ' + e : '')); if (!c) fails++ }

// ---------- the mock ----------
const OW = 'minecraft:overworld', NE = 'minecraft:the_nether'
const persistent = {}, logs = [], drops = [], removed = []
let tick = 0, queue = []
const world = {}            // 'dim x y z' -> { id, props, plant }
const key = (dim, x, y, z) => dim + ' ' + x + ' ' + y + ' ' + z
const place = (dim, x, y, z, id, props) => { world[key(dim, x, y, z)] = { id, props: props || {} } }
const at = (dim, x, y, z) => world[key(dim, x, y, z)]
// A crop on farmland, the way every one of these stands.
const crop = (dim, x, y, z, name, age, ground) => { place(dim, x, y - 1, z, ground || 'minecraft:farmland'); place(dim, x, y, z, 'mysticalagriculture:' + name + '_crop', { age: String(age === undefined ? 0 : age) }) }
const SOILS = ['minecraft:farmland', 'mysticalagriculture:inferium_farmland', 'farmersdelight:rich_soil_farmland']
const PLANTS = ['mysticalagriculture:iron', 'mysticalagriculture:inferium', 'mysticalagriculture:diamond', 'mysticalagriculture:nether_quartz']
const opt = v => ({ isPresent: () => v != null, get: () => { if (v == null) throw new Error('empty'); return v } })
const pos = (x, y, z) => ({ x, y, z, getX: () => x, getY: () => y, getZ: () => z, below: () => pos(x, y - 1, z) })
let failSet = false, noCropEntity = false
// as KubeJS gives a level: dimension is the id, not a method (calling it throws on the real server)
function mkLevel(dim, clientSide) {
  const lv = {
    dimension: { toString: () => dim },
    isClientSide: () => !!clientSide,
    getBlock: (x, y, z) => {
      const k = key(dim, x, y, z)
      return {
        get id() { return (world[k] || { id: 'minecraft:air' }).id }, x, y, z, pos: pos(x, y, z),
        // a Java map of the block's properties, all text
        get properties() { const p = (world[k] || {}).props || {}; return { get: n => p[n] } },
        // as the game sets a block: a property the block doesn't have is ignored without a word, and AgriCraft's crop
        // starts as single_sticks (checked on the test server: the wrong name left crop sticks under every plant)
        set: (id, props) => {
          if (failSet) throw new Error('set failed')
          if (id == 'minecraft:air') { delete world[k]; return }
          const known = id == 'agricraft:crop' ? { crop: 'single_sticks', variant: 'wooden', light: '0' } : null, given = props || {}
          if (!known) { world[k] = { id, props: given }; return }
          Object.keys(given).forEach(n => { if (n in known) known[n] = given[n] })
          world[k] = { id, props: known }
        },
        popItem: s => drops.push({ at: k, id: s.id }),
      }
    },
    // breaking a Mystical Agriculture crop: its seed, and its essence if grown
    destroyBlock: (p, drop) => {
      const k = key(dim, p.x, p.y, p.z), b = world[k]
      if (!b) return false
      const m = /^mysticalagriculture:(.+)_crop$/.exec(b.id)
      if (drop && m) { drops.push({ at: k, id: 'mysticalagriculture:' + m[1] + '_seeds' }); if (b.props.age == '7') drops.push({ at: k, id: 'mysticalagriculture:' + m[1] + '_essence' }) }
      delete world[k]
      return true
    },
  }
  return lv
}
const levels = [mkLevel(OW), mkLevel(NE)]
const dimName = lv => String(lv.dimension)
const server = {
  persistentData: { getString: k => persistent[k] || '', putString: (k, v) => { persistent[k] = v } },
  scheduleInTicks: (n, f) => queue.push({ at: tick + n, f }),
  getAllLevels: () => levels,
}
function advance(n) { for (let i = 0; i < n; i++) { tick++; const due = queue.filter(q => q.at <= tick); queue = queue.filter(q => q.at > tick); due.forEach(q => q.f()) } }
const text = c => (Array.isArray(c) ? c.map(x => (typeof x == 'string' ? x : x.text)).join('') : String(c))
function player(name, fake) {
  const p = { name, msgs: [], getGameProfile: () => ({ getName: () => name }), getStringUuid: () => 'u-' + name, tell: c => p.msgs.push(text(c)), isFake: () => !!fake }
  return p
}

const H = { loaded: [], recipes: [], placed: [], rightClicked: [], grow: [] }
let hookEvents = []
let cmdTree = null
const node = (n) => ({ n, ch: [], req: null, f: null, then(c) { this.ch.push(c); return this }, requires(f) { this.req = f; return this }, executes(f) { this.f = f; return this } })
const global = {}
let serverStarted = false, agriInstalled = true
// AgriCraft's API as Rhino sees it: getPlant has two forms (a name, or a ResourceLocation) it can't choose between
// (checked on the test server), so only the call by full signature works.
const AgriApi = {
  getPlant: () => { throw new Error('The choice of Java method AgriApi.getPlant matching JavaScript argument types (string) is ambiguous') },
  'getPlant(java.lang.String)': id => opt(PLANTS.indexOf(id) >= 0 ? { id } : null),
  'getSoil(net.minecraft.world.level.Level,net.minecraft.core.BlockPos)': (lv, p) => { const b = at(dimName(lv), p.x, p.y, p.z); return opt(b && SOILS.indexOf(b.id) >= 0 ? {} : null) },
  getCrop: (lv, p) => {
    const b = at(dimName(lv), p.x, p.y, p.z)
    if (!b || b.id != 'agricraft:crop' || noCropEntity) return opt(null)
    return opt({ plantGenome: g => { b.plant = g.plant.id; b.stats = g.stats } })
  },
}
function AgriGenome(plant) { this.plant = plant; this.stats = 1 }
const Java = { loadClass: c => {
  if (/Serializer/.test(c)) return { fromJsonLenient: j => JSON.parse(j) }
  if (/ForgeRegistries/.test(c)) return { BLOCKS: { getKey: b => b.id } }
  if (/Event\$Result/.test(c)) return { DENY: 'DENY' }
  if (/agricraft/.test(c) && !agriInstalled) throw new Error('no ' + c)
  if (/AgriApi$/.test(c)) return AgriApi
  if (/AgriGenome$/.test(c)) return AgriGenome
  throw new Error('no ' + c)
} }
const consoleMock = { info: m => logs.push(m), warn: m => logs.push('WARN ' + m), error: m => logs.push('ERR ' + m) }
function loadHook(mods) {
  const has = mods || { agricraft: true, mysticalagriculture: true }
  new Function('ForgeEvents', 'Java', 'global', 'console', 'Platform', hookSrc)(
    { onEvent: (name, h) => { hookEvents.push(name); H.grow.push(h) } }, Java, global, consoleMock, { isLoaded: m => !!has[m] })
}
function loadServer() {
  H.loaded = []; H.recipes = []; H.placed = []; H.rightClicked = []
  new Function('ServerEvents', 'BlockEvents', 'Java', 'Utils', 'Item', 'Text', 'console', 'global', serverSrc)(
    { loaded: h => H.loaded.push(h), recipes: h => H.recipes.push(h), commandRegistry: h => h({ commands: { literal: node }, register: t => { cmdTree = t } }) },
    { placed: h => H.placed.push(h), rightClicked: h => H.rightClicked.push(h) },
    Java, { get server() { return serverStarted ? server : null } }, { of: id => ({ id }) }, { of: s => s }, consoleMock, global)
}
// A crop asks to grow, as Forge fires it. Returns the answer set ('' if none).
function grow(dim, x, y, z, clientSide) {
  const lv = clientSide ? mkLevel(dim, true) : levels.find(l => dimName(l) == dim)
  const ev = { result: '', getLevel: () => lv, getState: () => ({ getBlock: () => ({ id: (at(dim, x, y, z) || { id: 'minecraft:air' }).id }) }), getPos: () => pos(x, y, z), setResult: r => { ev.result = String(r) } }
  H.grow.forEach(h => h(ev))
  return ev.result
}
const levelOf = dim => levels.find(l => dimName(l) == dim)
const placed = (dim, x, y, z, entity) => H.placed.forEach(h => h({ block: levelOf(dim).getBlock(x, y, z), level: levelOf(dim), entity }))
const clicked = (dim, x, y, z, p) => H.rightClicked.forEach(h => h({ block: levelOf(dim).getBlock(x, y, z), level: levelOf(dim), player: p }))
const DB = () => JSON.parse(persistent.agricraft_only || '{"turned":0,"broken":0,"by":{},"log":[]}')
function run(op, sub) {
  const replies = []
  const src = { hasPermission: () => !!op, sendSystemMessage: c => replies.push(text(c)) }
  if (cmdTree.req && !cmdTree.req(src)) return ['DENIED']
  src.server = server
  ;(sub ? cmdTree.ch.find(x => x.n == sub) : cmdTree).f({ source: src })
  return replies
}
const isPlant = (dim, x, y, z, plant) => { const b = at(dim, x, y, z); return !!b && b.id == 'agricraft:crop' && b.props.crop == 'plant' && b.plant == plant && b.stats == 1 }

// ---------- server start: the hook runs before the server scripts ----------
loadHook()
ok('the hook listens for one thing: a crop about to grow', hookEvents.length == 1 && /BlockEvent\$CropGrowEvent\$Pre$/.test(hookEvents[0]), hookEvents.join())
ok('the hook says it is installed', global.agriCraftOnlyHooksInstalled == 1)
place(OW, 0, 63, 0, 'minecraft:farmland'); place(OW, 0, 64, 0, 'minecraft:wheat', { age: '2' })
ok('a wheat crop grows as ever: no answer set, nothing noted', grow(OW, 0, 64, 0) == '' && !global.agriCraftOnlyQueue)
place(OW, 1, 64, 0, 'agricraft:crop', { crop: 'plant' })
ok('AgriCraft\'s own crop is left alone', grow(OW, 1, 64, 0) == '' && !global.agriCraftOnlyQueue)
place(OW, 2, 64, 0, 'mysticalagriculture:inferium_farmland')
ok('Mystical Agriculture\'s farmland is not a crop', grow(OW, 2, 64, 0) == '' && !global.agriCraftOnlyQueue)
crop(OW, 10, 64, 10, 'iron', 3)
crop(NE, -5, 40, 9, 'nether_quartz', 0)
const r1 = grow(OW, 10, 64, 10), r2 = grow(NE, -5, 40, 9)
ok('a Mystical Agriculture crop is told no', r1 == 'DENY' && r2 == 'DENY', r1 + ' ' + r2)
ok('... and noted in a queue until the server script loads, with its dimension', global.agriCraftOnlyQueue && global.agriCraftOnlyQueue.length == 2 &&
  global.agriCraftOnlyQueue[0].dim == OW && global.agriCraftOnlyQueue[0].x == 10 && global.agriCraftOnlyQueue[1].dim == NE && global.agriCraftOnlyQueue[1].z == 9, JSON.stringify(global.agriCraftOnlyQueue))
ok('... and nothing in the world is changed in the middle of its growth tick', at(OW, 10, 64, 10).id == 'mysticalagriculture:iron_crop')
crop(OW, 11, 64, 10, 'iron', 0)
ok('a client-side crop is ignored', grow(OW, 11, 64, 10, true) == '' && global.agriCraftOnlyQueue.length == 2)
ok('nothing is logged as an error while the game starts', !logs.some(l => /^ERR/.test(l)), logs.join('; '))

loadServer()
ok('before the server has started, the numbers read as empty', global.AgriCraftOnly.stats().turned == 0)
persistent.agricraft_only = JSON.stringify({ turned: 40, broken: 2, by: { placed: 30, grew: 12, clicked: 0 }, off: false, log: [] })
serverStarted = true
H.loaded.forEach(h => h({ server }))
ok('no warning when the hook is loaded', !logs.some(l => /is not loaded|not found/.test(l)), logs.join('; '))
ok('... and the saved numbers are read once it has (not lost to the earlier empty read)', global.AgriCraftOnly.stats().turned == 40)
advance(1)
ok('a tick after the start, the crops the hook noted are AgriCraft plants of the same seed', isPlant(OW, 10, 64, 10, 'mysticalagriculture:iron') && isPlant(NE, -5, 40, 9, 'mysticalagriculture:nether_quartz'),
  JSON.stringify([at(OW, 10, 64, 10), at(NE, -5, 40, 9)]))
ok('... set the way AgriCraft plants by hand: its crop without sticks, starting numbers', at(OW, 10, 64, 10).props.crop == 'plant' && at(OW, 10, 64, 10).props.variant == 'wooden' && at(OW, 10, 64, 10).stats == 1)
ok('... the ground under them untouched, and nothing dropped', at(OW, 10, 63, 10).id == 'minecraft:farmland' && drops.length == 0)
ok('... counted as crops that tried to grow, and saved', DB().turned == 42 && DB().by.grew == 14 && DB().log.length == 2 && DB().log[0].why == 'grew', persistent.agricraft_only)
ok('... logged in one line for the batch', logs.filter(l => /^\[AgriCraftOnly\] 2 turned into AgriCraft plants, 0 broken/.test(l)).length == 1, logs.join('; '))
ok('... and the startup queue is emptied', global.agriCraftOnlyQueue.length == 0)

// ---------- a crop that tries to grow later goes straight to the script ----------
crop(OW, 20, 64, 20, 'diamond', 5)
ok('later, a crop that tries to grow is told no and goes straight to the script', grow(OW, 20, 64, 20) == 'DENY' && global.agriCraftOnlyQueue.length == 0)
ok('... which changes nothing until the growth tick is over', at(OW, 20, 64, 20).id == 'mysticalagriculture:diamond_crop')
advance(1)
ok('... and turns it a tick later', isPlant(OW, 20, 64, 20, 'mysticalagriculture:diamond') && DB().turned == 43)
grow(OW, 21, 64, 21)       // nothing there
advance(1)
ok('a spot with no crop is not counted', DB().turned == 43)
crop(OW, 22, 64, 22, 'iron', 1)
grow(OW, 22, 64, 22); grow(OW, 22, 64, 22)
advance(1)
ok('a crop noted twice in one tick is turned and counted once', isPlant(OW, 22, 64, 22, 'mysticalagriculture:iron') && DB().turned == 44)
crop(OW, 23, 64, 23, 'iron', 1)
grow(OW, 23, 64, 23)
delete world[key(OW, 23, 64, 23)]       // broken by someone in the same tick
advance(1)
ok('a crop gone before the next tick is skipped', at(OW, 23, 64, 23) === undefined && DB().turned == 44)

// ---------- planted by a machine ----------
const deployer = player('Deployer', true)
crop(OW, 30, 64, 30, 'iron', 0)
placed(OW, 30, 64, 30, deployer)
ok('a crop a Deployer sets down is still there while it is being placed', at(OW, 30, 64, 30).id == 'mysticalagriculture:iron_crop')
advance(1)
ok('... and is an AgriCraft plant a tick later', isPlant(OW, 30, 64, 30, 'mysticalagriculture:iron'))
ok('... counted as planted, with who planted it', DB().by.placed == 31 && DB().log[0].why == 'placed' && DB().log[0].who == 'Deployer' && DB().log[0].did == 'turned', JSON.stringify(DB().log[0]))
ok('... and a machine is told nothing', deployer.msgs.length == 0)
crop(OW, 31, 64, 30, 'iron', 0)
placed(OW, 31, 64, 30, null)
advance(1)
ok('a crop set down by nobody (no entity) turns too', isPlant(OW, 31, 64, 30, 'mysticalagriculture:iron'))
place(OW, 32, 64, 30, 'minecraft:wheat', { age: '0' })
placed(OW, 32, 64, 30, deployer)
place(OW, 33, 64, 30, 'agricraft:crop', { crop: 'plant' })
placed(OW, 33, 64, 30, deployer)
advance(1)
ok('other blocks set down are left alone', at(OW, 32, 64, 30).id == 'minecraft:wheat' && at(OW, 33, 64, 30).plant === undefined && DB().by.placed == 32)
const ann = player('Ann')
crop(OW, 34, 64, 30, 'iron', 0, 'farmersdelight:rich_soil_farmland')
placed(OW, 34, 64, 30, ann)
advance(1)
ok('a player whose crop turns is told why', isPlant(OW, 34, 64, 30, 'mysticalagriculture:iron') && ann.msgs.length == 1 && /grow as AgriCraft plants/.test(ann.msgs[0]), ann.msgs.join('|'))
crop(OW, 35, 64, 30, 'iron', 0)
placed(OW, 35, 64, 30, ann)
advance(1)
ok('... once', ann.msgs.length == 1)
crop(OW, 36, 64, 30, 'iron', 0)
placed(OW, 36, 64, 30, deployer); grow(OW, 36, 64, 30)
const before = DB().turned
advance(1)
ok('a crop both set down and trying to grow in one tick is turned once', DB().turned == before + 1)

// ---------- ground AgriCraft can't grow on, and plants it doesn't have ----------
place(OW, 40, 63, 40, 'minecraft:stone'); place(OW, 40, 64, 40, 'mysticalagriculture:iron_crop', { age: '2' })
grow(OW, 40, 64, 40)
advance(1)
ok('on ground AgriCraft can\'t use, the crop is broken and drops its seed', at(OW, 40, 64, 40) === undefined && drops.length == 1 && drops[0].id == 'mysticalagriculture:iron_seeds' && DB().broken == 3 && DB().log[0].did == 'broken',
  JSON.stringify(drops))
ok('... and the ground is left', at(OW, 40, 63, 40).id == 'minecraft:stone')
crop(OW, 41, 64, 40, 'madeup', 2)
grow(OW, 41, 64, 40)
advance(1)
ok('a crop AgriCraft has no plant for is broken and drops its seed', at(OW, 41, 64, 40) === undefined && drops.length == 2 && drops[1].id == 'mysticalagriculture:madeup_seeds' && DB().broken == 4)
crop(OW, 42, 64, 40, 'iron', 2)
noCropEntity = true
grow(OW, 42, 64, 40)
advance(1)
noCropEntity = false
ok('if AgriCraft\'s crop takes no plant, nothing half-made is left and the seed comes back', at(OW, 42, 64, 40) === undefined && drops.length == 3 && drops[2].id == 'mysticalagriculture:iron_seeds' && DB().broken == 5,
  JSON.stringify([at(OW, 42, 64, 40), drops]))
crop(OW, 43, 64, 40, 'iron', 2)
failSet = true
grow(OW, 43, 64, 40)
advance(1)
failSet = false
ok('if the block can\'t be set at all, the crop is broken and drops its seed', at(OW, 43, 64, 40) === undefined && drops.length == 4 && DB().broken == 6)
const errs = logs.filter(l => /^ERR/.test(l)).length
ok('... with the failure logged', errs == 1, logs.filter(l => /^ERR/.test(l)).join('; '))

// ---------- right-clicked ----------
crop(OW, 50, 64, 50, 'iron', 3)
const bob = player('Bob')
clicked(OW, 50, 64, 50, bob); clicked(OW, 50, 64, 50, bob)        // both hands
advance(1)
ok('a crop still growing turns when right-clicked (bone meal, fertilizer, a watering can), once for both hands', isPlant(OW, 50, 64, 50, 'mysticalagriculture:iron') && DB().by.clicked == 1 && DB().log[0].who == 'Bob')
ok('... and the player is told', bob.msgs.length == 1)
crop(OW, 51, 64, 50, 'iron', 7)
clicked(OW, 51, 64, 50, bob)
advance(1)
ok('a fully grown crop is left for its last harvest', at(OW, 51, 64, 50).id == 'mysticalagriculture:iron_crop' && DB().by.clicked == 1)
ok('... and never asks to grow, so the hook never sees it; once harvested and replanted at stage 0 it does', (() => {
  at(OW, 51, 64, 50).props.age = '0'
  const r = grow(OW, 51, 64, 50); advance(1)
  return r == 'DENY' && isPlant(OW, 51, 64, 50, 'mysticalagriculture:iron') })())
place(OW, 52, 63, 50, 'minecraft:farmland'); place(OW, 52, 64, 50, 'mysticalagriculture:iron_crop', {})      // no age to read
clicked(OW, 52, 64, 50, bob)
advance(1)
ok('a crop whose stage can\'t be read counts as still growing', isPlant(OW, 52, 64, 50, 'mysticalagriculture:iron'))
place(OW, 53, 64, 50, 'minecraft:chest')
clicked(OW, 53, 64, 50, bob)
advance(1)
ok('right-clicking anything else does nothing', at(OW, 53, 64, 50).id == 'minecraft:chest' && bob.msgs.length == 1)

// ---------- the insolator ----------
H.recipes.forEach(h => h({ remove: f => removed.push(f) }))
const gone = id => removed.some(f => f.id instanceof RegExp && f.id.test(id))
ok('Thermal\'s insolator recipes for Mystical Agriculture seeds are removed', gone('thermal:compat/mysticalagriculture/insolator_mysticalag_iron_seeds') && gone('thermal:compat/mysticalagriculture/insolator_mysticalag_inferium_seeds'))
ok('... and nothing else: other insolator recipes, the seeds\' own infusion and the reprocessor stay',
  !gone('thermal:machines/insolator/insolator_wheat') && !gone('thermal:compat/farmersdelight/insolator_farmersdelight_cabbage_seeds') &&
  !gone('mysticalagriculture:seed/infusion/iron') && !gone('mysticalagriculture:seed/reprocessor/iron') && removed.length == 1, JSON.stringify(removed.map(f => String(f.id))))

// ---------- the command ----------
ok('/agrionly is for ops', run(false)[0] == 'DENIED')
let out = run(true)
ok('/agrionly: the rule, the hook, and the counts', /grow only as AgriCraft plants\./.test(out[0]) && /growth hook is loaded/.test(out[0]) &&
  new RegExp('^\\[Crops\\] ' + DB().turned + ' crops turned into AgriCraft plants, ' + DB().broken + ' broken on ground AgriCraft can\'t use\\. Found: ' + DB().by.placed + ' as they were planted, ' +
    DB().by.grew + ' as they tried to grow, ' + DB().by.clicked + ' when clicked\\.$').test(out[1]), out.slice(0, 2).join(' | '))
ok('... the ways found add up to the crops turned and broken', DB().by.placed + DB().by.grew + DB().by.clicked == DB().turned + DB().broken, JSON.stringify(DB().by))
ok('... and the last changes, with where and why', out.length == 12 && /turned mysticalagriculture:iron_crop at minecraft:overworld 52 64 50 \(clicked by Bob\)/.test(out[2]), out[2])
out = run(true, 'off')
ok('/agrionly off pauses it, and is saved', /Paused/.test(out[0]) && DB().off === true)
crop(OW, 60, 64, 60, 'iron', 1)
const rOff = grow(OW, 60, 64, 60)
placed(OW, 60, 64, 60, deployer); clicked(OW, 60, 64, 60, bob)
advance(2)
ok('... paused, a crop grows as it used to and stays a Mystical Agriculture crop', rOff == '' && at(OW, 60, 64, 60).id == 'mysticalagriculture:iron_crop')
ok('... and the status says so', /PAUSED/.test(run(true)[0]))
out = run(true, 'on')
ok('/agrionly on brings it back', /^\[Crops\] On/.test(out[0]) && DB().off === false && grow(OW, 60, 64, 60) == 'DENY')
advance(1)
ok('... and the crop turns', isPlant(OW, 60, 64, 60, 'mysticalagriculture:iron'))

// ---------- many at once, /reload, bad data ----------
for (let i = 0; i < 30; i++) { crop(NE, 100 + i, 64, 0, 'inferium', 0); grow(NE, 100 + i, 64, 0) }
const linesBefore = logs.filter(l => /turned into AgriCraft plants/.test(l)).length
advance(1)
ok('a field of crops turns in one go, with one log line', isPlant(NE, 100, 64, 0, 'mysticalagriculture:inferium') && isPlant(NE, 129, 64, 0, 'mysticalagriculture:inferium') &&
  logs.filter(l => /turned into AgriCraft plants/.test(l)).length == linesBefore + 1)
ok('... and the list of changes is kept to 20', DB().log.length == 20)
const turnedSoFar = DB().turned
loadServer()
crop(OW, 70, 64, 70, 'iron', 0)
grow(OW, 70, 64, 70); placed(OW, 70, 64, 70, deployer)
advance(1)
ok('after /reload it still turns crops, once each, and keeps its numbers', isPlant(OW, 70, 64, 70, 'mysticalagriculture:iron') && DB().turned == turnedSoFar + 1)
ok('the API', global.AgriCraftOnly.isCrop('mysticalagriculture:iron_crop') && !global.AgriCraftOnly.isCrop('mysticalagriculture:iron_seeds') && !global.AgriCraftOnly.isCrop('minecraft:wheat') &&
  global.AgriCraftOnly.plantFor('mysticalagriculture:nether_quartz_crop') == 'mysticalagriculture:nether_quartz' && global.AgriCraftOnly.on() === true)
ok('no errors logged but the one made on purpose', logs.filter(l => /^ERR/.test(l)).length == errs, logs.filter(l => /^ERR/.test(l)).join('; '))

persistent.agricraft_only = '{not json'
loadServer()
ok('saved data that can\'t be read: a copy is kept and it starts from zero', global.AgriCraftOnly.stats().turned == 0 && Object.keys(persistent).some(k => /^agricraft_only_unreadable_/.test(k)) &&
  logs.some(l => /^ERR .*could not be read/.test(l)))

// ---------- without AgriCraft, and without the hook ----------
agriInstalled = false
delete persistent.agricraft_only
loadServer()
H.loaded.forEach(h => h({ server }))
ok('without AgriCraft the script warns and leaves every crop alone', logs.some(l => /^WARN .*AgriCraft was not found/.test(l)) && global.AgriCraftOnly.on() === false)
crop(OW, 80, 64, 80, 'iron', 0)
const rNo = grow(OW, 80, 64, 80)
placed(OW, 80, 64, 80, deployer)
advance(2)
ok('... the crop grows and stays', rNo == '' && at(OW, 80, 64, 80).id == 'mysticalagriculture:iron_crop')
ok('... and /agrionly says so', /AgriCraft was not found/.test(run(true)[0]))
agriInstalled = true

const g2 = global.agriCraftOnlyHooksInstalled
delete global.agriCraftOnlyHooksInstalled
logs.length = 0
loadServer()
H.loaded.forEach(h => h({ server }))
ok('without the hook the script warns, and /agrionly says to add it', logs.some(l => /^WARN .*agricraft_only_hooks\.js is not loaded/.test(l)) && /growth hook is NOT loaded/.test(run(true)[0]))
global.agriCraftOnlyHooksInstalled = g2

hookEvents = []; H.grow = []; logs.length = 0
loadHook({ mysticalagriculture: true })
ok('without AgriCraft the hook is not set, with a warning and no error', hookEvents.length == 0 && logs.length == 1 && /^WARN /.test(logs[0]), logs.join('; '))

console.log(fails ? fails + ' FAILED' : 'ALL PASSED')
