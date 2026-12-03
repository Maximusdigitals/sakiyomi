// Sakiyomi Perps — price math + client price feed (spec §3, §4.2).
// Pure helpers are unit-testable; the hook polls /api/price every 2s
// and falls back to the demo feed after two consecutive failures.
//
// STATIC EXPORT (GitHub Pages) — CLIENT-DIRECT PATH (3 Dec 2026):
// Pages is static, so /api/price does not exist there. The hook detects
// that (the route answers 404) and switches to fetching Jupiter directly
// from the player's browser — no server, no key. This is PROVEN, not
// assumed: Jupiter's lite-api reflects the request Origin in
// access-control-allow-origin (verified in a real Chromium page context,
// verify/deploy/cors-probe-v3.log — Jupiter 200 + real SOL price from the
// page, CoinGecko public 200, and example.com correctly CORS-blocked as
// the negative control). The direct fetch is a simple GET with a
// CORS-safelisted Accept header, so there is no preflight. The server
// route stays the primary path whenever it exists; direct is used ONLY
// when /api/price is absent. Both paths return the same PriceSource
// values, so round-source locking (duel.ts §4.2a) works unchanged.
//
// GUARD BAND — ADAPTIVE (3 Dec 2026, Maxwell's call, 16:49 WAT;
// verify/jupiter-long-analysis.log): the fixed ±0.08% is DEAD — pooled
// over 70 min / 716 windows it won only 32% (51% calm / 22% volatile /
// 31% long-run), a trap in 2 of 3 regimes, and NO fixed band stays in the
// 40–55% target in every regime. The band is now 1.0 × the trailing
// median |30s move| over the last 5 min of completed 30s windows,
// rounded to 0.01% steps, clamped to [±0.05%, ±0.30%], frozen per round.
// Measured at factor 1.0 on the pooled stream: 49% pooled, per-regime
// 46% / 42% / 51% — ALL THREE inside target, the only option tested
// that does that. Typical band players see: median 0.124%, p90 0.192%.
// When fewer than 10 trailing windows exist (first ~5 min of a session,
// or history expired after a long stall), the fixed ±0.12% default is
// used instead — pooled centre (48%), never ±0.08%.
//
// WINDOW CONSTRUCTION mirrors verify/jupiter-pool-analysis.mjs exactly:
// for each tick as a window start in the last 5 min, pair it with the
// first tick at/after start+30s; keep only completed windows (both
// endpoints present, end ≥ start+30s−2s). Demo-mode ticks feed the
// window too — the band must track the volatility of the price the game
// actually resolves on, whatever source that is (live Jupiter, CoinGecko
// fallback, or demo). The band is a volatility read, not a price read,
// so a provider switch inside the trailing window is fine.

/** Factor × trailing median |30s move|. Measured centre (see header). */
export const ADAPTIVE_FACTOR = 1.0;
/** Fixed band when there is not enough trailing history (≥10 windows required). */
export const DEFAULT_BAND_PCT = 0.12;
/** The band never goes narrower than this (a dead-calm feed cannot make Guard free). */
export const BAND_MIN_PCT = 0.05;
/** The band never goes wider than this (a crash cannot make Guard a certainty). */
export const BAND_MAX_PCT = 0.30;
/** Trailing history window for the adaptive band. */
export const BAND_TRAIL_MS = 5 * 60 * 1000;
/** Minimum completed 30s windows in the trailing window, else the default. */
export const BAND_MIN_WINDOWS = 10;
/** One round's length — the window the band is calibrated on. */
export const BAND_WINDOW_MS = 30_000;

/** One-word volatility read of the band, for the Guard button (§3).
    Thresholds are grounded in the pooled measurement (3 Dec 2026):
    calm-run median 0.080% → below that is genuinely quiet; pooled
    median 0.124% sits in steady; volatile-run median 0.160% sits in
    lively; ≥0.20% is above the p90 (0.192%) — genuinely hot. */
export function volatilityLabel(bandPct: number): "calm" | "steady" | "lively" | "wild" {
  if (bandPct < 0.08) return "calm";
  if (bandPct < 0.16) return "steady";
  if (bandPct < 0.2) return "lively";
  return "wild";
}

