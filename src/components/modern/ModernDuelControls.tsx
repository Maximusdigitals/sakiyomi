"use client";

/**
 * Sakiyomi Perps — floating duel controls (Phase 6 Revised, Track B).
 *
 * The bottom layer is a stack of SEPARATE floating chips over the
 * fullscreen scene — never a solid footer strip, never a panel that eats
 * the fight:
 *   - price chip: the in-round price line + ticker (price + source +
 *     freshness) in one frosted paper surface
 *   - move tablets: Long / Short — oval floating tablets (MoveButtons)
 *   - stake chip: the 10 / 50 / 100 gold-coin row in a frosted surface
 *   - attribution pill: tiny dark pill, "Data by Jupiter · 30-second
 *     rounds · No real money" (or the demo line on demo feed)
 *
 * 6px gaps between the chips so the scene shows through. Nothing here
 * owns layout heights — page.tsx positions this stack absolutely at
 * the bottom of the screen and hides it during the result beat, when
 * the result banner takes the bottom instead.
 *
 * Game rules, stakes, economy rates, price feed and RESULT_MS are
 * untouched — this file only lays out components that read `game`.
 * Two moves only (Long / Short); no third move, no range (SPEC §3).
 */

import type { DuelGame } from "../../lib/duel";
import { color } from "../../lib/design-tokens";
import { ModernPriceBlock, attributionLabel } from "./PriceLine";
import MoveButtons from "./MoveButtons";
import { StakeChipsForGame } from "./StakeChips";

export default function ModernDuelControls({ game }: { game: DuelGame }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      {/* Price chip — the round's live line + ticker, floating. */}
      <div
        className="sk-surface"
        style={{ padding: "8px 10px 6px", borderRadius: 20 }}
      >
        <ModernPriceBlock game={game} />
      </div>

      {/* Move tablets — oval, floating, bottom only. */}
      <MoveButtons game={game} />

      {/* Stake chip — the gold-coin row, floating. */}
      <div
        className="sk-surface"
        style={{ padding: "8px 10px 2px", borderRadius: 20 }}
      >
        <StakeChipsForGame game={game} />
      </div>

      {/* Attribution — tiny dark pill, readable over the scene. */}
      <p
        style={{
          alignSelf: "center",
          margin: 0,
          padding: "4px 12px",
          borderRadius: 999,
          background: "rgba(26, 23, 18, 0.72)",
          WebkitBackdropFilter: "blur(12px) saturate(160%)",
          backdropFilter: "blur(12px) saturate(160%)",
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.08em",
          lineHeight: 1.4,
          whiteSpace: "nowrap",
          color: color.paperSoft,
        }}
      >
        {game.price.demo
          ? "Demo data — sample prices, not live"
          : attributionLabel(game.price.source)}
        {" · "}30-second rounds · No real money
      </p>
    </div>
  );
}
