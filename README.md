# duskfall-spot-the-difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Putra2230/duskfall-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Putra2230/duskfall-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**DUSKFALL: the right world is the same place at dusk — spot what the day changed. 18 living scenes, 144 changes, 4 modes.**

A spot-the-difference game with a twist: the right picture is not a copy, it is
the same place hours later. Every scene is painted live on canvas — ferris
wheels turn, campfires flicker, gulls flap, lamps glow as the light goes —
identically on both sides, except for a handful of authored "changes" the day
made: a cat that went home, a sign that renumbered, a boat that grew. Click a
change on either side; wrong clicks cost 5 seconds.

- **18 scenes** — Harbor Dawn, Market Street, Forest Camp, Lighthouse Point,
  Train Station, Rooftop Garden, Beach Umbrellas, Snow Cabin, Desert Oasis,
  City Park, Farmyard, Fishing Pier, Mountain Lake, Night Fair, Vineyard
  Rows, Canal Boats, Observatory Hill, Bakery Lane — each with 8 authored
  change slots (144 in all), drawn from shared painting primitives, no image
  assets.
- **4 modes** — Story Trail (18 scenes in order, star ratings), Time Trial
  (90 seconds, clear scene after scene), Dusk Drift (every 20 seconds an
  unfound change moves house), and Zen Dusk (no clock, no penalties).
- **3 difficulties** — 5 / 6 / 8 changes per round, hints that name what the
  day did, streak scoring, synthesized sound effects, keyboard shortcuts
  (H hint, M mute, Esc menu).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes dossier.json
node test/logic.test.mjs                              # logic + scene-data tests
```

To play, serve `game/` with any static HTTP server and open `game/index.html`
in desktop Chrome. No network requests, no build step, no dependencies.

---

<sub>Entered on [make.fun](https://make.fun/?ref=y42a41xa&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
