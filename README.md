# Verdant Acres

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zzzhai0829-wq/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zzzhai0829-wq/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A little garden game that runs offline in a desktop browser from static
files: walk Pip the gardener between twelve beds, plant seeds, water
them, and harvest before the season turns. Radishes are quick, carrots
are steady, tomatoes love the summer sun, and pumpkins pay big in
autumn — plant what the season loves.

## How to play

- **Move:** `←` `→` `↑` `↓` or `W` `A` `S` `D`, or click a bed to walk to it.
- **Plant:** press `1`-`4` to plant the selected seed on the bed Pip stands on.
- **Water:** `Space` waters the bed. Watered crops grow when the day ends.
- **Harvest:** `E` picks a mature crop and sells it for coins.
- **Buy seed:** `B` buys one seed of the selected type.
- A crop left dry for two days wilts — water it and it comes back.
- Each season favours one crop: it matures a day sooner and sells for
  half again as much. Spring loves radishes, summer loves tomatoes,
  autumn loves pumpkins.
- Nine days make a season. When the ninth day ends, the season is over
  and the final score is tallied. `R` plants a new season, `P` pauses,
  `M` mutes.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand it in (writes `game/`, `screenshots/` and `dossier.json` to `/output`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — the page, one canvas, no network requests.
- `game/src/config.js` — every tuning number: crops, seasons, prices, day length.
- `game/src/random.js` — seeded random (mulberry32) for reproducible scenes.
- `game/src/audio.js` — synthesized WebAudio sound, no audio files.
- `game/src/input.js` — keyboard and mouse.
- `game/src/world.js` — the rules, pure data, no DOM.
- `game/src/render.js` — all art, drawn by hand on canvas.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=...&seed=1`).
- `game/src/main.js` — frame loop, screens, test hook.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

Made for the make.fun best gardening game bounty
(`best-gardening-game-20261201-2200`). Original art, sounds and names.
