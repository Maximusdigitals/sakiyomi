"use client";

/**
 * Sakiyomi Perps — floating HUD (Phase 6 Revised, Track B; Phase 7 slim).
 *
 * The duel top layer floats over the fullscreen scene, kept small so
 * the fight shows:
 *   1. top row chip: Menu · Duel/Round + streak · Past rounds — one
 *      compact row, 44px buttons, no ornament, tight padding
 *   2. life line: the ONE shared balance as a single thin line
 *      (TugOfWarBar) — your life vs his, bare over the scene, no chip
 *   3. timer chip: countdown + draining stroke + plain-words phase line
 * A vermillion demo seal floats under them while the feed is demo.
 *
 * All game information is kept: life numbers, streak, duel count,
 * round, timer, phase. Nothing here owns layout heights — page.tsx
 * positions this stack absolutely over the scene.
 *
 * Same inputs as before (game, onQuit, onOpenHistory). Game logic
 * untouched — everything here reads `game` and calls the callbacks.
 * Two moves only (Long / Short); no third move, no range (SPEC §3).
 */

import { motion, MotionConfig } from "motion/react";
import type { DuelGame } from "../../lib/duel";
import { color, type } from "../../lib/design-tokens";
import {
  motionConfigProps,
  pressProps,
  useReducedMotionPref,
} from "../../lib/motion";
import { HistoryIcon } from "./icons";
import { MOVE_NAMES } from "./MoveButtons";
import type { Move } from "../../lib/points";
import { LOCK_MS, ROUND_MS } from "../../lib/round-clock";
import TugOfWarBar from "./TugOfWarBar";

function phaseLine(game: DuelGame): string {
  if (game.phase === "locked") {
    return game.choice === "none"
      ? "Locked in. No move this round."
      : `Locked in! ${MOVE_NAMES[game.choice as Move]}`;
  }
  if (game.phase === "open") {
    return game.choice === "none"
      ? "Pick a move. The clock is running."
      : `${MOVE_NAMES[game.choice as Move]}. Tap another move to change it.`;
  }
  if (game.phase === "resolving") return "The price settles…";
  return "Round over. Next round starts on its own.";
}

const chipStyle: React.CSSProperties = {
  padding: "4px 8px",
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
  const reduced = useReducedMotionPref();
  const seconds = Math.ceil(game.timeLeftMs / 1000);
  const hot =
    game.phase === "open" || game.phase === "locked"
      ? game.timeLeftMs <= LOCK_MS
      : false;
  const drain = Math.max(0, Math.min(1, game.timeLeftMs / ROUND_MS));
  const counting =
    game.phase === "open" || game.phase === "locked";

  return (
    <MotionConfig {...motionConfigProps}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        {/* Chip 1 — top row: Menu · counters · Past rounds. Compact: no
            ornament row, 12px/10px counters, 44px buttons, 4px padding. */}
        <header className="sk-surface-dark" style={chipStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <motion.button
              type="button"
              onClick={onQuit}
              aria-label="Back to menu"
              {...pressProps}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                minHeight: 44,
                minWidth: 56,
                padding: "0 10px",
                borderRadius: 999,
                border: `1px solid ${color.hairlineOnDark}`,
                background: "rgba(247, 241, 227, 0.14)",
                color: color.paperSoft,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                touchAction: "manipulation",
              }}
            >
              <span aria-hidden="true" style={{ fontSize: 16, lineHeight: 1 }}>
                ‹
              </span>
              Menu
            </motion.button>

            <div style={{ minWidth: 0, flex: 1, textAlign: "center" }}>
              <p
                className="sk-num"
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: "0.02em",
                  lineHeight: 1.15,
                  whiteSpace: "nowrap",
                  color: color.paperSoft,
                }}
              >
                Duel {game.duel} · Round {game.round}
              </p>
              <p
                className="sk-num"
                style={{
                  fontSize: 10,
                  lineHeight: 1.15,
                  whiteSpace: "nowrap",
                  color: "rgba(247, 241, 227, 0.72)",
                }}
              >
                Streak {game.streak} · Best {game.bestStreak} · Duels won{" "}
                {game.duelsWon}
              </p>
            </div>

            <motion.button
              type="button"
              onClick={onOpenHistory}
              aria-label="Past rounds"
              {...pressProps}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                minHeight: 44,
                minWidth: 56,
                padding: "0 10px",
                borderRadius: 999,
                border: `1px solid ${color.hairlineOnDark}`,
                background: "rgba(247, 241, 227, 0.14)",
                color: color.paperSoft,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                touchAction: "manipulation",
                whiteSpace: "nowrap",
              }}
            >
              <HistoryIcon size={16} />
              Past rounds
            </motion.button>
          </div>
        </header>

        {/* The life line — bare over the scene, no chip, no pill. */}
        <div style={{ padding: "0 2px" }}>
          <TugOfWarBar
            playerLife={game.playerLife}
            enemyLife={game.enemyLife}
            tone="dark"
          />
        </div>

        {/* Chip 3 — countdown + draining stroke + phase line. Smaller:
            18px countdown, 4px drain, 11px phase line. The countdown
            cell is fixed h-[20px] (phase-3 microfix, kept): the ":28"
            numeral is 18px but the result "·" / "Settling…" spans are
            13px, so a free height shrank the header at result and the
            arena jumped. Fixed height keeps it constant. */}
        <div className="sk-surface-dark" style={chipStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                height: 20,
                width: 48,
                flexShrink: 0,
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
              }}
            >
              {game.phase === "resolving" ? (
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: color.paperSoft,
                  }}
                >
                  Settling…
                </span>
              ) : game.phase === "result" ? (
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: color.paperSoft,
                  }}
                >
                  ·
                </span>
              ) : (
                <span
                  className={`sk-num ${hot && !reduced ? "sk-countdown-hot" : ""}`}
                  aria-label={`${seconds} seconds left`}
                  style={{
                    fontSize: 18,
                    fontWeight: type.display.weight,
                    letterSpacing: type.display.tracking,
                    lineHeight: 1,
                    color: hot ? color.vermillion : color.paperSoft,
                  }}
                >
                  :{String(seconds).padStart(2, "0")}
                </span>
              )}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  height: 4,
                  width: "100%",
                  overflow: "hidden",
                  borderRadius: 999,
                  background: "rgba(247, 241, 227, 0.18)",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: "100%",
                    borderRadius: 999,
                    background: hot ? color.vermillion : color.paperSoft,
                    transform: `scaleX(${counting ? drain : 0})`,
                    transformOrigin: "left",
                  }}
                />
              </div>
              <p
                style={{
                  marginTop: 2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontSize: 11,
                  fontWeight: 700,
                  lineHeight: 1.2,
                  color: "rgba(247, 241, 227, 0.85)",
                }}
              >
                {phaseLine(game)}
              </p>
            </div>
          </div>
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
