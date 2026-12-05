"use client";

/**
 * Sakiyomi Perps — modern move buttons (Phase 4, Wave 2; Phase 6 Revised;
 * Phase 7 slim; BUTTONS-ONLY oval tablets 5 Dec 2026).
 *
 * The TWO move tablets: Long / Short. Tall OVAL tablets from the
 * approved duel mockup (ui-direction-mockup/duel.png + style.css),
 * stepped down to 140px tall for fit (mockup: 168px — at 168px the
 * player's lower robe, Ronin's feet and the ring arc hid behind the
 * price strip; see verify/duel-redesign/MEASUREMENTS.md): paper oval
 * (46% 54% 52% 48% / 58% 52% 48% 42%), big vertical kanji (36px,
 * Noto Serif CJK JP) leading, plain-word name under it, the
 * round-start price as the line to beat under that.
 * No move icon — the kanji leads. The unpicked tablet is ink on
 * paper, no red. The picked tablet carries the ONE red on the duel
 * screen: a small vermillion PICKED / LOCKED chip overlapping its
 * top edge, plus a vermillion brush underline under the kanji. Both
 * are ALWAYS rendered (invisible when unselected) so picking never
 * grows the footer and the arena never jumps mid-round (phase-3
 * microfix, kept).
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
 * `sideAction` renders the middle cell of the row — the round STAKE
 * circle sits BETWEEN Long and Short (duel mockup). It is wrapped in a
 * centring div so the taller ovals never stretch it: the stake circle
 * stays exactly 58px round, as it is. Locked taps shake gently
 * and show a plain-words hint, exactly like the phase-3 controls — the
 * hook ignores picks outside "open", the UI says why.
 *
 * Fit note (measured live 5 Dec 2026, 390x844): the ovals are 84px
 * taller than the old 56px tablets, so the bottom stack top rises
 * the same amount and the visible scene band shrinks. OVAL_HEIGHT
 * is the one knob: step it down (keeping the 36px kanji while the
 * content still fits) if the fighters read worse than the live
 * build. See verify/duel-redesign/MEASUREMENTS.md for the
 * measurement note.
 */

import { useRef, useState, type ReactNode } from "react";
import { motion, MotionConfig } from "motion/react";
import type { DuelGame } from "../../lib/duel";
import type { Move } from "../../lib/points";
import { formatPrice } from "../../lib/price";
import { color } from "../../lib/design-tokens";
import { motionConfigProps, pressProps } from "../../lib/motion";

/** Oval height (mockup: 168px). The one fit knob — see the header note. */
export const OVAL_HEIGHT = 140;
/** Kanji size (mockup: 36px). Keep while the content fits the oval. */
export const OVAL_KANJI_SIZE = 36;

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
  "Right call and you hit him. Wrong call and he hits you.";

/** How-to playthrough lines (Maxwell, 2026-12-05). */
export const STAKE_LINE = "Pick your stake, then fight.";
export const ROUND_LINE = "A new round every 10 seconds.";
export const WIN_LINE = "Drain his life to win the duel.";

const HINT_MS = 1800;

/** Kanji font stack — the mockup's, already used by the app
 *  (modern.css .painted-kanji). No webfont download. */
const KANJI_FONT = '"Noto Serif CJK JP", "Noto Serif", serif';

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

/** The oval tablet itself — mockup values, copied not improvised. */
const moveButtonStyle: React.CSSProperties = {
  position: "relative",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 2,
  height: OVAL_HEIGHT,
  padding: "6px 6px",
  borderRadius: "46% 54% 52% 48% / 58% 52% 48% 42%",
  border: "1px solid rgba(26, 23, 18, 0.16)",
  background: "rgba(247, 241, 227, 0.9)",
  boxShadow: "0 6px 20px rgba(20, 16, 12, 0.28)",
  color: color.ink,
  cursor: "pointer",
  WebkitTapHighlightColor: "transparent",
  touchAction: "manipulation",
  userSelect: "none",
};

