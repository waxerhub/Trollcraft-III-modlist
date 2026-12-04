// Spirit Ban: no boss, Wither or evoker can be held in a Box of Eternal Closure (owner decision, 3 December 2026).
// EvilCraft makes a caught spirit pay again and again. Its Spirit Furnace cooks the spirit into its mob's drops for blood
// (an evoker's: a Totem of Undying every 12 seconds), and its Spirit Reanimator turns it into that mob's spawn egg (a
// Twilight boss's egg is a boss whose kill pays Drops; a Wither's is a nether star without skulls). Both machines are
// open from Tier 2. See tools/kubejs/SPIRIT_BAN.md.
//   - EvilCraft's own blacklist keeps these spirits from appearing (config/evilcraft-common.toml, [mob.vengeance_spirit]
//     entityBlacklist). tools/serverconfig/evilcraft-common.toml names the same mobs as BANNED below.
//   - This script holds the line without that setting too: a banned spirit is stopped as it appears, or as its chunk
//     loads.
//   - A box that already holds one lets it go: in a player's inventory (as it changes, and at login with the ender
//     chest), and in any container a player opens, the Spirit Furnace's included.
//   - Alongside it: the Spirit Reanimator waits for Tier 9 (part2/blood_pool.js), and a Twilight boss from a spawn egg
//     pays no Drops (part2/boss_blood.js).
// KubeJS 6 (Rhino): no template strings; `let` inside nested blocks; event.cancel() last.

