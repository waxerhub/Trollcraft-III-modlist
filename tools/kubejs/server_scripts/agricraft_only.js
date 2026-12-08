// AgriCraft Only: Mystical Agriculture's crops grow only as AgriCraft plants (owner decision, 5 December 2026).
// AgriCraft already turns a Mystical Agriculture seed planted by hand into its own plant (override_vanilla_farming in
// config/agricraft.jsonc). Three ways around that were left, and this script closes them. See tools/kubejs/AGRICRAFT_ONLY.md.
//   - A machine that plants (a Create Deployer, a dispenser) set down Mystical Agriculture's own crop block. That block
//     now turns into the AgriCraft plant of the same seed, a tick after it is placed.
//   - A crop block already growing, or one set down in a way no event tells of, turns when it next tries to grow
//     (startup_scripts/agricraft_only_hooks.js, which also stops it growing), or when someone right-clicks it. A fully
//     grown one is left for its last harvest.
//   - Thermal's Phytogenic Insolator grew the seeds with no crop at all: those recipes are removed.
// A crop on ground AgriCraft can't grow on is broken instead, and drops what it holds.
// The seed items stay: they are made on the Infusion Altar as before (the Blood Pool's tiers hold), and become an AgriCraft
// seed when planted or put in a Seed Analyzer.
// KubeJS 6 (Rhino): no template strings; `let` inside nested blocks; event.cancel() last.

