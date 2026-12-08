# The Division Sigil: only from a real Wither

`server_scripts/division_sigil.js` closes a loophole in Extra Utilities Reborn (owner decision, 3 December 2026).

**The loophole.** The mod drops a Division Sigil when anything dies whose name on screen is "Wither" or "Enderdragon". It reads the name, not the kind of mob. So a chicken with a "Wither" name tag drops a sigil, and a sigil, an iron ingot and a diamond make an Unstable Ingot with no Wither fought. (Found while sorting the mod's items into tiers: `research/EXTRA_UTILITIES_TIERS.md`.)

**The fix.** A sigil that drops for anything but a real Wither is taken away as it appears. Nobody is told; the server log gets one line.

## How it works
1. **The mod drops the sigil where the mob died,** inside the death itself.
2. **This script hears the same death, and the sigil joining the world.** Which comes first depends on the order the game calls the two, so the script handles both:
   - the death first: it remembers the spot, and cancels the sigil's spawn a moment later;
   - the sigil first: it remembers the sigil, and removes it when the death arrives.
3. **A pair is the same tick, the same dimension and the same spot** (within 0.05 of a block). Anything unpaired is forgotten a tick later.

**What counts as an impostor:** anything named "Wither" or "Enderdragon" that isn't a `minecraft:wither` or a `minecraft:ender_dragon`. That includes a player with that name.

**What it leaves alone:**
- a real Wither's sigil;
- sigils thrown on the ground, in chests, or dropped by a player who dies;
- every other drop of the impostor (a chicken still drops its feathers);
- the mod's other quirks: a real Ender Dragon still drops no sigil (its name is "Ender Dragon", and the mod looks for "Enderdragon"), and a Wither given another name with a name tag drops none either.

## Settings (top of division_sigil.js)
| Setting | Default | Meaning |
|---|---|---|
| `ENABLED` | true | Switches the script off without removing it |
| `SIGIL` | `extrautilitiesreborn:devision_sigil` | The item (the mod's own spelling) |
| `NAMES` | `Wither`, `Enderdragon` | The names the mod drops a sigil for |
| `REAL` | `minecraft:wither`, `minecraft:ender_dragon` | The mobs whose sigil stays |
| `NEAR` | 0.05 | How close the sigil must be to where the mob died, in blocks |
| `LOG` | true | One `[DivisionSigil]` line in the server log for each sigil taken: what died and where |

It has no commands and saves nothing. `global.DivisionSigil.taken()` is the count since the scripts loaded.

## Install
Copy `division_sigil.js` to `kubejs/server_scripts/` and run `/reload`. It needs no other script, and works in Part I and Part II.

## Test plan (an op)
1. Name a chicken "Wither" with a name tag and kill it: feathers and chicken, no sigil. The server log says "No sigil for a minecraft:chicken named like a Wither, at …".
2. Kill a Wither: a Division Sigil and a nether star.
3. Throw a sigil on the ground and pick it up again: it stays a sigil.

## What couldn't be verified
- **On the test server, by console** (3 December 2026): a chicken named "Wither" and a zombie named "Enderdragon" dropped no sigil when killed, a real Wither dropped one, and a real Wither renamed "Bob" dropped none (the mod's own rule). All kills were by `/kill`.
- **Not tried:** a kill by a player's sword, and a real Ender Dragon. Both go through the same death event.
- **Which of the two orders the real server uses** wasn't looked at. The script tests cover both.
