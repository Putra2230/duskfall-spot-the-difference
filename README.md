# duskfall-spot-the-difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Putra2230/duskfall-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Putra2230/duskfall-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**DUSKFALL: the right world is the same place at dusk — spot what the day changed. 24 living scenes, 288 changes, 72 false-dusk traps, 6 modes.**

A spot-the-difference game with a twist: the right picture is not a copy, it is
the same place hours later. Every scene is painted live on canvas — windmill
sails turn, ferris wheels rotate, campfires flicker, owls wake, rain falls,
fireflies rise, elements reflect in harbour water — identically on both sides,
except for authored "changes" the day made, in 11 kinds: vanished, recoloured,
grown, shrunk, shifted, renumbered, tilted, patterned, shadow-stretched,
flipped, or doubled. And beware **false dusk**: three things per scene change
every evening for free (a lamp kindles, a window warms, something wakes) —
clicking those traps costs 8 seconds.

- **24 scenes** — Harbor Dawn to Owlwood Hollow, 16 elements each, 12 authored
  change slots per scene (288 in all) plus 3 decoys (72 traps), seeded layouts,
  parallax hills, weather, water reflections, foreground silhouettes, no image
  assets.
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
