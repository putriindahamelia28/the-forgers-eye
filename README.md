# the-forgers-eye

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/putriindahamelia28/the-forgers-eye/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/putriindahamelia28/the-forgers-eye/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

The Forger's Eye — you are the museum authenticator. Every level is a pair of
procedurally painted pictures, original beside suspect, and the forger has
changed 5 to 12 details: vanished lanterns, shifted boats, recolored awnings,
a clock telling the wrong hour. Click every detail the forger changed.
Twelve-painting gallery campaign across six scenes (night market, harbour,
mountain village, city park, rainy street, desert oasis), Auction Rush timed
mode, Zen restoration room, a daily painting, two-stage magnifier hints, a
2x zoom lens on both panels at once, keyboard crosshair, authenticity meter,
stars and an appraisal verdict. No assets, no network: every painting is
drawn by code from its seed.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand-in (writes game/, screenshots/ and dossier.json):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=th2a97eh&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
