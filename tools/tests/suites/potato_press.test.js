// startup_scripts/potato_press.js: Enchanted Potatoes, Enchanted Baked Potatoes, the Potato Press and the Potato Oven.
// Checks what it registers, that 160 inputs make one output (and nothing else), and the hopper/pipe capability: every
// face puts only the input in and never lets the input out; it's attached only on a server where ModernFix's
// faster capabilities is off (it crashed the test server otherwise), never on a player's game. Also the Press on a
// Create contraption (a harvester arm): carried as storage by Create's tag, written back exactly when it's set down,
// and pressed at once.
// Run with: node tools/tests/run_all.js press   (or node tools/tests/suites/potato_press.test.js)
const fs = require('fs')
const path = require('path')
const paths = require('../lib/paths')
const src = fs.readFileSync(paths.kubejs('startup_scripts/potato_press.js'), 'utf8')
let fails = 0
const ok = (l, c, e) => { console.log((c ? 'ok   ' : 'FAIL ') + l + (!c && e !== undefined ? '  ' + e : '')); if (!c) fails++ }

const stack = (id, count) => ({ id: id || 'minecraft:air', count: id ? count : 0, isEmpty() { return !id || this.count <= 0 }, copy() { return stack(id, this.count) } })
const EMPTY = () => stack(null, 0)
// A block's 27-slot inventory, as KubeJS's InventoryKJS (the methods the script uses). `allowed` is the box's own
// filter (the machine's tag), which KubeJS applies to every slot alike.
function inventory(allowed) {
  const slots = []
  for (let i = 0; i < 27; i++) slots.push(EMPTY())
  return {
    slots, changed: 0, allowed: allowed || (() => true),
    getStackInSlot: i => slots[i],
    setStackInSlot: (i, s) => { slots[i] = s },
    extractItem(i, n, sim) { const s = slots[i]; const k = Math.min(n, s.count); if (!sim) { s.count -= k; if (s.count <= 0) slots[i] = EMPTY() } return stack(s.id, k) },
    setChanged() { this.changed++ },
  }
}
const total = (inv, id, from, to) => inv.slots.slice(from || 0, to || 27).filter(s => !s.isEmpty() && s.id == id).reduce((a, s) => a + s.count, 0)

