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
// RETIRED 4 Dec 2026 (Phase 6 Revised, Maxwell's call): the third move
// and its adaptive range system are gone with it. There is no range any
// more — resolveOutcome is a plain comparison of the final price against
// the round-start price (end higher = Long wins, end lower = Short wins,
// end equal = draw). The range helpers and the trailing tick history
// were deleted with it; the measurement logs stay in verify/ as history
// (jupiter-long-analysis.log, adaptive-backtest.log), not as live code.
// Full retired history: SPEC.md §3.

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

export function pctChange(startPrice: number, finalPrice: number): number {
  return ((finalPrice - startPrice) / startPrice) * 100;
}

/**
 * Resolution math (§4, Phase 6 Revised — two moves, no range).
 * Final price above the round-start price → Long wins.
 * Final price below it → Short wins.
 * Final price exactly equal → draw (no damage either way).
 * Exact comparison: the prices are the real fetched values, and a flat
 * round is a real outcome (common on a slow feed — see spec §3 note on
 * the flat-window floor), not a rounding artefact to paper over.
 */
export function resolveOutcome(
  startPrice: number,
  finalPrice: number,
): "long" | "short" | "draw" {
  if (finalPrice > startPrice) return "long";
  if (finalPrice < startPrice) return "short";
  return "draw";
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

  return { price, at, source, direct, demo, stalled, ageMs, failures, ticks, resetTicks, refresh: pollOnce };
}
