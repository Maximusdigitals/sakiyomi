# Sakiyomi Perps — Deploy Checklist (GitHub Pages)

**PUSHED LIVE 5 Dec 2026 (~12:40 WAT) per Maxwell's "Fix the 2 small
ones, then push" call (12:19 WAT).** Duel redesign build
`5VVZ0tiIjTo62tORecOp2` is now live at
https://maximusdigitals.github.io/sakiyomi/ — main
`8c471b88aa8774bd64f3595ead48438dcc8095b2` (54 text paths, JPGs
stripped at push time), gh-pages
`c6f5828582bda615d4947dd27c908f42b92ebe56` (25 text paths, JPGs
stripped at push time) — sync record now 10 entries. The 2 fixes:
(1) MoveButtons.tsx header comment corrected (140px / 84px taller,
was stale 168px / 112px); (2) PICKED chip top -9px → -6px, clearance
now 3.3px PICKED / 3.2px LOCKED (was 0.3px), measured live + seen in
stills. Re-verified from scratch before pushing: build exit 0, tsc
clean, duel 112/112, skirmish 272/272, export 11/11, motion fluid /
OS Reduce + fluid still moves / in-app reduced frozen, 16 playable
rounds life math exact, stake-100 end to end, menu unchanged. JPGs
9/9 byte-identical on both branches before the push (zero uploads).
Evidence: `verify/duel-redesign-fix/` (fix-probe, fix-probe2,
fix-probe3, fix-motion, fix-video, v-motion-round.mp4).
**The exchange snaps (spinY π, stepX 0.441, crouch, blockKatanaRotZ,
absorbAmt/pushAmt sawtooth) are STILL in this live build as known
bugs** — open for a later fix round, not fixed here.