export interface AdaptiveBand {
  /** Band in %, rounded to 0.01% steps, clamped [0.05, 0.30]. */
  pct: number;
  /** Completed trailing 30s windows scored (0 when the default fired). */
  windows: number;
  /** Raw trailing median |30s move| in %, null when the default fired. */
  median: number | null;
  /** True when ≥10 windows of history; false = fixed ±0.12% default. */
  adaptive: boolean;
}

/**
 * Adaptive Guard band from a tick history (pure, unit-testable).
 * `nowMs` defaults to Date.now() — pass it explicitly in tests.
 * Window construction mirrors verify/jupiter-pool-analysis.mjs:
 * every tick in the last 5 min is a window start; its end is the first
 * tick at/after start+30s; a window counts only if both endpoints exist
 * (end at least start+30s−POLL_MS, so a trailing partial window is
 * dropped, not scored on a short span).
 */
export function computeAdaptiveBand(ticks: RoundTick[], nowMs: number = Date.now()): AdaptiveBand {
  const good = ticks
    .filter((t) => typeof t.price === "number" && Number.isFinite(t.price))
    .slice()
    .sort((a, b) => a.t - b.t);
  const cutoff = nowMs - BAND_TRAIL_MS;
  const moves: number[] = [];
  for (let i = 0; i < good.length; i++) {
    const start = good[i];
    if (start.t < cutoff) continue;
    if (start.t >= nowMs) continue; // no lookahead: window starts at/after nowMs are in the future
    const end = good.find((t) => t.t >= start.t + BAND_WINDOW_MS);
    if (!end) continue; // no tick 30s after the start yet — incomplete window
    if (end.t > nowMs) continue; // end tick has not arrived by nowMs — window not yet complete, no lookahead
    if (end.t - start.t < BAND_WINDOW_MS - POLL_MS) continue;
    moves.push(Math.abs(pctChange(start.price, end.price)));
  }
  if (moves.length < BAND_MIN_WINDOWS) {
    return { pct: DEFAULT_BAND_PCT, windows: moves.length, median: null, adaptive: false };
  }
  const sorted = moves.slice().sort((a, b) => a - b);
  // Same median as the pool script: sorted[floor(n * 0.5)].
  const median = sorted[Math.floor(sorted.length * 0.5)];
  const raw = ADAPTIVE_FACTOR * median;
  const rounded = Math.round(raw * 100) / 100; // 0.01% steps
  const pct = Math.min(BAND_MAX_PCT, Math.max(BAND_MIN_PCT, rounded));
  return { pct, windows: moves.length, median, adaptive: true };
}

import { useCallback, useEffect, useRef, useState } from "react";
import { createDemoFeed, type DemoFeed } from "./demo-feed";

export type PriceSource =
  | "jupiter"
  | "jupiter-cached"
  | "coingecko"
  | "coingecko-cached"
  | "demo";


/** Provider behind a source label (jupiter / coingecko / demo). */
export function providerOf(source: PriceSource): "jupiter" | "coingecko" | "demo" {
  if (source === "jupiter" || source === "jupiter-cached") return "jupiter";
  if (source === "coingecko" || source === "coingecko-cached") return "coingecko";
  return "demo";
}

export interface RangeBand {
  low: number;
  high: number;
}

/** ±bandPct band around the round-start price, rounded to cents, half-up.
    bandPct is the round's FROZEN band (adaptive, or the ±0.12% default) —
    never a global constant. */
export function rangeBand(startPrice: number, bandPct: number): RangeBand {
  const round2 = (n: number) => Math.round(n * 100) / 100;
  const f = bandPct / 100;
  return { low: round2(startPrice * (1 - f)), high: round2(startPrice * (1 + f)) };
}

export function pctChange(startPrice: number, finalPrice: number): number {
  return ((finalPrice - startPrice) / startPrice) * 100;
}

/**
 * Resolution math (§4). bandPct is the round's FROZEN band — the caller
 * (duel.ts) passes the band computed once at round start, so a band that
 * moves between rounds can never change a round already in play.
 * Edge: exactly ±bandPct counts as inside the range (inclusive band).
 * A 1e-9 epsilon keeps the boundary exact despite floating-point noise
 * (e.g. 100.05 is not exactly representable).
 */
