"use client";

/**
 * Sakiyomi Perps — modern result banner (Phase 4, Wave 2).
 *
 * Same inputs and same copy as the phase-3 ResultBanner (game: DuelGame):
 * "Critical hit! −X to him" / "He got you — −X life" /
 * "Draw — price ended flat, no damage either way" /
 * "No move — no damage either way".
 *
 * Restyle only: frosted `.sk-banner` card (win/loss/draw ring tint),
 * soft seal, headline 17pt/700, price line in 13pt tabular footnote,
 * fallback line in vermillion 12pt. Entrance is the springy
 * resultBannerVariants drop-in from motion.ts — no rotation, no shake.
 * Reduced motion: opacity cross-fade only.
 *
 * Damage disc: same high-contrast rule (ink numeral on a paper disc,
 * gold ring), side-docked to the victim's side — right (his side) on a
 * win, left (your side) on a loss — but docked HIGH (8% of the arena,
 * fix 2026-12-03): the banner moved to the arena bottom the same day,
 * so the old 66% would sit on top of the card and 86% clipped off the
 * arena's bottom edge; 8% floats it in the sky on the victim's side,
 * clear of the banner, the demo badge and both fighters.
 *
 * The fresh-start note is dismissible and never blocks the next round:
 * frosted pill card pinned to the arena bottom, round icon close.
 */

import { motion, MotionConfig } from "motion/react";
import type { DuelGame } from "../../lib/duel";
import type { Winner } from "../../lib/points";
import { formatPrice } from "../../lib/price";
import { color } from "../../lib/design-tokens";
import {
  motionConfigProps,
  pressProps,
  resolveVariants,
  resultBannerVariants,
  resultBannerVariantsReduced,
  useReducedMotionPref,
} from "../../lib/motion";
import { CloseIcon } from "./icons";
import { MOVE_NAMES } from "./MoveButtons";

function winnerWords(winner: Winner): string {
  if (winner === "long") return "up — above where it started";
  if (winner === "short") return "down — below where it started";
  return "flat — exactly where it started";
}

