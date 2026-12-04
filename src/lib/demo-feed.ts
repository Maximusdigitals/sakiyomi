// Sakiyomi Perps — demo price feed (spec §7).
// A clearly-labelled random walk near a plausible SOL level. Used ONLY
// when both live sources have failed (or no key is provisioned and
// Jupiter is down). Never call these numbers live.
//
// FIX vs the river copy: the river seeded at 145.5 and clamped 80–400.
// SOL is now ~$65 — below that clamp — so the seed is ~65 and the clamp
// is 40–200. Everything else (random-walk behaviour, occasional ±0.4%
// jump) is unchanged.

export interface DemoTick {
  price: number;
  at: string;
}

export interface DemoFeed {
  tick: () => DemoTick;
  current: () => number;
}

const DEMO_SEED = 65;

/**
 * Random walk: each 2s tick moves ±0.02%–0.15%, with an occasional
 * ±0.4% jump so rounds can actually resolve above/below sometimes.
 * Clamped to a sane range so the walk never runs away.
 */
export function createDemoFeed(seed?: number): DemoFeed {
  let price = typeof seed === "number" && seed > 0 ? seed : DEMO_SEED;
  const tick = (): DemoTick => {
    const jump = Math.random() < 0.08;
    const mag = jump ? 0.002 + Math.random() * 0.002 : 0.0002 + Math.random() * 0.0013;
    const dir = Math.random() < 0.5 ? -1 : 1;
    price = price * (1 + dir * mag);
    if (price < 40) price = 40 + Math.random();
    if (price > 200) price = 200 - Math.random();
    price = Math.round(price * 100) / 100;
    return { price, at: new Date().toISOString() };
  };
  return { tick, current: () => price };
}
