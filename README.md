[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/chengfan440-glitch/last-light-of-gull-rock/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/chengfan440-glitch/last-light-of-gull-rock/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

A point-and-click game, built for the make.fun best-point-and-click-game-20261206-2000 bounty. It runs in a desktop browser from static files with no network request, played with keyboard and mouse.

You are **Wren**, apprentice keeper, on the last night before the lighthouse is automated. Old keeper **Marlow** will not leave until the great lamp burns again. Feed the lamp-room cat, fit the fuse, wind the gear, oil the lamp — and mind what Marlow remembers you doing.

## How to play

- **Click the floor** to walk there. **Click a thing** to walk to it and use it.
- **Hover** anything: the cursor tells you what answers back before you click.
- **Click an inventory slot** to take an object in hand, then click a hotspot to use it on.
- **Talk to Marlow**: he remembers each step you have taken, and his lines change.
- **Read the logbook**: its last entry changes as the night goes on.
- Keys: **1 / 2** pick a reply, **Esc** closes, **M** mutes, **R** plays again.

## The night, in four moves

1. The cat sleeps on the fuse box. Fish is the only key.
2. The fuse box needs a fuse — Marlow keeps a spare in his coat pocket.
3. The winding gear needs the brass crank from the tool chest.
4. The lamp sputters for oil — the can is on the shelf.

## Screenshots

Four real renders of the game's own code, in dossier order:

1. `1-cover.jpg` — the whole game at a glance: the lamp room, Wren and Marlow, three glowing hotspots, Marlow mid-sentence, and two things in Wren's pockets.
2. `2-puzzle.jpg` — mid-puzzle: the cat fed and gone to the sill, the fuse box open.
3. `3-talk.jpg` — a choice: Marlow remembers the cat, and asks what Wren wants next.
4. `4-ending.jpg` — dawn: the lamp burns, and the light is Wren's now.

## Run it

```sh
node serve.ts        # game/ on http://localhost:8080
node test-game.mjs   # 21 headless checks: the full puzzle chain, every dialogue state
node shoot-game.mjs  # takes the four screenshots in Chromium
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the hand-in folder and writes `dossier.json` with the kit's `vendor/makefun-game.ts`. The build is byte-identical when run twice.

---

Entered on [make.fun](https://make.fun/?ref=992jjej4&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards
