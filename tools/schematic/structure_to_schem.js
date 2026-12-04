// Turns a vanilla structure file (.nbt: a structure block's or Create's schematic) into a Sponge schematic (.schem,
// version 2), which WorldEdit 7.2 (in the pack) loads with //schem load and pastes with //paste.
//
// Usage: node structure_to_schem.js <input.nbt> <output.schem> [--data-version N] [--replace "old=new" ...]
//
// - Blocks, block entities (with their data, exactly) and entities (with positions made relative) are copied.
//   Positions with no block in the structure become air. A structure void becomes air too.
// - --data-version N: the Minecraft version the data is written for (1.20.1 is 3465). From a 1.20.5+ file (3837 up)
//   to an older version, item stacks inside block entities and entities are written the old way ("Count" as a byte;
//   item components can't be carried back, so they're dropped with a warning). Without it, the file's own version
//   is kept.
// - --replace "mod:block=other:block[prop={prop}]": a block the target game doesn't have, swapped for another. {name}
//   in the new state is filled from the old block's property of that name. The old block's block-entity data is
//   dropped. Repeat for more blocks.
// - Multiple palettes (vanilla structures like shipwrecks): the first is used.
// Only reads the input; writes only the output file. Needs Node, nothing else.
const fs = require('fs')
const path = require('path')
const { readTyped, write, T } = require('./nbt.js')

const args = process.argv.slice(2)
const files = [], replace = {}
let dataVersion = null
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--data-version') dataVersion = Number(args[++i])
  else if (args[i] === '--replace') {
    const r = String(args[++i]), eq = r.indexOf('=')
    if (eq < 1) throw new Error('--replace wants "old=new", got ' + r)
    replace[r.slice(0, eq)] = r.slice(eq + 1)
  } else files.push(args[i])
}
const [input, output] = files
if (!input || !output) {
  console.error('usage: node structure_to_schem.js <input.nbt> <output.schem> [--data-version N] [--replace "old=new" ...]')
  process.exit(1)
}

const root = readTyped(fs.readFileSync(input)).value.v
if (!root.size || !root.blocks) throw new Error(input + ' is not a structure file (no size or blocks)')
const [W, H, L] = root.size.v.map(n => n.v)
const srcVersion = root.DataVersion ? root.DataVersion.v : null
const outVersion = dataVersion || srcVersion
if (!outVersion) throw new Error('the file has no DataVersion; give one with --data-version')
const COMPONENTS_FROM = 3837                       // 1.20.5: item stacks became { id, count, components }
const downgradeItems = srcVersion != null && srcVersion >= COMPONENTS_FROM && outVersion < COMPONENTS_FROM
let palette = root.palette ? root.palette.v : null
if (!palette && root.palettes) {
  palette = root.palettes.v[0].v
  if (root.palettes.v.length > 1) console.warn('Note: ' + root.palettes.v.length + ' palettes; the first is used')
}

// A palette entry -> "mod:block[a=b,c=d]", with replacements applied.
const stateText = p => {
  const props = p.v.Properties ? p.v.Properties.v : {}
  const name = p.v.Name.v
  if (replace[name] != null) return { text: replace[name].replace(/\{([a-z_0-9]+)\}/g, (m, k) => props[k] ? props[k].v : m), replaced: name }
  const keys = Object.keys(props)
  return { text: name + (keys.length ? '[' + keys.map(k => k + '=' + props[k].v).join(',') + ']' : '') }
}
const states = palette.map(stateText)
states.forEach(s => { if (/\{[a-z_0-9]+\}/.test(s.text)) throw new Error('a --replace placeholder has no matching property: ' + s.text) })

// 1.20.5+ item stacks ({ id, count, components }) written the 1.20.1 way ({ id, Count: byte }).
const dropped = {}
function oldItems(x) {
  if (!x || typeof x !== 'object') return x
  if (x.t === 'list') return T.list(x.et, x.v.map(oldItems))
  if (x.t !== 'compound') return x
  const o = {}
  Object.keys(x.v).forEach(k => { o[k] = oldItems(x.v[k]) })
  if (o.id && o.id.t === 'string' && o.count && !o.Count) {
    o.Count = T.byte(Math.max(-128, Math.min(127, Number(o.count.v))))
    delete o.count
    if (o.components) { dropped[o.id.v] = (dropped[o.id.v] || 0) + 1; delete o.components }
  }
  return T.compound(o)
}
const fixData = x => (downgradeItems ? oldItems(x) : x)

