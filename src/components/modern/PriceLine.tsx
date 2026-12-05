"use client";

/**
 * Sakiyomi Perps — modern price strip (Phase 4, Wave 2; DUEL REDESIGN
 * 5 Dec 2026 — full duel mockup).
 *
 * The bulky price card + full chart are GONE from the duel screen.
 * In their place a SLIM strip (mockup .duel-price): one row —
 * "SOL $X · Jupiter · just now" left, "Start $Y" right — with a LIVE
 * INK SPARKLINE of the round's real ticks beneath it (26px, stroke
 * 1.5). The sparkline IS the in-round chart, slimmed into the strip:
 * same live tick data (`game.ticks`), same rules (one round, one
 * source; Jupiter primary, CoinGecko fallback, labelled demo last).
 * Nothing about the feed changed — only the presentation.
 *
 * The strip is a fixed height in every state (empty included) so the
 * footer never shifts when the first tick lands. Stalled and demo
 * states are labelled exactly as the old ticker did, never hidden:
 * the left text carries the stall/demo words (truncated with an
 * ellipsis if long — the honest word always survives, it comes
 * first), and a stall swaps the right label to "Stalled" in
 * vermillion (the start price still shows on both move tablets).
 *
 * Same input as before: `game: DuelGame`.
 */

import type { DuelGame } from "../../lib/duel";
import { formatPrice, providerOf, type PriceSource } from "../../lib/price";
import { color } from "../../lib/design-tokens";
import { ClockIcon } from "./icons";

/** Short source name for the ticker, e.g. "Jupiter". */
export function sourceLabel(source: PriceSource): string {
  const p = providerOf(source);
  if (p === "jupiter") return "Jupiter";
  if (p === "coingecko") return "CoinGecko API";
  return "Demo";
}

/** Honest attribution line. */
export function attributionLabel(source: PriceSource): string {
  const p = providerOf(source);
  if (p === "jupiter") return "Data by Jupiter";
  if (p === "coingecko") return "Data by CoinGecko API";
  return "Demo data";
}

/** How fresh the latest tick is, in plain words. */
export function freshnessLabel(ageMs: number | null): string {
  if (ageMs === null) return "waiting…";
  const s = Math.round(ageMs / 1000);
  if (s < 2) return "just now";
  return `${s}s ago`;
}

/** The ticker sentence, shared by PriceTicker and the strip. */
export function stripTickerText(game: DuelGame): string {
  const { price } = game;
  if (price.value === null) {
    return "SOL · waiting for the first price…";
  }
  if (price.demo) {
    return `SOL ${formatPrice(price.value)} · Demo data. Sample prices, not live`;
  }
  if (price.stalled) {
    const s = price.ageMs !== null ? Math.round(price.ageMs / 1000) : 0;
    return `SOL ${formatPrice(price.value)} · ${sourceLabel(price.source)} · Price feed stalled. Last tick ${s}s ago`;
  }
  return `SOL ${formatPrice(price.value)} · ${sourceLabel(price.source)} · ${freshnessLabel(price.ageMs)}`;
}

/** "SOL $64.71 · Jupiter · 2s ago" — stall and demo labelled, never hidden. */
export function PriceTicker({ game }: { game: DuelGame }) {
  const { price } = game;
  const tone = price.stalled && !price.demo ? "stale" : "normal";
  return (
    <span
      className="sk-num"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        fontSize: 12,
        fontWeight: 700,
        lineHeight: 1.35,
        color: tone === "stale" ? color.vermillion : color.ink,
      }}
    >
      <ClockIcon size={15} />
      {stripTickerText(game)}
    </span>
  );
}

/** The slim price strip: ticker row + live ink sparkline of the
 *  round's real ticks. Fixed height in every state. */
export function PriceStrip({ game }: { game: DuelGame }) {
  const ticks = game.ticks;
  const stalled = game.price.stalled && !game.price.demo;
  const start = game.startPrice;
  const prices = ticks.map((t) => t.price);
  const min = prices.length ? Math.min(...prices) : 0;
  const max = prices.length ? Math.max(...prices) : 0;
  const span = max - min;
  const W = 332;
  const H = 26;
  const x = (i: number) =>
    ticks.length <= 1 ? W / 2 : (i / (ticks.length - 1)) * W;
  const y = (p: number) =>
    span === 0 ? H / 2 : H - 3 - ((p - min) / span) * (H - 6);
  const points = ticks
    .map((t, i) => `${x(i).toFixed(1)},${y(t.price).toFixed(1)}`)
    .join(" ");
  return (
    <div
      style={{
        background: "rgba(247, 241, 227, 0.9)",
        border: "1px solid rgba(26, 23, 18, 0.14)",
        borderRadius: 14,
        padding: "9px 12px 8px",
        boxShadow: "0 4px 16px rgba(20, 16, 12, 0.22)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <span
          className="sk-num"
          style={{
            minWidth: 0,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            fontSize: 15,
            fontWeight: 800,
            lineHeight: 1.2,
            color: color.ink,
          }}
        >
          {stripTickerText(game)}
        </span>
        {stalled ? (
          <span
            style={{
              flexShrink: 0,
              fontSize: 11,
              fontWeight: 700,
              whiteSpace: "nowrap",
              color: color.vermillion,
            }}
          >
            Stalled
          </span>
        ) : (
          <span
            className="sk-num"
            style={{
              flexShrink: 0,
              fontSize: 11,
              fontWeight: 700,
              whiteSpace: "nowrap",
              color: color.inkSecondary,
            }}
          >
            {start !== null ? `Start ${formatPrice(start)}` : "Start …"}
          </span>
        )}
      </div>
      <svg
        width="100%"
        height="26"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        aria-label="Live SOL price line for this round"
        style={{ display: "block", marginTop: 5 }}
      >
        {span === 0 ? (
          <line
            x1="0"
            y1={H / 2}
            x2={W}
            y2={H / 2}
            stroke="#1A1712"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
        ) : (
          <polyline
            points={points}
            fill="none"
            stroke="#1A1712"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
}

export default PriceStrip;
