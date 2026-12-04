// Sakiyomi Perps — server price proxy (spec §4.1, §4.2).
// PRIMARY: Jupiter lite-api price v3 (no key, verified working from this VM).
// FALLBACK: CoinGecko Demo key (server-side only, never returns the key).
// LAST RESORT: source "demo" with price null — the client then runs its
// clearly-labelled random-walk demo feed.
// The response carries ONLY { price, at, source }.
// Route-level cache: at most one upstream call per 10 seconds; on upstream
// failure serve the cache as "<provider>-cached". The 10s window is measured:
// Jupiter returned HTTP 429 on 7% of polls at a 5s cadence
// (Jupiter 429 measurement in verify/, 3 Dec 2026) — the client still polls
// every 2s and gets cached values, and the freshness label shows the age,
// so this stays honest.
//
// NOTE (Next.js 16): no `export const dynamic` here — Cache Components
// rejects it. The handler is request-time anyway: it fetches an external
// URL with cache: "no-store", which the docs say stops prerendering.

/** Swap the primary provider here — a config change, not a rebuild. */
const PRIMARY_PROVIDER: "jupiter" | "coingecko" = "jupiter";

const JUPITER_URL =
  "https://lite-api.jup.ag/price/v3?ids=So11111111111111111111111111111111111111112";
const JUPITER_MINT = "So11111111111111111111111111111111111111112";
const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd";
const CACHE_MS = 10000;
// Upstream timeout: the Jupiter measurer saw one fetch hang for 142s
// (Jupiter hang measurement in verify/, 3 Dec 2026) — a hung request
// must never stall a
// round, so both upstream fetches abort after ~3s and count as a provider
// failure (fall through per existing logic).
const UPSTREAM_TIMEOUT_MS = 3000;

export type PriceSource =
  | "jupiter"
  | "jupiter-cached"
  | "coingecko"
  | "coingecko-cached"
  | "demo";

interface Cached {
  price: number;
  at: string;
  fetchedAt: number;
  provider: "jupiter" | "coingecko";
}

let cache: Cached | null = null;

function cachedResponse(): Response {
  if (!cache) {
    return Response.json({
      price: null,
      at: new Date().toISOString(),
      source: "demo",
    });
  }
  return Response.json({
    price: cache.price,
    at: cache.at,
    source: `${cache.provider}-cached` as PriceSource,
  });
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** Jupiter answered HTTP 429 (rate limit). The caller serves the cache as
 * "jupiter-cached" when one exists instead of falling to CoinGecko. */
class JupiterRateLimitedError extends Error {
  constructor() {
    super("Jupiter HTTP 429");
    this.name = "JupiterRateLimitedError";
  }
}

async function fetchJupiter(): Promise<number> {
  const res = await fetchWithTimeout(JUPITER_URL, {
    headers: { accept: "application/json" },
    cache: "no-store",
  });
  if (res.status === 429) throw new JupiterRateLimitedError();
  if (!res.ok) throw new Error(`Jupiter HTTP ${res.status}`);
  const data: unknown = await res.json();
  const price =
    typeof data === "object" &&
    data !== null &&
    (data as Record<string, { usdPrice?: unknown } | undefined>)[JUPITER_MINT]?.usdPrice;
  if (typeof price !== "number" || !Number.isFinite(price)) {
    throw new Error("Jupiter response had no usdPrice number");
  }
  return price;
}

async function fetchCoinGecko(key: string): Promise<number> {
  const res = await fetchWithTimeout(COINGECKO_URL, {
    headers: { "x-cg-demo-api-key": key, accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
  const data: unknown = await res.json();
  const price =
    typeof data === "object" &&
    data !== null &&
    (data as { solana?: { usd?: unknown } }).solana?.usd;
  if (typeof price !== "number" || !Number.isFinite(price)) {
    throw new Error("CoinGecko response had no solana.usd number");
  }
  return price;
}

export async function GET() {
  const now = Date.now();
  const key = process.env.COINGECKO_API_KEY;

  // Serve the cache inside the 10s window.
  if (cache && now - cache.fetchedAt < CACHE_MS) {
    return Response.json({
      price: cache.price,
      at: cache.at,
      source: `${cache.provider}-cached` as PriceSource,
    });
  }

  const providers: ("jupiter" | "coingecko")[] =
    PRIMARY_PROVIDER === "jupiter" ? ["jupiter", "coingecko"] : ["coingecko", "jupiter"];

  for (const provider of providers) {
    // CoinGecko needs the Demo key: without one, skip the provider
    // (the public no-key endpoint would answer, but the spec rule is
    // "no key + no cache → demo" — deterministic, not rate-limit luck).
    if (provider === "coingecko" && !key) continue;
    try {
      const price =
        provider === "jupiter" ? await fetchJupiter() : await fetchCoinGecko(key as string);
      cache = { price, at: new Date().toISOString(), fetchedAt: now, provider };
      return Response.json({ price, at: cache.at, source: provider as PriceSource });
    } catch (err) {
      // Jupiter rate-limited us: serve the cached price as "jupiter-cached"
      // (same pattern the route already uses for CoinGecko 429s via the
      // cache) instead of falling to CoinGecko. Only fall to CoinGecko
      // when there is no Jupiter cache to serve.
      if (provider === "jupiter" && err instanceof JupiterRateLimitedError && cache) {
        return Response.json({
          price: cache.price,
          at: cache.at,
          source: "jupiter-cached" as PriceSource,
        });
      }
      // Fall through to the next provider, then to the cache / demo below.
    }
  }

  // Both live sources dead: serve the cache if we have one, else demo.
  return cachedResponse();
}
