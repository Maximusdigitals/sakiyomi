# Sakiyomi Perps — Build Spec (Game-Design Spec, v1.0)

**Prepared:** 3 Dec 2026 ~11:35 WAT, by the spec author.
**For:** the game-build worker (implements this spec in `~/workspace/hackathon-starter/samurai-duel/`).
**Hackathon:** Solana Perps and Prediction Markets — submissions close **Tue 8 Dec 2026, 22:00 WAT** (4:00pm ET). Judging through 15 Dec 2026. Judging question: *"could this be a real product that people will actually use?"*
**Status of this spec:** design spec ONLY. No app code has been written under this spec. A prototype builder is working in the same directory in parallel — **this spec owns `SPEC.md` only; the builder owns the code.**
**Addendum folded in 3 Dec 2026 ~11:31 WAT (Maxwell):** over-the-shoulder camera (§5.4), explicit idle-motion requirement (§6), feudal-Japan ukiyo-e UI direction (§5.5), customisation as phase 3 (§11.1), Solana devnet + optional wallet as phase-3 tech (§11.2). **Prototype scope is unchanged by the addendum: spec + feasibility only, then report and WAIT.** Nothing in §11 is built in the prototype or the core build.
**Second addendum folded in 3 Dec 2026 ~11:37 WAT (Maxwell):** name locked **SAKIYOMI PERPS** (§1, §9 question #2 — RESOLVED), repo **"sakiyomi"** (§9 question #6), **Pyth Network (Hermes) primary price feed, PROVISIONAL pending server-side verification** (§4.1, §7), accuracy rules (§4.2). If Pyth fails verification, the build stays on CoinGecko and the Guard band / fairness analysis (§3) must be redone — do not assume Pyth works.
**Name — LOCKED:** the game is **SAKIYOMI PERPS**. Tagline: **"Sakiyomi — read the market, strike first."** History: "River Hop" and "River Stones" were both rejected by Maxwell ("none", 3 Dec 2026) and are retired as names; the game was renamed Sakiyomi Perps on 3 Dec 2026. The repo will be named **"sakiyomi"** and Maxwell creates it — record that here; do not attempt to create it. See §9, question #2 (RESOLVED) and question #6.

**Decisions locked by Maxwell (3 Dec 2026):** POINTS (play money, no real money, no `$PREDICT`, no smart contracts) · **30-second rounds** · asset **SOL** · phone-first · turn-based samurai duel instead of the river game. The river game (`river-game/`, phase 1 built and verified) is **superseded as the submission but NOT deleted** — its engine carries over into this game (§7).

**Do not touch** `~/workspace/hackathon-starter/my-hack/` (StockSplit, already submitted 3 Dec 2026) or `~/workspace/hackathon-starter/river-game/` (read-only reference). No GitHub, no money, no accounts.

---

## 1. Concept (plain language)

**SAKIYOMI PERPS — "Sakiyomi — read the market, strike first."** (*Sakiyomi* 先読み — "reading ahead", anticipating the market before it moves.)

Two samurai face each other in a dojo at dusk. Every 30 seconds there is one exchange — one swing of the swords. Before it happens, you pick your move: **Strike High** (you think SOL is going up), **Guard** (you think SOL stays almost still), or **Strike Low** (you think SOL is going down). The real SOL price decides who lands the hit. If you called it right, you slash your opponent — a critical strike. If you called it wrong, you miss, and he slashes you. Each slash costs points. Your life bar **is** your points: you start with 1,000, and every hit you take eats into it, a little at a time — you can never bet it all at once. Drain your opponent's life to zero and you win the duel, take a bonus, and face a fresh opponent. Lose all your own life and the duel is over — you start again at 1,000. No wallet, no sign-in. A judge opens the link and is fighting within seconds.

You watch the duel **over your own samurai's shoulder** (§5.4) — his full form from the back, katana in hand, the enemy facing you across the arena. The whole interface is **ancient feudal Japan** — woodblock print, ink brush, vermillion and gold on paper (§5.5) — not a modern dashboard.

---

## 2. Mechanics (exact numbers)

### 2.1 Constants

| Constant | Value |
|---|---|
| Your life (start) | **1,000 points** — this IS your points balance |
| Your life (cap) | **1,000** — life never goes above 1,000 (see §2.4) |
| Opponent life pool | **500** (proposed, tunable — see §9, question #4) |
| Round length | **30 seconds**, lock in the last 5s (same as river) |
| Stakes (quick-pick) | **10 / 50 / 100**, default **50** (remembered afterwards) |
| Asset | **SOL** (USD price — Pyth Network primary, CoinGecko Demo fallback, §4.1) |

### 2.2 The three moves

| Move | Prediction | Meaning at resolve |
|---|---|---|
| **Strike High** | SOL goes **UP** | Final price ends **above** the Guard band |
| **Guard** | SOL stays **IN RANGE** | Final price ends **inside the round's frozen band (§3 — adaptive, follows the market)** |
| **Strike Low** | SOL goes **DOWN** | Final price ends **below** the Guard band |

One move per round. **Re-pick is allowed before the lock** (same as the river re-hop rule: tap a different move and the pick changes; the pick standing when the lock hits is the one that counts). If you never pick, the round still resolves visibly but nothing happens to either life bar (same as river no-play).

### 2.3 Damage — how the river payouts map to sword hits

This is the one deliberate change from the river math, so read it carefully:

- **Correct Strike High / Strike Low → damage = your full stake to the opponent's life.** Your life does not change.
- **Correct Guard → damage = HALF your stake to the opponent's life.** Your life does not change.
- **Wrong (any move) → you lose your full stake from YOUR life.** The opponent's life does not change.
- **No pick → no damage either way, streak unchanged.**

**Why Guard deals half damage.** In the river game, a correct direction call returned 2.0× stake (net +1× stake) and a correct range call returned 1.5× stake (net +0.5× stake) — the likelier outcome paid less. The duel keeps exactly that ratio, translated into damage: a direction hit deals 1× stake, a Guard hit deals 0.5× stake. And the calibration (§3) backs it up: the adaptive band holds Guard at ~49–50% pooled (46% calm / 42% volatile / 51% long-run on the design script; the shipped no-lookahead implementation back-tests at 50% pooled, 50% / 39% / 52% — see §3), so Guard is roughly twice as likely as either strike (~25% each), so it deals half the damage. Expected damage per round is near-identical either way (at stake 50: Guard ≈ 0.50 × 25 ≈ **12.5** pts/round; either strike ≈ 0.25 × 50 ≈ **12.5** pts/round). No move is the free-money move. That balance is the point — do not change the half-damage rule without re-measuring. **CORRECTION 3 Dec 2026: the ±0.08% fixed band is dead — the band is adaptive now (§3 correction note); the ~51% figure above was the calm-run-only reading, struck through as history.**

**Why a correct call does NOT add life to you.** In the river game a win added the stake to your balance. In a duel that would be healing on every hit, and the life bar would need an ever-growing scale. Here the reward for a correct call is damage to the opponent and progress toward winning the duel. Life comes back only through the duel-win bonus (§2.4). The builder must NOT copy `applyResult` from the river blindly — the win branch changes (see §7).

**Stakes are whole numbers, so Guard damage is always whole:** half of 10 / 50 / 100 is 5 / 25 / 50. No rounding is ever needed in phase 1. If a custom stake is ever added, round half-up to whole points and say so in a spec update.

**You cannot stake more than your life.** A stake chip larger than your current life is disabled (greyed out, tappable only for a small shake + "Not enough life" hint). This is a deliberate fix over the river game, where a loss could in principle push a low balance below zero. If your life drops below 10 (the smallest stake), the fresh-start rule fires immediately (§2.5) — you are never stuck with a life you cannot play with.

| Stake | Correct strike damage | Correct Guard damage | Wrong: life lost |
|---|---|---|---|
| 10 | 10 | 5 | 10 |
| 50 | 50 | 25 | 50 |
| 100 | 100 | 50 | 100 |

### 2.4 Winning and losing a duel

- **You win the duel** when the opponent's life reaches **0**: streak **+1**, **bonus +100 life** (heals you, up to the 1,000 cap — if you are already at full life the bonus heals nothing; the streak is the reward for a flawless duel), **duels-won +1**, and a **fresh opponent at full 500 life**. The next round starts a new duel immediately — there is no lobby, no waiting.
- **You lose the duel** when your life reaches **0**: see §2.5.
- **Streak** = consecutive winning *rounds* (a winning round +1, a losing round resets to 0, a no-pick round leaves it unchanged) — same rule as river §3.3. Best streak is the highest ever, never decreases. The duel-win streak bonus above is separate: it is +1 to the same streak counter, so winning a duel also extends your streak by one.
- **Duel length, for feel:** at stake 50, a flawless all-strike duel takes **10 rounds** (~6 minutes including resolve beats); at stake 100 it takes **5 rounds**; at stake 10 it takes **50 rounds**. A Guard-only flawless duel at stake 50 takes **20 rounds**. If duels feel too long or too short in playtesting, the tuning lever is the opponent life pool (500), not the damage numbers — see §9, question #4.

### 2.5 Bankruptcy — never a dead end (same rule as river §3.5)

- If a loss takes your life to **exactly 0** (or below 10 at load — the river's load rule, carried over), the game immediately grants a **fresh start: your life reset to 1,000**, streak reset to 0, `resets` +1, and a **fresh opponent at 500**. On-screen note, same wording as river: **"Fresh start — 1,000 points back in your pocket. Go again!"**
- History is **kept** across a fresh start (the 0-life round stays in the record).
- The player is never stuck, never asked to pay, never shown a dead end. The fresh-start note must be dismissible and must not block the next round.

### 2.6 Worked examples (the builder must reproduce these exactly)

All examples start from your life 1,000, opponent life 500, unless stated. "You" = your life, "Opp" = opponent life.

**Example 1 — stake 100, correct Strike High.**

| | You | Opp |
|---|---|---|
| Before | 1,000 | 500 |
| SOL ends above the band → critical strike, damage = stake = 100 | 1,000 | **400** |

Your life is unchanged on a win. The opponent took the full stake as damage.

**Example 2 — stake 50, correct Guard.**

| | You | Opp |
|---|---|---|
| Before | 1,000 | 500 |
| SOL ends inside the round's frozen band (±0.12% in this example) → Guard holds, damage = half stake = 25 | 1,000 | **475** |

Guard pays less because it wins far more often (§2.3, §3). Half of 50 is 25 — whole number, no rounding.

**Example 3 — stake 100, wrong.**

| | You | Opp |
|---|---|---|
| Before | 1,000 | 500 |
| You struck High, SOL ends inside the band → you miss, he slashes you, lose stake = 100 | **900** | 500 |

The opponent's life is unchanged on your miss. Banner copy stays kind, as in river: "So close — −100 life".

**Example 4 — a full duel win in 11 rounds at stake 50 (mixed: 10 correct strikes, 1 wrong).**

| Round | Your move | Outcome | You | Opp |
|---|---|---|---|---|
| 1 | Strike High | Correct, −50 | 1,000 | 450 |
| 2 | Strike High | Correct, −50 | 1,000 | 400 |
| 3 | Strike Low | Correct, −50 | 1,000 | 350 |
| 4 | Strike High | Wrong, you −50 | **950** | 350 |
| 5 | Strike High | Correct, −50 | 950 | 300 |
| 6 | Strike Low | Correct, −50 | 950 | 250 |
| 7 | Strike High | Correct, −50 | 950 | 200 |
| 8 | Strike High | Correct, −50 | 950 | 150 |
| 9 | Strike Low | Correct, −50 | 950 | 100 |
| 10 | Strike High | Correct, −50 | 950 | 50 |
| 11 | Strike High | Correct, −50 → **opponent 0, duel won** | 950 | **0** |
| Bonus | Duel won: streak +1, +100 life (capped at 1,000), new opponent | **1,000** | **500** |

Ten correct strikes × 50 = 500 damage = the whole opponent pool. One loss cost 50 life, and the +100 duel-win bonus healed it back to the 1,000 cap. Total duel time: 11 rounds ≈ 6½ minutes.

**Example 5 — a Guard-only flawless duel at stake 50.**

20 correct Guards × 25 damage = 500. Opponent 500 → 0 in **20 rounds** (~11½ minutes). Your life stays 1,000 throughout (no losses), so the +100 duel-win bonus heals nothing — the streak +1 and the new opponent are the reward. This is the slow, steady path: half the damage per hit, twice as many rounds, same finish line.

**Example 6 — losing everything (bankruptcy).**

Your life is 50, you stake 50 on Strike Low, SOL ends above the band → wrong → your life 50 − 50 = **0**. Fresh start fires immediately: your life back to **1,000**, streak 0, `resets` +1, fresh opponent at 500, note shown: "Fresh start — 1,000 points back in your pocket. Go again!" The 0-life round stays in history.

---

## 3. Range band for Guard: ADAPTIVE — the band follows the market

> **CORRECTION — 3 Dec 2026 (Maxwell's call, 16:49 WAT — "Adaptive — band follows the market"; evidence `verify/jupiter-long-analysis.log`, implementation back-tested in `verify/adaptive-backtest.log`): the Guard band is now ADAPTIVE, not fixed. ~~±0.08%~~ is DEAD as a fixed band: pooled over 70 min / 716 windows it won only 32% (51% calm / 22% volatile / 31% long-run) — a trap in 2 of 3 regimes — and NO fixed band stays in the 40–55% target in every regime (best any fixed band manages is 1/3). The rule: **at each round start, band = 1.0 × trailing median |30s move| over the last 5 minutes of completed 30s windows** (≥10 windows of history required, else the fixed default **±0.12%** — covers the first ~5 minutes of a session). **Round the band to 0.01% steps and clamp it to [±0.05%, ±0.30%].** The band is **FROZEN for the round**: computed once at round start, shown before the player picks, never changed mid-round; `resolveOutcome` uses the frozen per-round band, never a global constant. Display: the number sits on the Guard button before lock, with a one-word volatility label beside it (e.g. "Guard ±0.13% · lively") — thresholds: **<0.08% calm, 0.08–0.15% steady, 0.16–0.19% lively, ≥0.20% wild** (grounded in the pooled measurement: calm-run median 0.080%, pooled median 0.124%, volatile-run median 0.160%, p90 0.192%). **Feed-death edge:** if the live feed dies, the NEXT round has no trailing history — fall back to the **last good band** (if computed within the last 10 min) or the fixed **±0.12%**, labelled on screen ("Guard ±0.12% · fallback"); the CURRENT round is unaffected because its band is already frozen. **Where the window lives:** client-side tick history in `usePriceFeed` (`bandTicks`, survives round boundaries — the per-round `ticks` are reset each round, the band history is not) — so the rule works identically in dev (via `/api/price`) and on the GitHub Pages static export (client-direct Jupiter fetch, no server route). **Demo-mode ticks feed the window too** — the band must track the volatility of the price the game actually resolves on, whatever source that is; the band is a volatility read, not a price read, so a provider switch inside the trailing window is fine. **Measured (factor 1.0, design script):** 49% pooled, per-regime 46% / 42% / 51% — ALL THREE inside the 40–55% target, the only option tested that does that; band players would see: median 0.124%, p90 0.192%, max 0.256%. **Measured (shipped implementation, no-lookahead back-test, `verify/adaptive-backtest.log`):** 50% pooled, per-regime 50% / 39% / 52% — the volatile regime reads 39%, one round short of the 40% floor (35/89), because the live band cannot use windows that complete after round start, where the design script could. Pooled and the other two regimes are in target; the 1-point volatile shortfall is reported honestly, not tuned away. **Deadline guard (binding):** if the adaptive build cannot be finished, phone-tested and re-verified by ~7 Dec, fall back to fixed ±0.12% — NEVER ship ±0.08%. The earlier corrections below stay as struck-through history, not silent rewrites.

- **The Guard band is adaptive (§3 correction note above) — there is no fixed band any more.** It is displayed on screen **before the player picks**, as `±X.XX% · <label>` in large type with the computed price band underneath, e.g. for a start price of $65.71 at the ±0.12% default: **"$65.63 – $65.79"** (65.71 × 0.9988 = 65.631 → $65.63; 65.71 × 1.0012 = 65.789 → $65.79; round to cents, half-up). The strike moves show their thresholds too: Strike Low "Below $65.63", Strike High "Above $65.79".
- The band is computed from the **round-start snapshot** and frozen for the whole round — it never moves mid-round, even as the live price ticks.
- Edge: exactly ±band counts as **inside** the range (inclusive band, same as river).

### 3.1 The calibration (measured, not guessed)

Source: `river-game/verify/sol-moves-extended.log` — **109 live ticks over 10 minutes** (SOL $64.97 → $65.71), scored as **104 overlapping 30-second windows**. Median |30s move| 0.091%, p90 0.382%, max 0.415%.

| Guard band | Windows won by Guard | Win rate |
|---|---|---|
| ±0.05% | 51 / 104 | **≈ 49%** |
| ±0.10% | 57 / 104 | ≈ 55% |
| ±0.15% | 81 / 104 | ≈ 78% |
| ±0.30% | 93 / 104 | ≈ 89% |
| ±0.50% | 104 / 104 | 100% |

### 3.2 ±0.15% was measured WRONG and must not be used

The earlier draft brief proposed ±0.15%. The measurement kills it: at ±0.15%, Guard wins **81 of 104 windows — 78%, nearly 4 rounds in 5**. Guard would be near-free damage every round, and the half-damage balance in §2.3 would not save it (0.78 × 25 ≈ 19.5 expected damage/round at stake 50, vs ~12.8 for a strike). **Do not use ±0.15%.** The river spec's ±0.50% is worse still (100% — Guard wins every round). ~~±0.05% is proposed because it is the narrowest band measured that keeps Guard near a coin flip (49%) instead of a near-certainty, which is what makes the three-way choice a real choice.~~ **CORRECTION 3 Dec 2026: ±0.05% is dead (32% on Jupiter ticks — see the note at the top of §3); ~~±0.08% (51%) is the band now~~ — SUPERSEDED 3 Dec 2026 16:49 WAT: no fixed band is the band now; the band is adaptive (§3 correction note).** ~~±0.10% (55% on CoinGecko, 62% on Jupiter) is the fallback if ±0.08% feels too twitchy on screen.~~ **SUPERSEDED 3 Dec 2026: the fallback is the adaptive default ±0.12% (§3 correction note), not a fixed ±0.10%.** Changing the band is Maxwell's call (§9, question #3).

### 3.3 The 47% floor — why Guard can never be a pure skill call

**49 of the 104 windows (47%) were completely flat — 0.000% move.** The feed sits still: the CoinGecko Demo price often returns the same value tick after tick inside a 30-second window, so the final price equals the start price exactly. A flat window is inside the Guard band **at any band width, even ±0.00%**. So Guard wins at least ~47% of rounds no matter how narrow the band is set. Guard is therefore always part skill (did SOL actually stay still?) and part luck (did the feed bother to move?). Say so honestly in the build report; do not tune the band pretending the floor does not exist.

**Honest caveat on the numbers:** the 104 windows overlap, so they are only ~20 independent rounds' worth of evidence — the percentages are a guide, not exact. The up/down split was not measured (the log scored range wins only); the ~25% per-direction figure in §2.3 assumes the remaining 53 windows split roughly evenly between up and down. The builder should measure the split on day 1.

### 3.4 The fix: a faster price source — Pyth Network is now PRIMARY (provisional)

The floor is a feed problem, not a game problem. The fix is **Pyth Network (Hermes) as the primary price feed** (§4.1): per-second ticks mean the price genuinely moves inside a 30-second round, so flat windows should become rare and Guard becomes a real call again — and the adaptive Guard band (§3) becomes fair instead of a coin flip decided by a feed that sat still. **This is PROVISIONAL — pending server-side verification running in parallel this round.** If Pyth fails verification, the build stays on the CoinGecko Demo key and the Guard band / fairness analysis in §3 must be redone on CoinGecko measurements — do not assume Pyth works, and do not ship the adaptive band as proven until the feed underneath it is proven. Fallback options if Pyth fails, in order: **(a)** the CoinGecko Analyst live stream, if the Analyst key Maxwell claimed ever lands by email; **(b)** the OrbitFlare free dev plan. Whichever feed is live, the accuracy rules in §4.2 stand.

---

## 4. Round flow, step by step

One round is 30s of play plus a short resolve/result beat, then the next round auto-starts. Total cycle ≈ **37.5s**.

> **CORRECTION — 3 Dec 2026 (phase 3, evidence in `verify/phase3/result-ms-decision.md`): RESULT_MS 3000ms → 6000ms, so the round cycle is now ≈37.5s (30 + 1.5 + 6), not ≈34.5s.** The gate assessed the exchange-vs-beat overrun as NO BREAK, but phase 3 measured it: LOSE exchanges overran the 3s beat by 0.1–1.2s (last active frame 3118–4192ms) and a crit WIN was still in full flight at ~3.6s, settling ~4.8s. 6000ms covers the worst observed completion (~4.8s) with ≥1.2s margin. Cost, recorded honestly: on a fast phone a win exchange takes ~1.5–2.3s wall, so the 6s beat leaves ~3.5s of idle tail (banner up, fighters idling) before the next round. The alternative — ending the beat when the exchange finishes (RESULT_MS as a minimum) — needs a duel.ts timer redesign and is a follow-up if Maxwell finds the tail draggy. **~~The Guard band is NOT changed by this note — ±0.08% stays until the long Jupiter measurement finishes and Maxwell decides.~~ SUPERSEDED 3 Dec 2026 16:49 WAT: Maxwell decided — the band is adaptive (§3 correction note).**

The timer is the single source of truth; all states derive from elapsed time, not from chained timeouts that can drift. (Same state machine as river §2, with hops replaced by sword moves.)

| State | Time (round clock) | What the player sees | Input |
|---|---|---|---|
| **OPEN — choose your move** | **0:00–0:25** (first 25s) | Countdown counts down; live SOL price ticks; the two samurai idle (§6); the three move buttons glow gently in turn ("pick a move"); stake chips active; the Guard band and strike thresholds are shown on the buttons | Tap a move → your samurai steps into stance for that move. Tap another move before lock → **re-pick**: the stance changes, the last move standing at lock is the pick. Tapping a stake chip larger than your life does nothing but a small shake + "Not enough life" |
| **LOCKED — last 5 seconds** | **0:25–0:30** | Countdown turns amber and **pulses every second**; move buttons dim and show a small lock mark; stake chips disable; banner text: "Locked in!" + the chosen move's name. If the player never picked: "No move this round — watch it play out." Both samurai settle into guard stance — the fight is about to happen | Move taps and stake changes **disabled** (taps give a tiny shake + the lock is shown, not an error) |
| **RESOLVING** | **0:30–~0:31.5** (~1.5s) | Price freezes at the final price; a "Settling…" shimmer runs across the arena; the winning move begins to glow | No input |
| **RESULT — the exchange** | **~0:31.5–~0:37.5** (~6s — lengthened from ~3s, see the §4 correction note, 3 Dec 2026) | The slash animation plays (§6): correct = you step in and land the critical strike, opponent flinches and is knocked back; wrong = you swing at air, he slashes you, you flinch; life bars animate to their new values with a count-down/up; result banner: "Critical hit! −50 to him" / "He got you — −50 life" / "No move — no damage either way"; streak flame updates | No input (round is over) |
| **NEXT ROUND** | auto, immediately | New round clock starts at 0:00; new round-start price snapshot; both samurai return to idle stance; round number +1; history records the finished round (including opponent life after, and the duel number) | OPEN again |

### Rules that must hold

- **Lock window = last 5 seconds (t = 25s → 30s).** Never shorter, never silent: the lock must be visible (amber pulse + lock mark + "Locked in!") at least 1 second before it bites.
- **Countdown display:** big seconds remaining (`:25`, `:09`, `:03`…), plus a draining progress bar. Under 5s the number pulses and turns amber.
- **If the player never picks:** the round still resolves visibly — the winning move glows, the final price and outcome are shown, history records "no play", **both life bars unchanged, streak unchanged**. The result banner says plainly: "No move — no damage either way."
- **If the price feed is in demo mode:** the round plays exactly the same; the demo badge (below) is what changes, never the rules.
- **Round number** increments every round and is shown in the HUD ("Round 12"). **Duel number** is shown too ("Duel 3").
- **Timer robustness:** the round clock is derived from `Date.now()` against the round-start timestamp (recomputed every 100ms tick), so a backgrounded tab or a slow frame does not stretch a round. On tab return, the UI jumps to the correct state for the elapsed time. (Next.js 16 gotcha: `Date.now()` must never be read during client render — keep it in effects/ticks and mirrored state, as river-game does with its `nowMs` pattern.)
- **Resolution math** (pure function, unit-testable): `pct = (F − S) / S × 100`, where S = round-start snapshot, F = final price (one final fetch at resolve if the last poll is older than 2s). `|pct| ≤ band` → **Guard** wins, where `band` is the round's FROZEN adaptive band (§3). `pct > band` → **Strike High** wins. `pct < −band` → **Strike Low** wins.

### Price attribution — honest, on screen, always

- When live on Pyth: **"Data by Pyth Network"** in small type at the bottom of the screen. When live on the CoinGecko fallback: **"Data by CoinGecko API"**.
- When demo: a **"Demo data — sample prices, not live"** badge, top of the arena, always visible for the whole time demo mode is active, never buried in a footer. **Never call demo numbers live.** The result banner shows the numbers either way: "Started $65.71 → ended $65.76 (+0.08%) — inside the range."

### 4.1 Price feed — Pyth Network (Hermes) PRIMARY, PROVISIONAL

- **PRIMARY: Pyth Network (Hermes).** SOL/USD price feed id **`ef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d`**, symbol **Crypto.SOL/USD**, `min_channel` **real_time**, market **open** (verified live 3 Dec 2026 ~11:37 WAT from the Hermes price_feeds listing). It **ticks every second**, is **free**, and needs **no key** — the oracle Solana itself uses. Client: Hermes REST + websocket, per-second ticks (§7).
- **WHY Pyth, not CoinGecko Demo:** the river game proved the CoinGecko Demo feed is too slow for 30-second rounds — **47% of measured 30s windows were completely flat (0.000% move)** (§3.3), which is why the middle stone won 100% at ±0.5%. A feed that sits still for half the rounds makes Guard a luck call, not a read. Per-second Pyth ticks fix that and make the adaptive Guard band fair.
- **FALLBACK: the CoinGecko Demo key** (already working in the river game — copy that route as-is, §7). The CoinGecko route is kept in the build as the fallback, not deleted.
- **PROVISIONAL — pending server-side verification running in parallel this round.** The live tick read is **NOT yet proven**: a text reader got a **401 on the Hermes latest-price endpoint**, so Pyth must be verified server-side (websocket + REST) and the tick rate recorded before it is locked in. **Consequence if Pyth fails verification: the build stays on CoinGecko and the Guard band / fairness analysis (§3) must be redone** on CoinGecko measurements — the adaptive band, the ~50% Guard win rate, and the half-damage balance (§2.3) all rest on the feed underneath them. **Do not assume Pyth works.**

### 4.2 Accuracy rules — how charts and numbers stay accurate

These rules are binding on the build, not guidance. They are referenced in §7 (the price route and `price.ts` implement them).

- **(a) One round, one source.** The round locks its start price and resolves on the **SAME source** — never mix sources inside a round, or a result can flip. The source is locked with the round-start snapshot at t=0 and stays locked until the round resolves.
- **(b) Always show source + freshness on screen.** Every price shown carries its source and how fresh it is, e.g. **"SOL $65.71 · Pyth · 2s ago"**. If the feed stalls, **say so on screen** — show the stall ("Price feed stalled — last tick Xs ago") — **never show a stale price as fresh**.
- **(c) If the primary dies mid-round, finish the round on the fallback and label it.** The round completes on the fallback source, the screen says so ("Finished on CoinGecko fallback"), and the history entry records the source switch. **If both die, demo data with the "Demo data — sample prices, not live" badge** (same honesty rule as StockSplit / river) — the round still plays, the rules never change, only the badge does.
- **(d) The in-round "chart" is the live price line drawn from the round's real ticks (start → now), plus the round history list.** No long-history chart is needed — this game is about the next 30 seconds. The line is drawn only from ticks that actually arrived on the round's locked source; a stalled feed shows a flat line **and** the stall label from (b), never an invented curve.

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
- **Timer / countdown:** the seconds are large ink numerals on paper, with a thin vermillion brush ring (or a draining ink stroke) instead of a modern progress bar. Under 5s it turns vermillion and pulses — same behaviour as §4, feudal dress.
- **Move buttons (Strike High / Guard / Strike Low):** paper tablets with ink kanji accents and plain-language labels in ink (e.g. a large kanji character above the words "Strike High" — kanji as a decorative accent, the English words do the explaining). Selected move: vermillion border + gold seal-stamp mark. Locked: ink-grey wash over the tablet + a small lock seal.
- **Stake chips (10 / 50 / 100):** small **gold coin** discs (stamped circles with a square hole motif, like old coinage) — the selected stake is the raised, brighter coin.
- **Result banners:** a vertical **hanging scroll** (paper strip with ink top/bottom rules) that drops in with the result — "Critical hit!" in ink with a vermillion seal stamp beside it; a loss banner is the same scroll, ink only, no red wash across the screen.
- **Demo badge / attribution:** the demo badge is a small vermillion seal-stamp ("Demo data — sample prices, not live") at the top of the arena; "Data by Pyth Network" (or "Data by CoinGecko API" when the fallback is serving) is small ink text on paper at the bottom.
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
| 4 | **Block / guard pose** | RESULT, on a correct Guard | ~0.6s | Your samurai plants both feet and raises the katana flat across the body as a block, holds it a beat, then relaxes. It must read as "held the line", not as a missed swing — the pose is defensive, the blade is horizontal, the stance is wide. |
| 5 | **Injury states as life drops** | Continuous, driven by life value | Persistent | As your life falls: stance widens and staggers (feet further apart, torso leaning), idle sway slows, and at low life (<300) a **cracked armour** treatment appears — darker crack lines on the chest plate (thin dark boxes/decals on the plate surface) and the headband hangs limp. Same treatment on the opponent as his life falls. A judge glancing at the screen must be able to tell who is winning from the fighters' bodies alone. |
| 6 | **Critical hit — slow-mo + camera shake + flash** | RESULT, on a correct strike (High/Low) | ~0.9s total | The slash lands, time slows for ~0.4s (the swing and flinch play at ~0.3× speed), the camera shakes briefly (±4px, no more), and a quick white/mint flash sweeps the arena. This is the payoff moment — it must feel like a hit, not a UI update. Never a full-screen red flash on a loss (same rule as river: loss feedback is clear but gentle). |
| 7 | **Win pose** | Duel won (opponent life → 0) | ~1.5s, holds into the next duel's start | Your samurai raises the katana high / sheathes it slowly, standing tall; the opponent is on one knee. The +100 bonus and "Duel won!" banner land on this beat. |
| 8 | **Defeat slump** | Duel lost (your life → 0) | ~1.5s, holds into the fresh start | Your samurai drops to one knee, head bowed, katana tip touching the floor; the opponent stands over him. Then the fresh-start note appears and both reset. Kind copy only — no humiliation framing. |

**Motion ownership:** Three.js owns all fighter/scene motion (driven by the single rAF loop). GSAP owns UI timelines (countdown pulse, life-bar count animation, banner entrance) and Motion owns button press states — same split as river §6.1, with the 3D fight added as Three.js's job. No Lenis, no ScrollTrigger — this screen does not scroll.

---

## 7. What carries over from the river game (exact files)

**Rule: copy files into the new app, never import across apps.** The river game is a separate Next.js app; the samurai app must not import from `../river-game/src`. Copy the file, rename the game-specific parts, adapt the math in §2.3. The river files below were read this round and are the exact sources.

| River file | What it is | What changes for samurai |
|---|---|---|
| `src/app/api/price/route.ts` | Server price proxy: CoinGecko Demo fetch with the Demo key (server-side only, never returns the key), 2s upstream cache, returns `{ price, at, source: "live" \| "live-cached" \| "demo" }`; on 429 serves cache as `live-cached`; no key → `demo`. No `export const dynamic` (Cache Components rejects it). | **Becomes the Pyth client (Hermes REST + websocket, per-second ticks) — the PRIMARY feed (§4.1), feed id `ef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d`, Crypto.SOL/USD, real_time channel, free, no key. The CoinGecko route is KEPT as the fallback** (same behaviour as river, same key, same cache) and the route reports which source served the price. The one-source-per-round rule (§4.2a) is enforced here: a round's source is locked at its start snapshot. **Pyth is PROVISIONAL until the parallel server-side verification proves the live tick read — if it fails, the build stays on CoinGecko and §3 must be redone.** |
| `src/lib/price.ts` | Client price hook (2s poll of `/api/price`, pauses when tab hidden, final `refresh()` at resolve) + pure `resolveOutcome(startPrice, finalPrice)`, `rangeBand()`, `pctChange()`, `formatPrice()`; switches to demo feed after 2 consecutive failed polls; probes live to recover. | **Change `RANGE_PCT` 0.5 → 0.05** and `rangeBand()` to ±0.05%. `resolveOutcome` logic is identical, only the constant moves. **New: a `source` field on every price (`"pyth" \| "coingecko" \| "demo"`), freshness/stall detection (last-tick age shown on screen, stall labelled — §4.2b), and the one-source-per-round rule (§4.2a): the hook locks the round's source at the start snapshot and never swaps it mid-round; a mid-round primary death finishes the round on the fallback and labels it (§4.2c).** Poll cadence follows the source: ~1s on Pyth ticks, 2s on the CoinGecko fallback. |
| `src/lib/points.ts` | Pure points math, no React: `STARTING_BALANCE = 1000`, `STAKES = [10, 50, 100]`, `DEFAULT_STAKE = 50`, `payoutMultiplier`, `potentialReturn`, `resolveChoice`, `applyResult`, `applyStreak`, `checkBankruptcy`. River worked examples (§3.2) are its test cases. | **Adapt, do not copy blindly.** New functions: `damageFor(choice, stake)` — strike correct → stake, Guard correct → stake/2, wrong → 0 damage to opponent and −stake to your life; `applyDuelRound(yourLife, oppLife, stake, choice, winner)` returning both new life values. The river win branch (balance += net) is **replaced** by §2.3 (your life unchanged on a win; damage goes to the opponent). `applyStreak` and `checkBankruptcy` carry over unchanged, plus the duel-win bonus (+100 life, capped at 1,000) and the stake ≤ life rule (§2.3). The worked examples in §2.6 are the new test cases. |
| `src/lib/storage.ts` | localStorage load/save with exact key names, max-10 history (newest first), debounced save ≤200ms, never stores secrets. | Copy the pattern, **new key prefix `samuraiduel:` — never reuse `riverstones:` keys** or the two games will share saves. Keys: `samuraiduel:life`, `samuraiduel:opponentLife`, `samuraiduel:stake`, `samuraiduel:streak`, `samuraiduel:bestStreak`, `samuraiduel:duelsWon`, `samuraiduel:history`, `samuraiduel:resets`. History entries gain `opponentLifeAfter` and `duel` (duel number) alongside the river fields (`round`, `choice`, `outcome`, `stake`, `pointsChange`, `balanceAfter`, `startPrice`, `finalPrice`, `at`). |
| `src/lib/demo-feed.ts` | Clearly-labelled random-walk demo price generator (seeded near a plausible SOL level, ticks every 2s, occasional ±0.4% jump so rounds can resolve above/below). | Copy as-is. Same seed behaviour; update the seed level only if SOL has moved far from it. **Stays as the last resort only** — both live sources dead (§4.2c) — with the demo badge on screen the whole time. |
| `src/components/river-game.tsx` | The state machine: `Date.now()`-based round clock (100ms tick), phases open → locked → resolving → result → next round, `ROUND_MS = 30000`, `LOCK_AT_MS = 25000`, `RESOLVE_MS = 1500`, `RESULT_MS = 3000`, snapshot at t=0, one final fetch at resolve if last poll >2s old, re-pick before lock, persistence, bankruptcy handling, dev-only test hook. | Copy the skeleton, rename to the duel state machine. Same constants (30s / 5s lock / 1.5s resolve), except RESULT_MS is 6000 (6s result — §4 correction note, 3 Dec 2026). Hop logic becomes move-pick logic; frog position code is dropped; the slash animation (§6) is triggered from the same resolve/result beat where the river triggered its win/loss feedback. |
| `src/components/hud.tsx` + `src/components/result-banner.tsx` | HUD (balance, streak, round, live price, demo badge, countdown, stake picker) and result banner (win/loss/no-hop + points count-up + fresh-start note). | Adapt: HUD gains **two life bars** (yours + opponent's) and the duel number; the stake picker is the same 10/50/100 chips with the stake ≤ life rule; the banner copy becomes duel copy ("Critical hit! −50 to him" / "He got you — −50 life"). **All HUD elements follow the feudal-Japan ukiyo-e direction in §5.5** — brush-stroke life bars, paper tablets, gold-coin stake chips, hanging-scroll banners. No modern-dashboard styling anywhere. |

**The API key.** The CoinGecko Demo key lives in `my-hack/.env.local` as `COINGECKO_API_KEY`. It is provisioned to the new app by copying that line into `samurai-duel/.env.local` with a **non-printing shell command** (grep the line straight into the file — no `cat`, no `echo` of the value, no pasting it into chat or a file that gets committed). `samurai-duel/.env.local` **must be in `.gitignore`** and must never be committed. The key must never appear in any client component, any `NEXT_PUBLIC_*` variable, or any response body. **The key value is never printed anywhere — not in this spec, not in code, not in a report.** The full build (key provisioning, secret grep of client bundles, live-feed verification) is the build round's job, not this spec round's. **Pyth needs no key** — the Demo key above is for the CoinGecko fallback route only.

**What does NOT carry over:** the river theme (no sky/water palette, no frog, no stones — §5 is the new look); `hopper.tsx`, `river-scene.tsx`, `stone.tsx` (replaced by the Three.js scene in §5); the river payout table (§2.3 replaces it).

---

## 8. Asset plan

- **Everything procedural in code.** Both samurai, the katana, the dojo, the lighting, the slash trail — all built from Three.js primitives and code. No downloads, no paid assets, no external models, no textures, no stock images.
- **Ukiyo-e UI assets are procedural too.** The paper grain (§5.5) is generated in code (canvas noise overlay), brush-stroke bar outlines and torii motifs are drawn shapes/SVG in code, kanji is system-font text. No downloaded paper textures, no downloaded brush fonts, no image files for the UI.
- **Fonts:** system stack only, no webfont downloads (same rule as river §1.2) — `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`, tabular numerals for prices and life values. Kanji renders through the system fonts already on the device.
- **Copy rule (Maxwell's standing rule):** plain language, no jargon. Moves say "Strike High", "Guard", "Strike Low" — not "long / neutral / short". Buttons say "Fight!" / "Locked in!" — not "Submit prediction". Errors say what happened in plain words.
- **No sound in phase 1** (same as river — sound is phase 2).

---

## 9. Open questions (for Maxwell — nothing here is decided by the builder)

1. **Player colours.** Proposed: his Hyperliquid mint `#97FCE3` on deep green `#03211C` (§5.3). **UNCONFIRMED — his call.** The opponent's Solana purple/green is locked; the player's colours are not.
2. **Game name — RESOLVED.** **SAKIYOMI PERPS**, tagline "Sakiyomi — read the market, strike first." Locked by Maxwell 3 Dec 2026 ~11:37 WAT. "River Hop" and "River Stones" were both rejected ("none", 3 Dec 2026) and are retired as names. Ship all submission copy under Sakiyomi Perps.
3. **Guard band — RESOLVED ADAPTIVE 3 Dec 2026 16:49 WAT (Maxwell picked "Adaptive — band follows the market").** Band = 1.0 × trailing 5-min median |30s move|, clamped [±0.05%, ±0.30%], frozen per round, ±0.12% default when <10 windows of history (§3 correction note). ~~±0.08% is the band — Guard wins 51% on real Jupiter ticks, near a coin flip, with 0 flat windows.~~ ±0.08% as a fixed band is dead (32% pooled — a trap in 2 of 3 regimes). His call — made.
4. **Opponent life pool tuning.** 500 proposed: 10 flawless strike rounds at stake 50, 5 at stake 100, 20 Guard-only rounds at stake 50. If duels feel too long or too short in playtesting, this number — not the damage numbers — is the lever. His call after playing it.
5. **Pyth verification — pending.** Pyth Network (Hermes) is the primary price feed (§4.1), **PROVISIONAL until the parallel server-side verification proves the live tick read** (a text reader got a 401 on the Hermes latest-price endpoint). If it fails, the build stays on CoinGecko and §3 must be redone. The CoinGecko Analyst live stream / OrbitFlare free dev plan are the fallbacks if Pyth fails. No decision needed from Maxwell here unless the verification fails — the spec records the consequence.
6. **(Carried from river §10, still open.)** Repo + hosting: the repo will be named **"sakiyomi"** and **Maxwell creates it** (the GitHub App cannot create repos on his personal account — 403, verified 1 Dec 2026 — so he must create it or grant access, as with StockSplit). Hosting assumed GitHub Pages like StockSplit, not confirmed. Registration on hackathons.solana.com: unknown whether Maxwell is registered for this hackathon. Demo video requirement: unknown whether this hackathon's submission form requires one (Long Tail's did) — if needed, reuse the StockSplit 50-second video pipeline.
7. **Customisation unlock economy (phase 3, §11.1).** Which items unlock with earned points, and at what prices? His call — the spec only proposes the mechanism (earn points from duels, spend them on katanas/armour/colours). No economy numbers are locked here.
8. **Solana phase-3 scope (§11.2).** Duel results on Solana devnet + optional wallet for a shared leaderboard — is that the right phase-3 shape, and does the wallet stay strictly optional (playing never needs one)? His call. Phase 3 never delays the core submission.

---

## 10. Risks

1. **Three.js is NOT installed anywhere yet.** Verified this round: neither `river-game/package.json` nor `my-hack/package.json` lists `three` or `@types/three`. The builder must `npm install three` + `npm install -D @types/three` in the new app and confirm the production build passes with it. Do not assume it is present.
2. **Phone GPU performance of a live 3D scene.** Two low-poly fighters plus lighting on a phone GPU is the biggest technical risk in this build. Mitigations are in §5.4 (capped pixel ratio, one rAF loop, no shadow maps, low mesh counts, pause when hidden) — but they are mitigations, not proof. The builder must test on a real 390px phone viewport and report frame behaviour honestly; if the scene stutters, cut geometry/lighting before cutting the fight animations.
3. **MP4 capture on this VM is frame-stitched and choppy (known limitation — say so plainly in verification).** The river build's MP4 proof was stitched frames at ~8fps, not smooth native capture — Playwright video produces no file on this VM. The same limitation applies here. The build report must say so plainly and ship the live transform samples (slash arc, flinch, camera shake values) as the real motion proof, with the MP4 labelled as frame-stitched.
4. **The 47% flat-window floor means Guard can never be a pure skill call at any band — on the CoinGecko Demo feed** (§3.3). Nearly half of all 30-second windows show zero price movement on the Demo feed, so Guard wins those rounds regardless of what the player read in the market. This is a feed limitation, not a balance bug — the fix is the Pyth primary feed (§3.4, §4.1): per-second ticks should shrink the floor sharply, **if Pyth verifies**. Do not "fix" it by widening or narrowing the band; neither helps. If Pyth fails verification, §3 must be redone on CoinGecko measurements (see risk 9).
5. **Deadline is fixed: Tue 8 Dec 2026, 22:00 WAT.** Five days from this spec. The playable core (one duel, three moves, 30s rounds, life bars, slash animation) comes first; history list, leaderboard, sound, and motion toggle are phase 2, after Maxwell plays the core. The Pyth feed (§4.1) is part of the core, not phase 2 — the Guard band's fairness depends on it.
6. **Over-the-shoulder camera risk.** The player's body sits between the camera and the enemy — the one framing failure that kills the duel is the player's head or sword hiding the opponent during idle or the slash. The prototype must prove the framing (§5.4) before the core build commits to it; if it cannot be framed cleanly at 390px, say so and propose the fix (camera higher/further back, player shifted off-centre) — do not quietly revert to side-on.
7. **Ukiyo-e UI risk: decoration vs legibility.** Ink, vermillion, gold, paper grain, kanji, and torii motifs can tip from "feudal Japan" into clutter that buries a number or a button. The rule in §5.5 governs: if decoration makes anything harder to read at 390px, the decoration goes. Prove it with 390px screenshots of every HUD state.
8. **Phase 3 must not eat the submission.** Solana devnet recording and wallet connect (§11.2) are real scope — new code, new failure modes, new testing. They are phase 3, after the core is submitted or at least playable and proven. Nothing in §11 is a reason to slip the 8 Dec deadline.
9. **Pyth verification pending — new risk (3 Dec 2026).** Pyth Network is the primary feed (§4.1) but **PROVISIONAL**: a text reader got a 401 on the Hermes latest-price endpoint, so the live tick read is not yet proven. If the parallel server-side verification fails, the build stays on CoinGecko and the Guard band / fairness analysis (§3) must be redone — the adaptive band, the ~50% Guard win rate, and the half-damage balance (§2.3) all rest on the feed underneath them. Do not ship the band as proven until the feed is proven; do not silently fall back to CoinGecko without re-measuring.

---

## 11. Phase 3 — customisation and Solana (AFTER the core, NOT the prototype)

Nothing in this section is built in the prototype or the core build. It is recorded here so the core is built in a way that does not block it (e.g. the fighter is assembled from swappable parts in code, §5.2, so a new katana or armour set is a part swap, not a rebuild). **Prototype scope stays: spec + feasibility only, then report and WAIT.**

### 11.1 Customisation — weapons and samurai (phase 3)

- **What:** players customise **their katana** (blade, guard, handle wrap, colours) and **their samurai** (armour sets, colours, headband). All built from the same procedural-geometry system as §5.2 — a custom katana is a new combination of blade/guard/handle primitives; a custom armour set is a new plate arrangement and palette on the same construction. No downloads, no external models — same asset rule as §8.
- **How it unlocks (proposed):** items unlock with **earned points** — points won from duels are the currency. Win duels, earn points, spend them on gear. That gives the game progression: the more you play and win, the more your samurai looks like yours. Exact item list and prices are **not locked here** — they are Maxwell's call (§9, question #7). The proposal is only the mechanism.
- **What it is not:** customisation never changes damage, band, or round rules. It is looks and progression only — paying points for gear must never buy an advantage in a duel.
- **Order:** core duel first, played and approved by Maxwell; customisation after. Do not build any of it in phase 1.

### 11.2 Tech direction — the Solana part (phase 3)

Right now the design reads SOL's price but touches nothing on Solana itself. For this hackathon — Solana Perps and Prediction Markets — the Solana part has to be real, not just the fun on top. Phase 3 adds it **underneath** the game, without changing how it plays:

- **Duel results recorded on Solana devnet.** Each duel outcome (win/loss, rounds played, final life values — exact record shape to be specified in the phase-3 plan) is written to **Solana devnet** as a public, checkable record. Anyone can look a duel up and verify it happened. Devnet only — no mainnet, no real money, no fees that matter.
- **OPTIONAL wallet connect for a shared leaderboard.** A player who wants to can connect a wallet and have their duel record and streak appear on a **shared on-chain leaderboard**. Optional means optional: **playing stays free with no wallet and no sign-in**, exactly as in phase 1. The wallet adds a public identity to the leaderboard; it never gates playing, and it never touches money.
- **The Solana part is the proof underneath.** The game is the fun; the devnet record is the proof that the outcomes are real and checkable. That is the technical story for the judges: a prediction game whose results live on Solana, not just a price display with swords.
- **Faster price feed — now the Pyth primary (§4.1), phase-2/3 check only if it fails.** The Guard band is adaptive (§3, typically ±0.10–0.15%), so the price feed must genuinely update inside a 30-second round — otherwise the 47% flat-window floor (§3.3) means nearly half of all rounds are decided by a feed that sat still. Pyth (Hermes, per-second ticks) is the primary; if its verification fails, the fallbacks in order are **(a)** the CoinGecko Analyst live stream, if the Analyst key Maxwell claimed ever lands by email; **(b)** the OrbitFlare free dev plan. Whichever is chosen, the accuracy rules in §4.2 stand: the source is labelled honestly on screen ("Data by Pyth Network" / "Data by CoinGecko API" when live, demo badge when demo), and a round never swaps price sources mid-round.

---

*End of spec v1.0 — Sakiyomi Perps. Next step: game-build worker implements the playable core in `samurai-duel/` (Pyth price feed + 30s rounds + three moves + life bars + slash animation), then proves it against the river verification checklist adapted for a duel (production build clean, 390px no overflow, full round plays end-to-end, worked examples in §2.6 reproduced exactly, bankruptcy path forced and confirmed, live path shows "Data by Pyth Network" (or "Data by CoinGecko API" on fallback) and killed-feed shows the demo badge, no secret in any client bundle, motion verified live with transform samples + MP4 labelled honestly).*
