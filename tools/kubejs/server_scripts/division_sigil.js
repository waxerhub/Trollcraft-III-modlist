// division_sigil.js: Extra Utilities' Division Sigil, only from a real Wither.
//
// Extra Utilities Reborn drops a Division Sigil when anything dies whose name on screen is "Wither" or "Enderdragon".
// It reads the name, not the kind of mob. So a chicken with a "Wither" name tag gives one, and a sigil, an iron ingot
// and a diamond make an Unstable Ingot with no Wither fought. This script takes that sigil away again unless what
// died was a real Wither (owner decision 2026-12-03; DIVISION_SIGIL.md, research/EXTRA_UTILITIES_TIERS.md).
//
// How: the mod spawns the sigil where the mob died, inside the death itself. This script hears that death and the
// sigil joining the world, in whichever order they come, and pairs them by tick, dimension and position: the
// sigil's spawn is cancelled, or the sigil is removed if it's already there. A real Wither's sigil is never paired.
// It changes nothing else: a real Ender Dragon still drops none (the mod looks for the name "Enderdragon").
(function () {
  const ENABLED = true
  const SIGIL = 'extrautilitiesreborn:devision_sigil'            // the mod's own spelling
  const NAMES = ['Wither', 'Enderdragon']                        // the names the mod drops a sigil for
  const REAL = ['minecraft:wither', 'minecraft:ender_dragon']    // the mobs it means
  const NEAR = 0.05                                              // blocks: the sigil appears exactly where the mob died
  const LOG = true                                               // one line in the server log for each sigil taken

  // This tick's impostor deaths and sigil spawns that haven't found their pair yet.
  const S = { deaths: [], sigils: [], taken: 0 }

  function typeOf(e) {
    let id = null
    try { id = e.getType() } catch (err) { }
    if (id == null) { try { id = e.getEncodeId() } catch (err) { } }
    return id == null ? '' : String(id)
  }
  function levelOf(e) { const l = e.level; return typeof l == 'function' ? e.level() : l }
  function dimOf(e) {
    try {
      let d = levelOf(e).dimension
      if (typeof d == 'function') d = levelOf(e).dimension()
      if (d != null && typeof d.location == 'function') d = d.location()
      return String(d)
    } catch (err) { return '' }
  }
  function pos(e) {
    try { return { x: Number(e.getX()), y: Number(e.getY()), z: Number(e.getZ()) } } catch (err) { }
    return { x: Number(e.x), y: Number(e.y), z: Number(e.z) }
  }
  function tickOf(server) {
    let t = null
    try { t = server.getTickCount() } catch (err) { }
    if (t == null) { try { t = server.tickCount } catch (err) { } }
    return Number(t) || 0
  }
  // The name on screen, read the way the mod reads it.
  function shownName(e) {
    try { return String(e.getDisplayName().getString()) } catch (err) { return '' }
  }
  // Something the mod will drop a sigil for that isn't a Wither or an Ender Dragon.
  function impostor(e) {
    return NAMES.indexOf(shownName(e)) >= 0 && REAL.indexOf(typeOf(e)) < 0
  }
  function isSigil(e) {
    if (typeOf(e) != 'minecraft:item') return false
    try { return String(e.getItem().id) == SIGIL } catch (err) { return false }
  }
  function prune(now) {
    S.deaths = S.deaths.filter(r => r.tick == now)
    S.sigils = S.sigils.filter(r => r.tick == now)
  }
  // A record that found no pair is dropped a tick later, so nothing (a real Wither's sigil, say) is held on to.
  function forgetSoon(server) {
    try { server.scheduleInTicks(1, () => prune(tickOf(server))) } catch (err) { }
  }
  function indexNear(list, dim, at) {
    for (let i = 0; i < list.length; i++) {
      let r = list[i]
      if (r.dim == dim && Math.abs(r.x - at.x) <= NEAR && Math.abs(r.y - at.y) <= NEAR && Math.abs(r.z - at.z) <= NEAR) return i
    }
    return -1
  }
  function note(type, dim, at) {
    S.taken++
    if (LOG) console.info('[DivisionSigil] No sigil for a ' + type + ' named like a Wither, at ' + Math.floor(at.x) + ' ' +
      Math.floor(at.y) + ' ' + Math.floor(at.z) + ' in ' + dim)
  }

  EntityEvents.death(event => {
    if (!ENABLED) return
    const e = event.entity
    if (!e || !impostor(e)) return
    const server = event.server || Utils.server
    const now = tickOf(server), at = pos(e), dim = dimOf(e), type = typeOf(e)
    prune(now)
    // The mod may have heard the death first: its sigil is already in the world.
    const i = indexNear(S.sigils, dim, at)
    if (i < 0) { S.deaths.push({ tick: now, dim: dim, x: at.x, y: at.y, z: at.z, type: type }); forgetSoon(server); return }
    const sigil = S.sigils.splice(i, 1)[0].entity
    try { sigil.discard() } catch (err) { try { sigil.kill() } catch (err2) { console.warn('[DivisionSigil] Could not remove a sigil: ' + err2) } }
    note(type, dim, at)
  })

  EntityEvents.spawned(event => {
    if (!ENABLED) return
    const e = event.entity
    if (!e || !isSigil(e)) return
    const server = event.server || Utils.server
    const now = tickOf(server), at = pos(e), dim = dimOf(e)
    prune(now)
    const i = indexNear(S.deaths, dim, at)
    // No impostor died here yet: remember the sigil, in case the mod heard a death before this script does.
    if (i < 0) { S.sigils.push({ tick: now, dim: dim, x: at.x, y: at.y, z: at.z, entity: e }); forgetSoon(server); return }
    note(S.deaths.splice(i, 1)[0].type, dim, at)
    event.cancel()
  })

  global.DivisionSigil = {
    enabled: ENABLED,
    taken: () => S.taken,                                        // sigils taken since the scripts loaded
    waiting: () => ({ deaths: S.deaths.length, sigils: S.sigils.length }),
  }
})()
