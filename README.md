# Samurai Duel — Feasibility Prototype

Turn-based samurai duel prediction game (Solana Perps and Prediction Markets
hackathon, closes Tue 8 Dec 2026, 22:00 WAT). **Prototype only**: two low-poly
samurai in a Three.js scene, one slash + one hit reaction, on a phone viewport.
No price feed, no rounds, no points logic — the full build comes later.

`SPEC.md` in this directory belongs to the spec author — do not overwrite it.

## Run

```bash
npm install
npm run build
npx next start -p 4315   # then open http://localhost:4315/
```

## What is in the scene

- `src/components/DuelScene.tsx` — Three.js scene, procedural geometry only
  (boxes, cones, cylinders, low-segment spheres). No external models/textures.
- **Camera (Maxwell 11:31 WAT): third-person over-the-shoulder** — behind and
  slightly above the player's samurai, angled down from the top of his head.
  Player seen from the back, full form, katana in hand; enemy faces camera.
- **Arena:** dusk dojo — dark ground, fog, low sun glow, torii-gate silhouette,
  pine silhouettes, mint floor strip (player side) / purple strip (enemy side).
- **Idle loop (always running):** breathing (torso scale/bob), weight shifting
  (side sway), head scan, katana sway, headband-tail flutter.
- **Strike:** player lunges in, katana slash arc with a glowing tip trail +
  swoosh, opponent flinch + knockback + red/white flash, damage number pops.
- **Critical toggle (必殺):** slower slash (slow-mo window), camera shake,
  brighter flash, bigger swoosh.
- **HUD:** feudal-Japan ukiyo-e — paper-textured panels (CSS gradients only),
  ink black, vermillion, gold, kanji seals (侍 / 斬 / 必殺 / 浪人), torii motif.
  No external fonts or images.

## Provisional numbers / colours (UNCONFIRMED — not game-balanced)

- Player life 1000, opponent life 500.
- Normal strike −100, critical strike −200.
- Player colours: Hyperliquid mint `#97FCE3` on deep green `#03211C`
  (provisional — Maxwell has not confirmed them for this game).
- Opponent: Solana purple `#9945FF` / green `#14F195`.
- Name: working title "Samurai Duel" only — Maxwell has not picked a name
  (shortlist pending: Yomi / Sakiyomi / Mikiri).

## Verification (measured, 3 Dec 2026)

`node verify/check.mjs 4315` — **13/13 checks passed** against the production
build served on localhost:4315:

- Build: `npm run build` exit 0, TypeScript clean.
- 390×844: no horizontal overflow (scrollWidth 390), canvas fills viewport,
  STRIKE 166×56, CRITICAL 104×56, RESET 64×56 (all ≥44px).
- Idle motion (sampled live via `window.__duel`): sample A vs B 1.5s apart —
  torsoScaleY 0.979 → 1.0219, katanaRotZ −0.3247 → −0.3002, swayX −0.418 →
  −0.4187. Visibly moving, not a still.
- Slash (mid-swing sample): playerZ 1.3 → 0.45, katanaRotZ −1.0643,
  attacking=true.
- Hit reaction: opponentZ −1.9 → −2.1545, flinch −0.0143, flash 0.34,
  life 500 → 400.
- Critical: flash 0.945 sampled, life 400 → 200.
- No API keys anywhere (no `.env`, no price route, no secrets in `src/`).

## Proof

- `verify/shots/idle.png` — idle, OTS view
- `verify/shots/mid-slash.png` — slash / hit flash + −100 pop
- `verify/shots/hit-reaction.png` — knockback + life 400/500
- `verify/shots/crit-midslash.png`, `verify/shots/crit-after.png` — critical
- `verify/exchange.mp4` — **frame-stitched screenshots at ~9fps (26 frames),
  NOT smooth native video.** Playwright video produces no file on this VM;
  the MP4 is choppy by construction. Never claim otherwise.

## Known issues / notes

- The mid-slash screenshot catches the hit flash (hit lands ~0.58s into a
  1.15s exchange; screenshot latency pushes the capture past it). The slash
  itself is proven by the measured samples, not by that frame alone.
- Tapping the arena also strikes (same as the 斬 button) — deliberate.
- The scene exposes `window.__duel` (positions/flash/attacking) and
  `window.__duelStrike()` for verification; harmless in a prototype, remove
  or gate before submission.
- Three.js 0.187.0 + @types/three 0.187.0 installed (`npm install three`).
- StockSplit (`my-hack/`) and `river-game/` untouched. No GitHub, no push,
  no accounts, no money.
