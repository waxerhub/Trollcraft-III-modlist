// Part II: Enchanted Potatoes, Enchanted Baked Potatoes, the Potato Press and the Potato Oven (see tools/kubejs/POTATO_PRESS.md).
//
// When the Blood Pool opens Tier 5, the Potato War's numbers are revealed to have counted Enchanted Potatoes (Tiers 6-8)
// and Enchanted Baked Potatoes (Tiers 9-12) all along (part2/blood_pool.js). Hypixel's ratios:
//   Potato Press: 160 potatoes        -> 1 Enchanted Potato         (craftable from Tier 5; potato crates count as 9)
//   Potato Oven:  160 Enchanted Potatoes -> 1 Enchanted Baked Potato (craftable from Tier 8)
// Each is a 27-slot block: the top two rows take its input, the bottom row holds what it made. Every second, each
// 160 inputs become one output. Hoppers, pipes, Create funnels and AE2 can reach it from any face: only its input goes
// in, and anything but its input comes out (what it made, or a poisonous potato a contraption left in it). Players
// open it with a right-click. Breaking one drops everything in it.
// On a Create contraption (a harvester arm), the Press is carried as storage: this script puts it in Create's block
// tag create:simple_mounted_storage (`blockTags`), so the harvesters fill it while it moves. When the contraption
// stops and sets it down, it presses everything it carried at once.
//
// Goes in the MODPACK (every player's kubejs/startup_scripts/) AND on the server (kubejs/startup_scripts/): both sides
// must have the same items and blocks, or players can't join. A restart is needed after adding or changing it.
// The server also needs this line in config/modernfix-mixins.properties (see the doc):
//   mixin.perf.faster_capabilities=false
// Without it the presses still work by hand, but hoppers and pipes can't reach them, and the log says so: ModernFix's
// faster capabilities can't call a scripted capability and would crash the server (seen on the test server).
//
// KubeJS 6 (Rhino): no template strings; `let` inside nested blocks.

