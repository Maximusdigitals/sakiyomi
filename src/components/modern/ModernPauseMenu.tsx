"use client";

/* Sakiyomi Perps — modern pause menu (Phase 4, Wave 2).
   A sheet over the duel while it is paused: plain words, resume /
   back-to-menu, both >= 44px. Pausing freezes the round clock
   (actions.pauseDuel in page.tsx); the price feed keeps ticking, and
   the sheet says so in plain words. Props mirror the pause flow in
   page.tsx: game for the duel/round + life, onResume to pick up where
   you left off, onBackToMenu to go back to the menu (which keeps the
   duel paused). Sheet shell is ModernSheet. */

import type { DuelGame } from "../../lib/duel";
import { color, type as typeScale } from "../../lib/design-tokens";
import { HeartIcon, PauseIcon, PlayIcon } from "./icons";
import ModernSheet from "./ModernSheet";
import ModernButton from "./ModernButton";

export interface ModernPauseMenuProps {
  game: DuelGame;
  /** Resume the duel — the round clock picks up where it left off. */
  onResume: () => void;
  /** Back to the menu — the duel stays paused, nothing is lost. */
  onBackToMenu: () => void;
}

export default function ModernPauseMenu({ game, onResume, onBackToMenu }: ModernPauseMenuProps) {
  return (
    <ModernSheet
      title="Paused"
      subtitle={`Duel ${game.duel} · Round ${game.round} — pick up where you left off.`}
      onClose={onResume}
      ariaLabel="Paused duel menu"
    >
      <div
        style={{
          marginTop: 16,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <span
          style={{
            width: 64,
            height: 64,
            borderRadius: 20,
            background: color.paperDeep,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: color.ink,
          }}
        >
          <PauseIcon size={28} />
        </span>
        <p
          style={{
            marginTop: 12,
            fontSize: typeScale.subhead.size,
            lineHeight: typeScale.subhead.lineHeight,
            color: color.inkSecondary,
          }}
        >
          The clock is stopped. The price feed keeps ticking, so SOL may
          have moved while you were away — your round picks up where it
          left off.
        </p>
      </div>

      <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div className="sk-stat" style={{ textAlign: "left", padding: "10px 12px" }}>
          <p className="sk-eyebrow" style={{ fontSize: 11 }}>Your life</p>
          <p className="sk-num" style={{ marginTop: 2, fontSize: 20, fontWeight: 800, lineHeight: 1.2 }}>
            {game.playerLife}
          </p>
        </div>
        <div className="sk-stat" style={{ textAlign: "left", padding: "10px 12px" }}>
          <p className="sk-eyebrow" style={{ fontSize: 11 }}>His life</p>
          <p className="sk-num" style={{ marginTop: 2, fontSize: 20, fontWeight: 800, lineHeight: 1.2 }}>
            {game.enemyLife}
          </p>
        </div>
      </div>

      <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
        <ModernButton
          variant="primary"
          size="lg"
          icon={<PlayIcon size={18} />}
          onClick={onResume}
          style={{ width: "100%" }}
        >
          Resume the duel
        </ModernButton>
        <ModernButton
          variant="secondary"
          size="lg"
          icon={<HeartIcon size={18} />}
          onClick={onBackToMenu}
          style={{ width: "100%" }}
        >
          Back to menu
        </ModernButton>
      </div>
    </ModernSheet>
  );
}
