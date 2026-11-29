// Harsh Skies: Forge damage hook (see server_scripts/part2/harsh_skies.js and tools/kubejs/HARSH_SKIES.md).
//
// Why this is a startup script: a toughened Blue Skies monster's ordinary melee hit uses its attack damage, which the
// server script raises, but its other attacks don't: a Venom Spider's spit (a fixed 3 damage), other projectiles and
// special attacks. KubeJS's EntityEvents.hurt can't change how much damage a hit does, and in KubeJS 6 raw Forge events
// (ForgeEvents.onEvent) can only be listened to from startup scripts.
//   - LivingHurtEvent   the damage before armour: global.HarshSkies.hurtAmount says what it becomes (or null).
//
// The hook only passes the event to global.HarshSkies, which server_scripts/part2/harsh_skies.js defines, so the logic
// stays reloadable. Without the server script it does nothing. It never logs an error at start (KubeJS would refuse to
// start the server).
// Restart the server after adding or changing this file (/reload doesn't reload startup scripts).

global.harshSkiesHooksInstalled = 1

ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingHurtEvent', event => {
  const H = global.HarshSkies
  if (!H || !H.hurtAmount) return
  try {
    let n = H.hurtAmount(event.getEntity(), event.getSource(), event.getAmount())
    if (n != null) event.setAmount(n)
  } catch (e) {
    console.warn('[HarshSkies] Hurt hook: ' + e)
  }
})