// Loads the script as KubeJS would. opts: client (a player's game), modernfix (null = not installed, true/false = the
// option's value, 'throw' = can't be read).
function load(opts) {
  const items = {}, blocks = {}, generic = [], logs = []
  const itemBuilder = id => { const b = { id, set: {} }; ['displayName', 'texture', 'glow', 'tooltip'].forEach(k => { b[k] = v => { b.set[k] = v; return b } }); items[id] = b; return b }
  const blockBuilder = id => {
    const b = { id, set: {}, textures: {}, info: null, tags: [] }
    ;['displayName', 'hardness', 'textureAll'].forEach(k => { b[k] = v => { b.set[k] = v; return b } })
    b.tagBlock = v => { b.tags.push(v); return b }
    b.woodSoundType = () => { b.set.sound = 'wood'; return b }
    b.texture = (k, v) => { b.textures[k] = v; return b }
    b.blockEntity = fn => {
      const info = { inv: null, opens: false, tick: null }
      info.inventory = (w, h, filter) => { info.inv = { w, h, filter } }
      info.rightClickOpensInventory = () => { info.opens = true }
      info.serverTick = (interval, offset, cb) => { info.tick = { interval, offset, cb } }
      fn(info)
      b.info = info
      return b
    }
    blocks[id] = b
    return b
  }
  const StartupEvents = { registry: (type, fn) => fn({ create: id => (type == 'item' ? itemBuilder : blockBuilder)(id) }) }
  const ForgeEvents = { onGenericEvent: (ev, gen, fn) => generic.push({ ev, gen, fn }) }
  const Platform = { isClientEnvironment: () => !!opts.client, isLoaded: id => id == 'modernfix' ? opts.modernfix != null : (opts.missing || []).indexOf(id) < 0 }
  const ITEM_HANDLER = { name: 'item_handler', equals(x) { return x === ITEM_HANDLER } }
  const DOWN = { name: 'down', equals(x) { return x === DOWN } }, UP = { name: 'up', equals(x) { return x === UP } }
  // Forge's InvWrapper over the block's container: puts items in (stacking to 64, honouring the box's own filter, here
  // the machine's tag) and takes them out, with no rules of its own about which slot is which.
  class InvWrapper {
    constructor(inv) { this.inv = inv }
    getStackInSlot(i) { return this.inv.getStackInSlot(i) }
    getSlotLimit() { return 64 }
    setStackInSlot(i, s) { this.inv.setStackInSlot(i, s) }
    insertItem(i, s, sim) {
      const cur = this.inv.getStackInSlot(i)
      if (!this.inv.allowed(s)) return s
      if (!cur.isEmpty() && cur.id != s.id) return s
      const k = Math.min(64 - (cur.isEmpty() ? 0 : cur.count), s.count)
      if (k <= 0) return s
      if (!sim) this.inv.setStackInSlot(i, stack(s.id, (cur.isEmpty() ? 0 : cur.count) + k))
      return s.count - k > 0 ? stack(s.id, s.count - k) : EMPTY()
    }
    extractItem(i, n, sim) { return this.inv.extractItem(i, n, sim) }
  }
  class RangedWrapper { constructor(inner, from, to) { this.inner = inner; this.from = from; this.to = to } }
  class ResourceLocation { constructor(ns, path) { this.s = ns + ':' + path } }
  const classes = {
    'net.minecraftforge.common.capabilities.ForgeCapabilities': { ITEM_HANDLER },
    'net.minecraftforge.common.util.LazyOptional': { empty: () => ({ empty: true }), of: s => ({ empty: false, get: s, invalid: false, invalidate() { this.invalid = true } }) },
    'net.minecraftforge.items.wrapper.InvWrapper': InvWrapper,
    'net.minecraftforge.items.wrapper.RangedWrapper': RangedWrapper,
    'net.minecraft.world.item.ItemStack': { EMPTY: EMPTY() },
    'net.minecraft.resources.ResourceLocation': ResourceLocation,
    'net.minecraft.core.Direction': { DOWN, UP },
    'org.embeddedt.modernfix.core.ModernFixMixinPlugin': { get instance() {
      if (opts.modernfix === 'throw') throw new Error('no plugin')
      return { config: { getOptionMap: () => ({ get: k => k == 'mixin.perf.faster_capabilities' ? { getValue: () => opts.modernfix } : null }) } }
    } },
  }
  const Java = { loadClass: n => { if (!classes[n]) throw new Error('no class ' + n); return classes[n] } }
  const Item = { of: (id, n) => stack(id, n == null ? 1 : n) }
  const Text = { gray: t => ({ text: t, color: 'gray' }) }
  const console = { info: m => logs.push('I ' + m), warn: m => logs.push('W ' + m), error: m => logs.push('E ' + m) }
  new Function('StartupEvents', 'ForgeEvents', 'Platform', 'Java', 'Item', 'Text', 'console', src)(StartupEvents, ForgeEvents, Platform, Java, Item, Text, console)
  return { items, blocks, generic, logs, ITEM_HANDLER, DOWN, UP }
}

// ---------- what it registers ----------
const S = load({ modernfix: false })
const ep = S.items.enchanted_potato, ebp = S.items.enchanted_baked_potato
ok('two items: Enchanted Potato and Enchanted Baked Potato, glowing, on the vanilla textures',
  ep && ebp && ep.set.displayName == 'Enchanted Potato' && ebp.set.displayName == 'Enchanted Baked Potato' && ep.set.glow === true && ebp.set.glow === true &&
  ep.set.texture == 'minecraft:item/potato' && ebp.set.texture == 'minecraft:item/baked_potato')
const press = S.blocks.potato_press, oven = S.blocks.potato_oven
ok('two blocks: the Potato Press and the Potato Oven', press && oven && press.set.displayName == 'Potato Press' && oven.set.displayName == 'Potato Oven')
ok('... each a 27-slot box (9 x 3) opened with a right-click, working every second', press.info.inv.w == 9 && press.info.inv.h == 3 &&
  press.info.opens && oven.info.opens && press.info.tick.interval == 20 && oven.info.tick.interval == 20)
// What goes in is an item tag, never a list of item ids: the filter is made while blocks are registered, before any
// mod's items exist, so a list kept only the vanilla potato (on the test server, 2026-11-25: the Press refused both
// kinds of crate from a hopper and the Oven its Enchanted Potatoes). A tag is read when an item is offered.
ok('... what may go in is a tag, read when an item is offered: the Press #kubejs:potato_press_input, the Oven #kubejs:potato_oven_input',
  press.info.inv.filter === '#kubejs:potato_press_input' && oven.info.inv.filter === '#kubejs:potato_oven_input', JSON.stringify([press.info.inv.filter, oven.info.inv.filter]))