export default function ModernResultBanner({ game }: { game: DuelGame }) {
  const reduced = useReducedMotionPref();
  const r = game.lastResult;
  const showResult = game.phase === "result" && r !== null;

  let headline = "";
  let dmg: number | null = null;
  let dmgLabel = "";
  if (showResult && r) {
    if (r.outcome === "win") {
      headline = `Critical hit! −${r.damage} to him`;
      dmg = r.damage;
      dmgLabel = `Damage to him: ${r.damage}`;
    } else if (r.outcome === "loss") {
      headline = `He got you — −${r.lifeLost} life`;
      dmg = r.lifeLost;
      dmgLabel = `Life lost: ${r.lifeLost}`;
    } else if (r.choice === "none") {
      headline = "No move — no damage either way";
    } else {
      headline = "Draw — price ended flat, no damage either way";
    }
  }

  const bannerTone =
    !showResult || !r
      ? ""
      : r.outcome === "win"
        ? "sk-banner-win"
        : r.outcome === "loss"
          ? "sk-banner-loss"
          : "sk-banner-draw";

  return (
    <MotionConfig {...motionConfigProps}>
      <div className="pointer-events-none absolute inset-0 z-20">
        {showResult && r && (
          <>
            <motion.div
              variants={resolveVariants(
                resultBannerVariants,
                resultBannerVariantsReduced,
                reduced,
              )}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{
                position: "absolute",
                insetInline: 0,
                // Fix 2026-12-03 (revised same day): the first attempt
                // docked the banner at top 50% — that left the victim
                // visible, but it sat exactly over the slash arcs' home
                // (the clash point, ~58% of the arena), so every arc
                // hid behind the frosted card at the moment of impact.
                // Bottom-docked instead: the arcs (44–72%) and both
                // fighters' upper bodies stay clear; the banner covers
                // the lower arena (ring + the player's lower kimono).
                // Trade-off, accepted: on a fresh-start the dismissible
                // note (bottom-2) overlaps the banner's bottom edge.
                top: "auto",
                bottom: 6,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "0 20px",
              }}
            >
              <div className={`sk-banner ${bannerTone}`}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <span
                    className="sk-seal"
                    style={{
                      width: 28,
                      height: 28,
                      fontSize: 16,
                    }}
                  >
                    {r.outcome === "win" ? "勝" : r.outcome === "loss" ? "斬" : "合"}
                  </span>
                  <p
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      lineHeight: 1.25,
                      letterSpacing: "-0.01em",
                      color: color.ink,
                    }}
                  >
                    {headline}
                  </p>
                </div>
                <p
                  className="sk-num"
                  style={{
                    marginTop: 6,
                    fontSize: 12,
                    lineHeight: 1.35,
                    color: color.ink,
                  }}
                >
                  Started {formatPrice(r.startPrice)} → ended{" "}
                  {formatPrice(r.finalPrice)} ({r.pct >= 0 ? "+" : ""}
                  {r.pct.toFixed(2)}%) — {winnerWords(r.winner)}
                  {r.choice !== "none"
                    ? ` · you picked ${MOVE_NAMES[r.choice]}`
                    : ""}
                </p>
                {r.finishedOnFallback && (
                  <p
                    style={{
                      marginTop: 4,
                      fontSize: 12,
                      fontWeight: 700,
                      color: color.vermillion,
                    }}
                  >
                    Finished on CoinGecko fallback
                  </p>
                )}
                {r.duelWon && (
                  <p
                    style={{
                      marginTop: 8,
                      borderTop: `1px solid rgba(201, 162, 39, 0.45)`,
                      paddingTop: 8,
                      fontSize: 15,
                      fontWeight: 800,
                      color: color.goldDeep,
                    }}
                  >
                    Duel won! +100 life · fresh opponent at 500
                  </p>
                )}
              </div>
            </motion.div>

            {/* Damage number — side-docked to the victim's side. Docked
                HIGH (8%): the banner moved to the arena bottom in the
                2026-12-03 fix, so the old 66% would sit on top of the
                card and 86% clipped off the arena's bottom edge. 8%
                floats it in the sky on the victim's side, clear of the
                banner, the demo badge (centred) and both fighters. */}
            {dmg !== null && dmg > 0 && (
              <div
                className="sk-dmg"
                role="img"
                aria-label={dmgLabel}
                style={{
                  position: "absolute",
                  top: "8%",
                  ...(r.outcome === "win" ? { right: 12 } : { left: 12 }),
                }}
              >
                <span className="sk-num" style={{ lineHeight: 1 }}>
                  −{dmg}
                </span>
              </div>
            )}
          </>
        )}

        {/* Fresh start — dismissible, never blocks the next round. */}
        {game.freshStartNote && (
          <div
            className="pointer-events-auto absolute inset-x-0 bottom-2 flex justify-center px-5"
          >
            <div
              className="sk-surface"
              style={{
                display: "flex",
                width: "100%",
                maxWidth: 330,
                alignItems: "center",
                gap: 8,
                padding: "8px 8px 8px 12px",
                borderRadius: 20,
              }}
            >
              <span
                className="sk-seal"
                style={{ width: 32, height: 32, fontSize: 16 }}
              >
                再
              </span>
              <p
                style={{
                  minWidth: 0,
                  flex: 1,
                  fontSize: 13,
                  fontWeight: 700,
                  lineHeight: 1.35,
                  color: color.ink,
                }}
              >
                Fresh start — 1,000 points back in your pocket. Go again!
              </p>
              <motion.button
                type="button"
                onClick={game.actions.dismissFreshStart}
                aria-label="Dismiss fresh start note"
                {...pressProps}
                style={{
                  display: "flex",
                  flexShrink: 0,
                  width: 44,
                  height: 44,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 999,
                  border: `1px solid ${color.hairline}`,
                  background: "transparent",
                  color: color.ink,
                  cursor: "pointer",
                  WebkitTapHighlightColor: "transparent",
                }}
              >
                <CloseIcon size={20} />
              </motion.button>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