// The blocks: Sponge's palette (air first, for the positions the structure leaves empty) and one index a position.
const pal = { 'minecraft:air': 0 }
const indexOf = text => (pal[text] != null ? pal[text] : (pal[text] = Object.keys(pal).length))
const data = new Array(W * H * L).fill(0)
const blockEntities = []
const swapped = {}
root.blocks.v.forEach(b => {
  const [x, y, z] = b.v.pos.v.map(n => n.v)
  const st = states[b.v.state.v]
  const text = /^minecraft:structure_void(\[|$)/.test(st.text) ? 'minecraft:air' : st.text
  if (st.replaced) {
    const sw = swapped[st.replaced] = swapped[st.replaced] || { n: 0, to: [] }
    sw.n++
    if (sw.to.indexOf(text) < 0) sw.to.push(text)
  }
  data[(y * L + z) * W + x] = indexOf(text)
  if (!b.v.nbt || st.replaced) return
  const nbt = Object.assign({}, fixData(b.v.nbt).v)
  const id = nbt.id ? nbt.id.v : null
  if (!id) return console.warn('Note: block data at ' + [x, y, z] + ' has no id, so it is left out')
  ;['id', 'x', 'y', 'z'].forEach(k => delete nbt[k])
  blockEntities.push(T.compound(Object.assign({ Pos: T.intArray([x, y, z]), Id: T.string(id) }, nbt)))
})

// Varints, as Sponge keeps block indexes.
const bytes = []
data.forEach(v => {
  while (v & ~0x7f) { bytes.push((v & 0x7f) | 0x80); v >>>= 7 }
  bytes.push(v)
})

// Entities: Sponge wants the position relative to the schematic's corner, which the structure keeps as "pos".
const entities = (root.entities ? root.entities.v : []).map(e => {
  const nbt = Object.assign({}, fixData(e.v.nbt).v)
  const id = nbt.id.v
  ;['id', 'Pos', 'UUID', 'UUIDMost', 'UUIDLeast'].forEach(k => delete nbt[k])
  return T.compound(Object.assign({ Pos: T.list('double', e.v.pos.v.map(n => T.double(n.v))), Id: T.string(id) }, nbt))
})

const paletteTag = {}
Object.keys(pal).forEach(k => { paletteTag[k] = T.int(pal[k]) })
fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true })
fs.writeFileSync(output, write('Schematic', T.compound({
  Version: T.int(2),
  DataVersion: T.int(outVersion),
  Width: T.short(W), Height: T.short(H), Length: T.short(L),
  Offset: T.intArray([0, 0, 0]),
  PaletteMax: T.int(Object.keys(pal).length),
  Palette: T.compound(paletteTag),
  BlockData: T.byteArray(bytes.map(b => (b > 127 ? b - 256 : b))),
  BlockEntities: T.list('compound', blockEntities),
  Entities: T.list('compound', entities),
  Metadata: T.compound({ Name: T.string(path.basename(input).replace(/\.nbt$/i, '')) }),
})))

console.log('Wrote ' + output + ': ' + W + ' x ' + H + ' x ' + L + ', ' + root.blocks.v.length + ' blocks, ' + Object.keys(pal).length +
  ' block states, ' + blockEntities.length + ' block entities, ' + entities.length + ' entities, data version ' + outVersion +
  (srcVersion !== outVersion ? ' (the file said ' + srcVersion + ')' : ''))
Object.keys(swapped).forEach(k => console.log('Replaced ' + swapped[k].n + ' x ' + k + ' with ' + swapped[k].to.join(', ') + ' (its block data is left out)'))
if (downgradeItems) console.log('Item stacks written the pre-1.20.5 way')
Object.keys(dropped).forEach(k => console.warn('Note: item components dropped from ' + dropped[k] + ' x ' + k))
