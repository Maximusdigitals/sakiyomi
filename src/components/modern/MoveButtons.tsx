"use client";

/**
 * Sakiyomi Perps — modern move buttons (Phase 4, Wave 2; Phase 6 Revised).
 *
 * The TWO move tablets: Long / Short. Icons + plain-word labels; kanji
 * (斬上 / 斬下) above the English label is the game's voice, not a
 * replacement for the words.
 *
 * ── THE TWO-MOVE CONTRACT (binding, Phase 6 Revised 4 Dec 2026) ─────
 * Moves are 'long' | 'short' only. Long = you think SOL goes up;
 * Short = you think SOL goes down. The tablet shows the round-start
 * price as the line to beat, e.g. Long "Above $65.71" / Short
 * "Below $65.71" — the round resolves on the end price vs the start
 * price, nothing else. If the price ends exactly flat, or you pick
 * nothing, the round is a draw: no damage either way.
 * There is no third move and no range any more (retired 4 Dec 2026 —
 * full history: SPEC.md §3). `MoveButtons` derives the start price
 * from `game` (startPrice), never from a constant here.
 * `MoveButton` is exported for direct use (e.g. previews).
 *
 * Locked taps shake gently and show a plain-words hint, exactly like the
 * phase-3 controls — the hook ignores picks outside "open", the UI says
 * why. The PICKED / LOCKED seal is ALWAYS rendered (invisible when
 * unselected) so picking never grows the footer and the arena never
 * jumps mid-round (phase-3 microfix, kept).
 */

import { useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import type { DuelGame } from "../../lib/duel";
import type { Move } from "../../lib/points";
import { formatPrice } from "../../lib/price";
import { color } from "../../lib/design-tokens";
import { motionConfigProps, pressProps } from "../../lib/motion";
import { MOVE_ICONS } from "./icons";

/** Plain-word move names — the contract Track B mounts (SPEC §2.2). */
export const MOVE_NAMES: Record<Move, string> = {
  long: "Long",
  short: "Short",
};

export const MOVE_KANJI: Record<Move, string> = {
  long: "斬上",
  short: "斬下",
};

export const MOVE_HINTS: Record<Move, string> = {
  long: "SOL goes up",
  short: "SOL goes down",
};

/** How-to copy for the menu (plain words — SPEC §2.2, §4 how-to). */
export const MOVE_HOW_TO: Record<Move, string> = {
  long: "you think SOL is going up.",
  short: "you think SOL is going down.",
};

/** Damage, in plain words (SPEC §2.3). */
export const DAMAGE_LINE =
  "Right call: he loses your stake. Wrong call: you lose your stake.";
export const DRAW_LINE =
  "If the price ends flat, or you pick nothing — it's a draw. No damage either way.";

const HINT_MS = 1800;

function useHint() {
  const [hint, setHint] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const showHint = (text: string) => {
    setHint(text);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHint(null), HINT_MS);
  };
  return { hint, showHint };
}

const moveButtonStyle = (
  selected: boolean,
): React.CSSProperties => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 80,
  padding: "5px 4px 4px",
  borderRadius: 24,
  border: `1px solid ${selected ? "transparent" : color.hairline}`,
  background: selected ? "#FDF8EC" : color.paperSoft,
  boxShadow: selected
    ? "0 0 0 1px rgba(199, 62, 44, 0.35), 0 8px 24px rgba(199, 62, 44, 0.18)"
    : "0 2px 6px rgba(26, 23, 18, 0.08), 0 12px 32px rgba(26, 23, 18, 0.16)",
  color: color.ink,
  cursor: "pointer",
  WebkitTapHighlightColor: "transparent",
  touchAction: "manipulation",
  userSelect: "none",
});

function PickedSeal({ selected, locked }: { selected: boolean; locked: boolean }) {
  return (
    <span
      className="sk-seal"
      style={{
        marginTop: 2,
        padding: "1px 7px",
        fontSize: 9,
        letterSpacing: "0.12em",
        visibility: selected ? "visible" : "hidden",
      }}
    >
      {locked ? "LOCKED" : "PICKED"}
    </span>
  );
}

/** One move tablet. */
export function MoveButton({
  move,
  selected,
  locked,
  topLine,
  bottomLine,
  hint,
  onPick,
}: {
  move: Move;
  selected: boolean;
  locked: boolean;
  topLine: string;
  bottomLine?: string;
  hint: string;
  onPick: (move: Move) => void;
}) {
  const Icon = MOVE_ICONS[move];
  return (
    <motion.button
      type="button"
      onClick={() => onPick(move)}
      aria-pressed={selected}
      {...pressProps}
      style={moveButtonStyle(selected)}
    >
      <span
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          fontSize: 15,
          fontWeight: 800,
          lineHeight: 1,
          color: selected ? color.vermillion : color.ink,
        }}
      >
        <Icon size={15} />
        {MOVE_KANJI[move]}
        {locked && selected ? " · 封" : ""}
      </span>
      <span
        style={{
          marginTop: 2,
          fontSize: 13,
          fontWeight: 700,
          lineHeight: 1.1,
        }}
      >
        {MOVE_NAMES[move]}
      </span>
      <span
        style={{
          marginTop: 1,
          fontSize: 10,
          lineHeight: 1.15,
          color: color.inkSecondary,
        }}
      >
        {hint}
      </span>
      <span
        className="sk-num"
        style={{
          marginTop: 1,
          textAlign: "center",
          fontSize: 10,
          fontWeight: 700,
          lineHeight: 1.15,
        }}
      >
        {topLine}
        {bottomLine ? (
          <>
            <br />
            {bottomLine}
          </>
        ) : null}
      </span>
      <PickedSeal selected={selected} locked={locked} />
    </motion.button>
  );
}

/**
 * The two move buttons, wired to a DuelGame — the direct replacement
 * for the move row in the phase-3 DuelControls. The line to beat is the
 * round-start price from `game`, never a constant here: Long wins above
 * it, Short wins below it, exactly flat is a draw.
 */
export default function MoveButtons({ game }: { game: DuelGame }) {
  const { hint, showHint } = useHint();
  const [shakeMoves, setShakeMoves] = useState(0);
  const locked = game.phase !== "open";
  const start = game.startPrice;
  const longLabel =
    start !== null ? `Above ${formatPrice(start)}` : "Above the start price";
  const shortLabel =
    start !== null ? `Below ${formatPrice(start)}` : "Below the start price";

  const tapMove = (move: Move) => {
    if (game.phase !== "open") {
      setShakeMoves((n) => n + 1);
      showHint("Locked in — wait for the next round to pick again.");
      return;
    }
    game.actions.pick(move);
  };

  return (
    <MotionConfig {...motionConfigProps}>
      <div>
        <div
          key={`moves-${shakeMoves}`}
          className={shakeMoves > 0 ? "sk-shake" : undefined}
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}
        >
          <MoveButton
            move="long"
            selected={game.choice === "long"}
            locked={locked}
            topLine={longLabel}
            hint={MOVE_HINTS.long}
            onPick={tapMove}
          />
          <MoveButton
            move="short"
            selected={game.choice === "short"}
            locked={locked}
            topLine={shortLabel}
            hint={MOVE_HINTS.short}
            onPick={tapMove}
          />
        </div>
        {/* Fixed-height hint slot: the hint never pushes the footer down. */}
        <p
          role="status"
          style={{
            minHeight: 16,
            marginTop: 4,
            textAlign: "center",
            fontSize: 12,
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