**Status: PHASE 7 FIX BUILD IS THE ONE TO PUSH (deploy-ready, NOT
PUSHED); PHASE 8 GATE FAILED — DO NOT PUSH build
`hz1x6XpI9I9QTG2zHzprY`.** Prepared 3 Dec 2026 (~17:00 WAT);
updated 3 Dec 2026 (~18:40 WAT) for the final Phase B build; **updated
3 Dec 2026 (~21:30 WAT) for the Phase 5 painted build — this is now the
build to push** (build id `SLSIu_A5Byz6H9G1NNHd8`, supersedes Phase B's
`7prx_x6RE4ZFQSSdmUPr6`). **Updated 4 Dec 2026 (~19:30 WAT) for the
Phase 7 FIX build — THIS is now the build to push** (build id
`IqeCG7nREyjTxT2VQkfvx`, supersedes Phase 7's `nlArmzLRpwEqKa-MnOefH`).
**Updated 5 Dec 2026 (~06:45 WAT) for PHASE 8 — GATE FAILED, DO NOT
PUSH.** A Phase 8 export was built and verified (build id
`hz1x6XpI9I9QTG2zHzprY`, `out/` 34 files, 2.3 MB, export checks 11/11),
but the independent verifier found the fight teleports at every burst
end (defender +0.77 forward and blade snapping 1.90 rad to READY at
strike→recover) and the `stagger` beat never fires (0/200 plans). **The
live build stays the Phase 7 FIX build (`IqeCG7nREyjTxT2VQkfvx`) until
the Phase 8 defects are fixed and re-verified.** Do not push build
`hz1x6XpI9I9QTG2zHzprY`.
**Updated 5 Dec 2026 (~07:35 WAT) for PHASE 8 FIX — GATE FAILED, DO NOT
PUSH.** The fix build was re-verified from scratch (build id
`5rO6VzgNxAVOg4oSiHH_b`, `out/` 34 files, 2.3 MB, export checks 11/11).
**THE NAMED GLITCH IS FIXED:** the defender no longer teleports at
burst ends — pure-function boundaries 0.0000 (fresh seeds 1001–1300,
2,208 pairs; suite 272/272 incl. the new both-fighters assertions),
live residuals worst z 0.0001, player blade 0.0074, ENEMY blade 0.0058
(instrumented live run, 6 rounds, 43 boundaries, 0 lock snaps); and
`stagger` now fires live (round 11 of the first live pass, 37/200
plans, 38/300 fresh seeds). **BUT THE FIGHT STILL SNAPS AT THE STRIKE
LANDING (the exchange):** spinY jumps π (3.142 rad, whole-body 180°
flip, caught live on win-diagonal: 2.011 → 0.000 across one rendered
frame), stepX jumps 0.441 (sidestep variants), crouch pops 0.080–0.180
at every exchange beat boundary in ALL variants, blockKatanaRotZ
0.052–0.098 at defend→struggle / struggle→resolve, absorbAmt 0.502 and
pushAmt ~1.0 sawtooth at defend→struggle — the same one-frame-snap
class as the fixed glitch, at the most-watched moment (the hit).
**The live build stays the Phase 7 FIX build
(`IqeCG7nREyjTxT2VQkfvx`) until the exchange handoffs are fixed and
re-verified.** Do not push build `5rO6VzgNxAVOg4oSiHH_b`.
**PUSHED LIVE 5 Dec 2026 (~07:52 WAT) per Maxwell's explicit push-as-is
call (07:49 WAT), overriding the DO NOT PUSH line above.** Build
`5rO6VzgNxAVOg4oSiHH_b` is now live at
https://maximusdigitals.github.io/sakiyomi/ — main
`43e74e37bbd45ee0480cb5fca41b6d116177ab83`, gh-pages
`6423fe4c4def590333d741e48908b842a97535b2` (sync record now 8 entries).
Curl verification after redeploy: entry/favicon/pfp/chunk/block 200,
guard 404, /api/price 404, live HTML = new build id, old id absent.
**The exchange snaps (spinY π, stepX 0.441, crouch, blockKatanaRotZ,
absorbAmt/pushAmt sawtooth) are IN this live build as known bugs** —
open for a later fix round, not fixed here.
Full evidence: `verify/phase8-fix/` (scripts `live8.mjs`, `live8b.mjs`,
`live-instr.mjs`, `live-spin.mjs`, `audit-boundary.cjs`,
`analyze-live.cjs`, `analyze-instr.cjs`; MP4s `p8f-motion-rounds.mp4`,
`p8f-motion-rounds2.mp4`, `p8f-spin-hunt.mp4`).
The `sakiyomi` repo **exists and is EMPTY** — created by Maxwell 3 Dec 2026
17:56 WAT (public, under `Maximusdigitals`, id 1482429614); re-confirmed
empty 18:40 WAT (`list_commits` → 409 "Git Repository is empty", 0 stars /
0 forks / 0 issues). Do **not** push, do **not** submit until the push
coordinator runs. No accounts, no paid services, no Vercel.

**Live target:** `https://maximusdigitals.github.io/sakiyomi/`
**Hackathon:** Solana Perps and Prediction Markets — submissions close
**Tue 8 Dec 2026, 22:00 WAT**. Do not push changes after the deadline until
results are out, same rule as StockSplit.

**Update 5 Dec 2026 (~06:45 WAT) — PHASE 8 FIGHT CHOREOGRAPHY, INDEPENDENT VERIFICATION (deploy-prep pass). GATE: FAIL — DO NOT PUSH build `hz1x6XpI9I9QTG2zHzprY`. The Phase 7 FIX build (`IqeCG7nREyjTxT2VQkfvx`) stays live.** The build worker's rewrite (combat-variants.ts 999 → 1,737 lines, DuelScene.tsx 1,947 → 2,023 lines, skirmish suite 150 → 320 lines) was re-verified from scratch by an independent verifier (evidence in `verify/phase8/`, scripts `motion8.mjs`, `motion8b.mjs`, `motion8c.mjs`, boundary scripts in `/tmp`, export logs):
- **FAIL 1 — Defender teleports at every burst end (strike→recover).** Pure-function boundary check over 200 seeded plans: worst |Δz| **0.770** at strike→recover, **280 boundaries** with |Δz| > 0.05 (274 strike→recover, 6 strike→clash); worst blade jump **1.90 rad** (reactor blade block pose 1.35 → READY −0.55 in one frame). Confirmed LIVE in the frame-accurate traces: enemy z −0.61 → +0.16 (Δ0.77) and player z 1.14 → 0.37 (Δ0.77) at strike→recover in 5 of 6 sampled rounds. Cause: `skirmishPose` recover gives BOTH fighters the attacker's 0.77 lunge transient (`oZ = startTransient`), and `otherKeys("recover")` restarts the defender's blade from READY instead of from the block pose he ended the strike in. The suite's "no snap" checks only ever compare the ATTACKER's blade, so this passed 179/179 while the defender snapped. This is the exact defect Phase 8 was ordered to remove ("never snap back to READY"), now present at ~1.25 burst ends per round.
- **FAIL 2 — `stagger` beat never fires (0/200 plans).** `maaiLegalTypes` never lists `stagger` in any band (toma / issoku-itto / chika-ma), and no burst kind includes it, so the guard-broken hit reaction the spec requires never plays live. The suite's "stagger follows a strike only" check is vacuous (no stagger beats exist to violate it); only the pure stance delta (−0.25) is tested.
- **What passed (verified live, not on trust).** Build exit 0, `tsc --noEmit` clean, duel math **112/112**, skirmish **179/179** (re-run). Wind-up:strike ratio ≥2.5× on all 15 variants (thrust 800/320 = 2.50 exactly); exchange totals **3320–4350 ms** (worker claimed 3350–4350; min is 3320, still under the 4400 cap); spin capped at PI; `guard` as a beat type 0 occurrences (renamed `kamae`); em dash 0 outside comments (431 total, all in comments); secrets 0, 0 `NEXT_PUBLIC_*`, 0 real `window.__duel` hooks; arcs untouched (sector 0.86–1.05, 0.3/0.12/0.06); no glass; pre-glass backup files byte-identical (only `package.json` differs, by the pre-existing `glisse` dep, not Phase 8); only `combat-variants.ts`, `DuelScene.tsx`, `skirmish.test.cjs`, `tsconfig.json` changed (tsconfig `"verify"` exclusion is safe).
- **Motion sampled live (6 rounds, 390×844, SwiftShader ~3 fps).** Wind-up tame measured 0.97–1.00 with the blade still at READY (anticipation proven); staircase steps visible live (approach player z −0.16, flat, flat, −0.16, flat); exchange lunge curve charge 0.10 → strike → defend 1.01 → struggle gain +0.07–0.14 → resolve 0.00; tempo differs (patient 7.15 beats / 1403 ms mean vs explosive 9.65 / 1044 ms, all three templates seen live); maai breathes toma → issoku-itto every round (chika-ma in 17/200 plans, never reached live); OS Reduce Motion + fluid does NOT freeze (blend 1.00, fighters move, petals fall); in-app reduced damps to stillness (blend 0.00, ranges 0). Playable loop: WIN (win-diagonal, history +50, life 1000 / him 450), LOSS ×3, DRAW (no-move) all seen live on Jupiter (SOL $57.35–57.50); pause freezes the clock (code shifts `roundStartRef` forward; live timer 10s after resume); economy demo label honest ("Demo. No real money moves", mock wallet $10.00); 390px zero overflow, 0 tap targets under 44px on menu and duel.
- **Minor (not gate-blocking, record for the fix pass).** Exchange charge→strike lunge snaps −0.10 (new in Phase 8: the charge half-step vanishes at the strike); strike→defend −0.10 (pre-existing Phase 6); struggle→resolve lunge drops by the bind gain + oscillation (up to ~0.15); skirmish clash beat is rare (12/200 plans, 0/6 live rounds); strike→clash teleports the attacker −0.77 (6/200 plans); return angular speed only ~1.26× slower than the strike (duration rule 1.5× is met: resolve 800 ms vs strike 450 ms). Phone smoothness could not be proven on this VM (SwiftShader ~3 fps dominates; Phase 8 adds only arithmetic + 4 static sandal draw calls, no new loop or per-frame allocation).
- **Export (this pass):** `rm -rf out`, `GITHUB_PAGES=true` build exit 0, `out/` 34 files, 2.3 MB, build id **`hz1x6XpI9I9QTG2zHzprY`** (old id absent from served `index.html`); api route restored sha256-verified (`0f4ab44670c84eba69d01b38b393e1538af7501f845eb5e9689a1f6a253dcb84`, unchanged); normal server build re-run afterwards, exit 0 (server build id `tHxqwnHEjYbeFcwPDCyBs`); export verification **11/11 PASS** (menu renders, no failed local assets, `/api/price` 404 as designed, client-direct Jupiter live SOL $57.49, duel runs with live price). **Manifests regenerated from scratch, JPGs stripped** (push-files rejects JPEGs): main 54 paths, gh-pages 25 paths, NUL-delimited ending in NUL, all exist, 0 duplicates, 0 guard; full with-JPGs references saved as `sakiyomi-manifest.with-jpgs.txt` (62 paths) and `sakiyomi-gh-pages-manifest.with-jpgs.txt` (34 paths); the 8 painted JPGs + `void-pfp.jpg` are already on both branches from earlier pushes and go via web UI if ever needed (unchanged rule). **DO NOT PUSH this build until FAIL 1 + FAIL 2 are fixed and re-verified.**
- **Fix list for the build worker.** (1) Recover: the reactor's transient must start at 0, not `startTransient` (only the attacker unwinds his lunge); `otherKeys("recover")` must start from the block pose the defender ended the strike in and return to READY over the beat. Same treatment for `otherKeys` after a clash (reactor ends locked, must not restart from READY) and for strike→clash (attacker transient must not drop 0.77 → 0 at the boundary). (2) Add `stagger` to the maai-legal sets (issoku-itto and chika-ma) so it can actually follow a strike, and add a suite assertion that at least one seeded plan contains a stagger beat (the current check is vacuous). (3) Extend the suite's boundary-continuity checks to BOTH fighters (z and katana, all legal beat pairs), and to retreat/circle/tsugi staircases. (4) Optional nits: carry the charge half-step (0.10 lunge) into the strike start instead of dropping it; ease the struggle→resolve lunge handoff by the gained amount.

**Update 4 Dec 2026 (~19:30 WAT) — PHASE 7 FIX, INDEPENDENT RE-VERIFICATION (deploy-prep pass). THIS IS NOW THE BUILD TO PUSH — the Phase 7 build (`nlArmzLRpwEqKa-MnOefH`) is superseded; do not push it.** Maxwell tapped "Fix the 3, then push" (18:56 WAT). The 3 fixes + the bankruptcy-history follow-up were re-verified LIVE from scratch by an independent verifier (evidence in `verify/phase7-fix-verify/`, scripts `fix-verify.mjs`, `probe-sheet20*.mjs`, `probe-settings-economy.mjs`, `probe-economy.mjs`, `probe-buy.mjs`, plus re-runs of `loop2.mjs`, `hygiene-loop.mjs`, `motion.mjs`):
- **Fix 1 — Follow link ≥44px: PASS.** Menu X card "Follow @voidHL" measured live **61.6×46px** (was 60.9×39.6px); loop2 re-measured 60.9×45.5px. Every menu button/link ≥44px (Settings 44×44 on 3 fresh loads, FIGHT! 362×87.6, Past rounds / Buy / Cash out 48px). One hygiene-loop run read the Settings gear as 43.9px once — re-measured 44.0 exactly on 3 fresh loads (CSS min-height 44px); treated as a subpixel artefact, not a defect.
- **Fix 2 — Duel-win history post-bonus: PASS.** Life 650, opp 10, stake 10: round-1 win → history entry **750 / 500** (post-bonus, +100), LS life 650→750, opp 10→500. History sheet renders "life after 750 · him 500". Old bug (650 / 0) gone.
- **Fix 3 — Stake clamp at pick: PASS.** Life 20 + persisted stake 50, pick WITHOUT opening the sheet → entry stake **20**, stake button reads "Stake 20 points", win keeps life 20, next-round loss → life 20→1000 (bankruptcy fresh start, never negative), entry 1000 / 500. Sheet still refuses 50 at life 20: 10 enabled, 50/100 `aria-disabled=true` labelled "Not enough life" (probed with persisted stakes 10, 50 and 100 — tap leaves stake unchanged, "Not enough life" hint shows).
- **Fix 4 — Bankruptcy history: PASS.** Dedicated run, life 10, stake 10: loss round → history entry **1000 / 500**, LS life 10→1000, opp 500→500 (not 0 / old opp life).
- Normal production build: exit 0 (`rm -rf .next`, `tsc --noEmit` clean); export build (`GITHUB_PAGES=true`, base `/sakiyomi/`, route-removal procedure): exit 0, **`out/` 34 files, 2.3 MB, build id `IqeCG7nREyjTxT2VQkfvx`** (supersedes `nlArmzLRpwEqKa-MnOefH`); api route restored sha256-verified (`0f4ab44670c84eba69d01b38b393e1538af7501f845eb5e9689a1f6a253dcb84`, same hash before removal and after restore); normal server build re-run afterwards, exit 0.
- Secrets: 0 `COINGECKO_API_KEY` name hits in client bundles / fresh `out/`, 0 key-value hits, 0 `NEXT_PUBLIC_*`, 0 real `window.__duel` hooks (only a comment + the pre-existing `__sakiyomiScene` debug probe).
- Copy greps: em dash **0 user-facing** (441 in comments), en dash **0 user-facing** (13 in comments), `30` **11 in user-facing strings — all CSS geometry / injury thresholds, not copy**.
- Math suites from scratch: duel-math **112/112**, skirmish **113/113**. Resolve rules unchanged (Long/Short only, end>start Long wins, end<start Short wins, end==start draw, no-pick draw, full-stake both ways, stake ≤ life).
- 16-round loop (loop2 re-run, live feed): WIN 4 / LOSS 10 / DRAW 2 (incl. a no-pick draw + a flat-price draw); resolve math exact in 15/16 — the 1 exception is round 16, a bankruptcy fresh start (life 100→1000, him 150→500) that the old loop2 script's loss check does not model; the entry values are exactly the Fix-4 behaviour, verified directly. Pause/resume **zero drift** (`:06` before, `:06` immediately on resume, `:04` 1.2s later). Stake pop-up end to end: sheet opens, pick 100 applies, locked-phase refusal works (hint shown, stake unchanged). Economy end to end (fresh probes): cash-out 100 (life 1000→900, wallet $10→$11, log entry, "Demo. No real money moves." label), buy $5 at life 900 capped ("Life full at 1,000. You only pay for the 100 points you receive: $1.00" → life 1000, wallet $10), full-life buy disabled after. Demo fallback: badge shows ("SOL $65.03 · Demo data. Sample prices, not live"), duel resolves on demo prices. Price live: `SOL $63.13 · Jupiter · just now` at duel start; Jupiter direct probe SOL $63.12.
- 390px hygiene: menu / settings / economy buy+cash-out / history (empty + full) / duel idle / paused / loading / demo — no horizontal overflow (`scrollWidth` 390 everywhere), all taps ≥44px (see Fix 1 note on the one-off 43.9px Settings read).
- Motion sampled live with numbers (fresh MP4 `verify/phase7-fix-verify/v-motion-round.mp4`, H.264 390×844 20.6s, 902 KB + stills): fluid round, **6 beats** (truth: circle → approach → clash → circle → guard → feint), playerZ 0.16..1.20, enemyZ −1.45..0, petals fall 0.054..3.1, katana −0.878..1.365, blend max 1.00, clash 5 frames, torso breathes 1.017..1.030, exchange wall **4084ms < 6000** (maxLunge 0.95, maxArc 0.57). **OS Reduce Motion ON + in-app fluid: still moves** (blend 1.00, 5 beats, petals fall). In-app reduced: blend 0, no beats, Z ranges 0.000, petals frozen. Frame perf matches Phase 7 (median 16.8ms, p95 ~491ms, ~28 longtasks/round — SwiftShader baseline).
- **Manifests regenerated from scratch this pass (main 62 paths, gh-pages 33 paths)** — same counts as Phase 7 (same file set; the fixes edited existing files). NUL-delimited ending in NUL, every path exists, zero forbidden paths, no duplicates, gh-pages carries the new build id, zero `guard.jpg` / `fighter-player-guard` references anywhere in `out/` (the only `guard` strings in a chunk are the skirmish beat type `"guard"`). Served export curl: menu 200, block.jpg 200, guard.jpg 404, `/api/price` 404.
- Export served locally under `/sakiyomi/` and re-run (`verify/deploy/verify-export.mjs`): **11/11 PASS** — menu renders, no failed local assets, `/api/price` 404s as designed, client-direct Jupiter live from the page (SOL $63.34 · Jupiter, no demo badge), duel runs with live price ticking (SOL $63.41 · Jupiter, Round 1 `:05`).
- Independent re-verification verdict: **PASS** (deploy-ready, push can proceed). No remaining defects. Two items the pusher must know (unchanged from Phase 7):
  1. **⚠️ `push-files` REJECTS JPEGs (proven in Phase 5).** The gh-pages manifest still carries the 8 `painted/*.jpg` binaries — the push coordinator must strip them from the `push-files` run and upload them via the GitHub web UI (same as `void-pfp.jpg`, step 8).
  2. **⚠️ `painted/fighter-player-guard.jpg` is already gone from BOTH live branches** (deleted + verified 09:35 WAT 4 Dec 2026; this fresh export also serves block 200 / guard 404). The pusher must still verify guard 404s after this push, but no explicit deletion is needed unless that check fails.
- Harness notes (not app defects): the v1 `hygiene-loop.mjs` math section reads stale history entries (no per-round poll) and its economy clicks miss — superseded by `loop2.mjs` + the fresh economy probes above. Its round-16 "loss balance 100→1000" line in `loop2.mjs` is the bankruptcy fresh start, not a math error.

**Update 4 Dec 2026 (~18:00 WAT) — PHASE 7, INDEPENDENT RE-VERIFICATION (deploy-prep pass). THIS IS NOW THE BUILD TO PUSH — the Phase 6 fix build (`DFsplGP8pBOFuCsTgMvst`) is superseded; do not push it.** Maxwell's live play-test fixes (10s rounds, slim life line, stake pop-up, continuous skirmish, menu + copy) were re-verified from scratch by an independent verifier (evidence in `verify/phase7-verify/`, scripts `copy-grep.mjs`, `hygiene-loop.mjs`, `loop2.mjs`, `motion.mjs`, `probes.mjs`, `draw-rate.mjs`):
- Two small fixes applied by the verifier, then re-verified: (1) the last 2 user-facing em dashes (record-card placeholders in `ModernMenu.tsx`) now render `0`; (2) `STALL_MS` 10000 → **6000** in `src/lib/price.ts` (3 missed polls at the 2s cadence; a stalled feed is now labelled inside a round). Runtime check: `STALL_MS = 6000`, `POLL_MS = 2000`, stalls within a 10s round.
- Normal production build: exit 0 (`rm -rf .next`, `tsc --noEmit` clean); export build (`GITHUB_PAGES=true`, base `/sakiyomi/`, route-removal procedure): exit 0, **`out/` 34 files, 2.3 MB, build id `nlArmzLRpwEqKa-MnOefH`** (supersedes `DFsplGP8pBOFuCsTgMvst`); api route restored sha256-verified (`0f4ab44670c84eba69d01b38b393e1538af7501f845eb5e9689a1f6a253dcb84`, same hash before removal and after restore); normal server build re-run afterwards, exit 0 (build id `VNbciD8ykf5uih9shy4t-`).
- Secrets: 0 `COINGECKO_API_KEY` name hits in client bundles/`out/`, 0 `NEXT_PUBLIC_*`, 0 real `window.__duel` hooks (the 1 hit is a comment saying there are none; `__sakiyomiScene` is the pre-existing debug probe the verification scripts read).
- Copy greps (comment-aware, TypeScript-scanner based): em dash **0 user-facing** (441 in comments only), en dash **0 user-facing** (13 in comments), `30`/`30-second` **0 in user-facing strings** — the 11 numeric `30` hits are CSS geometry / injury thresholds, not copy. SPEC-history mentions allowed and listed: `round-clock.ts` (old 30s/5s lock retired), `combat-variants.ts` (30s → 10s note).
- Math suites from scratch: duel-math **112/112**, skirmish **113/113**. 10s draw rate re-measured on live Jupiter: **0.0%** (0/166 overlapping + 0/28 non-overlapping windows, 171 polls, 0 errors, tick-change 70%).
- 390px hygiene: menu / duel idle / economy buy+cash-out / history (empty + full) / paused / loading / demo — no horizontal overflow (`scrollWidth` 390 everywhere). UI measured live: header 374×54, Long/Short 149×56 each, stake button 60×56, life line 3px × 370, scene band **61.4%** of viewport at idle (518px, real layer rects).
- Playable loop, 16 rounds, live feed: WIN 10 / LOSS 5 / DRAW 1 (incl. a no-pick draw); resolve math exact in 14/16 rounds — the 2 exceptions are the pre-existing duel-win bonus presentation (see fix list item 2), not the round math. Pause/resume **zero drift** (`:06` before pause, `:06` immediately on resume, `:04` 1.2s later — 1:1 ticking). Stake pop-up end to end: sheet opens, pick 100 applies (`Stake 100 points`, round stakes 100, +100/−100), low-life cap works (life 20: 10 enabled, 50/100 `aria-disabled` + dimmed + "Not enough life" hint on tap, stake unchanged), locked-phase refusal works (hint "Locked in. Stakes cannot change now.", stake unchanged). Economy end to end: cash-out 100 (life 1000→900, wallet $10→$11), buy $5 at life 900 (+100 pts for $1, life →1000, wallet →$10), full-life buy correctly disabled. Demo fallback: badge shows ("SOL $64.99 · Demo data. Sample prices, not live"), duel resolves on demo prices (win, $65.10 → $65.11). Price live: `SOL $64.50 · Jupiter · just now` at duel start. **Round-1 clock anomaly NOT reproduced**: first HUD paint t=1.33s showing `:10`, ticking 1:1 after — the ~6s-late first paint was VM-only/transient.
- Motion sampled live with numbers (fresh MP4 `verify/phase7-verify/v-motion-round.mp4`, H.264 390×844 17.16s, 714 KB + stills): fluid round, **6 beats** (retreat → approach → clash → feint → approach → guard; plan durations sum 10.0s), playerZ −0.31..1.15, enemyZ −1.40..−0.41, petals fall 0.05..3.1, katana −0.90..1.35, blend max 1.00, esc max 1.00, clash fires (4 frames, clashCount 1), torso breathes 1.017..1.030, exchange wall 4274ms < 6000 (maxLunge 0.92, maxArc 0.57). **OS Reduce Motion ON + in-app fluid: still moves** (blend 1.00, 5 beats, petals fall) — the phone setting cannot freeze the game (src never reads `matchMedia`). In-app reduced: blend 0, no beats, Z ranges 0.000, petals frozen. Frame perf on this VM matches Worker 4 exactly (median 16.8ms, p95 ~500ms, ~28 longtasks/round — SwiftShader baseline, identical in the reduced run, so the skirmish adds no longtask load).
- **Manifests regenerated from scratch this pass (main 62 paths, gh-pages 33 paths)** — +2 vs Phase 6, both Phase 7 files (`src/lib/round-clock.ts`, `src/components/modern/SettingsSheet.tsx`). NUL-delimited ending in NUL, every path exists, zero forbidden paths, no duplicates. gh-pages carries the 8 `painted/*.jpg` incl. `fighter-player-block.jpg`, zero `guard.jpg` / `fighter-player-guard` references anywhere in `out/` (the one `guard` string in a chunk is the skirmish beat type `"guard"`). Served export curl: menu 200, block.jpg 200, guard.jpg 404, `/api/price` 404.
- Export served locally under `/sakiyomi/` and re-run (`verify/deploy/verify-export.mjs`): **11/11 PASS** — menu renders, no failed local assets, `/api/price` 404s as designed, client-direct Jupiter live from the page (SOL $63.99 · Jupiter, no demo badge), duel runs with live price ticking (SOL $63.98 · Jupiter, Round 1 `:05`).
- Independent re-verification verdict: **PASS-WITH-FIXES** (full report in the gate handoff). The game is deploy-ready; the fix list is small, pre-existing or cosmetic, and does not block the push. Two items the pusher must know (unchanged from Phase 6):
  1. **⚠️ `push-files` REJECTS JPEGs (proven in Phase 5).** The gh-pages manifest still carries the 8 `painted/*.jpg` binaries — the push coordinator must strip them from the `push-files` run and upload them via the GitHub web UI (same as `void-pfp.jpg`, step 8).
  2. **⚠️ `painted/fighter-player-guard.jpg` is already gone from BOTH live branches** (deleted + verified 09:35 WAT 4 Dec 2026: block.jpg 200, guard.jpg 404 on both branches; this fresh export also serves block 200 / guard 404). The pusher must still verify guard 404s after this push, but no explicit deletion is needed unless that check fails.
- Fix list from this verification (small; none blocks the push):
  1. **Follow link is 40px tall, not 44px** (`ModernMenu.tsx` X card, "Follow @voidHL", measured 60.9×39.6px on the plain menu) — the only tap target under 44px anywhere. Raise to ≥44px.
  2. **History "life after" is wrong on duel-winning rounds** (pre-existing, §2.4 bonus): the entry stores pre-bonus `balanceAfter` / `opponentLifeAfter` (round 10: 650 / 0) while the sheet renders "life after 650 · him 0" — the player's actual life after the round is 750 (+100 bonus) and his is 500 (fresh duel). Store the post-bonus values in the entry (or label the line as pre-bonus).
  3. **Persisted stake can exceed life through the pick path** (pre-existing): life 20 + persisted stake 50 → picking without opening the sheet stakes 50 (entry stake=50, him 500→450 on the win). The sheet refuses to *set* 50, but `pick()` locks `saved.stake` with no cap check. Clamp the locked stake to life at pick time (or to the largest allowed stake).

**Update 4 Dec 2026 (~09:00 WAT) — PHASE 6 FIX, INDEPENDENT RE-VERIFICATION (deploy-prep pass). THIS IS NOW THE BUILD TO PUSH — the Phase 6 build (`N4ILyYFQ6oxTWUafj_GoZ`) is superseded; do not push it.** The fix worker's arc dial-down (thin 0.86–1.05 crescent, sector 0.3×arc, ghosts 1.1×/1.2× at 0.12×/0.06×, ribbon outer 30% at 0.25) was re-verified from scratch by an independent re-verifier (frames + logs in `verify/phase6-reverify/`, scripts `reverify-loop.mjs`, `capture-arcs-raf.mjs`, `capture-draw-loseoverhead.mjs`, `capture-draw-clash.mjs`):
- Normal production build: exit 0 (`rm -rf .next`, `tsc --noEmit` clean); export build (`GITHUB_PAGES=true`, base `/sakiyomi/`, route-removal procedure): exit 0, **`out/` 34 files, 2.3 MB, build id `DFsplGP8pBOFuCsTgMvst`** (supersedes `N4ILyYFQ6oxTWUafj_GoZ`); api route restored sha256-verified (`0f4ab44670c84eba69d01b38b393e1538af7501f845eb5e9689a1f6a253dcb84` — same hash before removal and after restore; NOTE: the task brief cited the older Phase B hash `b43f29…d3d2a`, which predates the Phase 6 route change — the current checklist already records `0f4ab4…`, and the file is byte-identical across the backup/restore round-trip); normal server build re-run afterwards, exit 0 (build id `Icwxa221os02-sMId_BaL`).
- Secrets: 0 `COINGECKO_API_KEY` name hits in client bundles/`out/`, 0 key-value hits anywhere in `.next/`/`out/`, 0 `NEXT_PUBLIC_*`, 0 real `window.__duel` hooks (only a comment mentions it; the `__sakiyomiScene` debug probe is pre-existing and is what the verification scripts read). `verify/phase6/motion-switch.mjs` confirmed deleted; 0 "Pick Guard" hits in `verify/phase6/capture-win.mjs`.
- Arc fix — VERIFIED by fresh frames + measurements: thin tapered brush strokes in every strike frame (win-rising blue, lose-horizontal teal, draw-clash-rising gold, lose-overhead purple), fighters visible through/around the arc, torii never covered, settled result state arc-free (probe `exchangeActive=false, arc=0, beat=none` at +3s). Fighter-band measurement (y 380–620): old charge 18,370 slash-px / max run 181 (gold fan) → new charge 10,249–16,816 / max run 69–80 (idle floor 9,941 / 73). Trace peak arc per beat across 9 exchanges: charge 0, strike 0.42–0.66, defend 0.10–0.33, struggle 0, resolve 0. **Lose-overhead purple: the fix worker's low-contrast observation is CONFIRMED** (purple_px 320 vs idle floor ~270–318 — a faint crescent, visible but pale against the arena/kimono); it does not hide the fighter and no colours were changed (per instructions). Polish note for a later pass, not a deploy blocker.
- Math suite (2-move, REAL mode): **67/67 PASS**.
- 390px hygiene: menu / duel idle+locked / economy buy+cashout tabs / history / paused / loading / demo — no horizontal overflow (`scrollWidth` 390 everywhere), all tap targets ≥44px. (Two of my own script's clicks initially missed — history close, cash-out tab — re-probed properly: both work; not app defects.)
- Playable loop (live feed): WIN, LOSS, DRAW all seen in 3 rounds; resolve math exact each time (stake 50: win opp −50, loss you −50, draw unchanged); pause/resume zero drift (`:21` → 5s paused → `:21`); price live on screen (`SOL $66.80 · Jupiter · just now`, no demo badge); demo fallback (all live sources blocked) shows the honest badge and the duel still resolves (demo win `Started $64.96 → ended $65.09`).
- Motion matrix: 28/29 on the first run; the single FAIL (`[reduce/fluid] torso Δ=0.0012` vs 0.002 threshold) was re-probed with dense sampling — torso range 0.0597 over 12s (clean sine 0.970–1.030) in BOTH OS modes, so it was a sampling-phase artefact, not a dead effect. Petals fall 402–411px/3s (Fluid) / 0 rendered (Reduced), mist + backdrop drift present (Fluid) / absent (Reduced), press state 0.97 scale under OS reduce + Fluid. The motion toggle works after the DuelScene fix.
- **Manifests regenerated from scratch this pass (main 60 paths, gh-pages 33 paths)** — same counts as Phase 6 (same file set), new build id inside, NUL-delimited ending in NUL, every path exists, zero forbidden paths, no duplicates. gh-pages carries the 8 `painted/*.jpg` incl. `fighter-player-block.jpg`, no `guard.jpg` anywhere in either manifest or `out/`.
- Export served locally under `/sakiyomi/` and re-run (`verify/deploy/verify-export.mjs`): **11/11 PASS** — menu renders, no failed local assets, `/api/price` 404s as designed, client-direct Jupiter live from the page (SOL $66.36 · Jupiter, no demo badge), duel runs with live price ticking (SOL $66.39 · Jupiter, Round 1 `:25`).
- Independent re-verification verdict: **PASS (deploy-ready, push can proceed)**. Two items the pusher must know (unchanged from Phase 6):
  1. **⚠️ `push-files` REJECTS JPEGs (proven in Phase 5).** The gh-pages manifest still carries the 8 `painted/*.jpg` binaries — the push coordinator must strip them from the `push-files` run and upload them via the GitHub web UI (same as `void-pfp.jpg`, step 8).
  2. **⚠️ STALE FILE ON LIVE `gh-pages` — MUST BE DELETED EXPLICITLY.** `painted/fighter-player-guard.jpg` (renamed to `painted/fighter-player-block.jpg` in Phase 6) must be explicitly deleted from BOTH branches — a manifest-only push will NOT remove it.

**Update 4 Dec 2026 (~07:30 WAT) — PHASE 6 REVISED (deploy-prep pass, INDEPENDENT VERIFICATION). SUPERSEDED by the 09:00 WAT fix build above (`DFsplGP8pBOFuCsTgMvst`); do not push build `N4ILyYFQ6oxTWUafj_GoZ`.** Two-move rules (Long/Short only, Guard + adaptive band retired), fullscreen hybrid scene (Three.js fighters in ink-wash, painted cyclorama) + floating UI (two absolute layers, single tug-of-war life bar), in-app motion switch (OS Reduce Motion can no longer freeze the game). Verified from scratch by the independent verifier (see `verify/phase6/p6-verify/`, scripts `p6-motion-matrix.mjs`, `p6-loop.mjs`):
- Normal production build: exit 0 (`tsc --noEmit` clean); export build (`GITHUB_PAGES=true`, base `/sakiyomi/`, route-removal procedure): exit 0, **`out/` 34 files, 2.3 MB, build id `N4ILyYFQ6oxTWUafj_GoZ`** (supersedes `SLSIu_A5Byz6H9G1NNHd8`); api route restored sha256-verified (`0f4ab44670c84eba69d01b38b393e1538af7501f845eb5e9689a1f6a253dcb84`, unchanged); normal server build re-run afterwards, exit 0 (build id `LSRXb2Up1-O_FjiSc_S7A`).
- **Manifests regenerated from scratch this pass (main 60 paths, gh-pages 33 paths)** — new vs Phase 5: +`src/components/HybridScene.tsx`, +`src/lib/combat-variants.ts`; gh-pages: `painted/fighter-player-guard.jpg` → `painted/fighter-player-block.jpg`, new build id inside. No `.env` / `node_modules` / `.next` / `verify/` / `design-refs/` / `void-pfp.jpg` / `*.tsbuildinfo` entries; `out/` carries 0 key-name hits, 0 `NEXT_PUBLIC_`, 0 guard references. `out/` was `rm -rf`'d before the export build so no stale file survives locally.
- Export served locally under `/sakiyomi/` and re-run (`verify/deploy/verify-export.mjs`): **11/11 PASS** — menu renders, no failed local assets, `/api/price` 404s as designed, client-direct Jupiter live from the page (SOL $67.49 · Jupiter, no demo badge), duel runs with live price ticking (SOL $67.54 · Jupiter, Round 1 `:25`).
- Independent verification verdict: **PASS-WITH-FIXES** (full report in the gate handoff). The game is deploy-ready; the fix list is small and does not block the push, but the push coordinator must read it before pushing. Two items the pusher must know:
  1. **⚠️ STALE FILE ON LIVE `gh-pages` — MUST BE DELETED EXPLICITLY.** The live `gh-pages` branch still carries `painted/fighter-player-guard.jpg` (renamed to `painted/fighter-player-block.jpg` in this build). A manifest-only `push-files` run will **NOT** delete it — per `snapshot-push.md`, omitting a deleted tracked file leaves its GitHub copy in place. The push must include an explicit deletion of `painted/fighter-player-guard.jpg` on `gh-pages` (snapshot delete entry, or delete the file in the GitHub web UI / API), then verify after push that `painted/fighter-player-guard.jpg` 404s while `painted/fighter-player-block.jpg` 200s. Same check on `main` for `public/painted/fighter-player-guard.jpg` if it was ever pushed there.
  2. The gh-pages manifest still carries the 8 `painted/*.jpg` binaries (plus the excluded `void-pfp.jpg`, web-UI upload per step 8) — the binary flag from Phase 5 stands; confirm `push-files` accepts JPEGs before pushing.

## What this pass changed (so the pusher knows what is in the snapshot)

1. **Live prices on static Pages — SOLVED, client-direct path** (`src/lib/price.ts`).
   Jupiter's lite-api reflects the request `Origin` in
   `access-control-allow-origin`, so a browser-side fetch works from any
   origin, including GitHub Pages. Proven in real Chromium, not assumed:
   `verify/deploy/cors-probe-v3.log` — Jupiter 200 + real SOL price from
   the page, CoinGecko public 200, and `example.com` correctly CORS-blocked
   as the negative control. The hook tries `/api/price` first (server
   route, primary when it exists); a **404** means the route is absent
   (static host) and it switches to direct Jupiter for the session, then
   direct CoinGecko public, then the labelled demo feed. A 429 on a direct
   fetch serves the last good price as `<provider>-cached`, mirroring the
   server route. Both paths return the same `PriceSource` values, so
   round-source locking (SPEC §4.2a) works unchanged.
2. **Favicon fixed for the base path** (`src/app/layout.tsx`): icon href is
   now relative `favicon.svg` (was absolute `/favicon.svg`, which would
   404 on Pages). Same trick as the menu's relative `void-pfp.jpg`.
3. **Pages export config** (`next.config.ts`, mirrors StockSplit):
   `GITHUB_PAGES=true` → `output: "export"`, `basePath: "/sakiyomi"`,
   `assetPrefix: "/sakiyomi/"`, `trailingSlash: true`, Cache Components off.
   Normal server builds are unaffected (flag unset).
4. **SPEC.md §4 correction note**: RESULT_MS 3000ms → 6000ms, round cycle
   ≈34.5s → ≈37.5s (evidence `verify/phase3/result-ms-decision.md`).
   Guard band UNCHANGED at ±0.08%.
5. **`public/.nojekyll`** added (empty), so Pages serves `_next/` paths.

**Update 3 Dec 2026 (~18:00 WAT) — ADAPTIVE GUARD BAND (Maxwell's call
16:49 WAT).** The fixed ±0.08% band is dead; the band is now adaptive:
1.0 × trailing 5-min median |30s move|, clamped [±0.05%, ±0.30%],
frozen per round, ±0.12% default when <10 windows of history, with a
one-word volatility label on the Guard button (`SPEC.md` §3 correction
note; `src/lib/price.ts` `computeAdaptiveBand`; `src/lib/duel.ts`
freezes it at round start; `src/components/hud.tsx` shows it). The
`out/` export below was rebuilt after this change (new build id
`gvoao1mTZSApzAC7oM_gB`) and re-verified locally 11/11 (see
"Verification already done"). Item 4 above ("Guard band UNCHANGED at
±0.08%") is struck history as of this update — do not act on it.

**Update 3 Dec 2026 (~18:40 WAT) — PHASE B INTEGRATION + MICRO-FIXES
(final build, deploy-prep pass).** The modern App Store-quality UI is
integrated with the adaptive band; this is the build to push:
- New files: 15× `src/components/modern/*` + `src/app/modern.css` +
  `src/lib/design-tokens.ts` + `src/lib/motion.ts` (main manifest 29 → 47
  paths). Adaptive band logic untouched; cadence stays 2s (Maxwell's call
  17:50 WAT — the cached-labelling gaps were offered and declined).
- Three cosmetic micro-fixes done + verified: duel-won disc overlap,
  demo draw-banner/badge overlap, locked no-pick truncation.
- `out/` rebuilt via the route-removal procedure below: exit 0, 26 files,
  1.5 MB, build id **`7prx_x6RE4ZFQSSdmUPr6`** (supersedes
  `gvoao1mTZSApzAC7oM_gB`); api route restored sha256-verified
  (`b43f29…d3d2a`, unchanged — the route file itself did not change).
- **Manifests regenerated from scratch this pass** (main 47 paths,
  gh-pages 25 paths). The previous manifests referenced build id
  `gvoao1mTZSApzAC7oM_gB` and omitted the modern/* files — the 17:59 WAT
  first-push attempt was correctly STOPPED for exactly that reason. Do
  not push from any manifest dated before this update.
- Re-verified locally 11/11 against the current `out/` (see "Verification
  already done"): menu renders, `/api/price` 404s as designed,
  client-direct Jupiter live from the page (SOL $67.81 · Jupiter, no demo
  badge), duel runs with the countdown (:25 sampled).

**Update 3 Dec 2026 (~21:30 WAT) — PHASE 5 PAINTED GRAPHICS (deploy-prep
pass). THIS IS NOW THE BUILD TO PUSH — the Phase B build above is
superseded; do not push build `7prx_x6RE4ZFQSSdmUPr6`.** The painterly
ink-wash graphics upgrade is in: painted arena + fighters as artwork
(`src/components/PaintedScene.tsx`, `src/lib/painted-poses.ts`,
`public/painted/` — 8 JPGs, ~756 KB total), built after the re-verifier's
final PASS on all 7 Phase 5 fixes (full regression clean, no remaining
defects). Modern UI + adaptive band untouched.
- `out/` rebuilt via the route-removal procedure below: exit 0, **34
  files, 1.7 MB, build id `SLSIu_A5Byz6H9G1NNHd8`** (supersedes
  `7prx_x6RE4ZFQSSdmUPr6`); api route restored sha256-verified
  (`b43f29…d3d2a`, unchanged — the route file itself did not change);
  normal server build re-run afterwards, exit 0.
- **Manifests regenerated from scratch this pass** (main **58 paths**,
  gh-pages **33 paths**). New vs Phase B: +8 `public/painted/*` JPGs, +
  `src/components/PaintedScene.tsx`, + `src/lib/painted-poses.ts`, +
  `scripts/painted-assets.py` (main only); gh-pages +8 `painted/*` JPGs.
  `design-refs/` is EXCLUDED from the main manifest (evidence, not app
  source — same rule as `verify/` and `demo-video/`; the v2 pose originals
  in `design-refs/art/` are never pushed). `public/void-pfp.jpg` still
  excluded from both (binary, web-UI upload — step 8).
- **⚠️ BINARY FLAG FOR THE PUSH COORDINATOR:** the gh-pages manifest now
  carries 8 binary JPGs (`painted/*`) plus the text files — `out/`'s only
  other binary is the excluded `void-pfp.jpg`. Step 8's "push-files
  rejects binary content" rule was written when `void-pfp.jpg` was the
  only binary; the painted art cannot be left out of the deploy (the menu
  and duel render it). **Confirm before pushing whether `push-files`
  accepts JPEGs.** If it rejects them, upload the 8 `painted/*.jpg` files
  via the GitHub web UI to the `gh-pages` branch root (same as the pfp in
  step 8) and do NOT strip them from the manifest without a replacement
  route — a gh-pages branch without them serves a broken arena.
- Re-verified locally 11/11 against the current `out/` (see "Verification
  already done"): menu renders with the painted parchment/sakura backdrop,
  `/api/price` 404s as designed, client-direct Jupiter live from the page
  (SOL $67.31 · Jupiter, no demo badge), duel runs with the painted arena
  (torii, pagoda, red sun, painted fighters, 先読み back-print visible)
  and the countdown (:26 sampled).

## The price story on Pages (read this before anyone asks "where is the API?")

- **There is no server on GitHub Pages, and there is no server env.**
  `COINGECKO_API_KEY` is **not needed and not settable** for the Pages
  deployment — it only exists for the `/api/price` server route, which does
  not run on Pages. The key stays in `samurai-duel/.env.local` (gitignored,
  never committed) for local/server runs only.
- **What serves prices on Pages:** the player's own browser fetches Jupiter
  `lite-api` price v3 directly (no key), every 2s. If Jupiter fails, the
  browser fetches CoinGecko's **public no-key** endpoint directly. If both
  fail, the game switches to the clearly-labelled demo feed with the
  "Demo data — sample prices, not live" badge — it never shows demo numbers
  as live. Source + freshness are on screen always ("SOL $66.74 · Jupiter").
- **If a hosted Next.js server is ever used instead of Pages**, set
  `COINGECKO_API_KEY` in that host's environment (never in the repo) and the
  server route becomes primary again automatically — no code change.

## Files prepared by this pass

| File | Contents |
|---|---|
| `~/workspace/hackathon-starter/sakiyomi-manifest.txt` | `main` snapshot: app source, **58 paths** (NUL-delimited, ends in NUL) — regenerated 3 Dec 2026 ~21:30 WAT from the Phase 5 painted build; includes all 15 `src/components/modern/*` files + `src/app/modern.css` + `src/lib/design-tokens.ts` + `src/lib/motion.ts` + `src/components/PaintedScene.tsx` + `src/lib/painted-poses.ts` + 8 `public/painted/*` JPGs + `scripts/painted-assets.py`. Excludes `node_modules`, `.next`, `out`, `verify/`, `demo-video/`, `design-refs/`, `.env*`, `*.tsbuildinfo`, sync records, **and `public/void-pfp.jpg`** — see step 8, it is binary and `push-files` rejects binary content. |
| `~/workspace/hackathon-starter/sakiyomi-gh-pages-manifest.txt` | `gh-pages` snapshot: 33 files from `samurai-duel/out/` (NUL-delimited) — regenerated 3 Dec 2026 ~21:30 WAT, build id `SLSIu_A5Byz6H9G1NNHd8`. **Excludes `void-pfp.jpg`** — see step 8, it is binary and `push-files` rejects binary content. **Includes the 8 `painted/*.jpg` binaries** — see the binary flag in the Phase 5 update above; confirm `push-files` accepts JPEGs before pushing. |
| `samurai-duel/out/` | The static export itself (34 files, 1.7 MB, build id `SLSIu_A5Byz6H9G1NNHd8` — rebuilt 3 Dec 2026 ~21:30 WAT for Phase 5 painted graphics after the 7-fix re-verification PASS; supersedes `7prx_x6RE4ZFQSSdmUPr6`). |
| `samurai-duel/verify/deploy/verify-export.log` | Local-serve verification: 11/11 PASS (see "Verification already done"). |
| `samurai-duel/verify/deploy/cors-probe-v3.log` | Browser CORS proof for Jupiter + CoinGecko + negative control. |

## Push steps — in order

### 0. Maxwell creates the repo — DONE 3 Dec 2026 17:56 WAT
- Repo **`sakiyomi`** exists under `Maximusdigitals` (public, id 1482429614),
  created **empty** (no README, no .gitignore, no licence). Re-confirmed
  empty 18:40 WAT (`list_commits` → 409 "Git Repository is empty", 0 stars /
  0 forks / 0 issues). The first snapshot push initialises it. If commits
  or refs have appeared since, stop and reconcile — do not push over them
  blindly (see step 4).

### 1. Sync record
- Record path: `~/workspace/hackathon-starter/samurai-duel.muse-github-snapshot-sync.json`
  (adjacent to the source dir, never inside it, never pushed).
- If it does not exist yet, create it containing exactly `[]`.
  (Already exists, containing exactly `[]` — verified 3 Dec 2026 ~18:40 WAT.)
- Never edit it by hand after a push — only append confirmed SHAs (step 5/7).

### 2. Regenerate the manifests (only if anything changed since this pass)
If any source file changed after this checklist was written, regenerate
both manifests from scratch — a stale manifest pushes a stale build, and
the `_next/static/<build-id>/` paths change on every build:

```bash
cd ~/workspace/hackathon-starter/samurai-duel
# main: everything except build output, deps, evidence, secrets, binary pfp
find . -type f \
  -not -path './node_modules/*' -not -path './.next/*' -not -path './out/*' \
  -not -path './verify/*' -not -path './demo-video/*' -not -path './design-refs/*' \
  -not -name '.env.local' -not -name '*.muse-github-snapshot-sync.json*' \
  -not -name '*.tsbuildinfo' -not -name '.DS_Store' \
  -not -name 'void-pfp.jpg' \
  | sed 's|^\./||' | LC_ALL=C sort | tr '\n' '\0' \
  > ~/workspace/hackathon-starter/sakiyomi-manifest.txt
# gh-pages: out/ minus the binary pfp (see step 8)
cd out
find . -type f -not -name 'void-pfp.jpg' \
  | sed 's|^\./||' | LC_ALL=C sort | tr '\n' '\0' \
  > ~/workspace/hackathon-starter/sakiyomi-gh-pages-manifest.txt
```

### 3. Verify the manifests before pushing
- Both files end in a NUL byte and contain NUL-separated relative paths
  (they are **not** newline-separated; `wc -l` reads 0 — that is correct).
- No path contains `.env`, `node_modules`, `.next`, `verify/`,
  `demo-video/`, `design-refs/`, `*.tsbuildinfo`, `void-pfp.jpg`, or any
  `*.muse-github-snapshot-sync.json`.
- The gh-pages manifest contains **no** `void-pfp.jpg` (binary) and no
  other binary besides the 8 `painted/*.jpg` (intentionally included —
  see the Phase 5 binary flag): `cd out && find . -type f -exec file {} \;`
  must show only 9 JPEGs as non-text (8 `painted/*` + `void-pfp.jpg`),
  with `void-pfp.jpg` the excluded one.
- Spot-check the counts: main = 62 paths (Phase 7; was 60 at Phase 6); gh-pages = 33 paths.

### 4. Push `main` (first)
```bash
github push-files --owner Maximusdigitals --repo sakiyomi --branch main \
  --message "Sakiyomi Perps — playable samurai prediction duels (phase 3, deploy-ready)" \
  --source-dir /home/hatch/workspace/hackathon-starter/samurai-duel \
  --paths-file /home/hatch/workspace/hackathon-starter/sakiyomi-manifest.txt
```
- This is a **first upload to a confirmed-empty repo**: recheck emptiness
  immediately before pushing (see snapshot-push.md). If commits/refs have
  appeared, stop and reconcile — do not push over them blindly.
- Wait for the provider to confirm success **and return the full commit SHA**.

### 5. Record the `main` SHA
Append an entry to
`~/workspace/hackathon-starter/samurai-duel.muse-github-snapshot-sync.json`
with the confirmed SHA and the exact submitted paths (same shape as the
StockSplit record: `owner`, `repo`, `branch`, `source_dir`, `commit_sha`,
`paths`). Write via a `.tmp-<id>` file + atomic replace. Never record a
SHA from a later head lookup — only the SHA the push confirmed. Never
advance the record on a failed/rejected/uncertain write.

### 6. Push `gh-pages`
```bash
github push-files --owner Maximusdigitals --repo sakiyomi --branch gh-pages \
  --message "Deploy Sakiyomi Perps to GitHub Pages (static export, build IqeCG7nREyjTxT2VQkfvx)" \
  --source-dir /home/hatch/workspace/hackathon-starter/samurai-duel/out \
  --paths-file /home/hatch/workspace/hackathon-starter/sakiyomi-gh-pages-manifest.txt
```
- Same first-upload emptiness recheck applies if `gh-pages` does not exist
  yet (it is a new branch; the snapshot creates it).
- If this push happens after files changed, regenerate `out/` first with
  the export procedure in "Rebuilding the export" below and regenerate the
  gh-pages manifest (step 2) — never push a stale `out/`.

### 7. Record the `gh-pages` SHA
Same as step 5, with `branch: "gh-pages"` and
`source_dir: ".../samurai-duel/out"`.

### 8. Upload `void-pfp.jpg` (binary — the snapshot cannot carry it)
- `push-files` rejects binary content, so the menu's profile picture is
  **not** in either snapshot (it is excluded from the main manifest as
  `public/void-pfp.jpg` and from the gh-pages manifest as `void-pfp.jpg`).
- Upload it in the GitHub web UI **twice**:
  1. `main` branch → **Add file → Upload files** →
     `samurai-duel/public/void-pfp.jpg` → commit to `main` at
     `public/void-pfp.jpg` (so future builds and clones have the asset).
  2. `gh-pages` branch → **Add file → Upload files** →
     `samurai-duel/out/void-pfp.jpg` → commit to `gh-pages` at the branch
     root as `void-pfp.jpg` (the menu references it relatively, so it
     resolves to `/sakiyomi/void-pfp.jpg`).
- Until the `gh-pages` upload is done, the "Made by @voidHL" card shows a
  broken image on the live site. Everything else works without it.

### 9. Enable GitHub Pages
- Repo → Settings → Pages → **Build and deployment → Deploy from a branch**
  → Branch `gh-pages`, folder `/ (root)` → Save.
- Wait for the Pages deployment to finish (Actions tab / Pages settings
  shows the live URL). First deploy can take a few minutes.

### 10. Verify live by curl (do not skip)
```bash
# entry page + key assets
curl -s -o /dev/null -w "entry %{http_code}\n" https://maximusdigitals.github.io/sakiyomi/
curl -s -o /dev/null -w "favicon %{http_code}\n" https://maximusdigitals.github.io/sakiyomi/favicon.svg
curl -s -o /dev/null -w "pfp %{http_code}\n" https://maximusdigitals.github.io/sakiyomi/void-pfp.jpg
# one JS chunk — take the exact <build-id> path from the gh-pages manifest
curl -s -o /dev/null -w "chunk %{http_code}\n" "https://maximusdigitals.github.io/sakiyomi/_next/static/IqeCG7nREyjTxT2VQkfvx/_buildManifest.js"
# the API route must 404 — there is no server on Pages (this is expected)
curl -s -o /dev/null -w "api/price %{http_code} (expect 404)\n" https://maximusdigitals.github.io/sakiyomi/api/price
# the feed itself is alive (independent of the site)
curl -s "https://lite-api.jup.ag/price/v3?ids=So11111111111111111111111111111111111111112" | head -c 200; echo
```
Expected: `200, 200, 200, 200, 404`, and the Jupiter JSON contains a
`usdPrice` number. Then open the live link on a real phone: the menu must
show `SOL $X · Jupiter` with **no** demo badge; tap FIGHT! and a round
must run with the countdown and live price ticking.

### 11. If the live price does not show
- **Demo badge visible** = both direct endpoints failed from that browser.
  Check the browser console for the failing request. Possibilities: the
  player is offline; Jupiter is down (check the curl above); CoinGecko's
  public endpoint rate-limited the player's IP (it recovers on its own).
  The game still plays on demo data — it says so honestly.
- **CORS errors in console** mentioning `lite-api.jup.ag` = the
  Origin-reflection behaviour changed. Re-run
  `verify/deploy/cors-probe-v3.mjs` from this VM and compare; if Jupiter
  stopped reflecting Origin, the Pages build needs a hosted API again —
  do not silently ship demo data as live.
- **Blank page / missing JS** = the `gh-pages` push or Pages branch
  setting is wrong. Re-check step 9 and that the manifest's
  `_next/static/<build-id>/` paths match what is live.

## Rebuilding the export (if code changes before pushing)

```bash
cd ~/workspace/hackathon-starter/samurai-duel
npm run build            # fresh normal production build first (must pass)
mkdir -p /tmp/sakiyomi-api-backup
cp src/app/api/price/route.ts /tmp/sakiyomi-api-backup/route.ts
sha256sum src/app/api/price/route.ts   # record this hash
rm -rf .next src/app/api
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/sakiyomi npm run build
mkdir -p src/app/api/price
cp /tmp/sakiyomi-api-backup/route.ts src/app/api/price/route.ts
sha256sum src/app/api/price/route.ts   # MUST match the recorded hash
npm run build            # restore the normal server .next afterwards
```
Then regenerate the gh-pages manifest (step 2) — the build id changes
every build — and re-verify locally (serve `out/` under `/sakiyomi/` and
re-run `verify/deploy/verify-export.mjs`, which must print 11 passed).

## Verification already done (this pass, 3 Dec 2026)

- Normal production build: exit 0 (after the direct-path + favicon changes).
- Export build (`GITHUB_PAGES=true`, base `/sakiyomi/`): exit 0; `out/`
  26 files, 1.3 MB, build id `NpZLcz0LQIP_SOH8VrRCq`; api route restored
  sha256-verified (`b43f2921d5695a1b4e5d5baafc4496228e099acbed00fbff1ca56d42319d3d2a`).
  (An earlier export with build id `SsVcraH6rWG388ZfLtc3E` was superseded
  by the favicon fix rebuild; the manifests and this checklist reference
  the current build id only.)

**Re-verified after the adaptive-band change (3 Dec 2026 ~18:00 WAT).**
Export rebuilt with the same procedure: exit 0, `out/` 26 files, new
build id `gvoao1mTZSApzAC7oM_gB`; api route restored, sha256-verified
(same hash `b43f29…d3d2a` — the route file itself did not change); normal
server build re-run afterwards, exit 0. Manifests regenerated (main 29
paths, gh-pages 25 paths — same counts, new build id inside). Export
served locally under `/sakiyomi/` and re-run
(`verify/deploy/verify-export.mjs`): **11/11 PASS** — menu renders, no
failed local assets, `/api/price` 404s as designed, client-direct
Jupiter live from the page (SOL $68.67 · Jupiter, no demo badge), duel
runs with the countdown. The export duel screenshot
(`verify/deploy/export-duel.png`) shows the new Guard display in its
round-1 fallback state: "±0.12% · fallback / $68.58 – $68.75". The
adaptive band itself was proven on the dev server
(`verify/adaptive-play.log`: rounds 1–2 fallback ±0.12%, round 3
±0.17% · lively, round 4 ±0.19% · lively) and back-tested on the real
pooled Jupiter ticks (`verify/adaptive-backtest.log`: 50% pooled,
50% / 39% / 52% per regime).
- Export served locally under `/sakiyomi/`
  (`verify/deploy/verify-export.mjs`, re-run against the current build):
  **11/11 PASS** — menu renders, no failed local assets, `/api/price`
  404, direct Jupiter requests observed from the page, HUD
  `SOL $67.14 · Jupiter`, no demo badge, duel starts with live price
  ticking (`SOL $67.18 · Jupiter`, Round 1 `:23`).
- Local curl: `/sakiyomi/` 200, `index.html` 200, `favicon.svg` 200,
  `void-pfp.jpg` 200, `404.html` 200, JS chunk 200, `/api/price` 404.
- `tsc --noEmit`: clean. No secrets in the export (the CoinGecko key is
  server-side only and never in `out/` — the export build has no api route
  at all; grep `out/` for the key name returns nothing by construction,
  since no key is ever baked into client code).

**Re-verified after Phase B integration + micro-fixes (3 Dec 2026 ~18:40
WAT, deploy-prep pass — this is the current build).**
Export rebuilt with the same route-removal procedure: exit 0, `out/` 26
files, 1.5 MB, new build id `7prx_x6RE4ZFQSSdmUPr6`; api route restored,
sha256-verified (same hash `b43f29…d3d2a` — the route file itself did not
change). Manifests regenerated from scratch (main 47 paths incl. all 15
`src/components/modern/*` + `src/app/modern.css` + `src/lib/design-tokens.ts`
+ `src/lib/motion.ts`; gh-pages 25 paths, new build id inside) — every
listed path verified to exist on disk, no stale paths, no `.env` /
`node_modules` / `.next` / `verify/` / `demo-video/` / `void-pfp.jpg` /
`*.tsbuildinfo` entries. Export served locally under `/sakiyomi/`
(python http.server on 4325, reused — do not kill) and re-run
(`verify/deploy/verify-export.mjs`, fresh run by the deploy-prep worker,
not quoted from the micro-fix worker): **11/11 PASS** — menu renders
("SAKIYOMI PERPS"), no failed local assets, `/api/price` 404s as designed,
client-direct Jupiter requests observed from the page, HUD
`SOL $67.81 · Jupiter`, no demo badge, duel starts with live price
ticking (`SOL $67.81 · Jupiter`, Round 1 `:25`).
- Local curl: `/sakiyomi/` 200, `favicon.svg` 200, `void-pfp.jpg` 200,
  modern CSS chunk `2v0t3a3srr97w.css` 200, `_buildManifest.js` (build id
  `7prx_x6RE4ZFQSSdmUPr6`) 200, JS chunk `0cz1d0mv5g_q7.js` 200,
  `/api/price` 404. Build id `7prx_x6RE4ZFQSSdmUPr6` confirmed in the
  served `index.html`.

**Re-verified after Phase 5 painted graphics + 7 fixes (3 Dec 2026 ~21:30
WAT, deploy-prep pass — this is the current build).**
Export rebuilt with the same route-removal procedure: exit 0, `out/` 34
files, 1.7 MB, new build id `SLSIu_A5Byz6H9G1NNHd8`; api route restored,
sha256-verified (same hash `b43f29…d3d2a` — the route file itself did not
change); normal server build re-run afterwards, exit 0. Manifests
regenerated from scratch (main 58 paths incl. `PaintedScene.tsx` +
`painted-poses.ts` + 8 `public/painted/*` JPGs + `scripts/painted-assets.py`;
gh-pages 33 paths incl. 8 `painted/*` JPGs, new build id inside) — every
listed path verified to exist on disk, no stale paths, no `.env` /
`node_modules` / `.next` / `verify/` / `demo-video/` / `design-refs/` /
`void-pfp.jpg` / `*.tsbuildinfo` entries; `design-refs/` excluded as
evidence (same rule as `verify/`/`demo-video/`). Export served locally
under `/sakiyomi/` (python http.server on 4325, via
`/tmp/sakiyomi-serve/sakiyomi` symlink to `out/`) and re-run
(`verify/deploy/verify-export.mjs`, fresh run by the deploy-prep worker):
**11/11 PASS** — menu renders ("SAKIYOMI PERPS", painted
parchment/sakura backdrop visible in `export-menu.png`), no failed local
assets, `/api/price` 404s as designed, client-direct Jupiter requests
observed from the page, HUD `SOL $67.31 · Jupiter`, no demo badge, duel
starts with live price ticking (`SOL $67.29 · Jupiter`, Round 1 `:26`)
and the painted arena visible in `export-duel.png` (torii, pagoda, red
sun, painted fighters, 先読み back-print).
- Local curl: `/sakiyomi/` 200, `favicon.svg` 200, `void-pfp.jpg` 200,
  `_buildManifest.js` (build id `SLSIu_A5Byz6H9G1NNHd8`) 200,
  `painted/menu-backdrop.jpg` 200, `/api/price` 404. Build id
  `SLSIu_A5Byz6H9G1NNHd8` confirmed in the served `index.html`.
- No secrets in the export (grep `out/` for the CoinGecko key name returns
  nothing; no api route files in `out/`).
- Sync record verified still exactly `[]`, untouched.
