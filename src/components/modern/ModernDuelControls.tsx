"use client";

/**
 * Sakiyomi Perps — modern duel footer (Phase 4B integration).
 *
 * Phase 4 Wave 2 delivered the footer pieces but no composed footer, so
 * this file is the Phase B composition — the direct replacement for the
 * phase-3 `DuelControls` in hud.tsx:
 *   - ModernPriceBlock: in-round price line + ticker (game: DuelGame)
 *   - MoveButtons: Strike High / Guard / Strike Low — the Guard button
 *     reads the round's FROZEN adaptive band from `game` (bandPct /
 *     bandLabel / band low-high), never a hard-coded number; the two
 *     band lines are always rendered (waiting included), so the footer
 *     never grows when the band lands mid-round.
 *   - StakeChipsForGame: 10 / 50 / 100, stake can never exceed life.
 *   - Attribution line: "Data by Jupiter · 30-second rounds · No real
 *     money" (or "Demo data — sample prices, not live" on demo feed),
 *     fixed single line so the footer height is stable in every state.
 *
 * Height stability (phase-3 microfixes, kept): the price-line box is
 * 68px in every state; both MoveButtons and StakeChips render a
 * fixed-height hint slot (minHeight 20) whether or not a hint shows;
 * the PICKED/LOCKED seal is always rendered (invisible when unselected);
 * the Guard sub is always two lines. Pick / lock / result therefore
 * never move the arena.
 *
 * Game rules, stakes, economy rates, price feed and RESULT_MS are
 * untouched — this file only lays out components that read `game`.
 */

import type { DuelGame } from "../../lib/duel";
import { color } from "../../lib/design-tokens";
import { ModernPriceBlock, attributionLabel } from "./PriceLine";
import MoveButtons from "./MoveButtons";
import { StakeChipsForGame } from "./StakeChips";

export default function ModernDuelControls({ game }: { game: DuelGame }) {
  return (
    <footer
      className="relative z-20 shrink-0"
      style={{
        background: color.paper,
        color: color.ink,
        padding: "8px 12px 12px",
      }}
    >
      <ModernPriceBlock game={game} />

      <div style={{ marginTop: 8 }}>
        <MoveButtons game={game} />
      </div>

      <div style={{ marginTop: 8 }}>
        <StakeChipsForGame game={game} />
      </div>

      {/* Attribution — fixed single line, never wraps to two. */}
      <p
        style={{
          minHeight: 16,
          marginTop: 6,
          overflow: "hidden",
          textAlign: "center",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          fontSize: 11,
          letterSpacing: "0.08em",
          color: color.inkSecondary,
        }}
      >
        {game.price.demo
          ? "Demo data — sample prices, not live"
          : attributionLabel(game.price.source)}
        {" · "}30-second rounds · No real money
      </p>
    </footer>
  );
}