const tagFile = name => { try { return JSON.parse(fs.readFileSync(path.join(paths.kubejs('data'), 'kubejs', 'tags', 'items', name + '.json'), 'utf8')) } catch (e) { return null } }
const tagIds = t => (t && t.values || []).map(v => typeof v == 'string' ? v : v.id)
const pressTag = tagFile('potato_press_input'), ovenTag = tagFile('potato_oven_input')
const inputsOf = name => { const m = src.match(new RegExp(name + ": \\{[^\\n]*\\n\\s*inputs: (\\{[^}]*\\})")); return m ? Object.keys(JSON.parse(m[1].replace(/'/g, '"'))) : null }
ok('... each tag file (tools/kubejs/data/kubejs/tags/items/) lists exactly the script\'s inputs', !!pressTag && !!ovenTag &&
  JSON.stringify(tagIds(pressTag).sort()) == JSON.stringify((inputsOf('potato_press') || []).sort()) && JSON.stringify(tagIds(ovenTag)) == JSON.stringify(inputsOf('potato_oven')),
  JSON.stringify([tagIds(pressTag), inputsOf('potato_press'), tagIds(ovenTag), inputsOf('potato_oven')]))
ok('... a crate from a mod that isn\'t installed is skipped, not an error (each mod\'s entry is "required": false); the tags add to others, never replace',
  !!pressTag && pressTag.replace === false && ovenTag.replace === false &&
  pressTag.values.every(v => typeof v == 'string' ? /^(minecraft|kubejs):/.test(v) : v.required === false))
ok('... mined with an axe, with barrel and smoker textures', press.tags.indexOf('minecraft:mineable/axe') >= 0 && oven.tags.indexOf('minecraft:mineable/axe') >= 0 &&
  press.set.textureAll == 'minecraft:block/barrel_side' &&
  press.textures.up == 'minecraft:block/barrel_top' && oven.textures.up == 'minecraft:block/smoker_top')

// ---------- the work ----------
const tick = (b, inv) => b.info.tick.cb({ inventory: inv })
let inv = inventory()
inv.slots[0] = stack('minecraft:potato', 64); inv.slots[1] = stack('minecraft:potato', 64); inv.slots[2] = stack('minecraft:potato', 64); inv.slots[3] = stack('minecraft:potato', 5)
tick(press, inv)
ok('the Press: 197 potatoes make 1 Enchanted Potato in the first output slot, 37 potatoes stay', total(inv, 'kubejs:enchanted_potato', 18) == 1 &&
  inv.slots[18].id == 'kubejs:enchanted_potato' && total(inv, 'minecraft:potato') == 37 && inv.changed == 1)
tick(press, inv)
ok('... fewer than 160 left: nothing more happens', total(inv, 'kubejs:enchanted_potato') == 1 && total(inv, 'minecraft:potato') == 37 && inv.changed == 1)
inv = inventory()
for (let i = 0; i < 18; i++) inv.slots[i] = stack('minecraft:potato', 64)
tick(press, inv)
ok('a full input (18 stacks, 1,152 potatoes) is pressed in one second: 7 Enchanted Potatoes, 32 potatoes left', total(inv, 'kubejs:enchanted_potato') == 7 &&
  total(inv, 'minecraft:potato') == 32 && total(inv, 'kubejs:enchanted_potato', 18, 19) == 7)
tick(press, inv)
ok('... the next second, nothing more', total(inv, 'kubejs:enchanted_potato') == 7 && total(inv, 'minecraft:potato') == 32)
inv = inventory()
inv.slots[0] = stack('minecraft:potato', 64); inv.slots[1] = stack('minecraft:potato', 64); inv.slots[2] = stack('minecraft:potato', 64)
for (let j = 18; j < 27; j++) inv.slots[j] = stack('kubejs:enchanted_potato', 64)
tick(press, inv)
ok('output slots full: no potatoes are used up', total(inv, 'minecraft:potato') == 192 && total(inv, 'kubejs:enchanted_potato') == 9 * 64)
inv.slots[20] = stack('minecraft:dirt', 64)
tick(press, inv)
ok('... and an output slot holding something else isn\'t used either', total(inv, 'minecraft:potato') == 192 && inv.slots[20].id == 'minecraft:dirt')
inv = inventory()
inv.slots[0] = stack('minecraft:potato', 64); inv.slots[5] = stack('minecraft:dirt', 64); inv.slots[9] = stack('minecraft:potato', 64); inv.slots[17] = stack('minecraft:potato', 40)
tick(press, inv)
ok('potatoes spread over the input slots count together (other things are left alone)', total(inv, 'kubejs:enchanted_potato') == 1 && total(inv, 'minecraft:potato') == 8 && inv.slots[5].count == 64)
// A contraption's harvesters fill every slot, the output row too. Until 2026-12-04 that left no slot for an output,
// and the press jammed for good.
inv = inventory()
for (let i = 0; i < 27; i++) inv.slots[i] = stack('minecraft:potato', 64)
tick(press, inv)
ok('every slot full of potatoes, the bottom row too (a harvester arm fills them all): no jam, 8 made in the first second',
  total(inv, 'kubejs:enchanted_potato') == 8 && total(inv, 'kubejs:enchanted_potato', 18) == 8 && total(inv, 'minecraft:potato') == 1728 - 8 * 160,
  total(inv, 'kubejs:enchanted_potato') + ' ' + total(inv, 'minecraft:potato'))
tick(press, inv)
ok('... and the last 2 the next, 128 potatoes left', total(inv, 'kubejs:enchanted_potato') == 10 && total(inv, 'minecraft:potato') == 128)
// potato crates (9 each): what's left of a crate is kept in the block's data as credit, used first next time
const data = () => ({ m: {}, getInt(k) { return this.m[k] || 0 }, putInt(k, v) { this.m[k] = v } })
const crateTick = (inv, d) => press.info.tick.cb({ inventory: inv, data: d })
inv = inventory(); let d = data()
inv.slots[0] = stack('quark:potato_crate', 17); inv.slots[1] = stack('minecraft:potato', 7)
crateTick(inv, d)
ok('the Press takes crates: 17 crates and 7 potatoes (160) make 1 Enchanted Potato, nothing left', total(inv, 'kubejs:enchanted_potato') == 1 &&
  total(inv, 'quark:potato_crate') == 0 && total(inv, 'minecraft:potato') == 0 && d.getInt('credit') == 0)
inv = inventory(); d = data()
inv.slots[0] = stack('minecraft:potato', 5); inv.slots[1] = stack('farmersdelight:potato_crate', 18)
crateTick(inv, d)
ok('... loose potatoes go first, then crates: 5 potatoes and 18 crates make 1, and the 7 left of the last crate become credit',
  total(inv, 'kubejs:enchanted_potato') == 1 && total(inv, 'minecraft:potato') == 0 && total(inv, 'farmersdelight:potato_crate') == 0 && d.getInt('credit') == 7, JSON.stringify(d.m))
inv.slots[0] = stack('minecraft:potato', 153)
crateTick(inv, d)
ok('... the credit is used first next time: 7 credit and 153 potatoes make another', total(inv, 'kubejs:enchanted_potato') == 2 && total(inv, 'minecraft:potato') == 0 && d.getInt('credit') == 0)
inv = inventory(); d = data()
inv.slots[0] = stack('thermal:potato_block', 64); inv.slots[1] = stack('quark:potato_crate', 64)
crateTick(inv, d)
ok('... a pile of crates (128, worth 1,152): 7 in a second, the rest stays', total(inv, 'kubejs:enchanted_potato') == 7 &&
  (total(inv, 'thermal:potato_block') + total(inv, 'quark:potato_crate')) * 9 + d.getInt('credit') == 1152 - 7 * 160, JSON.stringify(d.m))
inv = inventory()
inv.slots[0] = stack('kubejs:enchanted_potato', 64); inv.slots[1] = stack('kubejs:enchanted_potato', 64); inv.slots[2] = stack('kubejs:enchanted_potato', 32)
tick(oven, inv)
ok('the Oven: 160 Enchanted Potatoes make 1 Enchanted Baked Potato', total(inv, 'kubejs:enchanted_baked_potato', 18) == 1 && total(inv, 'kubejs:enchanted_potato') == 0)
inv = inventory(); inv.slots[0] = stack('minecraft:potato', 64); inv.slots[1] = stack('minecraft:potato', 64); inv.slots[2] = stack('minecraft:potato', 64)
tick(oven, inv)
ok('... and takes no plain potatoes', total(inv, 'minecraft:potato') == 192 && total(inv, 'kubejs:enchanted_baked_potato') == 0)
const nE = S.logs.filter(l => /^E /.test(l)).length
press.info.tick.cb({ inventory: { getStackInSlot: () => { throw new Error('boom') } } })
ok('an error in a tick is logged, not thrown (the block entity keeps ticking)', S.logs.filter(l => /^E \[PotatoPress\] potato_press: .*boom/.test(l)).length == nE + 1)
press.info.tick.cb({ inventory: null })
ok('... and a block entity with no inventory yet is skipped', S.logs.filter(l => /^E /.test(l)).length == nE + 1)

// ---------- hoppers and pipes ----------
ok('on the server with faster capabilities off: the capability is attached to block entities', S.generic.length == 1 &&
  S.generic[0].ev == 'net.minecraftforge.event.AttachCapabilitiesEvent' && S.generic[0].gen == 'net.minecraft.world.level.block.entity.BlockEntity' &&
  S.logs.some(l => /^I \[PotatoPress\] Hoppers and pipes can reach the Potato Press and Oven/.test(l)))
const attach = (blockId, be) => {
  const added = []
  S.generic[0].fn({ getObject: () => Object.assign({ getBlockState: () => ({ getBlock: () => ({ id: blockId }) }) }, be || {}),
    addCapability: (id, p) => added.push({ id, p }), addListener: f => { added.listeners = (added.listeners || []).concat([f]) } })
  return added
}
ok('... only to the Press and the Oven', attach('kubejs:potato_press').length == 1 && attach('kubejs:potato_oven').length == 1 &&
  attach('minecraft:chest').length == 0 && attach('kubejs:something_else').length == 0)
const PRESS_IN = ['minecraft:potato', 'quark:potato_crate', 'farmersdelight:potato_crate', 'thermal:potato_block']
const theInv = inventory(s => PRESS_IN.indexOf(s.id) >= 0)
const att = attach('kubejs:potato_press', { inventory: theInv }), cap = att[0]
const down = cap.p(S.ITEM_HANDLER, S.DOWN), up = cap.p(S.ITEM_HANDLER, S.UP), none = cap.p(S.ITEM_HANDLER, null)
ok('every face (and none) gets the same handler, over all 27 slots', !down.empty && up === down && none === down && down.get().from == 0 && down.get().to == 27)
ok('other capabilities: none', cap.p({ equals: () => false }, S.DOWN).empty === true)
ok('a block entity whose inventory isn\'t made yet offers nothing (asked again later)', attach('kubejs:potato_press', { inventory: null })[0].p(S.ITEM_HANDLER, S.UP).empty === true)
const H = down.get().inner     // the rules, as a hopper, pipe or funnel meets them
ok('... 27 slots, 64 to a slot', H.getSlots() == 27 && H.getSlotLimit(5) == 64)
// putting in
let rest = H.insertItem(0, stack('quark:potato_crate', 40), false)
ok('crates go into the top two rows', rest.isEmpty() && theInv.slots[0].id == 'quark:potato_crate' && theInv.slots[0].count == 40)
ok('... so do loose potatoes and the other mods\' crates', H.insertItem(1, stack('minecraft:potato', 64), false).isEmpty() && H.insertItem(2, stack('farmersdelight:potato_crate', 5), false).isEmpty())
rest = H.insertItem(20, stack('quark:potato_crate', 10), false)
ok('... but never into the bottom row', rest.count == 10 && theInv.slots[20].isEmpty())
ok('... and nothing else goes in: dirt, or Enchanted Potatoes into a Press', H.insertItem(3, stack('minecraft:dirt', 5), false).count == 5 && H.insertItem(3, stack('kubejs:enchanted_potato', 5), false).count == 5 && theInv.slots[3].isEmpty())
ok('... and it says so when asked (isItemValid)', H.isItemValid(0, stack('quark:potato_crate', 1)) === true && H.isItemValid(20, stack('quark:potato_crate', 1)) === false && H.isItemValid(0, stack('minecraft:dirt', 1)) === false)
ok('... a pretend insert changes nothing', H.insertItem(4, stack('minecraft:potato', 3), true).isEmpty() && theInv.slots[4].isEmpty())
// taking out
theInv.slots[18] = stack('kubejs:enchanted_potato', 5)
ok('nothing comes out of the top two rows: crates and potatoes stay (the owner\'s report, 2026-11-25)', H.extractItem(0, 64, false).isEmpty() && H.extractItem(1, 64, false).isEmpty() &&
  theInv.slots[0].count == 40 && theInv.slots[1].count == 64)
let got = H.extractItem(18, 3, false)
ok('Enchanted Potatoes come out of the bottom row', got.id == 'kubejs:enchanted_potato' && got.count == 3 && theInv.slots[18].count == 2)
theInv.slots[19] = stack('quark:potato_crate', 7)
ok('a crate left in the bottom row (a shift-click can spill one there) doesn\'t come out either', H.extractItem(19, 7, false).isEmpty() && theInv.slots[19].count == 7)
theInv.slots[7] = stack('minecraft:poisonous_potato', 2)
got = H.extractItem(7, 2, false)
ok('anything else comes out, from any row, so nothing clogs it: a poisonous potato a harvester arm left in the top rows',
  got.id == 'minecraft:poisonous_potato' && got.count == 2 && theInv.slots[7].isEmpty())
// Create writes a carried press's slots back with setStackInSlot when it sets the press down (SimpleMountedStorage),
// after loading the block's data from the moment it was picked up. A slot that refused would keep that old content.
const given = stack('minecraft:dirt', 9)
H.setStackInSlot(21, stack('quark:potato_crate', 9)); H.setStackInSlot(5, given); H.setStackInSlot(6, stack('minecraft:potato', 9))
ok('setting a slot writes exactly what it\'s given, in any row (a copy, not the caller\'s own stack)', theInv.slots[21].id == 'quark:potato_crate' && theInv.slots[21].count == 9 &&
  theInv.slots[5].id == 'minecraft:dirt' && theInv.slots[5] !== given && theInv.slots[6].id == 'minecraft:potato')
ok('... and an empty stack empties the slot', (H.setStackInSlot(5, EMPTY()), theInv.slots[5].isEmpty()))
ok('the handler is let go of when the block is removed', (att.listeners || []).length == 1 && (att.listeners[0](), down.invalid === true))
// the Oven: Enchanted Potatoes are its input, so they go in and never come out
const ovenInv = inventory(s => s.id == 'kubejs:enchanted_potato')
const OH = attach('kubejs:potato_oven', { inventory: ovenInv })[0].p(S.ITEM_HANDLER, S.UP).get().inner
ok('the Oven: Enchanted Potatoes go in and never come out; Enchanted Baked Potatoes come out',
  OH.insertItem(0, stack('kubejs:enchanted_potato', 10), false).isEmpty() && OH.extractItem(0, 10, false).isEmpty() && ovenInv.slots[0].count == 10 &&
  (ovenInv.slots[18] = stack('kubejs:enchanted_baked_potato', 1), OH.extractItem(18, 1, false).id == 'kubejs:enchanted_baked_potato') &&
  OH.insertItem(1, stack('quark:potato_crate', 1), false).count == 1)
// what spilled into the bottom row is pressed
const spill = inventory()
for (let i = 18; i < 27; i++) spill.slots[i] = stack('quark:potato_crate', 64)
spill.slots[26] = EMPTY()
press.info.tick.cb({ inventory: spill, data: data() })
ok('crates sitting in the bottom row are pressed too, so none wait there to be pulled out', total(spill, 'kubejs:enchanted_potato') >= 1 && total(spill, 'quark:potato_crate') < 8 * 64,
  total(spill, 'kubejs:enchanted_potato') + ' ' + total(spill, 'quark:potato_crate'))
const jam = inventory(), jamData = data()
for (let i = 18; i < 27; i++) jam.slots[i] = stack('quark:potato_crate', 64)
press.info.tick.cb({ inventory: jam, data: jamData })
ok('... even with no empty slot left in that row: a slot of crates is pressed whole, the rest of its worth kept as credit, nothing lost',
  total(jam, 'kubejs:enchanted_potato') == 8 && total(jam, 'quark:potato_crate') * 9 + jamData.getInt('credit') + 8 * 160 == 9 * 64 * 9,
  total(jam, 'kubejs:enchanted_potato') + ' ' + total(jam, 'quark:potato_crate') + ' ' + JSON.stringify(jamData.m))

// ---------- on a Create contraption (a harvester arm) ----------
// Create 6.0.8: a block in the tag create:simple_mounted_storage is carried as storage. The script puts the Press in
// it itself (until 2026-12-04 a data file did, which a server could be missing). Assembling copies its 27 slots
// into the contraption (its harvesters fill the copy); setting it down loads the block's data from when it was picked
// up, then writes every slot back in order, 0 to 26, with setStackInSlot.
ok('the script puts the Press in Create\'s tag create:simple_mounted_storage itself, not the Oven',
  press.tags.indexOf('create:simple_mounted_storage') >= 0 && oven.tags.indexOf('create:simple_mounted_storage') < 0, JSON.stringify([press.tags, oven.tags]))
ok('... and no data file for that tag is left to forget (the script alone is enough)',
  !fs.existsSync(path.join(paths.kubejs('data'), 'create', 'tags', 'blocks', 'simple_mounted_storage.json')))
const landed = inventory(s => PRESS_IN.indexOf(s.id) >= 0), landedData = data()
landed.slots[0] = stack('minecraft:potato', 10); landed.slots[18] = stack('kubejs:enchanted_potato', 5)   // the data from when it was picked up
const LH = attach('kubejs:potato_press', { inventory: landed, data: landedData })[0].p(S.ITEM_HANDLER, null).get().inner
const carried = []
for (let i = 0; i < 27; i++) carried.push(stack('minecraft:potato', 64))
carried[18] = stack('minecraft:dirt', 1)                    // the 5 Enchanted Potatoes taken out on the way, dirt put in
carried[26] = stack('minecraft:poisonous_potato', 3)        // a harvester's poisonous potatoes
for (let i = 0; i < 26; i++) LH.setStackInSlot(i, carried[i])
ok('setting a press down: nothing is pressed until the last slot is written', total(landed, 'kubejs:enchanted_potato') == 0 && total(landed, 'minecraft:potato') == 25 * 64)
LH.setStackInSlot(26, carried[26])
ok('... then everything it carried is pressed at once, more than a second\'s 8: 1,600 potatoes make 10 Enchanted Potatoes',
  total(landed, 'kubejs:enchanted_potato') == 10 && total(landed, 'minecraft:potato') == 0 && landedData.getInt('credit') == 0,
  total(landed, 'kubejs:enchanted_potato') + ' ' + total(landed, 'minecraft:potato') + ' ' + JSON.stringify(landedData.m))
ok('... the 5 Enchanted Potatoes taken out on the way don\'t come back from the old data: their slot holds the dirt put there',
  landed.slots[18].id == 'minecraft:dirt' && landed.slots[18].count == 1)
ok('... and the poisonous potatoes and the dirt can be pulled out; the Enchanted Potatoes too',
  LH.extractItem(26, 3, false).count == 3 && LH.extractItem(18, 1, false).id == 'minecraft:dirt' && LH.extractItem(19, 10, false).count == 10 && total(landed, 'kubejs:enchanted_potato') == 0)

const on = load({ modernfix: true })
ok('faster capabilities on: nothing attached (it would crash the server), and a warning says what to change', on.generic.length == 0 &&
  on.logs.some(l => /^W \[PotatoPress\] Hoppers and pipes can't reach .*faster_capabilities is on\. Add "mixin\.perf\.faster_capabilities=false" to config\/modernfix-mixins\.properties/.test(l)))
// (2026-11-21: the live server wouldn't start without the ModernFix line, because KubeJS stops a dedicated server when a
// startup script logs any error)
ok('... a warning, never an error: a startup-script error stops a dedicated server from starting', !on.logs.some(l => /^E /.test(l)), on.logs.filter(l => /^E /.test(l)).join(' | '))
ok('... the machines are still registered (they work by hand)', !!on.blocks.potato_press && !!on.blocks.potato_oven)
const unknown = load({ modernfix: 'throw' })
ok('the option can\'t be read: nothing attached either, with a warning and the same advice', unknown.generic.length == 0 &&
  unknown.logs.some(l => /^W \[PotatoPress\] Could not read ModernFix/.test(l)) && unknown.logs.some(l => /^W .*may be on/.test(l)) && !unknown.logs.some(l => /^E /.test(l)))
ok('ModernFix not installed: attached', load({ modernfix: null }).generic.length == 1)
const client = load({ client: true, modernfix: true })
ok('on a player\'s game: nothing attached and nothing logged (only the server needs it)', client.generic.length == 0 && client.logs.length == 0 && !!client.blocks.potato_press)

console.log(fails ? fails + ' FAILED' : 'ALL PASSED')
process.exit(fails ? 1 : 0)