export function resolveOutcome(
  startPrice: number,
  finalPrice: number,
  bandPct: number,
): "high" | "guard" | "low" {
  const pct = pctChange(startPrice, finalPrice);
  if (Math.abs(pct) <= bandPct + 1e-9) return "guard";
  return pct > bandPct ? "high" : "low";
}

export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

export interface PriceTick {
  price: number;
  at: string;
  source: PriceSource;
}

export interface RoundTick {
  t: number;
  price: number;
  source: PriceSource;
}

export interface PriceFeedState {
  /** Latest price (live or demo), null until the first tick lands. */
  price: number | null;
  /** Price timestamp (ISO) of the latest tick. */
  at: string | null;
  source: PriceSource;
  /** True while the client-direct path is in use (/api/price absent — static export). */
  direct: boolean;
  /** True while demo mode is active — the badge shows for the whole time. */
  demo: boolean;
  /** True when no fresh live tick has arrived for >10s (spec §4.2b). */
  stalled: boolean;
  /** Age of the latest tick in ms (null until the first tick). */
  ageMs: number | null;
  /** Consecutive failed polls (0–2+). */
  failures: number;
  /** Ticks that actually arrived (live or demo), newest last, capped. */
  ticks: RoundTick[];
  /**
   * Rolling tick history for the adaptive Guard band — the last ~6 min
   * of ticks, newest last, across round boundaries. This is what
   * computeAdaptiveBand reads: the band needs the last 5 min, and a
   * round is only 30s, so the history MUST survive round starts.
   * resetTicks() clears `ticks` (the per-round price line) but never
   * this — clearing it would leave every round with no history and the
   * band would sit on the ±0.12% default forever.
   */
  bandTicks: RoundTick[];
  /** Clear the round's ticks — the duel hook calls this at each round start. */
  resetTicks: () => void;
  /** Force the next poll right now (used at resolve time). */
  refresh: () => Promise<PriceTick | null>;
}

/** Poll cadence for /api/price. May change on the Jupiter measurer's recommendation. */
export const POLL_MS = 2000;
/** A live feed with no fresh tick for longer than this is stalled. */
export const STALL_MS = 10000;
const MAX_TICKS = 240;
/** Band history: keep the trailing window (5 min) plus 1 min of margin. */
const BAND_HISTORY_MS = BAND_TRAIL_MS + 60_000;
const MAX_BAND_TICKS = 240;

/** Direct (browser-side) price endpoints — used only when /api/price is absent. */
const JUPITER_DIRECT_URL =
  "https://lite-api.jup.ag/price/v3?ids=So11111111111111111111111111111111111111112";
const JUPITER_MINT = "So11111111111111111111111111111111111111112";
const COINGECKO_DIRECT_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd";
/** A direct fetch must never hang a round: abort well inside the resolve beat. */
const DIRECT_TIMEOUT_MS = 4000;