/**
 * PICKED / LOCKED chip — the ONE red on the duel screen. Absolute,
 * overlapping the oval's top edge (top -6px, over open scene) —
 * the chip sticks up 6px into the ~10px gap under the price strip,
 * so it clears the strip by ~2-4px even at its rotated corner
 * (measured live; was -9px, 0.3px clearance). ALWAYS rendered
 * (invisible when unselected) so picking never grows the footer.
 */
function PickedChip({ selected, locked }: { selected: boolean; locked: boolean }) {
  return (
    <span
      aria-hidden={!selected}
      style={{
        position: "absolute",
        top: -6,
        left: "50%",
        transform: "translateX(-50%) rotate(-3deg)",
        background: "#c73e2c",
        color: "#f7f1e3",
        fontSize: 10,
        fontWeight: 800,
        letterSpacing: "0.12em",
        lineHeight: 1.2,
        padding: "4px 9px",
        borderRadius: 3,
        boxShadow: "0 2px 6px rgba(20, 16, 12, 0.35)",
        visibility: selected ? "visible" : "hidden",
        whiteSpace: "nowrap",
      }}
    >
      {locked ? "LOCKED" : "PICKED"}
    </span>
  );
}

/** Vermillion brush underline under the picked kanji (mockup SVG).
 *  Always rendered, invisible when unselected, so the tablet's
 *  content never shifts on pick. */
function BrushUnder({ selected }: { selected: boolean }) {
  return (
    <svg
      width="52"
      height="7"
      viewBox="0 0 52 7"
      aria-hidden="true"
      style={{ marginTop: 3, visibility: selected ? "visible" : "hidden" }}
    >
      <path
        d="M2 4 C 14 1.5, 28 6, 50 3.5"
        stroke="#c73e2c"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** One move tablet. */
export function MoveButton({
  move,
  selected,
  locked,
  topLine,
  bottomLine,
  onPick,
}: {
  move: Move;
  selected: boolean;
  locked: boolean;
  topLine: string;
  bottomLine?: string;
  onPick: (move: Move) => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={() => onPick(move)}
      aria-pressed={selected}
      {...pressProps}
      style={moveButtonStyle}
    >
      <PickedChip selected={selected} locked={locked} />
      <span
        style={{
          fontFamily: KANJI_FONT,
          fontWeight: 700,
          fontSize: OVAL_KANJI_SIZE,
          lineHeight: 1.05,
          writingMode: "vertical-rl",
          color: color.ink,
        }}
      >
        {MOVE_KANJI[move]}
      </span>
      <BrushUnder selected={selected} />
      <span
        style={{
          marginTop: 4,
          fontSize: 13,
          fontWeight: 800,
          lineHeight: 1.15,
          color: color.ink,
        }}
      >
        {MOVE_NAMES[move]}
      </span>
      <span
        className="sk-num"
        style={{
          textAlign: "center",
          fontSize: 11,
          fontWeight: 600,
          lineHeight: 1.15,
          color: color.inkSecondary,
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
    </motion.button>
  );
}

/**
 * The two move buttons, wired to a DuelGame — the direct replacement
 * for the move row in the phase-3 DuelControls. The line to beat is the
 * round-start price from `game`, never a constant here: Long wins above
 * it, Short wins below it, exactly flat is a draw.
 *
 * `sideAction` (the round stake circle) renders as the middle cell
 * in the same row, vertically centred against the tall ovals so
 * it keeps its own size (it must never stretch to the oval height).
 */
export default function MoveButtons({
  game,
  sideAction,
}: {
  game: DuelGame;
  sideAction?: ReactNode;
}) {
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
      showHint("Locked in. Wait for the next round to pick again.");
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
          style={{
            display: "grid",
            gridTemplateColumns: sideAction ? "1fr auto 1fr" : "1fr 1fr",
            gap: 10,
            alignItems: "center",
          }}
        >
          <MoveButton
            move="long"
            selected={game.choice === "long"}
            locked={locked}
            topLine={longLabel}
            onPick={tapMove}
          />
          {sideAction ? (
            <div style={{ display: "flex", alignSelf: "center" }}>
              {sideAction}
            </div>
          ) : null}
          <MoveButton
            move="short"
            selected={game.choice === "short"}
            locked={locked}
            topLine={shortLabel}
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
