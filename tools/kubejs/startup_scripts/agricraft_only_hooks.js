// AgriCraft Only: Forge event hook (see server_scripts/agricraft_only.js and tools/kubejs/AGRICRAFT_ONLY.md).
//
// Why this is a startup script: in KubeJS 6, raw Forge events (ForgeEvents.onEvent) can only be listened to
// from startup scripts, and server scripts have no event for a crop that is about to grow.
//   - BlockEvent$CropGrowEvent$Pre   every crop asks this before it grows a stage. A Mystical Agriculture crop is
//     told no, and its spot is handed to the server script, which turns it into the AgriCraft plant of the same seed
//     a tick later. Nothing in the world is changed here: the crop is in the middle of its growth tick.
// That catches a crop however it got there: planted before this was installed, or set down by a machine no event
// tells of. Growth Accelerators and watering cans go through the same question, so they are caught too.
// Any other crop costs one lookup of its block's name.
// Server only (it does nothing on a player's game). Restart the server after adding or changing this file.

global.agriCraftOnlyHooksInstalled = 1

const AGRICRAFT_ONLY_CROP = /^mysticalagriculture:[a-z0-9_]+_crop$/
const AGRICRAFT_ONLY_QUEUE_MAX = 5000
let agriCraftOnlyRegistry = null, agriCraftOnlyDeny = 'DENY'
try { agriCraftOnlyRegistry = Java.loadClass('net.minecraftforge.registries.ForgeRegistries').BLOCKS } catch (e) { }
try { agriCraftOnlyDeny = Java.loadClass('net.minecraftforge.eventbus.api.Event$Result').DENY } catch (e) { }

function agriCraftOnlyBlockId(state) {
  const block = state.getBlock()
  try { if (agriCraftOnlyRegistry) return String(agriCraftOnlyRegistry.getKey(block)) } catch (e) { }
  const m = String(block).match(/\{([^}]+)\}/)   // "Block{mysticalagriculture:iron_crop}"
  return m ? m[1] : String(block)
}

// KubeJS makes level.dimension the id itself, not a method (calling it throws on the real server). Either form works here.
function agriCraftOnlyDim(level) {
  let d = level.dimension
  if (typeof d == 'function') d = level.dimension()
  if (d != null && typeof d.location == 'function') d = d.location()
  return String(d)
}

if (Platform.isLoaded('agricraft') && Platform.isLoaded('mysticalagriculture')) {
  ForgeEvents.onEvent('net.minecraftforge.event.level.BlockEvent$CropGrowEvent$Pre', event => {
    try {
      let level = event.getLevel()
      if (!level || level.isClientSide()) return
      let id = agriCraftOnlyBlockId(event.getState())
      if (!AGRICRAFT_ONLY_CROP.test(id)) return
      let api = global.AgriCraftOnly
      if (api && api.on && !api.on()) return          // paused with /agrionly off: the crop grows as it used to
      event.setResult(agriCraftOnlyDeny)
      let pos = event.getPos()
      let f = { dim: agriCraftOnlyDim(level), x: Number(pos.getX()), y: Number(pos.getY()), z: Number(pos.getZ()), id: id }
      if (api && api.found) api.found([f])
      else {
        if (!global.agriCraftOnlyQueue) global.agriCraftOnlyQueue = []
        if (global.agriCraftOnlyQueue.length < AGRICRAFT_ONLY_QUEUE_MAX) global.agriCraftOnlyQueue.push(f)
      }
    } catch (e) {
      console.error('[AgriCraftOnly] growth hook: ' + e)
    }
  })
} else {
  console.warn('[AgriCraftOnly] AgriCraft or Mystical Agriculture is not installed: the growth hook is not set.')
}
