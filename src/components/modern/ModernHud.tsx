"use client";

/**
 * Sakiyomi Perps — modern HUD (Phase 4, Wave 2).
 *
 * The duel top bar: back-to-menu + past-rounds ghost pills, duel/round
 * counters, the two life bars (gold on deep green for you, Solana
 * purple → green for him), the big countdown + draining pill, and the
 * plain-words phase line.
 *
 * Same inputs as the phase-3 `Hud` (game, onQuit, onOpenHistory) so
 * Phase B can swap it one-for-one in page.tsx. Game logic untouched —
 * everything here reads `game` and calls the callbacks it is given.
 *
 * Frosted dark bar floating over the arena (DESIGN-DIRECTION §4):
 * hairlines + soft shadow, no 2px ink frames. Press states come from
 * motion.ts (scale 0.97 on pointer-down) — no CSS :active scale on top.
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
  const playerPct = Math.max(
    0,
    Math.min(100, Math.round((game.playerLife / 1000) * 100)),
  );
  const enemyPct = Math.max(
    0,
    Math.min(100, Math.round((game.enemyLife / 500) * 100)),
  );
  const counting =
    game.phase === "open" || game.phase === "locked";

  return (
    <MotionConfig {...motionConfigProps}>
      <header
        className="sk-surface-dark relative z-20 shrink-0"
        style={{ margin: "12px 12px 0", padding: "12px 14px 12px" }}
      >
        {/* Top row: Menu · counters · Past rounds */}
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
              style={{ fontSize: 15, lineHeight: 1, color: color.vermillion }}
            >
              ⛩
            </div>
            <p
              className="sk-num"
              style={{
                marginTop: 2,
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: "0.02em",
                whiteSpace: "nowrap",
                color: color.paperSoft,
              }}
            >
              Duel {game.duel} · Round {game.round}
            </p>
            <p
              className="sk-num"
              style={{
                fontSize: 11,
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

        {/* Life bars */}
        <div
          style={{
            marginTop: 12,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  color: color.paperSoft,
                }}
              >
                YOU <span style={{ color: color.mint }}>· 侍</span>
              </span>
              <span
                className="sk-num"
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: color.paperSoft,
                }}
              >
                {game.playerLife}{" "}
                <span style={{ color: "rgba(247, 241, 227, 0.6)" }}>
                  / 1000
                </span>
              </span>
            </div>
            <div
              className="sk-life sk-life-on-dark"
              style={{ marginTop: 4 }}
              role="progressbar"
              aria-label={`Your life ${game.playerLife} out of 1000`}
              aria-valuenow={game.playerLife}
              aria-valuemin={0}
              aria-valuemax={1000}
            >
              <div
                className="sk-life-fill-you"
                style={{ width: `${playerPct}%` }}
              />
            </div>
          </div>
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  color: color.paperSoft,
                }}
              >
                RONIN <span style={{ color: color.solGreen }}>· 浪人</span>
              </span>
              <span
                className="sk-num"
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: color.paperSoft,
                }}
              >
                {game.enemyLife}{" "}
                <span style={{ color: "rgba(247, 241, 227, 0.6)" }}>
                  / 500
                </span>
              </span>
            </div>
            <div
              className="sk-life sk-life-on-dark"
              style={{ marginTop: 4 }}
              role="progressbar"
              aria-label={`His life ${game.enemyLife} out of 500`}
              aria-valuenow={game.enemyLife}
              aria-valuemin={0}
              aria-valuemax={500}
            >
              <div
                className="sk-life-fill-ronin"
                style={{ width: `${enemyPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Countdown + draining pill + phase line.
            The countdown cell is fixed h-[34px] (phase-3 microfix):
            the ":28" numeral is 34px but the result "—" / "Settling…"
            spans are 15px, so a free height shrank the header at result
            and the arena jumped. Fixed height keeps it constant. */}
        <div
          style={{
            marginTop: 10,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              height: 34,
              width: 64,
              flexShrink: 0,
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            {game.phase === "resolving" ? (
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 800,
                  color: color.paperSoft,
                }}
              >
                Settling…
              </span>
            ) : game.phase === "result" ? (
              <span
                style={{
                  fontSize: 15,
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
                  fontSize: type.display.size,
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
                height: 6,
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
                marginTop: 4,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontSize: 13,
                fontWeight: 700,
                color: "rgba(247, 241, 227, 0.85)",
              }}
            >
              {phaseLine(game)}
            </p>
          </div>
        </div>
      </header>
    </MotionConfig>
  );
}
