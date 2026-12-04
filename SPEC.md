# Sakiyomi Perps — Build Spec (Game-Design Spec, v1.0)

**Prepared:** 3 Dec 2026 ~11:35 WAT, by the spec author.
**For:** the game-build worker (implements this spec in `~/workspace/hackathon-starter/samurai-duel/`).
**Hackathon:** Solana Perps and Prediction Markets — submissions close **Tue 8 Dec 2026, 22:00 WAT** (4:00pm ET). Judging through 15 Dec 2026. Judging question: *"could this be a real product that people will actually use?"*
**Status of this spec:** design spec ONLY. No app code has been written under this spec. A prototype builder is working in the same directory in parallel — **this spec owns `SPEC.md` only; the builder owns the code.**
**Addendum folded in 3 Dec 2026 ~11:31 WAT (Maxwell):** over-the-shoulder camera (§5.4), explicit idle-motion requirement (§6), feudal-Japan ukiyo-e UI direction (§5.5), customisation as phase 3 (§11.1), Solana devnet + optional wallet as phase-3 tech (§11.2). **Prototype scope is unchanged by the addendum: spec + feasibility only, then report and WAIT.** Nothing in §11 is built in the prototype or the core build.
**Third addendum folded in 4 Dec 2026 ~07:29 WAT (Maxwell — PHASE 6 REVISED): TWO MOVES ONLY — Long and Short. Guard is gone and the whole adaptive-band system is retired with it (§3 is a retirement note now, not a rule). A correct call deals the FULL stake as damage; a wrong call costs the FULL stake from your life; a flat price, or no pick, is a draw with no damage. Graphics and UI are separate builds that come together at the end — graphics fullscreen, UI floating on top, buttons at the bottom only. This spec now owns the two-move rules, math and copy; the scene worker owns the duel scene, Track B owns the floating UI.**
**Fourth addendum folded in 4 Dec 2026 ~17:37 WAT (Maxwell, PHASE 7): rounds are 10 SECONDS, lock in the last 2 seconds. Fast-paced. The round clock, lock, chart window and math suite are updated in §2.1, §4 and §4.2; RESULT_MS stays 6000ms because the result beat is sized by the exchange animation, not the round length. The 10s draw rate on live Jupiter ticks was measured for this change (see §3.1) and the resolve rule is unchanged: a flat price is still a draw.**
**Name — LOCKED:** the game is **SAKIYOMI PERPS**. Tagline: **"Sakiyomi — read the market, strike first."** History: "River Hop" and "River Stones" were both rejected by Maxwell ("none", 3 Dec 2026) and are retired as names; the game was renamed Sakiyomi Perps on 3 Dec 2026. The repo will be named **"sakiyomi"** and Maxwell creates it — record that here; do not attempt to create it. See §9, question #2 (RESOLVED) and question #6.

**Decisions locked by Maxwell (3 Dec 2026):** POINTS (play money, no real money, no `$PREDICT`, no smart contracts) · **10-second rounds** (Phase 7, 4 Dec 2026. Was 30 seconds) · asset **SOL** · phone-first · turn-based samurai duel instead of the river game. The river game (`river-game/`, phase 1 built and verified) is **superseded as the submission but NOT deleted** — its engine carries over into this game (§7).

**Do not touch** `~/workspace/hackathon-starter/my-hack/` (StockSplit, already submitted 3 Dec 2026) or `~/workspace/hackathon-starter/river-game/` (read-only reference). No GitHub, no money, no accounts.

---

## 1. Concept (plain language)

**SAKIYOMI PERPS — "Sakiyomi — read the market, strike first."** (*Sakiyomi* 先読み — "reading ahead", anticipating the market before it moves.)

Two samurai face each other in a dojo at dusk. Every 10 seconds there is one exchange, one swing of the swords. Before it happens, you pick your move: **Long** (you think SOL is going up) or **Short** (you think SOL is going down). The real SOL price decides who lands the hit. If you called it right, you slash your opponent — a critical strike, full stake as damage. If you called it wrong, you miss, and he slashes you — you lose your full stake from your life. If the price ends exactly where it started, or you pick nothing, it's a draw — both step back, blades clash, no damage either way. Each slash costs points. Your life bar **is** your points: you start with 1,000, and every hit you take eats into it, a little at a time — you can never bet it all at once. Drain your opponent's life to zero and you win the duel, take a bonus, and face a fresh opponent. Lose all your own life and the duel is over — you start again at 1,000. No wallet, no sign-in. A judge opens the link and is fighting within seconds.

You watch the duel **over your own samurai's shoulder** (§5.4) — his full form from the back, katana in hand, the enemy facing you across the arena. The whole interface is **ancient feudal Japan** — woodblock print, ink brush, vermillion and gold on paper (§5.5) — not a modern dashboard.

---

## 2. Mechanics (exact numbers)

### 2.1 Constants

