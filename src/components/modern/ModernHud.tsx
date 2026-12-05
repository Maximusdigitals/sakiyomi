"use client";

/**
 * Sakiyomi Perps — floating HUD (Phase 6 Revised, Track B; Phase 7 slim;
 * DUEL REDESIGN 5 Dec 2026 — full duel mockup).
 *
 * The duel top layer floats over the fullscreen scene, kept small so
 * the fight shows:
 *   1. top row: THREE light paper pills (mockup .duel-top) — Menu ·
 *      "Duel N · Round M · :SS" with the LIVE countdown inside it ·
 *      Bouts (the Past rounds sheet, renamed on the duel screen only).
 *      Each pill is at least 44px tall (the mockup's are shorter;
 *      the look is the same, the tap target is honest). The old dark
 *      header bar, the streak/best/won counters, the countdown chip
 *      with its drain bar, and the phase line are gone with it — the
 *      countdown lives in the centre pill, the lock state lives on
 *      the picked tablet's LOCKED chip, and the record still shows
 *      on the menu and the result banner.
 *   2. life line: the ONE shared balance as a single thin line
 *      (TugOfWarBar) — your life vs his, bare over the scene, no chip
 * A vermillion demo seal floats under them while the feed is demo.
 *
 * All game information kept where it matters: life numbers, duel
 * count, round, timer. Nothing here owns layout heights — page.tsx
 * positions this stack absolutely over the scene.
 *
 * Same inputs as before (game, onQuit, onOpenHistory). Game logic
 * untouched — everything here reads `game` and calls the callbacks.
 * Two moves only (Long / Short); no third move, no range (SPEC §3).
 */

import { motion, MotionConfig } from "motion/react";
import type { DuelGame } from "../../lib/duel";
import { color } from "../../lib/design-tokens";
import { motionConfigProps, pressProps } from "../../lib/motion";
import TugOfWarBar from "./TugOfWarBar";

/** One mockup pill — light paper, ink text, fully round. */
const pillStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 44,
  padding: "7px 12px",
  borderRadius: 999,
  border: "1px solid rgba(26, 23, 18, 0.14)",
  background: "rgba(247, 241, 227, 0.88)",
  color: color.ink,
  fontSize: 12,
  fontWeight: 700,
  whiteSpace: "nowrap",
};

export default function ModernHud({
  game,
  onQuit,
  onOpenHistory,
}: {
  game: DuelGame;
  onQuit: () => void;
  onOpenHistory: () => void;
}) {
  const seconds = Math.ceil(game.timeLeftMs / 1000);
  const counting = game.phase === "open" || game.phase === "locked";
  const centreText = counting
    ? `Duel ${game.duel} · Round ${game.round} · :${String(seconds).padStart(2, "0")}`
    : game.phase === "resolving"
      ? "Settling…"
      : `Duel ${game.duel} · Round ${game.round}`;

  return (
    <MotionConfig {...motionConfigProps}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        {/* Top row — three pills: Menu · Duel/Round/countdown · Bouts. */}
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <motion.button
            type="button"
            onClick={onQuit}
            aria-label="Back to menu"
            {...pressProps}
            style={{
              ...pillStyle,
              minWidth: 56,
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
              touchAction: "manipulation",
            }}
          >
            Menu
          </motion.button>

          <div
            className="sk-num"
            style={{
              ...pillStyle,
              flex: 1,
              minWidth: 0,
              letterSpacing: "0.04em",
            }}
          >
            {centreText}
          </div>

          <motion.button
            type="button"
            onClick={onOpenHistory}
            aria-label="Past rounds"
            {...pressProps}
            style={{
              ...pillStyle,
              minWidth: 56,
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
              touchAction: "manipulation",
            }}
          >
            Bouts
          </motion.button>
        </header>

        {/* The life line — bare over the scene, no chip, no pill. */}
        <div style={{ padding: "0 2px" }}>
          <TugOfWarBar
            playerLife={game.playerLife}
            enemyLife={game.enemyLife}
            tone="dark"
          />
        </div>

        {/* Demo seal — floats under the chips while the feed is demo,
            always visible for the whole time demo mode is active. */}
        {game.price.demo && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
            }}
          >
            <span className="seal-stamp rounded-[2px] px-2.5 py-1 text-[12px] font-black tracking-wide">
              Demo data. Sample prices, not live
            </span>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
