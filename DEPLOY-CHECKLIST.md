# Sakiyomi Perps — Deploy Checklist (GitHub Pages)

**Status: DEPLOY-READY, NOT PUSHED.** Prepared 3 Dec 2026 (~17:00 WAT);
updated 3 Dec 2026 (~18:40 WAT) for the final Phase B build; **updated
3 Dec 2026 (~21:30 WAT) for the Phase 5 painted build — this is now the
build to push** (build id `SLSIu_A5Byz6H9G1NNHd8`, supersedes Phase B's
`7prx_x6RE4ZFQSSdmUPr6`).
The `sakiyomi` repo **exists and is EMPTY** — created by Maxwell 3 Dec 2026
17:56 WAT (public, under `Maximusdigitals`, id 1482429614); re-confirmed
empty 18:40 WAT (`list_commits` → 409 "Git Repository is empty", 0 stars /
0 forks / 0 issues). Do **not** push, do **not** submit until the push
coordinator runs. No accounts, no paid services, no Vercel.

**Live target:** `https://maximusdigitals.github.io/sakiyomi/`
**Hackathon:** Solana Perps and Prediction Markets — submissions close
**Tue 8 Dec 2026, 22:00 WAT**. Do not push changes after the deadline until
results are out, same rule as StockSplit.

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
- Spot-check the counts: main = 60 paths (Phase 6 Revised; was 58 at Phase 5); gh-pages = 33 paths.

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
  --message "Deploy Sakiyomi Perps to GitHub Pages (static export, build DFsplGP8pBOFuCsTgMvst)" \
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
curl -s -o /dev/null -w "chunk %{http_code}\n" "https://maximusdigitals.github.io/sakiyomi/_next/static/DFsplGP8pBOFuCsTgMvst/_buildManifest.js"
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