| Constant | Value |
|---|---|
| Your life (start) | **1,000 points** — this IS your points balance |
| Your life (cap) | **1,000** — life never goes above 1,000 (see §2.4) |
| Opponent life pool | **500** (proposed, tunable — see §9, question #4) |
| Round length | **10 seconds**, lock in the last 2s (Phase 7, 4 Dec 2026. Maxwell: fast-paced rounds. Was 30s, lock 5s) |
| Stakes (stake sheet) | **10 / 50 / 100**, default **50** (remembered afterwards). A small stake button beside Long/Short opens a sheet with the three stakes. A stake above your life is not offered (stake ≤ life, §2.3) |
| Asset | **SOL** (USD price — Jupiter primary, CoinGecko fallback, §4.1) |

### 2.2 The two moves

| Move | Prediction | Meaning at resolve |
|---|---|---|
| **Long** | SOL goes **UP** | Final price ends **above** the round-start price |
| **Short** | SOL goes **DOWN** | Final price ends **below** the round-start price |

One move per round. **Re-pick is allowed before the lock** (same as the river re-hop rule: tap a different move and the pick changes; the pick standing when the lock hits is the one that counts). If you never pick, the round is a **draw** — both step back, blades clash, no damage either way. If the final price ends **exactly equal** to the round-start price, that is also a **draw**, no matter what was picked.

### 2.3 Damage — full stake, both ways

- **Correct call (Long or Short) → damage = your full stake to the opponent's life.** Your life does not change.
- **Wrong call (any move) → you lose your full stake from YOUR life.** The opponent's life does not change.
- **Draw (flat price, or no pick) → no damage either way, streak unchanged.**

**Why both moves deal the same damage.** The two moves are symmetric — same stake, same damage, same risk. Neither move is the free-money move, because neither move wins more often by construction: the price either ends above where it started or below it, and the only edge is reading the market. There is no third, likelier move to price down any more (the old half-damage rule belonged to the retired third move — see §3). That balance is the point — do not change the damage numbers without Maxwell's call.

**Why a correct call does NOT add life to you.** In the river game a win added the stake to your balance. In a duel that would be healing on every hit, and the life bar would need an ever-growing scale. Here the reward for a correct call is damage to the opponent and progress toward winning the duel. Life comes back only through the duel-win bonus (§2.4). The builder must NOT copy `applyResult` from the river blindly — the win branch changes (see §7).

**Stakes are whole numbers, so damage is always whole.** No rounding is ever needed in phase 1.

**You cannot stake more than your life.** A stake chip larger than your current life is disabled (greyed out, tappable only for a small shake + "Not enough life" hint). This is a deliberate fix over the river game, where a loss could in principle push a low balance below zero. If your life drops below 10 (the smallest stake), the fresh-start rule fires immediately (§2.5) — you are never stuck with a life you cannot play with.

| Stake | Correct call damage | Wrong: life lost | Draw: damage |
|---|---|---|---|
| 10 | 10 | 10 | 0 |
| 50 | 50 | 50 | 0 |
| 100 | 100 | 100 | 0 |

### 2.4 Winning and losing a duel

- **You win the duel** when the opponent's life reaches **0**: streak **+1**, **bonus +100 life** (heals you, up to the 1,000 cap — if you are already at full life the bonus heals nothing; the streak is the reward for a flawless duel), **duels-won +1**, and a **fresh opponent at full 500 life**. The next round starts a new duel immediately — there is no lobby, no waiting.
- **You lose the duel** when your life reaches **0**: see §2.5.
- **Streak** = consecutive winning *rounds* (a winning round +1, a losing round resets to 0, a no-pick round leaves it unchanged) — same rule as river §3.3. Best streak is the highest ever, never decreases. The duel-win streak bonus above is separate: it is +1 to the same streak counter, so winning a duel also extends your streak by one.
- **Duel length, for feel:** at stake 50, a flawless duel takes **10 rounds** (~6 minutes including resolve beats); at stake 100 it takes **5 rounds**; at stake 10 it takes **50 rounds**. If duels feel too long or too short in playtesting, the tuning lever is the opponent life pool (500), not the damage numbers — see §9, question #4.

### 2.5 Bankruptcy — never a dead end (same rule as river §3.5)

- If a loss takes your life to **exactly 0** (or below 10 at load — the river's load rule, carried over), the game immediately grants a **fresh start: your life reset to 1,000**, streak reset to 0, `resets` +1, and a **fresh opponent at 500**. On-screen note, same wording as river: **"Fresh start — 1,000 points back in your pocket. Go again!"**
- History is **kept** across a fresh start (the 0-life round stays in the record).
- The player is never stuck, never asked to pay, never shown a dead end. The fresh-start note must be dismissible and must not block the next round.

### 2.6 Worked examples (the builder must reproduce these exactly)

All examples start from your life 1,000, opponent life 500, unless stated. "You" = your life, "Opp" = opponent life.

**Example 1 — stake 100, correct Long.**

| | You | Opp |
|---|---|---|
| Before | 1,000 | 500 |
| SOL ends above where it started → critical strike, damage = stake = 100 | 1,000 | **400** |

Your life is unchanged on a win. The opponent took the full stake as damage.

**Example 2 — stake 50, correct Short.**

| | You | Opp |
|---|---|---|
| Before | 1,000 | 500 |
| SOL ends below where it started → critical strike, damage = stake = 50 | 1,000 | **450** |

Both moves deal the full stake now — there is no half-damage move any more (§2.3, §3).

**Example 3 — stake 100, wrong.**

| | You | Opp |
|---|---|---|
| Before | 1,000 | 500 |
| You picked Long, SOL ends below where it started → you miss, he slashes you, lose stake = 100 | **900** | 500 |

The opponent's life is unchanged on your miss. Banner copy stays kind, as in river: "So close — −100 life".

**Example 4 — a full duel win in 11 rounds at stake 50 (mixed: 10 correct calls, 1 wrong).**

| Round | Your move | Outcome | You | Opp |
|---|---|---|---|---|
| 1 | Long | Correct, −50 | 1,000 | 450 |
| 2 | Long | Correct, −50 | 1,000 | 400 |
| 3 | Short | Correct, −50 | 1,000 | 350 |
| 4 | Long | Wrong, you −50 | **950** | 350 |
| 5 | Long | Correct, −50 | 950 | 300 |
| 6 | Short | Correct, −50 | 950 | 250 |
| 7 | Long | Correct, −50 | 950 | 200 |
| 8 | Long | Correct, −50 | 950 | 150 |
| 9 | Short | Correct, −50 | 950 | 100 |
| 10 | Long | Correct, −50 | 950 | 50 |
| 11 | Long | Correct, −50 → **opponent 0, duel won** | 950 | **0** |
| Bonus | Duel won: streak +1, +100 life (capped at 1,000), new opponent | **1,000** | **500** |

Ten correct calls × 50 = 500 damage = the whole opponent pool. One loss cost 50 life, and the +100 duel-win bonus healed it back to the 1,000 cap. Total duel time: 11 rounds ≈ 6½ minutes.

**Example 5 — a flat round is a draw.**

| | You | Opp |
|---|---|---|
| Before | 1,000 | 500 |
| You picked Long, SOL ends exactly where it started → draw, both step back, blades clash, no damage | 1,000 | 500 |

The streak is unchanged on a draw. The banner says plainly: "Draw — price ended flat, no damage either way."

**Example 6 — no pick is a draw.**

| | You | Opp |
|---|---|---|
| Before | 1,000 | 500 |
| You picked nothing, SOL ends above where it started → still a draw, no damage either way | 1,000 | 500 |

The round still resolves visibly — the winning move glows, the final price and outcome are shown, history records the draw — but both life bars and the streak are unchanged. The banner says plainly: "No move — no damage either way."

**Example 7 — a flawless duel at stake 100.**

Five correct calls × 100 = 500 damage = the whole opponent pool. Opponent 500 → 0 in **5 rounds** (~3 minutes). At stake 10 the same flawless duel takes **50 rounds**.

**Example 8 — losing everything (bankruptcy).**

Your life is 50, you stake 50 on Short, SOL ends above where it started → wrong → your life 50 − 50 = **0**. Fresh start fires immediately: your life back to **1,000**, streak 0, `resets` +1, fresh opponent at 500, note shown: "Fresh start — 1,000 points back in your pocket. Go again!" The 0-life round stays in history.

---

## 3. The third move and its range system — RETIRED (not a rule)

> **RETIRED 4 Dec 2026 (Maxwell's call, Phase 6 Revised, 07:29 WAT): the game is TWO MOVES ONLY — Long and Short. The third move (Guard: "SOL stays almost still") and the whole adaptive range system that priced it are gone — code, tests, UI copy and history fields, all of it.** What used to live here — the adaptive range (1.0 × trailing median 30s move over the last 5 min, clamped, frozen per round, ±0.12% default), the half-damage rule for a correct third-move call, the volatility labels (calm / steady / lively / wild) — is struck-through history now, not a live rule. Do not reintroduce any of it without Maxwell reversing the call. The retired code's tests live in `verify/retired/`; the measurement logs stay in `verify/` as evidence (`jupiter-long-analysis.log`, `adaptive-backtest.log`).

There is no range any more. Resolve is a plain comparison (§4): the final price ends above the round-start price → Long wins; below it → Short wins; exactly equal → draw.

### 3.1 The flat-price floor — why draws happen, and why the feed matters

Source: `river-game/verify/sol-moves-extended.log` — **109 live ticks over 10 minutes** (SOL $64.97 → $65.71), scored as **104 overlapping 30-second windows**. **49 of the 104 windows (47%) were completely flat — 0.000% move.** The feed sits still: the CoinGecko Demo price often returns the same value tick after tick inside a 30-second window, so the final price equals the start price exactly.

Under the two-move rules a flat window is a **draw**, not a win for anyone. So on a slow feed nearly half of all rounds draw — the game still plays, nobody is hurt, but the duel drags. That is a feed problem, not a balance bug, and the fix is the same as it was before: a fast feed (§4.1 — Jupiter primary, per the locked decision; Pyth failed verification, see §9 question #5). Per-second Jupiter ticks should shrink the flat floor sharply, so draws stay rare and a round is decided by the market, not by a feed that sat still. Say so honestly in the build report; do not tune the rules pretending the floor does not exist.

**Honest caveat on the numbers:** the 104 windows overlap, so they are only ~20 independent rounds' worth of evidence — the percentages are a guide, not exact.

**PHASE 7, 4 Dec 2026 ~17:40 WAT: the 10s draw rate on live Jupiter was measured before the round change (`verify/phase7-draw-rate.mjs`, log + ticks saved). 6 minutes at the real 2s poll cadence: 171 polls, 160 with a price, 11 errors (all HTTP 429). 155 overlapping 10s windows, 0 exact-zero (0.0%). 28 non-overlapping 10s windows, 0 exact-zero. The price changed on 89.3% of polls (142/159). Median 10s move 0.0452%. 15.5% of windows moved less than 0.01%, but never exactly zero. Why: Jupiter returns usdPrice at 12 to 15 decimals, so the price moves in tiny increments constantly and the final price essentially never equals the start price exactly. The same run scored 147 overlapping 30s windows as a baseline: also 0 exact-zero. Conclusion: on live Jupiter, draws from flat prices are effectively zero at 10s. No resolve-rule change is needed. One honest caveat: 6.4% of polls hit HTTP 429, and the game answers a 429 with the last good price as cached. A round that starts and ends on the same cached tick would draw. That is the honest outcome when the feed did not move, not a rule bug. Max gap between good ticks in the run was 6.3s, so no 10s round went tickless.**

## 4. Round flow, step by step

One round is 10s of play plus a short resolve/result beat, then the next round auto-starts. Total cycle ≈ **17.5s**.

> **CORRECTION — 3 Dec 2026 (phase 3, evidence in `verify/phase3/result-ms-decision.md`): RESULT_MS 3000ms → 6000ms, so the round cycle is now ≈37.5s (30 + 1.5 + 6), not ≈34.5s.** The gate assessed the exchange-vs-beat overrun as NO BREAK, but phase 3 measured it: LOSE exchanges overran the 3s beat by 0.1–1.2s (last active frame 3118–4192ms) and a crit WIN was still in full flight at ~3.6s, settling ~4.8s. 6000ms covers the worst observed completion (~4.8s) with ≥1.2s margin. Cost, recorded honestly: on a fast phone a win exchange takes ~1.5–2.3s wall, so the 6s beat leaves ~3.5s of idle tail (banner up, fighters idling) before the next round. The alternative — ending the beat when the exchange finishes (RESULT_MS as a minimum) — needs a duel.ts timer redesign and is a follow-up if Maxwell finds the tail draggy.**

> **PHASE 7, 4 Dec 2026 (Maxwell: 10-second rounds): the round is now 10s, so the cycle is ≈17.5s (10 + 1.5 + 6). RESULT_MS stays 6000ms: the beat is sized by the exchange animation (§6, ~4.8s worst observed), not by the round length, so a shorter round does not shorten it. Honest cost: the 6s beat is now longer than half the round, so the idle tail (~3.5s on a fast phone) is a bigger share of each cycle. If Maxwell finds the wait between rounds draggy at 10s, the fix is the phase-3 alternative (end the beat when the exchange finishes), not a shorter RESULT_MS.**

The timer is the single source of truth; all states derive from elapsed time, not from chained timeouts that can drift. (Same state machine as river §2, with hops replaced by sword moves.)

| State | Time (round clock) | What the player sees | Input |
|---|---|---|---|
| **OPEN — choose your move** | **0:00–0:08** (first 8s) | Countdown counts down; live SOL price ticks; the two samurai idle (§6); the two move buttons glow gently in turn ("pick a move"); stake button active; each button shows the round-start price as the line to beat ("Above $65.71" / "Below $65.71") | Tap a move → your samurai steps into stance for that move. Tap another move before lock → **re-pick**: the stance changes, the last move standing at lock is the pick. Tap the stake button to open the stake sheet (10 / 50 / 100); a stake larger than your life is not offered |
| **LOCKED — last 2 seconds** | **0:08–0:10** | Countdown turns amber and **pulses every second**; move buttons dim and show a small lock mark; stake button disables; banner text: "Locked in!" + the chosen move's name. If the player never picked: "No move this round — watch it play out." Both samurai settle into fighting stance — the fight is about to happen | Move taps and stake changes **disabled** (taps give a tiny shake + the lock is shown, not an error) |
| **RESOLVING** | **0:10–~0:11.5** (~1.5s) | Price freezes at the final price; a "Settling…" shimmer runs across the arena; the winning move begins to glow | No input |
| **RESULT — the exchange** | **~0:11.5–~0:17.5** (~6s — lengthened from ~3s, see the §4 correction note, 3 Dec 2026) | The slash animation plays (§6): correct = you step in and land the critical strike, opponent flinches and is knocked back; wrong = you swing at air, he slashes you, you flinch; draw = both step back, blades clash, no damage; life bars animate to their new values with a count-down/up; result banner: "Critical hit! −50 to him" / "He got you — −50 life" / "Draw — price ended flat, no damage either way" / "No move — no damage either way"; streak flame updates | No input (round is over) |
| **NEXT ROUND** | auto, immediately | New round clock starts at 0:00; new round-start price snapshot; both samurai return to idle stance; round number +1; history records the finished round (including opponent life after, and the duel number) | OPEN again |

### Rules that must hold

- **Lock window = last 2 seconds (t = 8s → 10s).** Never shorter, never silent: the lock must be visible (amber pulse + lock mark + "Locked in!") at least 1 second before it bites.
- **Countdown display:** big seconds remaining (`:08`, `:05`, `:02`…), plus a draining progress bar. Under 2s the number pulses and turns amber.
- **If the player never picks:** the round still resolves visibly — the winning move glows, the final price and outcome are shown, history records a draw, **both life bars unchanged, streak unchanged**. The result banner says plainly: "No move — no damage either way."
- **If the price feed is in demo mode:** the round plays exactly the same; the demo badge (below) is what changes, never the rules.
- **Round number** increments every round and is shown in the HUD ("Round 12"). **Duel number** is shown too ("Duel 3").
- **Timer robustness:** the round clock is derived from `Date.now()` against the round-start timestamp (recomputed every 100ms tick), so a backgrounded tab or a slow frame does not stretch a round. On tab return, the UI jumps to the correct state for the elapsed time. (Next.js 16 gotcha: `Date.now()` must never be read during client render — keep it in effects/ticks and mirrored state, as river-game does with its `nowMs` pattern.)
- **Resolution math** (pure function, unit-testable): `pct = (F − S) / S × 100`, where S = round-start snapshot, F = final price (one final fetch at resolve if the last poll is older than 2s). `F > S` → **Long** wins. `F < S` → **Short** wins. `F == S` → **draw** — no damage either way, no matter what was picked. There is no range, no threshold, no third outcome to price: the comparison is the whole rule.

### Price attribution — honest, on screen, always

- When live on Jupiter: **"Data by Jupiter"** in small type at the bottom of the screen. When live on the CoinGecko fallback: **"Data by CoinGecko API"**.
- When demo: a **"Demo data — sample prices, not live"** badge, top of the arena, always visible for the whole time demo mode is active, never buried in a footer. **Never call demo numbers live.** The result banner shows the numbers either way: "Started $65.71 → ended $65.76 (+0.08%) — up, above where it started."

### 4.1 Price feed — Jupiter (lite-api) PRIMARY, CoinGecko fallback, demo last

- **PRIMARY: Jupiter lite-api price v3 (Maxwell's pick, 3 Dec 2026).** No key needed. **Verified working from this VM** (live SOL price, HTTP 200, agrees with CoinGecko within 0.3% — see `verify/jupiter-fresh-2026-12-03-analysis.log` and the route's own notes in `src/app/api/price/route.ts`). Client: the server route `/api/price` in dev, and the client-direct Jupiter fetch on the static GitHub Pages export (CORS-proven — see `src/lib/price.ts` header). Poll every 2s (§7).
- **WHY Jupiter, not CoinGecko Demo:** the river game proved the CoinGecko Demo feed is too slow for 10-second rounds. **47% of measured 30s windows were completely flat (0.000% move)** (§3.1), which under two-move rules means nearly half of all rounds draw. A feed that sits still for half the rounds makes the duel drag. A fast feed that genuinely updates inside a 10-second round keeps draws rare and every round decided by the market.
- **FALLBACK: the CoinGecko Demo key** (already working in the river game — copy that route as-is, §7). The CoinGecko route is kept in the build as the fallback, not deleted. On the fallback the game plays exactly the same; the attribution line says so ("Data by CoinGecko API"), and the flat-draw rate will be higher — say so honestly, do not hide it.
- **RETIRED — Pyth Network (Hermes) is NOT the feed.** It was the provisional primary (3 Dec 2026 ~11:37 WAT) and **failed verification: Hermes has required an API key on every price request since the Pyth Core upgrade of 26 Aug 2026** (verified 401s — see `verify/pyth-check.log`). The "free, no key" claim was wrong and is struck from this spec. Do not re-add Pyth without a key Maxwell provides and a fresh server-side verification. Fallbacks if Jupiter ever fails, in order: **(a)** the CoinGecko Analyst live stream, if the Analyst key Maxwell claimed ever lands by email; **(b)** the OrbitFlare free dev plan. Whichever feed is live, the accuracy rules in §4.2 stand.

### 4.2 Accuracy rules — how charts and numbers stay accurate

These rules are binding on the build, not guidance. They are referenced in §7 (the price route and `price.ts` implement them).

- **(a) One round, one source.** The round locks its start price and resolves on the **SAME source** — never mix sources inside a round, or a result can flip. The source is locked with the round-start snapshot at t=0 and stays locked until the round resolves.
- **(b) Always show source + freshness on screen.** Every price shown carries its source and how fresh it is, e.g. **"SOL $65.71 · Jupiter · 2s ago"**. If the feed stalls, **say so on screen** — show the stall ("Price feed stalled — last tick Xs ago") — **never show a stale price as fresh**.
- **(c) If the primary dies mid-round, finish the round on the fallback and label it.** The round completes on the fallback source, the screen says so ("Finished on CoinGecko fallback"), and the history entry records the source switch. **If both die, demo data with the "Demo data — sample prices, not live" badge** (same honesty rule as StockSplit / river) — the round still plays, the rules never change, only the badge does.
- **(d) The in-round "chart" is the live price line drawn from the round's real ticks (start → now), plus the round history list.** No long-history chart is needed. This game is about the next 10 seconds. The chart window IS the round: ticks reset at each round start, so the line covers exactly one 10s window (about 5 ticks at the 2s poll cadence). The line is drawn only from ticks that actually arrived on the round's locked source; a stalled feed shows a flat line **and** the stall label from (b), never an invented curve.

---

## 5. Three.js scene plan

### 5.1 Stack

- **Three.js**, installed fresh in this app: the builder runs `npm install three` plus `npm install -D @types/three`. Three.js is **NOT** installed in `river-game` or `my-hack` (verified this round — neither `package.json` lists it), so do not assume it is already there. Baseline stack mirrors river: **Next.js 16.4.6, React 19.3, Tailwind CSS v4**. GSAP 3.15.1 and Motion 14.14.0 are available for UI/timeline work; the 3D fight itself is driven by Three.js inside a single `requestAnimationFrame` loop — do not run a second rAF loop for the scene.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing route handlers or app code (Next.js 16 breaking changes — per the `AGENTS.md` agent-rules block in both apps).
- **Next.js 16 gotchas carried from river** (do not rediscover them): no `export const dynamic` in route handlers — Cache Components rejects it (the river price route is request-time anyway because it fetches an external URL with `cache: "no-store"`); no `Date.now()` in client render — clock values live in state updated by a tick; **dev server via `localhost`, not `127.0.0.1`** (the river README serves on `http://localhost:3000`).

### 5.2 The samurai — procedural geometry only, no models

Both fighters are built **entirely from Three.js primitives** (boxes, cylinders, cones, spheres, torus segments) assembled in code. No downloaded models, no textures, no external files (§8). The construction must read as a **full samurai** at a glance on a phone — silhouette first, detail second. **Viewing note (over-the-shoulder camera, §5.4): the player is seen from the back, so his back armour, shoulder plates, headband ties, and the katana held ready over his shoulder are the parts that must read best; the opponent faces the camera, so his front — chest plate, helmet crest, and face shadow under the brim — is what must read best.** Build both fighters fully (they turn during slashes and win/defeat poses), but spend the detail budget where the camera looks.

| Part | Construction (primitives) | Notes |
|---|---|---|
| Legs / hakama | Flared cylinder (wide trousers) over two short cylinders | Wide stance, feet apart — the fighter must look planted |
| Torso / armour | Stacked, slightly curved boxes as plate armour (dō), with a narrower box as the chest plate | Plates overlap visibly; the silhouette is a broad torso, not a tube |
| Arms | Cylinders, upper + forearm, with sphere joints | Right arm holds the katana; left arm rests near the hip or guards |
| Katana | Thin long box (blade) + short cylinder (handle) + small disc (guard) | The blade is the brightest element on the fighter — it must catch the light and read in every frame |
| Head / helmet | Sphere (head) under a cone + brim disc (kabuto helmet) with a small crest | Stylised, not realistic — clean shapes, no face detail |
| Headband | Thin box around the forehead + two short trailing boxes (ties) that flutter in the idle sway | The headband is the character's personality; it moves (§6) |
| Sash / belt | Torus segment or flattened box around the waist | Breaks the torso/hakama join |

Both fighters use the **same construction, different colours** — that is what makes the duel read instantly as "you vs him". Scale: each fighter ~55–60% of the arena height so both fit the phone screen with room for the HUD above and the move buttons below.

### 5.3 Colours

- **Player — PROPOSED, UNCONFIRMED, Maxwell's call:** Maxwell's Hyperliquid colours — **mint `#97FCE3` on deep green `#03211C`**. Proposed as mint armour plates and headband on a deep-green hakama and under-robe, with the mint katana-guard as the accent. **Do not treat this as locked.** If Maxwell picks something else, it is a palette swap on the same geometry — the construction does not change. See §9, question #1.
- **Opponent — locked:** Solana colour scheme — **purple `#9945FF` / green `#14F195` gradient**. Two-tone armour: purple plates, green headband/sash/accents (or a vertex-colour gradient across the plates from purple at the shoulders to green at the waist — builder's choice, whichever reads cleaner at 390px).
- **Arena — clean minimal dojo at dusk:** dark floor plane (deep green-charcoal, not black), a soft radial glow under each fighter, a dusk gradient backdrop (deep teal → dusky purple at the horizon), and **Solana gradient accent strips on the opponent's side only** (a thin purple-to-green vertical glow at the arena edge behind him) so the two sides of the screen feel different at a glance. No clutter: no crowd, no banners, no furniture. The fighters are the scene.
- **Lighting:** hemisphere light (dusk sky/ground) + one directional key light from the front-top + a subtle mint rim light on the player and a purple/green rim on the opponent. **No shadow maps in phase 1** — fake blob shadows (dark translucent circle planes under each fighter) instead; they are cheap and they never flicker on a phone GPU.

### 5.4 Camera and layout — phone-first

- **Fixed third-person over-the-shoulder view — NOT side-on (side-on was the v1.0 plan and is replaced by this addendum; do not build it).** The camera sits **behind and slightly above the player's samurai, angled down from the top of his head**, as if you are levitating behind him. You see **his full form from the back, holding the katana**, and **the enemy clearly in front of him, facing the camera**. Framing on a 390px phone: the player occupies the lower foreground (roughly the bottom third, slightly left of centre, his back and sword filling the near field without covering the opponent), the opponent stands mid-ground centre-right, large enough to read his stance and flinch, with arena and dusk sky behind him. The camera is **locked** in this position — no orbit controls in phase 1, no free camera. The only camera movement is scripted: a subtle push-in as your samurai steps in for a slash, and the short shake on a critical hit (§6). **Risk to check in the prototype:** the player's body must never hide the opponent — if his head or sword covers the enemy at any point in the idle or slash, pull the camera up/back or shift the player off-centre until the enemy is always visible. That framing check is part of feasibility, not polish.
- **390px phone-first:** the 3D canvas fills the arena zone between the HUD (top) and the move buttons (bottom); the whole game stays in a **max-width 430px** column on desktop, same as river. No horizontal overflow at 390px. All tap targets (move buttons, stake chips) ≥44px.
- **Performance budget (hard):** no external models, textures, or downloads of any kind; **one rAF loop** for the whole scene; **pixel ratio capped** (`Math.min(devicePixelRatio, 2)`, and 1.5 if the phone struggles in testing); low primitive counts (each fighter is tens of meshes, not hundreds); the rAF loop **pauses when the tab is hidden** and resumes on return; `prefers-reduced-motion` is honoured — the fight becomes stepped poses with no arc, shake, or slow-mo (same rule as river §6.2), and an in-app motion toggle is phase 2, not phase 1. (Open question: whether Maxwell's iPhone has Reduce Motion on — ask, don't assume.)

### 5.5 UI direction — ancient feudal Japan (ukiyo-e)

The whole interface — not just the arena — is **ancient feudal Japan: woodblock print / ink-brush (ukiyo-e)**. This is the UI direction for the entire game, and **every HUD element follows it**. Nothing on screen may look like a modern dashboard: no glass cards, no neon pills, no generic progress bars, no system-blue buttons.

**Palette (exact hexes):**

| Token | Hex | Use |
|---|---|---|
| Paper | `#F2EAD8` | HUD background, banner ground, paper texture base |
| Paper dark | `#E4D7BC` | Panel edges, secondary paper surfaces |
| Ink | `#1A1712` | All text, brush-stroke rules, fighter silhouettes in UI |
| Vermillion | `#C73E2C` | THE accent: life lost, lock state, Strike buttons' active edge, torii motifs, result banners for a hit taken |
| Gold | `#C9A227` | Life remaining (gold fill in the life bars), streak marks, win glow, ornamental rules |
| Deep green | `#03211C` | Player's colour carried into the UI (his life bar ground, his name mark) — ties the HUD to the fighter |
| Mint | `#97FCE3` | Player accent only, sparing (his life numbers, his move highlight) |
| Solana purple | `#9945FF` | Opponent's life bar ground / name mark |
| Solana green | `#14F195` | Opponent accent only, sparing |

**Elements — how each one looks in this world:**

- **Life bars:** horizontal **brush-stroke bars** — a rough inked outline (uneven edge, as if brushed, not a perfect rectangle), gold fill for life remaining, draining to leave a vermillion-stained empty track as life is lost. Your bar carries a small mint mark; the opponent's carries a purple/green mark. The numbers sit beside the bar in ink, tabular numerals.
- **Timer / countdown:** the seconds are large ink numerals on paper, with a thin vermillion brush ring (or a draining ink stroke) instead of a modern progress bar. Under 2s it turns vermillion and pulses. Same behaviour as §4, feudal dress.
- **Move buttons (Long / Short):** paper tablets with ink kanji accents and plain-language labels in ink (e.g. a large kanji character above the words "Long" — kanji as a decorative accent, the English words do the explaining). Under each name, the plain words: Long — "SOL goes up", Short — "SOL goes down"; and the round-start price as the line to beat ("Above $65.71" / "Below $65.71"). Selected move: vermillion border + gold seal-stamp mark. Locked: ink-grey wash over the tablet + a small lock seal.
- **Stake chips (10 / 50 / 100):** small **gold coin** discs (stamped circles with a square hole motif, like old coinage) — the selected stake is the raised, brighter coin.
- **Result banners:** a vertical **hanging scroll** (paper strip with ink top/bottom rules) that drops in with the result — "Critical hit!" in ink with a vermillion seal stamp beside it; a loss banner is the same scroll, ink only, no red wash across the screen.
- **Demo badge / attribution:** the demo badge is a small vermillion seal-stamp ("Demo data — sample prices, not live") at the top of the arena; "Data by Jupiter" (or "Data by CoinGecko API" when the fallback is serving) is small ink text on paper at the bottom.
- **Torii-gate motifs:** a thin torii silhouette marks the top of the arena / the duel counter ("Duel 3" sits under a small torii). Use sparingly — one or two motifs, not a border of them.
- **Paper texture:** generated in code (canvas noise / subtle grain overlay), **never a downloaded image** (§8). The texture is a faint grain over paper surfaces, not a photo background.
- **Kanji:** rendered as text with system fonts (no font download). Kanji is decoration and flavour — every game-critical meaning is always in plain English words too, so nothing depends on reading kanji.

**Rule that governs all of it:** clean and clear still applies. The ukiyo-e direction is a skin, not clutter. If a decorative element makes a number, a button, or a life bar harder to read at 390px, the decoration goes — legibility beats authenticity every time. The builder proves it with 390px screenshots of every HUD state (open, locked, result win, result loss, fresh start).

---

## 6. Animation list — the fight must look legit

The whole game stands or falls on this section. A static pair of samurai with a number changing is a dashboard, not a duel. Every animation below is **triggered by a game event, not ambient decoration**, and must be verified live (transforms sampled in the browser + MP4 proof — see §10 on the capture limitation).

| # | Animation | Trigger | Length | What it must read as on a phone |
|---|---|---|---|---|
| 1 | **Idle breathing / sway — EXPLICIT REQUIREMENT, not polish** | Always, in OPEN and LOCKED, and between rounds | Continuous, ~2.4s cycle | The player samurai **must have visible idle motion at rest** so his full form reads even between rounds: chest rises and falls with breathing, the katana is held ready (tip steady, slight sway), weight shifts from foot to foot, headband ties flutter. He is seen from the back (§5.4), so the motion must read from behind — shoulder rise, sway, sword sway. If he stands still like a statue between rounds, the requirement has failed. The opponent idles too (same cycle, offset phase so they never move in lockstep). Cheap: rotation/position only. Verify live: sample the player's shoulder/chest transform at two points in the idle cycle — the values **must differ**. |
| 2 | **Step-in + slash arc with katana trail** | RESULT, on a correct call (yours) | ~0.7s | Your samurai steps forward toward the enemy (camera pushes in subtly behind him — it never orbits or swings around), the katana sweeps a visible arc (a fading translucent arc mesh / trail behind the blade), and the swing *ends* on the opponent. The arc must be big enough to see at 390px — if the trail is invisible on a phone, the slash does not exist. From over the shoulder, the swing crosses the frame toward the enemy; the enemy's flinch (§6 #3) is what sells the contact. |
| 3 | **Hit flinch + knockback** | RESULT, on the fighter who got hit | ~0.5s | The hit fighter jerks back a step, torso recoils, head snaps back slightly, then recovers. Must be unmistakable: the audience must know *who* got hit without reading any text. |
| 4 | **Draw — blades clash, both step back** | RESULT, on a draw (flat price, or no pick) | ~0.6s | Both samurai step back a half-step and their blades meet in the middle with a small clash, then relax. It must read as "nobody won this one", not as a missed swing — no flinch, no knockback, no damage. The result banner carries the words ("Draw — price ended flat, no damage either way" / "No move — no damage either way"). |
| 5 | **Injury states as life drops** | Continuous, driven by life value | Persistent | As your life falls: stance widens and staggers (feet further apart, torso leaning), idle sway slows, and at low life (<300) a **cracked armour** treatment appears — darker crack lines on the chest plate (thin dark boxes/decals on the plate surface) and the headband hangs limp. Same treatment on the opponent as his life falls. A judge glancing at the screen must be able to tell who is winning from the fighters' bodies alone. |
| 6 | **Critical hit — slow-mo + camera shake + flash** | RESULT, on a correct call (Long/Short) | ~0.9s total | The slash lands, time slows for ~0.4s (the swing and flinch play at ~0.3× speed), the camera shakes briefly (±4px, no more), and a quick white/mint flash sweeps the arena. This is the payoff moment — it must feel like a hit, not a UI update. Never a full-screen red flash on a loss (same rule as river: loss feedback is clear but gentle). |
| 7 | **Win pose** | Duel won (opponent life → 0) | ~1.5s, holds into the next duel's start | Your samurai raises the katana high / sheathes it slowly, standing tall; the opponent is on one knee. The +100 bonus and "Duel won!" banner land on this beat. |
| 8 | **Defeat slump** | Duel lost (your life → 0) | ~1.5s, holds into the fresh start | Your samurai drops to one knee, head bowed, katana tip touching the floor; the opponent stands over him. Then the fresh-start note appears and both reset. Kind copy only — no humiliation framing. |

**Motion ownership:** Three.js owns all fighter/scene motion (driven by the single rAF loop). GSAP owns UI timelines (countdown pulse, life-bar count animation, banner entrance) and Motion owns button press states — same split as river §6.1, with the 3D fight added as Three.js's job. No Lenis, no ScrollTrigger — this screen does not scroll.

---

## 7. What carries over from the river game (exact files)

**Rule: copy files into the new app, never import across apps.** The river game is a separate Next.js app; the samurai app must not import from `../river-game/src`. Copy the file, rename the game-specific parts, adapt the math in §2.3. The river files below were read this round and are the exact sources.

| River file | What it is | What changes for samurai |
|---|---|---|
| `src/app/api/price/route.ts` | Server price proxy: CoinGecko Demo fetch with the Demo key (server-side only, never returns the key), 2s upstream cache, returns `{ price, at, source: "live" \| "live-cached" \| "demo" }`; on 429 serves cache as `live-cached`; no key → `demo`. No `export const dynamic` (Cache Components rejects it). | **The Jupiter client (lite-api price v3, no key) is the PRIMARY feed (§4.1), verified working from this VM. The CoinGecko route is KEPT as the fallback** (same behaviour as river, same key, same cache) and the route reports which source served the price. The one-source-per-round rule (§4.2a) is enforced here: a round's source is locked at its start snapshot. **Pyth is RETIRED — it failed verification (401s, needs a key since Aug 2026); see §4.1.** |
| `src/lib/price.ts` | Client price hook (2s poll of `/api/price`, pauses when tab hidden, final `refresh()` at resolve) + pure `resolveOutcome(startPrice, finalPrice)`, `pctChange()`, `formatPrice()`; switches to demo feed after 2 consecutive failed polls; probes live to recover. | **`resolveOutcome` is now a plain comparison — no range, no third argument: end higher = Long wins, end lower = Short wins, end equal = draw.** New: a `source` field on every price (`"jupiter" \| "coingecko" \| "demo"`), freshness/stall detection (last-tick age shown on screen, stall labelled — §4.2b), and the one-source-per-round rule (§4.2a): the hook locks the round's source at the start snapshot and never swaps it mid-round; a mid-round primary death finishes the round on the fallback and labels it (§4.2c). Poll cadence: 2s on Jupiter, 2s on the CoinGecko fallback. |
| `src/lib/points.ts` | Pure points math, no React: `STARTING_BALANCE = 1000`, `STAKES = [10, 50, 100]`, `DEFAULT_STAKE = 50`, `payoutMultiplier`, `potentialReturn`, `resolveChoice`, `applyResult`, `applyStreak`, `checkBankruptcy`. River worked examples (§3.2) are its test cases. | **Adapt, do not copy blindly.** New functions: `damageFor(choice, stake)` — correct call → full stake, wrong → 0 damage to opponent and −stake to your life; `applyDuelRound(yourLife, oppLife, stake, choice, winner)` returning both new life values. The river win branch (balance += net) is **replaced** by §2.3 (your life unchanged on a win; damage goes to the opponent). `applyStreak` and `checkBankruptcy` carry over unchanged, plus the duel-win bonus (+100 life, capped at 1,000) and the stake ≤ life rule (§2.3). The worked examples in §2.6 are the new test cases. |
| `src/lib/storage.ts` | localStorage load/save with exact key names, max-10 history (newest first), debounced save ≤200ms, never stores secrets. | Copy the pattern, **new key prefix `samuraiduel:` — never reuse `riverstones:` keys** or the two games will share saves. Keys: `samuraiduel:life`, `samuraiduel:opponentLife`, `samuraiduel:stake`, `samuraiduel:streak`, `samuraiduel:bestStreak`, `samuraiduel:duelsWon`, `samuraiduel:history`, `samuraiduel:resets`. History entries gain `opponentLifeAfter` and `duel` (duel number) alongside the river fields (`round`, `choice`, `outcome`, `stake`, `pointsChange`, `balanceAfter`, `startPrice`, `finalPrice`, `at`). |
| `src/lib/demo-feed.ts` | Clearly-labelled random-walk demo price generator (seeded near a plausible SOL level, ticks every 2s, occasional ±0.4% jump so rounds can resolve above/below). | Copy as-is. Same seed behaviour; update the seed level only if SOL has moved far from it. **Stays as the last resort only** — both live sources dead (§4.2c) — with the demo badge on screen the whole time. |
| `src/components/river-game.tsx` | The state machine: `Date.now()`-based round clock (100ms tick), phases open → locked → resolving → result → next round, `ROUND_MS = 30000`, `LOCK_AT_MS = 25000`, `RESOLVE_MS = 1500`, `RESULT_MS = 3000`, snapshot at t=0, one final fetch at resolve if last poll >2s old, re-pick before lock, persistence, bankruptcy handling, dev-only test hook. | Copy the skeleton, rename to the duel state machine. Same constants (30s / 5s lock / 1.5s resolve), except RESULT_MS is 6000 (6s result — §4 correction note, 3 Dec 2026). Hop logic becomes move-pick logic; frog position code is dropped; the slash animation (§6) is triggered from the same resolve/result beat where the river triggered its win/loss feedback. |
| `src/components/hud.tsx` + `src/components/result-banner.tsx` | HUD (balance, streak, round, live price, demo badge, countdown, stake picker) and result banner (win/loss/no-hop + points count-up + fresh-start note). | Adapt: HUD gains **two life bars** (yours + opponent's) and the duel number; the stake picker is the same 10/50/100 chips with the stake ≤ life rule; the banner copy becomes duel copy ("Critical hit! −50 to him" / "He got you — −50 life"). **All HUD elements follow the feudal-Japan ukiyo-e direction in §5.5** — brush-stroke life bars, paper tablets, gold-coin stake chips, hanging-scroll banners. No modern-dashboard styling anywhere. |

**The API key.** The CoinGecko Demo key lives in `my-hack/.env.local` as `COINGECKO_API_KEY`. It is provisioned to the new app by copying that line into `samurai-duel/.env.local` with a **non-printing shell command** (grep the line straight into the file — no `cat`, no `echo` of the value, no pasting it into chat or a file that gets committed). `samurai-duel/.env.local` **must be in `.gitignore`** and must never be committed. The key must never appear in any client component, any `NEXT_PUBLIC_*` variable, or any response body. **The key value is never printed anywhere — not in this spec, not in code, not in a report.** The full build (key provisioning, secret grep of client bundles, live-feed verification) is the build round's job, not this spec round's. **Jupiter needs no key** — the Demo key above is for the CoinGecko fallback route only.

**What does NOT carry over:** the river theme (no sky/water palette, no frog, no stones — §5 is the new look); `hopper.tsx`, `river-scene.tsx`, `stone.tsx` (replaced by the Three.js scene in §5); the river payout table (§2.3 replaces it).

---

## 8. Asset plan

- **Everything procedural in code.** Both samurai, the katana, the dojo, the lighting, the slash trail — all built from Three.js primitives and code. No downloads, no paid assets, no external models, no textures, no stock images.
- **Ukiyo-e UI assets are procedural too.** The paper grain (§5.5) is generated in code (canvas noise overlay), brush-stroke bar outlines and torii motifs are drawn shapes/SVG in code, kanji is system-font text. No downloaded paper textures, no downloaded brush fonts, no image files for the UI.
- **Fonts:** system stack only, no webfont downloads (same rule as river §1.2) — `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`, tabular numerals for prices and life values. Kanji renders through the system fonts already on the device.
- **Copy rule (Maxwell's standing rule):** plain language, no jargon. Moves say "Long" and "Short" — Long: "you think SOL goes up", Short: "you think SOL goes down". Damage says it plainly: "Right call: he loses your stake. Wrong call: you lose your stake." Buttons say "Fight!" / "Locked in!" — not "Submit prediction". Errors say what happened in plain words.
- **No sound in phase 1** (same as river — sound is phase 2).

---

## 9. Open questions (for Maxwell — nothing here is decided by the builder)

1. **Player colours.** Proposed: his Hyperliquid mint `#97FCE3` on deep green `#03211C` (§5.3). **UNCONFIRMED — his call.** The opponent's Solana purple/green is locked; the player's colours are not.
2. **Game name — RESOLVED.** **SAKIYOMI PERPS**, tagline "Sakiyomi — read the market, strike first." Locked by Maxwell 3 Dec 2026 ~11:37 WAT. "River Hop" and "River Stones" were both rejected ("none", 3 Dec 2026) and are retired as names. Ship all submission copy under Sakiyomi Perps.
3. **The third move and its range system — RETIRED 4 Dec 2026 (Maxwell's call, Phase 6 Revised).** The game is two moves only (Long / Short); the third move and its adaptive range system are gone with the half-damage rule and the volatility labels (§3 is the retirement note). Do not reintroduce any of it without Maxwell reversing the call.
4. **Opponent life pool tuning.** 500 proposed: 10 flawless rounds at stake 50, 5 at stake 100, 50 at stake 10. If duels feel too long or too short in playtesting, this number — not the damage numbers — is the lever. His call after playing it.
5. **Pyth verification — FAILED, RESOLVED.** Pyth Network (Hermes) was the provisional primary feed (§4.1) and **failed verification: Hermes has required an API key on every price request since the Pyth Core upgrade of 26 Aug 2026** (verified 401s, `verify/pyth-check.log`). **Jupiter is the primary feed now** (Maxwell's pick, verified working, no key). Do not re-add Pyth without a key Maxwell provides and a fresh verification. The CoinGecko Analyst live stream / OrbitFlare free dev plan are the fallbacks if Jupiter fails.
6. **(Carried from river §10, still open.)** Repo + hosting: the repo will be named **"sakiyomi"** and **Maxwell creates it** (the GitHub App cannot create repos on his personal account — 403, verified 1 Dec 2026 — so he must create it or grant access, as with StockSplit). Hosting assumed GitHub Pages like StockSplit, not confirmed. Registration on hackathons.solana.com: unknown whether Maxwell is registered for this hackathon. Demo video requirement: unknown whether this hackathon's submission form requires one (Long Tail's did) — if needed, reuse the StockSplit 50-second video pipeline.
7. **Customisation unlock economy (phase 3, §11.1).** Which items unlock with earned points, and at what prices? His call — the spec only proposes the mechanism (earn points from duels, spend them on katanas/armour/colours). No economy numbers are locked here.
8. **Solana phase-3 scope (§11.2).** Duel results on Solana devnet + optional wallet for a shared leaderboard — is that the right phase-3 shape, and does the wallet stay strictly optional (playing never needs one)? His call. Phase 3 never delays the core submission.

---

## 10. Risks

1. **Three.js is NOT installed anywhere yet.** Verified this round: neither `river-game/package.json` nor `my-hack/package.json` lists `three` or `@types/three`. The builder must `npm install three` + `npm install -D @types/three` in the new app and confirm the production build passes with it. Do not assume it is present.
2. **Phone GPU performance of a live 3D scene.** Two low-poly fighters plus lighting on a phone GPU is the biggest technical risk in this build. Mitigations are in §5.4 (capped pixel ratio, one rAF loop, no shadow maps, low mesh counts, pause when hidden) — but they are mitigations, not proof. The builder must test on a real 390px phone viewport and report frame behaviour honestly; if the scene stutters, cut geometry/lighting before cutting the fight animations.
3. **MP4 capture on this VM is frame-stitched and choppy (known limitation — say so plainly in verification).** The river build's MP4 proof was stitched frames at ~8fps, not smooth native capture — Playwright video produces no file on this VM. The same limitation applies here. The build report must say so plainly and ship the live transform samples (slash arc, flinch, camera shake values) as the real motion proof, with the MP4 labelled as frame-stitched.
4. **The 47% flat-window floor means draws pile up on a slow feed — on the CoinGecko Demo feed** (§3.1). Nearly half of all 30-second windows show zero price movement on the Demo feed, so under two-move rules nearly half of all rounds draw. This is a feed limitation, not a balance bug — the fix is the Jupiter primary feed (§4.1): fast ticks should shrink the floor sharply. Do not "fix" it by changing the resolve rule; a flat price is a draw by design. If Jupiter fails and the game sits on CoinGecko for long, expect slow duels and say so honestly. **Phase 7 measured it on Jupiter at 10s: 0.0% exact-zero over 155 windows (§3.1). The floor is a CoinGecko Demo problem, not a Jupiter one.**
5. **Deadline is fixed: Tue 8 Dec 2026, 22:00 WAT.** Five days from this spec. The playable core (one duel, two moves, 10s rounds, life bars, slash animation) comes first; history list, leaderboard, sound, and motion toggle are phase 2, after Maxwell plays the core. The Jupiter feed (§4.1) is part of the core, not phase 2. A slow feed turns nearly half the rounds into draws (§3.1).
6. **Over-the-shoulder camera risk.** The player's body sits between the camera and the enemy — the one framing failure that kills the duel is the player's head or sword hiding the opponent during idle or the slash. The prototype must prove the framing (§5.4) before the core build commits to it; if it cannot be framed cleanly at 390px, say so and propose the fix (camera higher/further back, player shifted off-centre) — do not quietly revert to side-on.
7. **Ukiyo-e UI risk: decoration vs legibility.** Ink, vermillion, gold, paper grain, kanji, and torii motifs can tip from "feudal Japan" into clutter that buries a number or a button. The rule in §5.5 governs: if decoration makes anything harder to read at 390px, the decoration goes. Prove it with 390px screenshots of every HUD state.
8. **Phase 3 must not eat the submission.** Solana devnet recording and wallet connect (§11.2) are real scope — new code, new failure modes, new testing. They are phase 3, after the core is submitted or at least playable and proven. Nothing in §11 is a reason to slip the 8 Dec deadline.
9. **Pyth verification failed — RESOLVED (3 Dec 2026).** Pyth Network was the provisional primary feed but **failed verification (401s — an API key has been required since Aug 2026)**. Jupiter is the primary feed now (verified working, no key). The old risk — shipping a feed that was never proven — is closed; the live risk is Jupiter rate limits (429s at a 5s cadence, measured — the route caches 10s, see §4.1). Do not silently fall back to CoinGecko without re-measuring the flat-draw rate.

---

## 11. Phase 3 — customisation and Solana (AFTER the core, NOT the prototype)

Nothing in this section is built in the prototype or the core build. It is recorded here so the core is built in a way that does not block it (e.g. the fighter is assembled from swappable parts in code, §5.2, so a new katana or armour set is a part swap, not a rebuild). **Prototype scope stays: spec + feasibility only, then report and WAIT.**

### 11.1 Customisation — weapons and samurai (phase 3)

- **What:** players customise **their katana** (blade, guard, handle wrap, colours) and **their samurai** (armour sets, colours, headband). All built from the same procedural-geometry system as §5.2 — a custom katana is a new combination of blade/guard/handle primitives; a custom armour set is a new plate arrangement and palette on the same construction. No downloads, no external models — same asset rule as §8.
- **How it unlocks (proposed):** items unlock with **earned points** — points won from duels are the currency. Win duels, earn points, spend them on gear. That gives the game progression: the more you play and win, the more your samurai looks like yours. Exact item list and prices are **not locked here** — they are Maxwell's call (§9, question #7). The proposal is only the mechanism.
- **What it is not:** customisation never changes damage or round rules. It is looks and progression only — paying points for gear must never buy an advantage in a duel.
- **Order:** core duel first, played and approved by Maxwell; customisation after. Do not build any of it in phase 1.

### 11.2 Tech direction — the Solana part (phase 3)

Right now the design reads SOL's price but touches nothing on Solana itself. For this hackathon — Solana Perps and Prediction Markets — the Solana part has to be real, not just the fun on top. Phase 3 adds it **underneath** the game, without changing how it plays:

- **Duel results recorded on Solana devnet.** Each duel outcome (win/loss, rounds played, final life values — exact record shape to be specified in the phase-3 plan) is written to **Solana devnet** as a public, checkable record. Anyone can look a duel up and verify it happened. Devnet only — no mainnet, no real money, no fees that matter.
- **OPTIONAL wallet connect for a shared leaderboard.** A player who wants to can connect a wallet and have their duel record and streak appear on a **shared on-chain leaderboard**. Optional means optional: **playing stays free with no wallet and no sign-in**, exactly as in phase 1. The wallet adds a public identity to the leaderboard; it never gates playing, and it never touches money.
- **The Solana part is the proof underneath.** The game is the fun; the devnet record is the proof that the outcomes are real and checkable. That is the technical story for the judges: a prediction game whose results live on Solana, not just a price display with swords.
- **Faster price feed — Jupiter is the primary (§4.1), phase-2/3 check only if it fails.** The feed must genuinely update inside a 10-second round. Otherwise the 47% flat-window floor (§3.1) means nearly half of all rounds draw. Jupiter (lite-api, verified working) is the primary; if it fails, the fallbacks in order are **(a)** the CoinGecko Analyst live stream, if the Analyst key Maxwell claimed ever lands by email; **(b)** the OrbitFlare free dev plan. Whichever is chosen, the accuracy rules in §4.2 stand: the source is labelled honestly on screen ("Data by Jupiter" / "Data by CoinGecko API" when live, demo badge when demo), and a round never swaps price sources mid-round.

---

*End of spec v1.0, Phase 6 Revised — Sakiyomi Perps. Next step: game-build worker implements the playable core in `samurai-duel/` (Jupiter price feed + 10s rounds + two moves + life bars + slash animation), then proves it against the river verification checklist adapted for a duel (production build clean, 390px no overflow, full round plays end-to-end, worked examples in §2.6 reproduced exactly, bankruptcy path forced and confirmed, live path shows "Data by Jupiter" (or "Data by CoinGecko API" on fallback) and killed-feed shows the demo badge, no secret in any client bundle, motion verified live with transform samples + MP4 labelled honestly).*