(function () {

// ===================== SETTINGS =====================

const ENABLED = true
// Mystical Agriculture's crop blocks. The name in brackets is the AgriCraft plant's: mysticalagriculture:<name>
// (all 136 crop blocks have one, checked on the test server).
const CROP = /^mysticalagriculture:([a-z0-9_]+)_crop$/
const PLANT_PREFIX = 'mysticalagriculture:'
const SEED_SUFFIX = '_seeds'                     // the seed item, dropped when a plant can't be set
const AGRI_CROP = 'agricraft:crop'
// A plant without crop sticks, as AgriCraft sets a seed planted by hand. The property is `crop` (plant, plant_sticks,
// single_sticks, double_sticks). A name the block doesn't have is ignored without a word and leaves the default,
// single_sticks: free crop sticks under every plant (seen on the test server, 5 December 2026).
const AGRI_STATE = { crop: 'plant' }
const MATURE_AGE = 7                             // a fully grown crop is left for its last harvest
// Recipe ids removed: Thermal's Phytogenic Insolator, a Mystical Agriculture seed in, essence and the seed out (123).
const REMOVED_RECIPES = [/^thermal:compat\/mysticalagriculture\/insolator_/]
const QUEUE_MAX = 5000                           // crops waiting to be turned; more than this are found again later
const LOG_SIZE = 20                              // changes kept for /agrionly
const VOICE = { tag: '[Crops]', tagColor: 'dark_green', textColor: 'green' }
const MESSAGE = 'Mystical Agriculture\'s crops grow as AgriCraft plants on this server. This one has been changed over.'
const DATA_KEY = 'agricraft_only'

// ===================== STATE =====================

let Serializer = null, Agri = null, Genome = null
try { Serializer = Java.loadClass('net.minecraft.network.chat.Component$Serializer') } catch (e) { }
try { Agri = Java.loadClass('com.agricraft.agricraft.api.AgriApi') } catch (e) { }
try { Genome = Java.loadClass('com.agricraft.agricraft.api.genetic.AgriGenome') } catch (e) { }
// AgriCraft's calls by their full signature: each has other forms Rhino can't choose between.
const GET_PLANT = 'getPlant(java.lang.String)'
const GET_SOIL = 'getSoil(net.minecraft.world.level.Level,net.minecraft.core.BlockPos)'
const S = { queue: [], draining: false, told: {} }
let data = null

// Before the server has started nothing can be read, so nothing is kept: a later call reads the saved data.
function db() {
  if (data) return data
  const fresh = { turned: 0, broken: 0, by: { placed: 0, grew: 0, clicked: 0 }, off: false, log: [] }
  let server = null
  try { server = Utils.server } catch (e) { }
  if (!server) return fresh
  data = fresh
  let raw = ''
  try { raw = String(server.persistentData.getString(DATA_KEY) || '') } catch (e) { }
  if (raw) {
    try {
      let d = JSON.parse(raw)
      if (d && typeof d.turned == 'number') {
        if (!d.by) d.by = fresh.by
        if (!d.log) d.log = []
        data = d
      }
    } catch (e) {
      console.error('[AgriCraftOnly] Saved data could not be read; a copy is kept')
      try { server.persistentData.putString(DATA_KEY + '_unreadable_' + Date.now(), raw) } catch (e2) { }
    }
  }
  return data
}
function save() {
  try { Utils.server.persistentData.putString(DATA_KEY, JSON.stringify(db())) } catch (e) { console.error('[AgriCraftOnly] Save failed: ' + e) }
}

// ===================== HELPERS =====================

function comp(parts) {
  const json = JSON.stringify([''].concat(parts))
  if (Serializer) { try { return Serializer.fromJsonLenient(json) } catch (e) { } }
  return Text.of(parts.map(p => (typeof p == 'string' ? p : p.text || '')).join(''))
}
function nameOf(e) {
  if (!e) return ''
  try { return String(e.getGameProfile().getName()) } catch (err) { }
  try { return String(e.getType()) } catch (err) { }
  return ''
}
function isFake(p) { try { return typeof p.isFake == 'function' && !!p.isFake() } catch (e) { return false } }
function uuidOf(p) {
  try { return String(p.getStringUuid()).toLowerCase() } catch (e) { }
  try { return String(p.getStringUUID()).toLowerCase() } catch (e) { return nameOf(p) }
}
function tellOnce(p) {
  if (!p || isFake(p) || typeof p.tell != 'function') return
  const u = uuidOf(p)
  if (S.told[u]) return
  S.told[u] = true
  try { p.tell(comp([{ text: VOICE.tag + ' ', color: VOICE.tagColor, bold: true }, { text: MESSAGE, color: VOICE.textColor }])) } catch (e) { }
}
function dimOf(level) {
  let d = level.dimension
  if (typeof d == 'function') d = level.dimension()
  if (d != null && typeof d.location == 'function') d = d.location()
  return String(d)
}
function levelOf(server, dim) {
  let hit = null
  server.getAllLevels().forEach(lv => { if (!hit && dimOf(lv) == dim) hit = lv })
  return hit
}
// 'mysticalagriculture:iron' for 'mysticalagriculture:iron_crop'; '' for any other block.
function plantFor(id) {
  const m = CROP.exec(String(id || ''))
  return m ? PLANT_PREFIX + m[1] : ''
}
function isCrop(id) { return !!plantFor(id) }
// A crop's growth stage, 0 to 7 (-1 if it can't be read: such a crop counts as still growing).
function ageOf(b) {
  try {
    let p = b.properties
    if (p == null) return -1
    let a = typeof p.get == 'function' ? p.get('age') : p.age
    return a == null ? -1 : Number(a)
  } catch (e) { return -1 }
}
function on() { return ENABLED && !!Agri && !!Genome && !db().off }

// ===================== TURNING A CROP =====================

// Turns the Mystical Agriculture crop at this spot into the AgriCraft plant of the same seed, the way AgriCraft itself
// plants a seed by hand: its crop block without sticks, then the plant with its starting numbers (all 1).
// Returns 'turned', 'broken' (ground AgriCraft can't grow on, or no such plant: the crop is broken and drops what it
// holds) or '' (no Mystical Agriculture crop there any more).
function turn(level, x, y, z) {
  const block = level.getBlock(x, y, z)
  const id = String(block.id)
  const plantId = plantFor(id)
  if (!plantId) return ''
  const pos = block.pos
  let plant = null, soil = false
  try {
    let found = Agri[GET_PLANT](plantId)
    if (found.isPresent()) plant = found.get()
  } catch (e) { console.error('[AgriCraftOnly] plant ' + plantId + ': ' + e) }
  if (plant) { try { soil = Agri[GET_SOIL](level, pos.below()).isPresent() } catch (e) { console.error('[AgriCraftOnly] soil: ' + e) } }
  if (plant && soil) {
    let set = false
    try {
      let genome = new Genome(plant)
      block.set(AGRI_CROP, AGRI_STATE)
      set = true
      let crop = Agri.getCrop(level, pos)
      if (crop.isPresent()) {
        crop.get().plantGenome(genome)
        return 'turned'
      }
    } catch (e) { console.error('[AgriCraftOnly] ' + id + ' at ' + x + ' ' + y + ' ' + z + ': ' + e) }
    // AgriCraft's crop block is there without its plant: nothing is left half-made, and the seed comes back
    if (set) {
      try { block.set('minecraft:air') } catch (e) { }
      try { block.popItem(Item.of(plantId + SEED_SUFFIX)) } catch (e) { }
      return 'broken'
    }
  }
  try { level.destroyBlock(pos, true) } catch (e) {
    console.error('[AgriCraftOnly] breaking ' + id + ': ' + e)
    return ''
  }
  return 'broken'
}

// Notes a crop to turn. `f`: { dim, x, y, z, why: 'placed' | 'grew' | 'clicked', who }. The work is done a tick later:
// the block is still being placed, or is in the middle of its growth tick, when this is called.
function note(f) {
  if (!f || S.queue.length >= QUEUE_MAX) return
  S.queue.push(f)
  if (S.draining) return
  let server = null
  try { server = Utils.server } catch (e) { }
  if (!server) return
  S.draining = true
  server.scheduleInTicks(1, () => { try { drain(server) } catch (e) { console.error('[AgriCraftOnly] ' + e) } })
}
// What the startup hook found before this script was loaded.
function takeStartupQueue() {
  const q = global.agriCraftOnlyQueue
  if (!q || !q.length) return
  q.splice(0, q.length).forEach(f => { if (f && S.queue.length < QUEUE_MAX) S.queue.push({ dim: f.dim, x: f.x, y: f.y, z: f.z, why: 'grew', who: '' }) })
}
function drain(server) {
  S.draining = false
  takeStartupQueue()
  if (!S.queue.length) return
  const batch = S.queue.splice(0, S.queue.length), seen = {}, levels = {}
  if (!on()) return
  const D = db()
  let turned = 0, broken = 0, first = ''
  batch.forEach(f => {
    let key = f.dim + ' ' + f.x + ' ' + f.y + ' ' + f.z
    if (seen[key]) return
    seen[key] = true
    if (!(f.dim in levels)) levels[f.dim] = levelOf(server, f.dim)
    let level = levels[f.dim], did = '', id = ''
    if (!level) return
    try {
      id = String(level.getBlock(f.x, f.y, f.z).id)
      did = turn(level, f.x, f.y, f.z)
    } catch (e) { console.error('[AgriCraftOnly] ' + key + ': ' + e) }
    if (!did) return
    if (did == 'turned') { turned++; D.turned++ } else { broken++; D.broken++ }
    let why = f.why == 'placed' || f.why == 'clicked' ? f.why : 'grew'
    D.by[why] = (D.by[why] || 0) + 1
    D.log.unshift({ t: Date.now(), did: did, id: id, dim: f.dim, x: f.x, y: f.y, z: f.z, why: why, who: String(f.who || '') })
    if (!first) first = id + ' at ' + key + ' (' + why + (f.who ? ' by ' + f.who : '') + ')'
  })
  if (!turned && !broken) return
  if (D.log.length > LOG_SIZE) D.log.length = LOG_SIZE
  save()
  // one line for the batch: a farm of a thousand crops turns within minutes of the first start
  console.info('[AgriCraftOnly] ' + turned + ' turned into AgriCraft plants, ' + broken + ' broken; first: ' + first)
}

// From the startup hook: crops that tried to grow ({ dim, x, y, z }).
function found(list) {
  (list || []).forEach(f => { if (f) note({ dim: String(f.dim), x: Number(f.x), y: Number(f.y), z: Number(f.z), why: 'grew', who: '' }) })
}

ServerEvents.loaded(event => {
  if (!ENABLED) return
  if (!Agri || !Genome) console.warn('[AgriCraftOnly] AgriCraft was not found: Mystical Agriculture\'s crops are left alone.')
  else if (!global.agriCraftOnlyHooksInstalled) console.warn('[AgriCraftOnly] startup_scripts/agricraft_only_hooks.js is not loaded: crops already growing only turn when right-clicked. Add it and restart.')
  if (global.agriCraftOnlyQueue && global.agriCraftOnlyQueue.length) event.server.scheduleInTicks(1, () => { try { drain(event.server) } catch (e) { console.error('[AgriCraftOnly] ' + e) } })
})

// ===================== CROPS SET DOWN AND CLICKED =====================

// A Deployer, or anything else that plants through an item's use, tells of the block it set down.
BlockEvents.placed(event => {
  const b = event.block
  if (!isCrop(b.id) || !on()) return
  let who = null
  try { who = event.entity } catch (e) { }
  note({ dim: dimOf(event.level), x: Number(b.x), y: Number(b.y), z: Number(b.z), why: 'placed', who: nameOf(who) })
  tellOnce(who)
})

// Bone meal, fertilizer or a watering can on a crop that is still growing: it turns first.
BlockEvents.rightClicked(event => {
  const b = event.block
  if (!isCrop(b.id) || !on()) return
  if (ageOf(b) >= MATURE_AGE) return
  note({ dim: dimOf(event.level), x: Number(b.x), y: Number(b.y), z: Number(b.z), why: 'clicked', who: nameOf(event.player) })
  tellOnce(event.player)
})

// ===================== NO SEEDS IN THE INSOLATOR =====================

ServerEvents.recipes(event => {
  if (!ENABLED) return
  REMOVED_RECIPES.forEach(r => { try { event.remove({ id: r }) } catch (e) { console.error('[AgriCraftOnly] recipes ' + r + ': ' + e) } })
})

// ===================== COMMAND =====================

ServerEvents.commandRegistry(event => {
  const Commands = event.commands
  const reply = (ctx, text) => { ctx.source.sendSystemMessage(comp([{ text: VOICE.tag + ' ', color: VOICE.tagColor }, { text: text, color: 'gray' }])); return 1 }
  const status = ctx => {
    const D = db()
    if (!ENABLED) return reply(ctx, 'Switched off in the script (ENABLED).')
    if (!Agri || !Genome) return reply(ctx, 'AgriCraft was not found: Mystical Agriculture\'s crops are left alone.')
    reply(ctx, 'Mystical Agriculture\'s crops grow only as AgriCraft plants' + (D.off ? ': PAUSED (/agrionly on).' : '.') + ' ' +
      (global.agriCraftOnlyHooksInstalled ? 'The growth hook is loaded.' : 'The growth hook is NOT loaded (add startup_scripts/agricraft_only_hooks.js and restart).'))
    reply(ctx, D.turned + ' crop' + (D.turned == 1 ? '' : 's') + ' turned into AgriCraft plants, ' + D.broken + ' broken on ground AgriCraft can\'t use. Found: ' +
      (D.by.placed || 0) + ' as they were planted, ' + (D.by.grew || 0) + ' as they tried to grow, ' + (D.by.clicked || 0) + ' when clicked.')
    D.log.slice(0, 10).forEach(r => reply(ctx, new Date(r.t).toISOString().slice(0, 16).replace('T', ' ') + ' ' + r.did + ' ' + r.id + ' at ' + r.dim + ' ' + r.x + ' ' + r.y + ' ' + r.z +
      ' (' + r.why + (r.who ? ' by ' + r.who : '') + ')'))
    return 1
  }
  const flip = (ctx, off) => {
    const D = db()
    D.off = off
    save()
    return reply(ctx, off ? 'Paused: Mystical Agriculture\'s crops are left alone until /agrionly on. The insolator recipes stay removed.'
      : 'On: Mystical Agriculture\'s crops turn into AgriCraft plants.')
  }
  event.register(Commands.literal('agrionly').requires(src => src.hasPermission(2)).executes(status)
    .then(Commands.literal('off').executes(ctx => flip(ctx, true)))
    .then(Commands.literal('on').executes(ctx => flip(ctx, false))))
})

// ===================== API =====================

global.AgriCraftOnly = {
  on: () => on(),
  found: list => found(list),
  isCrop: id => isCrop(id),
  plantFor: id => plantFor(id),
  stats: () => JSON.parse(JSON.stringify(db())),
}

})()
