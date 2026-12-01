[![Competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/qienzdork/gardening-game-20261201/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/qienzdork/gardening-game-20261201/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

# Sunnypatch Garden

A cozy, original gardening game that runs offline in a desktop browser from
static files. Play one 14-day Spring season: plant seeds in the garden beds,
water them so they grow overnight, and harvest ripe crops for coins.

- **Six original crops** on different schedules — fast Quick Radishes (1 day)
  up to slow Moonmelons (4 days) — and Sunberry, the Season Star, which pays
  double all Spring.
- **Water and soil carry between days**: a watered bed stays damp tomorrow,
  rain waters every bed for free, and a crop only grows on a night its soil
  was moist — so choosing what to plant now vs what the season rewards is a
  real decision.
- **A season calendar** shows all 14 days with the weather forecast, plus a
  seed shop, a harvest basket, and Pip the gardener holding the watering can.
- **Keyboard + mouse**: keys 1–6 pick seeds, W water can, S shovel, N end day,
  M music. All art is drawn on canvas and all sounds are synthesised live
  with WebAudio — no network requests, no copied assets.

Open `game/index.html` in a browser (serve `game/` from any static server)
and play. `main.ts` hands the game in: it copies `game/` and `screenshots/`
to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json`
with `buildDossier` from `vendor/makefun-game.ts`.
