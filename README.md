# botarena-freight

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/Villy1989/botarena-freight/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/Villy1989/botarena-freight/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)


A deterministic sealed-bid delivery league. Open game/index.html directly in desktop Chrome. No server, dependencies or network needed for play.

![Live duel](screenshots/1-live.png)

## Replay a match

Choose two strategies and an unsigned 32-bit seed, then Apply. Each leg starts with 24 units per bot. The second leg repeats the same 30 orders with reversed priority. The score carries over. Use Replay to scrub both legs. The short FNV-1a log identifier covers names, seed, frames and totals.

## Add a bot

Paste a trusted, pure JavaScript function in Developer and select Add Custom. Code runs in the page with no isolation. Return null to pass or an integer greater than cost and no higher than limit. The frozen object contains size, limit, cost, capacity, score, seed, order and left. Avoid external state, clocks and Math.random. For example:

    s => s.cost + 2 <= s.limit ? s.cost + 2 : null

Export the JSON before closing the page. To import a custom match, first reinstall the same strategy. Import verifies the full simulation. Compare Taktik and Taktik v2 against three common opponents across three seeds. League points are 3/1/0 for wins/draws/losses.

## Run it

Use Node 22.18 or later in the Node 22 series. Run node test.cjs for engine tests and node main.ts to package into /output. Set MAKEFUN_OUTPUT_DIR for another destination. The MIT-licensed dossier library in vendor is from the official make.fun starter kit.
In Arena and Replay, focus the page background. Space toggles playback, arrows step, Shift + arrows skip ten orders and Home/End jump to either end.
