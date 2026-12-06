# Sakiyomi Perps

Read the market, strike first.

Two samurai face each other in a dojo at dusk. Every 10 seconds there
is one exchange, one swing of the swords. Before it happens, you call
the market: Long if you think SOL goes up, Short if you think SOL goes
down. The real SOL price decides who lands the hit.

Built for the Solana Perps and Prediction Markets hackathon.
Submitted 5 Dec 2026, main track only, no video.

- Play it now: https://maximusdigitals.github.io/sakiyomi/
- Repo: https://github.com/Maximusdigitals/sakiyomi
- Hackathon project page: https://hackathons.solana.com/hackathons/perps-and-prediction-markets/projects/8983155b-c830-4557-85fb-7930e5451ed1

## How to play

It takes 10 seconds to learn and one round to play. No wallet, no
sign-in. A judge opens the link and is fighting within seconds.

1. **Pick a move.** Long means SOL goes up. Short means SOL goes down.
   You can change your pick until the lock.
2. **Pick a stake.** 10, 50 or 100 points. Default is 50. You can
   never stake more than your life.
3. **Wait for the lock.** Picks close in the last 2 seconds of the
   round. The countdown turns amber and pulses.
4. **Watch the exchange.** The real SOL price at the end of the round
   decides it. If you called it right, you land a critical strike.
   If you called it wrong, you miss and he slashes you. If the price
   ends exactly where it started, or you picked nothing, it is a draw
   and nobody takes damage.

Your life bar is your points. You start with 1,000 life. Your opponent
has 500. A correct call deals your full stake as damage to him. A wrong
call costs your full stake from your life. Drain his life to zero and
you win the duel, heal 100 life, and face a fresh opponent. Lose all
your life and you start again at 1,000 with the message "Fresh start,
1,000 points back in your pocket. Go again!"

A flawless duel at stake 50 takes 10 rounds. At stake 100 it takes 5.

## What is live and what is demo

This is stated honestly, because a judge should never have to guess.

| Part | Status |
|---|---|
| SOL price, every 2 seconds | Live. Jupiter lite-api price v3, no key needed. Shown on screen as "SOL $X, Jupiter, 2s ago". |
| Price if Jupiter is down | Live fallback. CoinGecko public price, labelled "Data by CoinGecko API". The round finishes on the fallback and says so. |
| Price if both feeds are down | Demo. Clearly labelled "Demo data, sample prices, not live". The round still plays, the rules never change. |
| Points, stakes and life | Demo only. Points are play money, $1 = 100 points both ways. Every buy-points and cash-out screen says "Demo, no real money moves". No real money moves anywhere, and there is no payment integration of any kind. |

One round, one source: a round locks its price source at the start
and resolves on that same source, so a result can never flip because
the feed changed mid-round. A stale price is always labelled stale,
never shown as fresh.

## The fight

The game is a real duel, not a number changing on a dashboard.

- Over-the-shoulder camera, behind and slightly above your samurai.
  You see his full form from the back, katana in hand, and the enemy
  facing you across the arena.
- Idle motion at rest: breathing, weight shifting, headband ties
  fluttering, katana held ready.
- Skirmish beats through the round: approach, feint, clash, retreat,
  circle, guard. Then the resolve exchange at the end of the round.
- 15 combat variants, 5 per outcome (win, loss, draw), data-driven,
  never repeating immediately.
- Original painted feudal-Japan art (ink wash, torii, pagoda, sakura,
  red sun) mixed with low-poly fighters. Player in Hyperliquid mint
  on deep green. Opponent in Solana purple and green.
- Fullscreen graphics with a floating UI on top: oval Long and Short
  buttons with big vertical kanji, a stake circle, a slim life line,
  and a live price strip with a sparkline.

## Run it locally

```bash
cd samurai-duel
npm install
npm run dev     # then open http://localhost:3000
```

Other commands that work:

```bash
npm run build   # checks everything compiles
npm start       # runs the built version
```

The CoinGecko Demo key in `.env.local` is only for the local
`/api/price` fallback route. It is gitignored and never committed.
Jupiter needs no key. On the live GitHub Pages site there is no
server, so the player's browser fetches Jupiter directly.

## Files to know

| File | What it is |
|---|---|
| `SPEC.md` | Full game spec: rules, numbers, worked examples, price feed, animation list |
| `src/components/DuelScene.tsx` | 3D duel scene (Three.js, procedural geometry only, no downloaded models) |
| `src/components/PaintedScene.tsx` | Painted arena and fighter art |
| `src/components/modern/` | Floating UI: menu, duel controls, move buttons, stake sheet, settings |
| `src/lib/duel.ts` | Round and duel math (pure functions, unit tested) |
| `src/lib/combat-variants.ts` | 15 combat variants plus the skirmish planner |
| `src/lib/price.ts` | Price hook: Jupiter primary, CoinGecko fallback, demo last |
| `src/lib/points.ts` | Demo points math ($1 = 100 points) |
| `src/lib/round-clock.ts` | 10 second round clock, lock at 2 seconds |
| `src/lib/storage.ts` | localStorage saves and round history |
| `DEPLOY-CHECKLIST.md` | How the live site is built and pushed |

## Hackathon

- Event: Solana Perps and Prediction Markets, $51,000 prize pool
- Submitted: 5 Dec 2026, 17:26 WAT. Project ID
  8983155b-c830-4557-85fb-7930e5451ed1
- Track: main track only. Solo team. No video.
- Submissions close: Tue 8 Dec 2026, 22:00 WAT. Judging through 15 Dec 2026.
- Judge contact: voidhyperliquid@gmail.com

## Known limits

- The strike at the end of a round can read as a quick flip rather
  than a smooth swing. The named glitch (fighters teleporting) is
  fixed, and the exchange snap is the next fix round.
- There is no wallet connect. Playing is free and needs no wallet.
  Duel results on Solana devnet and a shared leaderboard are a later
  phase, not this build.