(function () {

// ===================== SETTINGS =====================

// Entity ids, as full-match patterns, the way EvilCraft reads its own list (Java's String.matches). Keep in step with
// the entityBlacklist in tools/serverconfig/evilcraft-common.toml (the tests check).
const BANNED = [
  'minecraft:(ender_dragon|wither|warden|evoker)',
  'twilightforest:(naga|lich|minoshroom|hydra|knight_phantom|ur_ghast|alpha_yeti|snow_queen|plateau_boss)',
  'blue_skies:(summoner|alchemist|starlit_crusher|arachnarch)',
  'aether:(slider|valkyrie_queen|sun_spirit)',
  'mowziesmobs:(frostmaw|ferrous_wroughtnaut|umvuthi|sculptor)',
  'iceandfire:(fire_dragon|ice_dragon|lightning_dragon|black_frost_dragon|sea_serpent|cyclops|gorgon|hydra|dread_lich|dread_queen)',
  'alexscaves:(luxtructosaurus|tremorzilla|forsaken|hullbreaker)',
  'alexsmobs:(void_worm|warped_mosco)',
  'botania:doppleganger',
  'ars_nouveau:wilden_boss',
  'deeperdarker:stalker',
  'draconicevolution:draconic_guardian',
]
const BOX = 'evilcraft:box_of_eternal_closure'
const SPIRIT = 'evilcraft:vengeance_spirit'
const LOG_SIZE = 20                  // releases kept for /spiritban
const VOICE = { tag: '[Spirits]', tagColor: 'dark_purple', textColor: 'light_purple' }
const DATA_KEY = 'spirit_ban'

// ===================== STATE =====================

let Serializer = null, EntityTypes = null
try { Serializer = Java.loadClass('net.minecraft.network.chat.Component$Serializer') } catch (e) { }
try { EntityTypes = Java.loadClass('net.minecraft.world.entity.EntityType') } catch (e) { }
let data = null
const PATTERNS = []
BANNED.forEach(s => {
  try { PATTERNS.push(new RegExp('^(?:' + s + ')$')) } catch (e) { console.warn('[SpiritBan] BANNED: "' + s + '" is not a pattern: ' + e) }
})

function db() {
  if (data) return data
  data = { released: 0, stopped: 0, log: [] }
  let raw = ''
  try { raw = String(Utils.server.persistentData.getString(DATA_KEY) || '') } catch (e) { }
  if (raw) {
    try {
      let d = JSON.parse(raw)
      if (d && typeof d.released == 'number') data = d
    } catch (e) {
      console.error('[SpiritBan] Saved data could not be read; a copy is kept')
      try { Utils.server.persistentData.putString(DATA_KEY + '_unreadable_' + Date.now(), raw) } catch (e2) { }
    }
  }
  return data
}
function save() {
  try { Utils.server.persistentData.putString(DATA_KEY, JSON.stringify(db())) } catch (e) { console.error('[SpiritBan] Save failed: ' + e) }
}

// ===================== HELPERS =====================

function comp(parts) {
  const json = JSON.stringify([''].concat(parts))
  if (Serializer) { try { return Serializer.fromJsonLenient(json) } catch (e) { } }
  return Text.of(parts.map(p => (typeof p == 'string' ? p : p.text || p.translate || '')).join(''))
}
function nameOf(p) { try { return String(p.getGameProfile().getName()) } catch (e) { return '?' } }
function stackId(s) { try { return s && !s.isEmpty() ? String(s.id) : '' } catch (e) { return '' } }
function isBanned(type) {
  const t = String(type || '')
  return !!t && PATTERNS.some(r => r.test(t))
}

// An item's data, through KubeJS's `nbt`: Minecraft's own getTag() can't be reached from a script (checked on the test
// server, 3 December 2026).
function dataOf(s) { try { return s.nbt } catch (e) { return null } }
// The mob a box holds ('' for an empty box, a swarm or a player's spirit).
function boxed(s) {
  if (stackId(s) != BOX) return ''
  const t = dataOf(s)
  if (t == null) return ''
  try {
    if (!t.contains('spiritTag')) return ''
    return String(t.getCompound('spiritTag').getString('innerEntity') || '')
  } catch (e) { return '' }
}
// The same box, empty: EvilCraft keeps the spirit under spiritTag (and a player's under playerId and playerName). The
// data is set back whole, in case KubeJS handed over a copy.
function emptied(s) {
  const c = s.copy(), t = dataOf(c)
  if (t == null) return c
  ;['spiritTag', 'playerId', 'playerName'].forEach(k => { try { t.remove(k) } catch (e) { } })
  let left = true
  try { left = !t.isEmpty() } catch (e) { }
  c.setNbt(left ? t : null)
  return c
}

// ===================== LETTING SPIRITS GO =====================

function told(p, mobs, where) {
  if (!mobs.length) return
  const D = db()
  D.released += mobs.length
  mobs.forEach(m => { D.log.unshift({ t: Date.now(), who: nameOf(p), mob: m, where: where }) })
  if (D.log.length > LOG_SIZE) D.log.length = LOG_SIZE
  save()
  console.info('[SpiritBan] Let go of ' + mobs.join(', ') + ' (' + nameOf(p) + ', ' + where + ')')
  // "A spirit slipped out of your Box of Eternal Closure: Snow Queen." Names translated on the player's screen.
  const one = mobs.length == 1
  const parts = [{ text: VOICE.tag + ' ', color: VOICE.tagColor, bold: true },
    { text: (one ? 'A spirit' : 'Spirits') + ' slipped out of your ' + (one ? 'Box' : 'Boxes') + ' of Eternal Closure: ', color: VOICE.textColor }]
  mobs.slice(0, 3).forEach((m, i) => {
    if (i) parts.push({ text: i == mobs.length - 1 ? ' and ' : ', ', color: VOICE.textColor })
    parts.push({ translate: 'entity.' + m.replace(':', '.'), color: VOICE.textColor })
  })
  if (mobs.length > 3) parts.push({ text: ' and ' + (mobs.length - 3) + ' more', color: VOICE.textColor })
  parts.push({ text: '. Bosses, the Wither and evokers can\'t be held on this server.', color: VOICE.textColor })
  try { p.tell(comp(parts)) } catch (e) { }
}
// Empties boxes holding a banned spirit in a container. Returns the mobs let go.
function releaseIn(inv) {
  const out = []
  let size = 0
  try { size = Number(typeof inv.getContainerSize == 'function' ? inv.getContainerSize() : inv.containerSize) } catch (e) { return out }
  for (let i = 0; i < size; i++) {
    let s = null
    try { s = inv.getItem(i) } catch (e) { }
    let mob = boxed(s)
    if (!isBanned(mob)) continue
    try { inv.setItem(i, emptied(s)); out.push(mob) } catch (e) { }
  }
  return out
}
// The same for an open screen's slots (a machine's, a chest's, and the player's own below them).
function releaseInMenu(menu) {
  const out = []
  let slots = null
  try { slots = menu.slots } catch (e) { return out }
  if (!slots) return out
  for (let i = 0; i < slots.size(); i++) {
    let slot = slots.get(i), s = null
    try { s = slot.getItem() } catch (e) { }
    let mob = boxed(s)
    if (!isBanned(mob)) continue
    try { slot.set(emptied(s)); out.push(mob) } catch (e) { }
  }
  try {
    let c = menu.getCarried(), mob = boxed(c)
    if (isBanned(mob)) { menu.setCarried(emptied(c)); out.push(mob) }
  } catch (e) { }
  return out
}
function releasePlayer(p, withEnder) {
  let mobs = releaseIn(p.inventory)
  try {
    let menu = p.containerMenu
    let c = menu ? menu.getCarried() : null, mob = boxed(c)
    if (isBanned(mob)) { menu.setCarried(emptied(c)); mobs.push(mob) }
  } catch (e) { }
  if (withEnder) { try { mobs = mobs.concat(releaseIn(p.enderChestInventory)) } catch (e) { } }
  told(p, mobs, withEnder ? 'login' : 'inventory')
  return mobs
}

// Minecraft hands this event a copy of the changed item: it's only used to notice, then the real inventory is checked.
PlayerEvents.inventoryChanged(event => {
  if (!isBanned(boxed(event.item))) return
  releasePlayer(event.player, false)
})
PlayerEvents.loggedIn(event => {
  try { releasePlayer(event.player, true) } catch (e) { console.error('[SpiritBan] login: ' + e) }
})
PlayerEvents.inventoryOpened(event => {
  let menu = null
  try { menu = event.inventoryContainer } catch (e) { return }
  if (!menu) return
  told(event.player, releaseInMenu(menu), 'a container')
})

// ===================== SPIRITS THAT APPEAR =====================

// The mob a Vengeance Spirit was ('' if it can't be read).
function innerOf(e) {
  try {
    let t = e.getInnerEntityType()
    if (t != null && EntityTypes) return String(EntityTypes.getKey(t))
  } catch (err) { }
  try { return String(e.getNbt().getString('innerEntity') || '') } catch (err) { }
  try { return String(e.nbt.getString('innerEntity') || '') } catch (err) { }
  return ''
}
// A banned mob's spirit never comes into the world: not when its mob dies, and not when its chunk loads.
EntityEvents.spawned(event => {
  const e = event.entity
  let type = ''
  try { type = String(e.getEncodeId() || '') } catch (err) { return }
  if (type != SPIRIT) return
  const inner = innerOf(e)
  if (!isBanned(inner)) return
  db().stopped++
  save()
  console.info('[SpiritBan] Stopped a spirit of ' + inner)
  event.cancel()
})

// ===================== COMMAND =====================

ServerEvents.commandRegistry(event => {
  const Commands = event.commands
  const reply = (ctx, text) => { ctx.source.sendSystemMessage(comp([{ text: VOICE.tag + ' ', color: VOICE.tagColor }, { text: text, color: 'gray' }])); return 1 }
  event.register(Commands.literal('spiritban').requires(src => src.hasPermission(2)).executes(ctx => {
    const D = db()
    reply(ctx, 'No spirit of these can be held in a Box of Eternal Closure: ' + BANNED.join(', ') + '.')
    reply(ctx, D.stopped + ' spirit' + (D.stopped == 1 ? '' : 's') + ' stopped from appearing, ' + D.released + ' let out of boxes.')
    D.log.slice(0, 10).forEach(r => reply(ctx, new Date(r.t).toISOString().slice(0, 16).replace('T', ' ') + ' ' + r.mob + ' (' + r.who + ', ' + r.where + ')'))
    return 1
  }))
})

// ===================== API =====================

global.SpiritBan = {
  banned: BANNED.slice(),
  isBanned: type => isBanned(type),
  boxed: s => boxed(s),
  releaseIn: inv => releaseIn(inv),
  stats: () => JSON.parse(JSON.stringify(db())),
}

})()