async function fetchWithTimeout(url: string, ms: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      headers: { accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

class RateLimitedError extends Error {
  constructor() {
    super("HTTP 429");
    this.name = "RateLimitedError";
  }
}

/** Direct Jupiter fetch from the player's browser (CORS-proven, see header). */
async function fetchDirectJupiter(): Promise<number> {
  const res = await fetchWithTimeout(JUPITER_DIRECT_URL, DIRECT_TIMEOUT_MS);
  if (res.status === 429) throw new RateLimitedError();
  if (!res.ok) throw new Error(`Jupiter direct HTTP ${res.status}`);
  const data: unknown = await res.json();
  const price =
    typeof data === "object" &&
    data !== null &&
    (data as Record<string, { usdPrice?: unknown } | undefined>)[JUPITER_MINT]?.usdPrice;
  if (typeof price !== "number" || !Number.isFinite(price)) {
    throw new Error("Jupiter direct response had no usdPrice number");
  }
  return price;
}

/** Direct CoinGecko public fetch from the player's browser (ACAO: *, no key). */
async function fetchDirectCoinGecko(): Promise<number> {
  const res = await fetchWithTimeout(COINGECKO_DIRECT_URL, DIRECT_TIMEOUT_MS);
  if (res.status === 429) throw new RateLimitedError();
  if (!res.ok) throw new Error(`CoinGecko direct HTTP ${res.status}`);
  const data: unknown = await res.json();
  const price =
    typeof data === "object" &&
    data !== null &&
    (data as { solana?: { usd?: unknown } }).solana?.usd;
  if (typeof price !== "number" || !Number.isFinite(price)) {
    throw new Error("CoinGecko direct response had no solana.usd number");
  }
  return price;
}

/**
 * Poll /api/price every 2s while the tab is visible. After two consecutive
 * failed polls (network error, non-OK, or the route answering source:"demo")
 * switch to the clearly-labelled random-walk demo feed. When the live feed
 * recovers, the hook returns to live on the next successful poll — but the
 * caller (duel.ts) keeps a round on the source it started with.
 *
 * Static export: if /api/price answers 404, the server route does not
 * exist (GitHub Pages) and the hook switches to the client-direct path
 * (Jupiter direct, CoinGecko public direct) for the rest of the session.
 * A 404 is a route-absent signal, not a transient failure, so it does not
 * count toward the demo switch. A 429 on a direct fetch serves the last
 * good price as "<provider>-cached" (same pattern as the server route)
 * instead of flipping the game to demo.
 */
export function usePriceFeed(): PriceFeedState {
  const [price, setPrice] = useState<number | null>(null);
  const [at, setAt] = useState<string | null>(null);
  const [source, setSource] = useState<PriceSource>("jupiter");
  const [direct, setDirect] = useState(false);
  const [failures, setFailures] = useState(0);
  const [ticks, setTicks] = useState<RoundTick[]>([]);
  const [bandTicks, setBandTicks] = useState<RoundTick[]>([]);
  const [nowMs, setNowMs] = useState(0);
  const demoRef = useRef<DemoFeed | null>(null);
  const demoModeRef = useRef(false);
  const failuresRef = useRef(0);
  const lastPollAtRef = useRef(0);
  const lastTickAtRef = useRef<number | null>(null);
  const priceRef = useRef<number | null>(null);
  priceRef.current = price;
  /** "server" until /api/price 404s, then "direct" for the session. */
  const transportRef = useRef<"server" | "direct">("server");
  /** Last good live tick — served as "<provider>-cached" on a 429. */
  const lastGoodRef = useRef<{ price: number; at: string; source: PriceSource } | null>(null);

  const recordTick = useCallback((p: number, src: PriceSource) => {
    const now = Date.now();
    lastTickAtRef.current = now;
    const tick: RoundTick = { t: now, price: p, source: src };
    setTicks((prev) => [...prev.slice(-(MAX_TICKS - 1)), tick]);
    // Band history: same tick, kept across rounds, pruned to ~6 min.
    // Demo ticks land here too — the band tracks the price the game
    // actually resolves on (see the header note on computeAdaptiveBand).
    setBandTicks((prev) => {
      const kept = prev.filter((t) => t.t >= now - BAND_HISTORY_MS);
      return [...kept.slice(-(MAX_BAND_TICKS - 1)), tick];
    });
  }, []);

  const acceptLiveTick = useCallback(
    (p: number, src: PriceSource) => {
      const tick: PriceTick = { price: p, at: new Date().toISOString(), source: src };
      lastGoodRef.current = tick;
      failuresRef.current = 0;
      setFailures(0);
      setPrice(p);
      setAt(tick.at);
      setSource(src);
      recordTick(p, src);
      return tick;
    },
    [recordTick],
  );

  /** One direct poll: Jupiter, then CoinGecko public. Returns null on failure. */
  const pollDirect = useCallback(async (): Promise<PriceTick | null> => {
    try {
      const p = await fetchDirectJupiter();
      return acceptLiveTick(p, "jupiter");
    } catch (err) {
      if (err instanceof RateLimitedError && lastGoodRef.current) {
        const g = lastGoodRef.current;
        if (providerOf(g.source) === "jupiter") {
          const cached: PriceSource = "jupiter-cached";
          setPrice(g.price);
          setAt(g.at);
          setSource(cached);
          recordTick(g.price, cached);
          return { price: g.price, at: g.at, source: cached };
        }
      }
    }
    try {
      const p = await fetchDirectCoinGecko();
      return acceptLiveTick(p, "coingecko");
    } catch (err) {
      if (err instanceof RateLimitedError && lastGoodRef.current) {
        const g = lastGoodRef.current;
        if (providerOf(g.source) === "coingecko") {
          const cached: PriceSource = "coingecko-cached";
          setPrice(g.price);
          setAt(g.at);
          setSource(cached);
          recordTick(g.price, cached);
          return { price: g.price, at: g.at, source: cached };
        }
      }
      return null;
    }
  }, [acceptLiveTick, recordTick]);

  const pollOnce = useCallback(async (): Promise<PriceTick | null> => {
    // In demo mode the "poll" is a local random-walk tick.
    if (demoModeRef.current) {
      const feed = demoRef.current ?? (demoRef.current = createDemoFeed(priceRef.current ?? undefined));
      const tick = feed.tick();
      setPrice(tick.price);
      setAt(tick.at);
      setSource("demo");
      recordTick(tick.price, "demo");
      return { price: tick.price, at: tick.at, source: "demo" };
    }
    // Static export: no server route — go direct.
    if (transportRef.current === "direct") {
      const tick = await pollDirect();
      if (tick) return tick;
    } else {
      try {
        const res = await fetch("/api/price", { cache: "no-store" });
        if (res.status === 404) {
          // The route does not exist: static host (GitHub Pages). Switch
          // to the client-direct path for the rest of the session.
          transportRef.current = "direct";
          setDirect(true);
          const tick = await pollDirect();
          if (tick) return tick;
        } else {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data: PriceTick = await res.json();
          lastPollAtRef.current = Date.now();
          if (data.source === "demo" || typeof data.price !== "number") {
            throw new Error("route answered demo");
          }
          return acceptLiveTick(data.price, data.source);
        }
      } catch {
        // Transient server failure (network / 5xx / route answered demo):
        // fall through to the failure counter below.
      }
    }
    failuresRef.current += 1;
    setFailures(failuresRef.current);
    if (failuresRef.current >= 2 && !demoModeRef.current) {
      // Two consecutive failures: switch to the demo feed.
      demoModeRef.current = true;
      demoRef.current = createDemoFeed(priceRef.current ?? undefined);
      const tick = demoRef.current.tick();
      setPrice(tick.price);
      setAt(tick.at);
      setSource("demo");
      recordTick(tick.price, "demo");
    }
    return null;
  }, [acceptLiveTick, pollDirect, recordTick]);

  // Try to recover live when the demo feed is active: probe the route
  // once per poll cycle; a good live tick clears demo mode.
  const probeLive = useCallback(async () => {
    if (transportRef.current === "direct") {
      const tick = await pollDirect();
      if (tick && tick.source !== "demo") {
        demoModeRef.current = false;
        demoRef.current = null;
      }
      return;
    }
    try {
      const res = await fetch("/api/price", { cache: "no-store" });
      if (res.status === 404) {
        transportRef.current = "direct";
        setDirect(true);
        const tick = await pollDirect();
        if (tick && tick.source !== "demo") {
          demoModeRef.current = false;
          demoRef.current = null;
        }
        return;
      }
      if (!res.ok) return;
      const data: PriceTick = await res.json();
      if (data.source !== "demo" && typeof data.price === "number") {
        demoModeRef.current = false;
        demoRef.current = null;
        acceptLiveTick(data.price, data.source);
      }
    } catch {
      // Stay on demo; next cycle probes again.
    }
  }, [acceptLiveTick, pollDirect]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    const tick = () => {
      if (document.hidden) return;
      if (demoModeRef.current) {
        void pollOnce();
        void probeLive();
      } else {
        void pollOnce();
      }
    };
    void pollOnce();
    timer = setInterval(tick, POLL_MS);
    const onVisible = () => {
      if (!document.hidden) void pollOnce();
    };
    document.addEventListener("visibilitychange", onVisible);
    // 1s clock so ageMs / stalled stay current between polls.
    const clock = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      if (timer) clearInterval(timer);
      clearInterval(clock);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [pollOnce, probeLive]);

  const demo = source === "demo";
  const ageMs = lastTickAtRef.current !== null && nowMs > 0 ? nowMs - lastTickAtRef.current : null;
  const stalled = !demo && ageMs !== null && ageMs > STALL_MS;

  const resetTicks = useCallback(() => setTicks([]), []);

  return { price, at, source, direct, demo, stalled, ageMs, failures, ticks, bandTicks, resetTicks, refresh: pollOnce };
}
