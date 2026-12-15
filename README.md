# Twinlight — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/NathaniaQuentin/twinlight-spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/NathaniaQuentin/twinlight-spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Entry for the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Four twin pictures — Harbor Dawn, Garden Tea, Night Market and Snow Cabin —
each pair hiding 7 differences. Click a difference on either picture to mark
it on both; the counter shows how many remain. Wrong clicks cost 5 seconds,
three lantern hints glow near a hidden difference, and finding differences in
a row builds a combo bonus. Every scene is drawn procedurally on canvas and
every sound is synthesized with WebAudio: no assets, no network.

## Play

Serve the `game/` folder with any static server and open `index.html`:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Mouse or touch to click; `H` = hint, `M` = mute, `R` = restart scene.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-game.ts` library from the competition kit.

MIT licensed — see `LICENSE`.
