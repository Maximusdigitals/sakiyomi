"use client";

/**
 * Sakiyomi Perps — modern stake chips (Phase 4, Wave 2).
 *
 * 10 / 50 / 100 point chips. The rule is unchanged from phase 3: a
 * stake can never be bigger than your life (stakeAllowed in points.ts).
 * A chip bigger than your life is dimmed and, tapped, says so in plain
 * words instead of silently doing nothing. Locked taps (after the
 * round locks) shake gently and explain themselves.
 *
 * Props mirror DESIGN-DIRECTION §5: stakes, stake, allowed, onPick.
 * `locked` / `onLockedTap` let the parent (DuelControls' replacement)
 * keep the locked behaviour without re-implementing the chips.
 * `StakeChipsForGame` wires it straight to a DuelGame for a one-for-one
 * swap of the phase-3 stake row.
 */

import { useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import type { DuelGame } from "../../lib/duel";
import { STAKES } from "../../lib/points";
import { color } from "../../lib/design-tokens";
import { motionConfigProps, pressPropsChip } from "../../lib/motion";
import { CoinsIcon } from "./icons";

const HINT_MS = 1800;

export default function StakeChips({
  stakes,
  stake,
  allowed,
  onPick,
  locked = false,
  onLockedTap,
}: {
  stakes: readonly number[] | number[];
  stake: number;
  allowed: (s: number) => boolean;
  onPick: (s: number) => void;
  locked?: boolean;
  onLockedTap?: () => void;
}) {
  const [hint, setHint] = useState<string | null>(null);
  const [shakeChips, setShakeChips] = useState(0);
  const hintTimer = useRef<number | null>(null);

  const showHint = (text: string) => {
    setHint(text);
    if (hintTimer.current) window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(null), HINT_MS);
  };

  const tapStake = (s: number) => {
    if (locked) {
      setShakeChips((n) => n + 1);
      showHint("Locked in — stakes can't change now.");
      onLockedTap?.();
      return;
    }
    if (!allowed(s)) {
      setShakeChips((n) => n + 1);
      showHint("Not enough life — that stake is bigger than your life.");
      return;
    }
    onPick(s);
  };

  return (
    <MotionConfig {...motionConfigProps}>
      <div>
        <div
          key={`chips-${shakeChips}`}
          className={shakeChips > 0 ? "sk-shake" : undefined}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
          }}
        >
          <span
            className="sk-eyebrow"
            style={{ flexShrink: 0 }}
          >
            Stake
          </span>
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
                aria-label={`Stake ${s} points${isAllowed ? "" : " — not enough life"}`}
                {...pressPropsChip}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  flex: 1,
                  maxWidth: 84,
                  minHeight: 48,
                  padding: "6px 8px",
                  borderRadius: 999,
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
                    gap: 4,
                    fontSize: 17,
                    fontWeight: 800,
                    lineHeight: 1,
                  }}
                >
                  <CoinsIcon size={16} />
                  {s}
                </span>
                <span
                  style={{
                    marginTop: 2,
                    fontSize: 8,
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    lineHeight: 1,
                    color: color.inkSecondary,
                  }}
                >
                  POINTS
                </span>
              </motion.button>
            );
          })}
        </div>
        <p
          style={{
            marginTop: 6,
            textAlign: "center",
            fontSize: 11,
            lineHeight: 1.35,
            color: color.inkSecondary,
          }}
        >
          Your life is your points — a stake can never be bigger than your
          life.
        </p>
        <p
          role="status"
          style={{
            minHeight: 20,
            marginTop: 2,
            textAlign: "center",
            fontSize: 13,
            fontWeight: 700,
            color: color.vermillion,
          }}
        >
          {hint ?? ""}
        </p>
      </div>
    </MotionConfig>
  );
}

/** Stake chips wired straight to a DuelGame (one-for-one swap). */
export function StakeChipsForGame({ game }: { game: DuelGame }) {
  return (
    <StakeChips
      stakes={STAKES}
      stake={game.stake}
      allowed={game.stakeAllowed}
      onPick={game.actions.setStake}
      locked={game.phase !== "open"}
    />
  );
}
