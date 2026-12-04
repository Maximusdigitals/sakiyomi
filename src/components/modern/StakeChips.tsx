"use client";

/**
 * Sakiyomi Perps — stake picker (Phase 4, Wave 2; Phase 7 pop-up).
 *
 * The stake chip row stuck at the bottom is gone. In its place a SMALL
 * stake button sits beside the Long / Short tablets; tapping it opens a
 * bottom sheet with the stake options (10 / 50 / 100). Picking one
 * closes the sheet, sets the stake, and shows it on the button.
 *
 * The rule is unchanged from phase 3: a stake can never be bigger than
 * your life (stakeAllowed in points.ts). An option bigger than your
 * life is dimmed and, tapped, says so in plain words instead of
 * silently doing nothing. Locked taps (after the round locks) shake
 * gently and explain themselves. The sheet closes from the scrim, the
 * X button, or Escape — same primitives as the economy/history sheets
 * (ModernSheet).
 *
 * Props mirror DESIGN-DIRECTION §5: stakes, stake, allowed, onPick.
 * `locked` / `onLockedTap` let the parent keep the locked behaviour
 * without re-implementing the picker. `StakePickerForGame` wires it
 * straight to a DuelGame.
 */

import { useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import type { DuelGame } from "../../lib/duel";
import { STAKES } from "../../lib/points";
import { color } from "../../lib/design-tokens";
import { motionConfigProps, pressPropsChip } from "../../lib/motion";
import { CoinsIcon } from "./icons";
import ModernSheet from "./ModernSheet";

const HINT_MS = 1800;

/** The small stake button beside Long / Short. Shows the current stake. */
export function StakeButton({
  stake,
  onOpen,
}: {
  stake: number;
  onOpen: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`Stake ${stake} points. Tap to change stake.`}
      aria-haspopup="dialog"
      {...pressPropsChip}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "stretch",
        minHeight: 56,
        minWidth: 60,
        padding: "4px 8px",
        borderRadius: 18,
        border: `1px solid ${color.hairline}`,
        background: color.paperSoft,
        boxShadow: "0 2px 6px rgba(26, 23, 18, 0.08), 0 12px 32px rgba(26, 23, 18, 0.16)",
        color: color.ink,
        cursor: "pointer",
        WebkitTapHighlightColor: "transparent",
        touchAction: "manipulation",
        userSelect: "none",
      }}
    >
      <span
        style={{
          fontSize: 8,
          fontWeight: 800,
          letterSpacing: "0.14em",
          lineHeight: 1,
          color: color.inkSecondary,
        }}
      >
        STAKE
      </span>
      <span
        className="sk-num"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          marginTop: 3,
          fontSize: 16,
          fontWeight: 800,
          lineHeight: 1,
        }}
      >
        <CoinsIcon size={14} />
        {stake}
      </span>
    </motion.button>
  );
}

/** The stake sheet: the 10 / 50 / 100 options as full-width rows. */
export function StakeSheet({
  stakes,
  stake,
  allowed,
  onPick,
  locked = false,
  onLockedTap,
  onClose,
}: {
  stakes: readonly number[] | number[];
  stake: number;
  allowed: (s: number) => boolean;
  onPick: (s: number) => void;
  locked?: boolean;
  onLockedTap?: () => void;
  onClose: () => void;
}) {
  const [hint, setHint] = useState<string | null>(null);
  const [shakeOptions, setShakeOptions] = useState(0);
  const hintTimer = useRef<number | null>(null);

  const showHint = (text: string) => {
    setHint(text);
    if (hintTimer.current) window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(null), HINT_MS);
  };

  const tapStake = (s: number) => {
    if (locked) {
      setShakeOptions((n) => n + 1);
      showHint("Locked in. Stakes cannot change now.");
      onLockedTap?.();
      return;
    }
    if (!allowed(s)) {
      setShakeOptions((n) => n + 1);
      showHint("Not enough life. That stake is bigger than your life.");
      return;
    }
    onPick(s);
    onClose();
  };

  return (
    <ModernSheet
      title="Stake"
      subtitle="A stake can never be bigger than your life."
      onClose={onClose}
      ariaLabel="Choose your stake"
    >
      <div
        key={`stakes-${shakeOptions}`}
        className={shakeOptions > 0 ? "sk-shake" : undefined}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          marginTop: 16,
        }}
      >
        {stakes.map((s) => {
          const isAllowed = allowed(s);
          const selected = stake === s;
          return (
            <motion.button
              key={s}
              type="button"
              onClick={() => tapStake(s)}
              aria-pressed={selected}
              aria-disabled={!isAllowed}
              aria-label={`Stake ${s} points${isAllowed ? "" : ". Not enough life"}`}
              {...pressPropsChip}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                minHeight: 48,
                padding: "8px 16px",
                borderRadius: 16,
                border: `1px solid ${selected && isAllowed ? "transparent" : color.hairline}`,
                background: color.paperSoft,
                boxShadow: selected && isAllowed
                  ? "0 0 0 2px #C9A227, 0 6px 16px rgba(201, 162, 39, 0.25)"
                  : "0 1px 2px rgba(26, 23, 18, 0.05)",
                opacity: isAllowed ? 1 : 0.45,
                color: color.ink,
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                touchAction: "manipulation",
                userSelect: "none",
              }}
            >
              <span
                className="sk-num"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 18,
                  fontWeight: 800,
                  lineHeight: 1,
                }}
              >
                <CoinsIcon size={17} />
                {s}
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    color: color.inkSecondary,
                  }}
                >
                  POINTS
                </span>
              </span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  lineHeight: 1.2,
                  color: selected
                    ? color.vermillion
                    : color.inkSecondary,
                }}
              >
                {selected
                  ? "Your stake now"
                  : isAllowed
                    ? ""
                    : "Too big for your life"}
              </span>
            </motion.button>
          );
        })}
      </div>
      <p
        role="status"
        style={{
          minHeight: 16,
          marginTop: 12,
          textAlign: "center",
          fontSize: 12,
          fontWeight: 700,
          color: color.vermillion,
        }}
      >
        {hint ?? ""}
      </p>
    </ModernSheet>
  );
}

/** Stake button + sheet wired straight to a DuelGame. */
export function StakePickerForGame({
  game,
  open,
  onClose,
}: {
  game: DuelGame;
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <MotionConfig {...motionConfigProps}>
      <StakeSheet
        stakes={STAKES}
        stake={game.stake}
        allowed={game.stakeAllowed}
        onPick={game.actions.setStake}
        locked={game.phase !== "open"}
        onClose={onClose}
      />
    </MotionConfig>
  );
}
