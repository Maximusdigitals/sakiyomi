"use client";

/**
 * Sakiyomi Perps — modern history sheet (Phase 4, Wave 2).
 *
 * Last 10 rounds, newest first: round, duel, move, outcome, points
 * change, start → final price. Honest numbers only — nothing invented.
 *
 * Same inputs as the phase-3 History (history: HistoryEntry[], onClose)
 * so Phase B swaps it one-for-one. Restyle only: `.sk-sheet` bottom
 * sheet (28px top corners, drag handle, scrim with 4px blur), round
 * icon close button, rows as `.sk-card` list items (16px radius,
 * hairline) with the outcome as a state chip (Win / Loss / No move)
 * and the points change in tabular numerals — win green, loss
 * vermillion, zero ink-secondary. Empty state keeps its plain sentence.
 * "Finished on CoinGecko fallback" stays as a 12pt vermillion line.
 *
 * The sheet slides in on the Motion spring (sheetVariants, damping 1.0 /
 * response 0.3); reduced motion is a fade only. Scrim click closes,
 * Escape closes, sheet clicks do not bubble to the scrim.
 */

import { useEffect } from "react";
import { motion, MotionConfig } from "motion/react";
import type { HistoryEntry } from "../../lib/storage";
import { formatPrice } from "../../lib/price";
import { color, state } from "../../lib/design-tokens";
import {
  fadeVariants,
  fadeVariantsReduced,
  motionConfigProps,
  pressProps,
  resolveVariants,
  sheetVariants,
  sheetVariantsReduced,
  useReducedMotionPref,
} from "../../lib/motion";
import { CloseIcon } from "./icons";
import { MOVE_NAMES } from "./MoveButtons";

/**
 * Outcome chip label. A draw is two different plain-words stories:
 * flat price with a pick ("Draw") vs no pick at all ("No move") — the
 * history entry's `choice` tells them apart (Worker E contract:
 * outcome "draw" fires on flat price too, not only no-pick).
 */
function outcomeLabel(h: HistoryEntry): string {
  if (h.outcome === "win") return "Win";
  if (h.outcome === "loss") return "Loss";
  return h.choice === "none" ? "No move" : "Draw";
}

function outcomeChipClass(outcome: HistoryEntry["outcome"]): string {
  if (outcome === "win") return "sk-chip-win";
  if (outcome === "loss") return "sk-chip-loss";
  return "sk-chip-draw";
}

export default function HistorySheet({
  history,
  onClose,
}: {
  history: HistoryEntry[];
  onClose: () => void;
}) {
  const reduced = useReducedMotionPref();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const shown = history.slice(0, 10);

  return (
    <MotionConfig {...motionConfigProps}>
      <motion.div
        className="sk-scrim"
        role="dialog"
        aria-label="Past rounds"
        variants={resolveVariants(fadeVariants, fadeVariantsReduced, reduced)}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={onClose}
      >
        <motion.div
          className="sk-sheet"
          variants={resolveVariants(
            sheetVariants,
            sheetVariantsReduced,
            reduced,
          )}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sk-sheet-handle" aria-hidden="true" />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <h2
              style={{
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: "-0.01em",
                lineHeight: 1.15,
                color: color.ink,
              }}
            >
              Past rounds
            </h2>
            <motion.button
              type="button"
              onClick={onClose}
              aria-label="Close past rounds"
              {...pressProps}
              style={{
                display: "flex",
                width: 44,
                height: 44,
                flexShrink: 0,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 999,
                border: `1px solid ${color.hairline}`,
                background: color.paperSoft,
                color: color.ink,
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              <CloseIcon size={20} />
            </motion.button>
          </div>
          <p
            style={{
              marginTop: 2,
              fontSize: 12,
              color: color.inkSecondary,
            }}
          >
            Last {history.length === 0 ? "0" : Math.min(10, history.length)}{" "}
            rounds, newest first.
          </p>

          {history.length === 0 ? (
            <p
              style={{
                marginTop: 16,
                textAlign: "center",
                fontSize: 15,
                lineHeight: 1.35,
                color: color.ink,
              }}
            >
              No rounds yet — fight your first duel and they will show up
              here.
            </p>
          ) : (
            <ul
              style={{
                marginTop: 12,
                listStyle: "none",
                padding: 0,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              {shown.map((h, i) => {
                const change = h.pointsChange;
                return (
                  <li
                    key={`${h.at}-${i}`}
                    className="sk-card"
                    style={{ padding: "12px 14px", borderRadius: 16 }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <span
                        className="sk-num"
                        style={{
                          fontSize: 13,
                          fontWeight: 800,
                          color: color.ink,
                        }}
                      >
                        Duel {h.duel} · Round {h.round}
                      </span>
                      <span
                        className="sk-num"
                        style={{
                          fontSize: 14,
                          fontWeight: 800,
                          color:
                            change > 0
                              ? state.win
                              : change < 0
                                ? state.loss
                                : color.inkSecondary,
                        }}
                      >
                        {change > 0 ? `+${change}` : `${change}`}
                      </span>
                    </div>
                    <p
                      style={{
                        marginTop: 6,
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 6,
                        fontSize: 13,
                        lineHeight: 1.35,
                        color: color.ink,
                      }}
                    >
                      <span className={`sk-chip ${outcomeChipClass(h.outcome)}`}>
                        {outcomeLabel(h)}
                      </span>
                      <span>
                        {h.choice === "none"
                          ? "No move"
                          : MOVE_NAMES[h.choice]}
                        {h.stake > 0 ? ` · stake ${h.stake}` : ""}
                      </span>
                    </p>
                    <p
                      className="sk-num"
                      style={{
                        marginTop: 4,
                        fontSize: 12,
                        color: color.inkSecondary,
                      }}
                    >
                      {formatPrice(h.startPrice)} → {formatPrice(h.finalPrice)}{" "}
                      · life after {h.balanceAfter} · him{" "}
                      {h.opponentLifeAfter}
                    </p>
                    {h.finishedOnFallback && (
                      <p
                        style={{
                          marginTop: 2,
                          fontSize: 11,
                          fontWeight: 700,
                          color: color.vermillion,
                        }}
                      >
                        Finished on CoinGecko fallback
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
}