(function () {

// ===================== SETTINGS =====================

const RATIO = 160               // input worth per output (Hypixel's 160 potatoes per Enchanted Potato, 160 per Enchanted Baked)
const IN_SLOTS = 18             // slots 0-17 take input; 18-26 hold output
const SLOTS = 27
const MAX_PER_SECOND = 8        // outputs one block makes per second at most
const SET_DOWN_MOST = 576       // outputs made at once when a contraption sets a press down: all the output row holds
// inputs: what each machine takes, and its worth. The Press takes potato crates at 9 (owner decision, 2026-11-19), so
// a farm that packs its potatoes needs no unpacking; what's left of a crate after a 160 is kept in the block as credit.
// filter: the item tag that says what may go in, by hand or by hopper (tools/kubejs/data/kubejs/tags/items/). It has
// to be a tag: the filter is made while blocks are registered, before any mod's items exist, so a list of item ids
// kept only the vanilla potato (until 2026-11-25 the Press refused every crate and the Oven its Enchanted Potatoes).
// A tag is read when an item is offered. Keep each tag file the same as `inputs`.
// blockTags: other mods' block tags the machine is put in. create:simple_mounted_storage tells Create to carry the
// Press's items on a contraption. It is set here, not in a data file, so the script alone is enough: without the tag
// the Press rides as a plain block and the harvesters drop their potatoes on the ground (seen on the test server,
// 2026-12-04).
const MACHINES = {
  potato_press: { name: 'Potato Press', output: 'kubejs:enchanted_potato', filter: '#kubejs:potato_press_input',
    inputs: { 'minecraft:potato': 1, 'quark:potato_crate': 9, 'farmersdelight:potato_crate': 9, 'thermal:potato_block': 9 },
    blockTags: ['create:simple_mounted_storage'],
    textures: { all: 'minecraft:block/barrel_side', up: 'minecraft:block/barrel_top', down: 'minecraft:block/barrel_bottom' } },
  potato_oven: { name: 'Potato Oven', output: 'kubejs:enchanted_baked_potato', filter: '#kubejs:potato_oven_input',
    inputs: { 'kubejs:enchanted_potato': 1 },
    textures: { all: 'minecraft:block/smoker_front_on', up: 'minecraft:block/smoker_top', down: 'minecraft:block/smoker_bottom' } },
}
const CREDIT_KEY = 'credit'     // in the block's data: input worth left over from a crate, used before anything else
const FASTER_CAPS = 'mixin.perf.faster_capabilities'

// Each machine's inputs from mods that are installed, and their worths smallest first (loose potatoes go before crates).
Object.keys(MACHINES).forEach(id => {
  const M = MACHINES[id]
  M.accepted = Object.keys(M.inputs).filter(i => Platform.isLoaded(i.split(':')[0]))
  M.worths = M.accepted.map(i => M.inputs[i]).filter((w, k, a) => a.indexOf(w) == k).sort((a, b) => a - b)
})

// ===================== ITEMS =====================

StartupEvents.registry('item', event => {
  event.create('enchanted_potato').displayName('Enchanted Potato').texture('minecraft:item/potato').glow(true)
    .tooltip(Text.gray('160 potatoes, pressed in the Potato Press.'))
  event.create('enchanted_baked_potato').displayName('Enchanted Baked Potato').texture('minecraft:item/baked_potato').glow(true)
    .tooltip(Text.gray('160 Enchanted Potatoes, baked in the Potato Oven.'))
})

// ===================== THE MACHINES =====================

function creditOf(be) { try { return Number(be.data.getInt(CREDIT_KEY)) || 0 } catch (e) { return 0 } }
function setCredit(be, n) { try { be.data.putInt(CREDIT_KEY, n) } catch (e) { } }
// The output row's slot for the next output: an empty one, or one holding the output with room. -1 if none.
function outputSlot(inv, M) {
  for (let j = IN_SLOTS; j < SLOTS; j++) {
    let o = inv.getStackInSlot(j)
    if (o.isEmpty() || (String(o.id) == M.output && o.count < 64)) return j
  }
  return -1
}
// Turns each RATIO of input worth into one output, up to `most` (MAX_PER_SECOND each second), while the output row has
// room. The block's credit is used first, then the smallest inputs; what's left of the last one taken becomes the
// credit. Input found in the output row is pressed too, so none sits there to be pulled out by a hopper: a stack
// shift-clicked in can spill there, and a contraption's harvesters fill every slot. When that leaves the output row no
// room, an output-row slot of input is pressed first, whole (the rest of its worth kept as credit), so the output has
// somewhere to go and a full press never jams.
function work(be, M, most) {
  const inv = be.inventory
  if (!inv) return 0
  const limit = most || MAX_PER_SECOND
  const credit0 = creditOf(be)
  let have = credit0, bank = credit0
  for (let i = 0; i < SLOTS; i++) {
    let s = inv.getStackInSlot(i), w = M.inputs[String(s.id)]
    if (w) have += w * s.count
  }
  let made = 0
  while (have >= RATIO && made < limit) {
    let slot = outputSlot(inv, M), clear = -1
    if (slot < 0) {
      for (let j = IN_SLOTS; j < SLOTS && clear < 0; j++) {
        if (M.inputs[String(inv.getStackInSlot(j).id)]) clear = j
      }
      if (clear < 0) break
    }
    let need = RATIO
    let fromBank = Math.min(bank, need)
    bank -= fromBank
    need -= fromBank
    if (clear >= 0) {
      let s = inv.getStackInSlot(clear)
      need -= M.inputs[String(s.id)] * s.count
      inv.extractItem(clear, s.count, false)
      slot = clear
    }
    for (let k = 0; k < M.worths.length && need > 0; k++) {
      let w = M.worths[k]
      for (let i = 0; i < SLOTS && need > 0; i++) {
        let s = inv.getStackInSlot(i)
        if (M.inputs[String(s.id)] != w) continue
        let take = Math.min(s.count, Math.ceil(need / w))
        inv.extractItem(i, take, false)
        need -= take * w
      }
    }
    if (need < 0) bank += -need
    let o = inv.getStackInSlot(slot)
    inv.setStackInSlot(slot, Item.of(M.output, o.isEmpty() ? 1 : o.count + 1))
    have -= RATIO
    made++
  }
  if (bank != credit0) setCredit(be, bank)
  if (made) inv.setChanged()
  return made
}

StartupEvents.registry('block', event => {
  Object.keys(MACHINES).forEach(id => {
    const M = MACHINES[id]
    const b = event.create(id).displayName(M.name).woodSoundType().hardness(2.5).tagBlock('minecraft:mineable/axe')
      .textureAll(M.textures.all).texture('up', M.textures.up).texture('down', M.textures.down)
      .blockEntity(info => {
        info.inventory(9, 3, M.filter)
        info.rightClickOpensInventory()
        info.serverTick(20, 0, be => { try { work(be, M) } catch (e) { console.error('[PotatoPress] ' + id + ': ' + e) } })
      })
    ;(M.blockTags || []).forEach(t => b.tagBlock(t))
  })
})

// ===================== HOPPERS AND PIPES =====================

// Hoppers, pipes, Create funnels and AE2 see a block's items through Forge's item capability, which KubeJS's block
// entity doesn't offer, so it's attached here. Every face follows the same rules (machineHandler): only the machine's
// input goes in, into the top two rows, and its input never comes out. Until 2026-11-25 each face showed one part of
// the box (the bottom the output row, the others the input rows), so a funnel or pipe on a side could pull the crates
// back out (owner: "only enchanted potatoes should be able to be funneled out"). Server only: players' games don't
// need it.
// Create's contraptions use it too (2026-12-04, for a harvester arm): assembling copies the 27 slots into the
// contraption's storage, and setting the press down loads the block's data from the moment it was picked up, then
// writes each slot back with setStackInSlot. So a written slot takes exactly what it's given: a slot that refused
// would keep its old contents (harvested potatoes lost, or Enchanted Potatoes taken out on the way given back).
// true = ModernFix's faster capabilities is on (attaching would crash the server), false = off, null = can't tell.
function fasterCapsOn() {
  if (!Platform.isLoaded('modernfix')) return false
  try {
    let plugin = Java.loadClass('org.embeddedt.modernfix.core.ModernFixMixinPlugin').instance
    let opt = plugin.config.getOptionMap().get(FASTER_CAPS)
    return opt == null ? false : String(opt.getValue()) == 'true'
  } catch (e) {
    console.warn('[PotatoPress] Could not read ModernFix\'s ' + FASTER_CAPS + ': ' + e)
    return null
  }
}

// What automation sees: all 27 slots, but it may put only the machine's input into the top two rows, and never take
// the machine's input out, from any row: a crate left in the output row stays (the next tick presses it). Everything
// else comes out: what it made, and anything a contraption left in it (a harvester's poisonous potato), so nothing
// clogs it. A written slot (setStackInSlot) takes exactly what it's given; when the last slot is written, as Create
// does when it sets a press down, the press presses everything at once. The rules are a script object; Rhino makes it
// a Java item handler when it's passed to RangedWrapper.
function machineHandler(be, inv, M, J) {
  const whole = new J.InvWrapper(inv)
  const isInput = st => !st.isEmpty() && !!M.inputs[String(st.id)]
  const rules = {
    getSlots: () => SLOTS,
    getStackInSlot: slot => whole.getStackInSlot(slot),
    getSlotLimit: slot => whole.getSlotLimit(slot),
    isItemValid: (slot, st) => slot < IN_SLOTS && isInput(st),
    insertItem: (slot, st, simulate) => (slot < IN_SLOTS && isInput(st) ? whole.insertItem(slot, st, simulate) : st),
    extractItem: (slot, amount, simulate) => (isInput(whole.getStackInSlot(slot)) ? J.EMPTY : whole.extractItem(slot, amount, simulate)),
    setStackInSlot: (slot, st) => {
      whole.setStackInSlot(slot, st.isEmpty() ? st : st.copy())
      if (slot == SLOTS - 1) {
        try { work(be, M, SET_DOWN_MOST) } catch (e) { console.warn('[PotatoPress] pressing on set-down: ' + e) }
      }
    },
  }
  return new J.RangedWrapper(rules, 0, SLOTS)
}

function attachCapabilities() {
  const caps = fasterCapsOn()
  if (caps !== false) {
    // A warning, never an error: KubeJS refuses to start a dedicated server when a startup script has logged any error
    // (the live server wouldn't start without the ModernFix line, 2026-11-21). The machines still work by hand.
    console.warn('[PotatoPress] Hoppers and pipes can\'t reach the Potato Press and Oven: ModernFix\'s ' + FASTER_CAPS +
      (caps ? ' is on' : ' may be on') + '. Add "' + FASTER_CAPS + '=false" to config/modernfix-mixins.properties and restart. ' +
      'They still work by hand.')
    return false
  }
  let ForgeCaps = null, LazyOptional = null, J = null, CAP_ID = null
  try {
    ForgeCaps = Java.loadClass('net.minecraftforge.common.capabilities.ForgeCapabilities')
    LazyOptional = Java.loadClass('net.minecraftforge.common.util.LazyOptional')
    J = {
      InvWrapper: Java.loadClass('net.minecraftforge.items.wrapper.InvWrapper'),
      RangedWrapper: Java.loadClass('net.minecraftforge.items.wrapper.RangedWrapper'),
      EMPTY: Java.loadClass('net.minecraft.world.item.ItemStack').EMPTY,
    }
    CAP_ID = new (Java.loadClass('net.minecraft.resources.ResourceLocation'))('kubejs', 'potato_machine_items')
  } catch (e) {
    // A warning, never an error (an error would stop the server starting): the machines still work by hand.
    console.warn('[PotatoPress] Hoppers and pipes can\'t reach the Potato Press and Oven: ' + e)
    return false
  }
  ForgeEvents.onGenericEvent('net.minecraftforge.event.AttachCapabilitiesEvent', 'net.minecraft.world.level.block.entity.BlockEntity', event => {
    const be = event.getObject()
    let id = ''
    try { id = String(be.getBlockState().getBlock().id) } catch (e) { return }
    if (id.indexOf('kubejs:') != 0 || !MACHINES[id.substring(7)]) return
    const M = MACHINES[id.substring(7)]
    // One handler per block, made when first asked for (the inventory doesn't exist yet when this event fires), the
    // same from every face, and let go of when the block is removed.
    let lazy = null
    event.addCapability(CAP_ID, (cap, side) => {
      if (!ForgeCaps.ITEM_HANDLER.equals(cap)) return LazyOptional.empty()
      if (!lazy) {
        let inv = be.inventory
        if (!inv) return LazyOptional.empty()
        let handler = machineHandler(be, inv, M, J)
        lazy = LazyOptional.of(() => handler)
      }
      return lazy
    })
    event.addListener(() => { if (lazy) lazy.invalidate() })
  })
  console.info('[PotatoPress] Hoppers and pipes can reach the Potato Press and Oven')
  return true
}
if (!Platform.isClientEnvironment()) attachCapabilities()

})()
