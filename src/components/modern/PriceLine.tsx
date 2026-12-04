"use client";

/**
 * Sakiyomi Perps — modern price line + ticker (Phase 4, Wave 2).
 *
 * The in-round price line is drawn ONLY from the round's real ticks
 * (never an invented curve), same as phase 3. Labels live in their own
 * 20px strip ABOVE the 48px chart (phase-3 microfix, preserved): the
 * old absolute overlay sat on the SVG, so the line struck through the
 * "Start $X / Now $Y" text at 390px. The box is 48px in every state
 * (empty included) so the footer never shifts when the first tick lands.
 *
 * Restyle only: frosted `.sk-price-line` card (16px radius, hairline),
 * same ink line + gold start dot + vermillion now dot, "Flat so far" /
 * "Stalled — flat line" in plain words. The ticker line under it says
 * "SOL $66.92 · Jupiter · just now" with the clock icon; stalled and
 * demo states are labelled exactly as the phase-3 PriceTicker did —
 * never hidden.
 *
 * Same input as before: `game: DuelGame`.
 *
 * Phase 6 compact: the box is 48px in every state (was 68px) — labels
 * in their own 16px strip ABOVE the 32px chart. Same 48px in every
 * state (empty included) so the footer never shifts when the first
 * tick lands.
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

/** "SOL $64.71 · Jupiter · 2s ago" — stall and demo labelled, never hidden. */
export function PriceTicker({ game }: { game: DuelGame }) {
  const { price } = game;
  let text: string;
  let tone: "normal" | "stale" = "normal";
  if (price.value === null) {
    text = "SOL — · waiting for the first price…";
  } else if (price.demo) {
    text = `SOL ${formatPrice(price.value)} · Demo data — sample prices, not live`;
  } else if (price.stalled) {
    const s = price.ageMs !== null ? Math.round(price.ageMs / 1000) : 0;
    text = `SOL ${formatPrice(price.value)} · ${sourceLabel(price.source)} · Price feed stalled — last tick ${s}s ago`;
    tone = "stale";
  } else {
    text = `SOL ${formatPrice(price.value)} · ${sourceLabel(price.source)} · ${freshnessLabel(price.ageMs)}`;
  }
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
      {text}
    </span>
  );
}

export function ModernPriceLine({ game }: { game: DuelGame }) {
  const ticks = game.ticks;
  const stalled = game.price.stalled && !game.price.demo;
  if (ticks.length === 0) {
    return (
      <div
        className="sk-price-line"
        style={{
          display: "flex",
          height: 48,
          alignItems: "center",
          justifyContent: "center",
          padding: "0 12px",
        }}
      >
        <span style={{ fontSize: 12, color: color.inkSecondary }}>
          Price line starts with the first tick…
        </span>
      </div>
    );
  }
  const prices = ticks.map((t) => t.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = max - min;
  const W = 300;
  const H = 32;
  const x = (i: number) =>
    ticks.length === 1 ? W / 2 : (i / (ticks.length - 1)) * W;
  const y = (p: number) =>
    span === 0 ? H / 2 : H - 4 - ((p - min) / span) * (H - 8);
  const points = ticks
    .map((t, i) => `${x(i).toFixed(1)},${y(t.price).toFixed(1)}`)
    .join(" ");
  const first = ticks[0];
  const last = ticks[ticks.length - 1];
  return (
    <div className="sk-price-line" style={{ height: 48, overflow: "hidden" }}>
      <div
        style={{
          display: "flex",
          height: 16,
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "0 8px",
          fontSize: 11,
          fontWeight: 700,
          color: color.ink,
        }}
      >
        <span style={{ display: "flex", flexShrink: 0, gap: 8 }}>
          <span className="sk-num" style={{ whiteSpace: "nowrap" }}>
            Start {formatPrice(first.price)}
          </span>
          <span className="sk-num" style={{ whiteSpace: "nowrap" }}>
            Now {formatPrice(last.price)}
          </span>
        </span>
        {stalled ? (
          <span
            style={{
              minWidth: 0,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              color: color.vermillion,
            }}
          >
            Stalled — flat line
          </span>
        ) : span === 0 ? (
          <span style={{ flexShrink: 0, color: color.inkSecondary }}>
            Flat so far
          </span>
        ) : null}
      </div>
      <div style={{ position: "relative", height: 32 }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, height: "100%", width: "100%" }}
          aria-label="Live SOL price line for this round"
        >
          {span === 0 ? (
            <line
              x1="0"
              y1={H / 2}
              x2={W}
              y2={H / 2}
              stroke="#1A1712"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          ) : (
            <polyline
              points={points}
              fill="none"
              stroke="#1A1712"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          )}
          <circle
            cx={x(0)}
            cy={y(first.price)}
            r="4"
            fill="#C9A227"
            stroke="#1A1712"
            strokeWidth="1.5"
          />
          <circle
            cx={x(ticks.length - 1)}
            cy={y(last.price)}
            r="4"
            fill="#C73E2C"
            stroke="#1A1712"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}

/** Price line + ticker together, as the duel footer shows them. */
export function ModernPriceBlock({ game }: { game: DuelGame }) {
  return (
    <div>
      <ModernPriceLine game={game} />
      {/* lineHeight 1.35 + fontSize 12 on the <p> itself: without it the
          <p>'s 16px strut made this line 24px tall instead of 16px. */}
      <p style={{ marginTop: 3, textAlign: "center", fontSize: 12, lineHeight: 1.35 }}>
        <PriceTicker game={game} />
      </p>
    </div>
  );
}

export default ModernPriceLine;
