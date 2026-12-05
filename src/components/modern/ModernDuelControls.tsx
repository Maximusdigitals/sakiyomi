"use client";

/**
 * Sakiyomi Perps — floating duel controls (Phase 6 Revised, Track B;
 * Phase 7 slim; DUEL REDESIGN 5 Dec 2026 — full duel mockup).
 *
 * The bottom layer is a stack of SEPARATE floating pieces over the
 * fullscreen scene — never a solid footer strip, never a panel that eats
 * the fight, in the mockup's order:
 *   - price strip: the slim price card (PriceStrip) — "SOL $X ·
 *     Jupiter · just now" + "Start $Y" with the live ink sparkline
 *     of the round's real ticks beneath it. The old bulky price card
 *     + full chart are GONE from the duel screen; the sparkline IS
 *     the in-round chart now.
 *   - move tablets: Long / Short — tall oval kanji tablets
 *     (MoveButtons), with the round STAKE circle between them.
 *     Tapping it opens the stake sheet (10 / 50 / 100).
 *   - footer line: small muted text, "Data by Jupiter · 10-second
 *     rounds · No real money" (or the demo line on demo feed) — a
 *     plain line, no dark pill any more. Muted ink, not the mockup's
 *     paper-white: our arena floor is light sand at the bottom, so
 *     the mockup's light text would not read here.
 *
 * 10px gaps between the pieces so the scene shows through. Nothing here
 * owns layout heights — page.tsx positions this stack absolutely at
 * the bottom of the screen and hides it during the result beat, when
 * the result banner takes the bottom instead.
 *
 * Game rules, stakes, economy rates, price feed and RESULT_MS are
 * untouched — this file only lays out components that read `game`.
 * Two moves only (Long / Short); no third move, no range (SPEC §3).
 */

import { useState } from "react";
import type { DuelGame } from "../../lib/duel";
import { color } from "../../lib/design-tokens";
import { PriceStrip, attributionLabel } from "./PriceLine";
import MoveButtons from "./MoveButtons";
import { StakeButton, StakePickerForGame } from "./StakeChips";

export default function ModernDuelControls({ game }: { game: DuelGame }) {
  const [stakeOpen, setStakeOpen] = useState(false);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {/* Price strip — the round's live line + sparkline, floating. */}
      <PriceStrip game={game} />

      {/* Move tablets — tall ovals, with the stake circle between them. */}
      <MoveButtons
        game={game}
        sideAction={
          <StakeButton
            stake={game.stake}
            onOpen={() => setStakeOpen(true)}
          />
        }
      />

      {/* Footer — small muted line, no pill. */}
      <p
        style={{
          alignSelf: "center",
          margin: 0,
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.06em",
          lineHeight: 1.4,
          whiteSpace: "nowrap",
          color: color.inkSecondary,
        }}
      >
        {game.price.demo
          ? "Demo data. Sample prices, not live"
          : attributionLabel(game.price.source)}
        {" · "}10-second rounds · No real money
      </p>

      {/* Stake sheet — tap the stake circle to open it. */}
      <StakePickerForGame
        game={game}
        open={stakeOpen}
        onClose={() => setStakeOpen(false)}
      />
    </div>
  );
}
