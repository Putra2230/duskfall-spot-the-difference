# duskfall-spot-the-difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Putra2230/duskfall-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Putra2230/duskfall-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**DUSKFALL: the right world is the same city at dusk — spot what the day changed. 4 chapters, 24 crowded districts, 288 changes, 72 false-dusk traps, 4 boss keepers, 6 modes.**

A spot-the-difference campaign with a twist: the right picture is not a copy,
it is the same city hours later. Mira, the last lamplighter, walks 24 crowded
districts by day and again at dusk. Every panel is a dense layered cityscape
painted live on canvas — **649–819 city objects per panel** (17,651 across the
24 districts): far skyline with antennas and water tanks, mid buildings with
hundreds of windows, lit shop signs (CAFÉ, RAMEN, CINEMA…), AC units, awnings,
overhead wires, street lamps, taxis and cars on two lanes, market stalls,
trees, birds, clouds, and a 28-person crowd walking the pavement — identically
on both sides, except for authored "changes" the day made, in 11 kinds:
vanished, recoloured, grown, shrunk, shifted, renumbered, tilted, patterned,
shadow-stretched, flipped, or doubled. And beware **false dusk**: three things
per district change every evening for free (a lamp kindles, a window warms,
something wakes) — clicking those traps costs 8 seconds.

- **Campaign** — 4 chapters (The Waking Harbor, Streets of Small Hours, The
  Festival Quarter, Where the Owls Clock In), story panel + chapter map,
  districts unlock in order with stars and lifetime stats saved, and a written
  ending when the last keeper falls.
- **4 boss keepers** — the last district of each chapter (Harbor Warden,
  Stationmaster, Fairground Queen, Owlwood Keeper): all 12 changes, a 150s
  clock, one hint, decoy traps cost 12s, and at half found the boss enters
  phase 2 and the clock drains 1.5× as fast.
- **24 city districts** — Harbor Dawn to Owlwood Hollow, each a seeded dense
  cityscape (649+ objects a panel) hiding 16 authored elements, 12 change
  slots (288 in all) plus 3 decoys (72 traps), weather, water reflections,
  parallax layers, no image assets.
- **6 modes** — Story Trail (places unlock in order, stars + lifetime stats
  saved), Time Trial (90s), Dusk Drift (a change moves every 20s), Chain Dusk
  (find the next in 8s to stack a ×5 combo), Eclipse (dusk deepens to night;
  your light pool follows the mouse), Zen Dusk (no clock, no penalties).
- **4 difficulties** — 6 / 8 / 10 / 12 changes; hints name the change kind and
  quadrant and cost more each time; a 2.2× split lens (Z) magnifies day|dusk
  together; streak + chain scoring; synthesized sound; keys H/Z/M/Esc/Enter.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes dossier.json
node test/logic.test.mjs                              # logic + scene-data tests
```

To play, serve `game/` with any static HTTP server and open `game/index.html`
in desktop Chrome. No network requests, no build step, no dependencies.

---

<sub>Entered on [make.fun](https://make.fun/?ref=y42a41xa&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
