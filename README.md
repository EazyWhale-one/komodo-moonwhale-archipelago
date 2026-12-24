# Komodo Moonwhale Archipelago

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/EazyWhale-one/komodo-moonwhale-archipelago/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/EazyWhale-one/komodo-moonwhale-archipelago/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open-world lantern quest across a hand-drawn archipelago:
Lantern Village, Mangrove Maze, Sunpetal Savanna, Windmill Hill, Pinewood
Hollow, Snowpeak Shrine, Crystal Lake Isle, Tidepearl Lighthouse, Dune
Ruins and Ember Volcano — eleven named landmarks on one 3600×2600 map.

You are Ranger Kala. The village lanterns are dimming, so Elder Sari sends
you along the gold route drawn on both maps: gather sunpetals, wake the
windmill, mount the rideable **moonwhale** at the dock and glide over any
water (on foot, lakes and seas block you), fetch the Tide Pearl from the
lake shrine, light the lighthouse, recover ember shards from the ruins,
and face the Stone Warden on the volcano before the Festival of Lanterns.

- **World** — biomes with their own trees and weather of light: pinewood,
  mangrove, savanna sunflowers, dunes with cacti, snowpeak, ash volcano
  with lava, a day-cycle wash and fireflies.
- **Route & map** — a dotted gold quest route in the world, a live
  minimap, and a full parchment map (M) with every landmark labelled,
  the quest star, your position and a legend.
- **Task** — a 9-step quest chain with a beacon pillar and off-screen
  arrow, NPCs who explain the world, pinching shadow crabs, a boss with
  a health bar, 24 hidden moon shells that grow your hearts, stamina
  sprinting, and a festival ending you can keep exploring past.
- **Controls** — WASD/arrows move, SHIFT sprint, SPACE/click swing,
  E ride/talk, M map, P pause, R restart, N mute; touch stick + tap on
  mobile. Fully synthesized WebAudio (gamelan plucks, whale hum).
- **Static only** — no network, no external assets; every shape is drawn
  in canvas code (`game/src/render.js`), the world and quest live in
  `game/src/world.js`, input in `game/src/main.js`, sound in
  `game/src/audio.js`.

Play locally:

```sh
node serve.ts   # http://localhost:8080
```

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts` writes the dossier.

Bounty: https://make.fun/bounty/best-open-world-game-20261224-0000
Repo: https://github.com/EazyWhale-one/komodo-moonwhale-archipelago
License: MIT
