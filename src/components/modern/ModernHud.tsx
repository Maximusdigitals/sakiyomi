"use client";

/**
 * Sakiyomi Perps — floating HUD (Phase 6 Revised, Track B).
 *
 * The duel top layer is THREE small floating chips over the fullscreen
 * scene — never a bar, never a panel:
 *   1. top row chip: Menu · Duel/Round + streak · Past rounds
 *   2. life chip: the ONE shared tug-of-war bar (TugOfWarBar) — your
 *      life vs his, one balance that shifts as damage lands
 *   3. timer chip: countdown + draining stroke + plain-words phase line
 * A vermillion demo seal floats under them while the feed is demo.
 *
 * The chips are dark frosted (sk-surface-dark) with blur + hairline +
 * float shadow, 6px gaps between them so the scene shows through. All
 * game information is kept: life numbers, streak, duel count, round,
 * timer, phase. Nothing here owns layout heights — page.tsx positions
 * this stack absolutely over the scene.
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
import TugOfWarBar from "./TugOfWarBar";

function phaseLine(game: DuelGame): string {
  if (game.phase === "locked") {
    return game.choice === "none"
      // Micro-fix 2026-12-03: the old "...Watch it play out." tail
      // truncated at 390px (scrollW 287 vs clientW 260). Short form fits.
      ? "Locked in — no move this round."
      : `Locked in! — ${MOVE_NAMES[game.choice as Move]}`;
  }
  if (game.phase === "open") {
    return game.choice === "none"
      ? "Pick a move — the clock is running."
      : `${MOVE_NAMES[game.choice as Move]} — tap another move to change it.`;
  }
  if (game.phase === "resolving") return "The price settles…";
  return "Round over — next round starts on its own.";
}

const chipStyle: React.CSSProperties = {
  padding: "6px 10px",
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
      ? game.timeLeftMs <= 5000
      : false;
  const drain = Math.max(0, Math.min(1, game.timeLeftMs / 30000));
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
        {/* Chip 1 — top row: Menu · counters · Past rounds */}
        <header className="sk-surface-dark" style={chipStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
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
                minWidth: 64,
                padding: "0 12px",
                borderRadius: 999,
                border: `1px solid ${color.hairlineOnDark}`,
                background: "rgba(247, 241, 227, 0.14)",
                color: color.paperSoft,
                fontSize: 14,
                fontWeight: 700,
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                touchAction: "manipulation",
              }}
            >
              <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1 }}>
                ‹
              </span>
              Menu
            </motion.button>

            <div style={{ minWidth: 0, flex: 1, textAlign: "center" }}>
              <div
                aria-hidden="true"
                style={{ fontSize: 11, lineHeight: 1, color: color.vermillion }}
              >
                ⛩
              </div>
              <p
                className="sk-num"
                style={{
                  marginTop: 1,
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
                gap: 6,
                minHeight: 44,
                minWidth: 64,
                padding: "0 12px",
                borderRadius: 999,
                border: `1px solid ${color.hairlineOnDark}`,
                background: "rgba(247, 241, 227, 0.14)",
                color: color.paperSoft,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                touchAction: "manipulation",
                whiteSpace: "nowrap",
              }}
            >
              <HistoryIcon size={18} />
              Past rounds
            </motion.button>
          </div>
        </header>

        {/* Chip 2 — ONE shared life bar: the tug-of-war. */}
        <div
          className="sk-surface-dark"
          style={{ padding: "8px 10px 6px" }}
        >
          <TugOfWarBar
            playerLife={game.playerLife}
            enemyLife={game.enemyLife}
            tone="dark"
          />
        </div>

        {/* Chip 3 — countdown + draining stroke + phase line. The
            countdown cell is fixed h-[24px] (phase-3 microfix, kept):
            the ":28" numeral is 22px but the result "—" / "Settling…"
            spans are 13px, so a free height shrank the header at
            result and the arena jumped. Fixed height keeps it constant. */}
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
                height: 24,
                width: 56,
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
                  —
                </span>
              ) : (
                <span
                  className={`sk-num ${hot && !reduced ? "sk-countdown-hot" : ""}`}
                  aria-label={`${seconds} seconds left`}
                  style={{
                    fontSize: 22,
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
                  height: 5,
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
                  marginTop: 3,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontSize: 12,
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
              Demo data — sample prices, not live
            </span>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
