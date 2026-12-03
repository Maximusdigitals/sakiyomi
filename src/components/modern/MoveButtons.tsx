"use client";

/**
 * Sakiyomi Perps — modern move buttons (Phase 4, Wave 2).
 *
 * The three move tablets: Strike High / Guard / Strike Low. Icons +
 * plain-word labels; kanji (斬上 / 守 / 斬下) above the English label
 * is the game's voice, not a replacement for the words.
 *
 * ── THE GUARD CONTRACT (binding) ──────────────────────────────────────
 * The Guard button takes the adaptive band as PROPS — never a hard-coded
 * ±0.08% or any other fixed number:
 *   bandPct: number | null        — the round's FROZEN band in %
 *   bandLabel: string | null      — "calm" | "steady" | "lively" |
 *                                   "wild" | "fallback"
 *   bandLow / bandHigh: number | null — price range edges in $
 *   bandSource: "adaptive" | "fallback"
 * It renders the frozen band + volatility label + range, e.g.
 * "±0.13% · lively" / "$66.02 – $66.19". When bandPct is null it renders
 * "±—% · waiting…" / "$— – $—" — never a fake number.
 * If the adaptive build changes the prop shape, the contract is "band as
 * props, never hard-coded", not the exact field list.
 * Design source: verify/jupiter-long-analysis.log, "ADAPTIVE-BAND
 * DESIGN" — band = 1.0 × trailing median 30s move over the last 5 min
 * (≥10 windows, else the fixed ±0.12% default), rounded 0.01%, clamped
 * [±0.05%, ±0.30%], frozen per round, shown before you pick.
 *
 * `MoveButtons` derives the band from `game` (bandPct / bandLabel / band,
 * exactly as the phase-3 DuelControls did) so Phase B swaps it in for
 * DuelControls' move row one-for-one. `GuardButton` / `MoveButton` are
 * exported for direct use with explicit band props (e.g. previews).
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
import { color, volatilityColor } from "../../lib/design-tokens";
import { motionConfigProps, pressProps } from "../../lib/motion";
import { MOVE_ICONS } from "./icons";

export const MOVE_NAMES: Record<Move, string> = {
  high: "Strike High",
  guard: "Guard",
  low: "Strike Low",
};

export const MOVE_KANJI: Record<Move, string> = {
  high: "斬上",
  guard: "守",
  low: "斬下",
};

export const MOVE_HINTS: Record<Move, string> = {
  high: "SOL goes up",
  guard: "SOL stays still",
  low: "SOL goes down",
};

/** The adaptive-band props — the Guard contract. */
export interface GuardBandProps {
  bandPct: number | null;
  bandLabel: string | null;
  bandLow: number | null;
  bandHigh: number | null;
  bandSource: "adaptive" | "fallback";
}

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
  minHeight: 108,
  padding: "10px 4px 8px",
  borderRadius: 20,
  border: `1px solid ${selected ? "transparent" : color.hairline}`,
  background: selected ? "#FDF8EC" : color.paperSoft,
  boxShadow: selected
    ? "0 0 0 1px rgba(199, 62, 44, 0.35), 0 8px 24px rgba(199, 62, 44, 0.18)"
    : "0 1px 2px rgba(26, 23, 18, 0.06), 0 8px 24px rgba(26, 23, 18, 0.10)",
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
        marginTop: 6,
        padding: "3px 8px",
        fontSize: 10,
        letterSpacing: "0.12em",
        visibility: selected ? "visible" : "hidden",
      }}
    >
      {locked ? "LOCKED" : "PICKED"}
    </span>
  );
}

/** One move tablet (high / low, and guard when no band props are given). */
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
          fontSize: 20,
          fontWeight: 800,
          lineHeight: 1,
          color: selected ? color.vermillion : color.ink,
        }}
      >
        <Icon size={20} />
        {MOVE_KANJI[move]}
        {locked && selected ? " · 封" : ""}
      </span>
      <span
        style={{
          marginTop: 6,
          fontSize: 15,
          fontWeight: 700,
          lineHeight: 1.1,
        }}
      >
        {MOVE_NAMES[move]}
      </span>
      <span
        style={{
          marginTop: 2,
          fontSize: 11,
          lineHeight: 1.2,
          color: color.inkSecondary,
        }}
      >
        {hint}
      </span>
      <span
        className="sk-num"
        style={{
          marginTop: 4,
          textAlign: "center",
          fontSize: 11,
          fontWeight: 700,
          lineHeight: 1.3,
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
 * Guard as a full move button, band as props. Renders the frozen band +
 * volatility label + price range; "±—% · waiting…" / "$— – $—" while
 * the band has not landed yet — never a fake number.
 */
export function GuardButton({
  bandPct,
  bandLabel,
  bandLow,
  bandHigh,
  bandSource,
  selected,
  locked,
  onPick,
}: GuardBandProps & {
  selected: boolean;
  locked: boolean;
  onPick: (move: Move) => void;
}) {
  const Icon = MOVE_ICONS.guard;
  const hasBand = bandPct !== null;
  const topLine = hasBand
    ? `±${bandPct.toFixed(2)}% · ${bandLabel ?? "steady"}`
    : "±—% · waiting…";
  const bottomLine =
    bandLow !== null && bandHigh !== null
      ? `${formatPrice(bandLow)} – ${formatPrice(bandHigh)}`
      : "$— – $—";
  const labelColor =
    hasBand && bandLabel !== null
      ? (volatilityColor[bandLabel] ?? color.inkSecondary)
      : color.inkSecondary;
  void bandSource; // carried in the contract; the label already says "fallback" when it applies.
  return (
    <motion.button
      type="button"
      onClick={() => onPick("guard")}
      aria-pressed={selected}
      aria-label={`Guard — SOL stays still. ${topLine}, range ${bottomLine}`}
      {...pressProps}
      style={moveButtonStyle(selected)}
    >
      <span
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          fontSize: 20,
          fontWeight: 800,
          lineHeight: 1,
          color: selected ? color.vermillion : color.ink,
        }}
      >
        <Icon size={20} />
        {MOVE_KANJI.guard}
        {locked && selected ? " · 封" : ""}
      </span>
      <span
        style={{
          marginTop: 6,
          fontSize: 15,
          fontWeight: 700,
          lineHeight: 1.1,
        }}
      >
        Guard
      </span>
      <span
        style={{
          marginTop: 2,
          fontSize: 11,
          lineHeight: 1.2,
          color: color.inkSecondary,
        }}
      >
        SOL stays still
      </span>
      {/* Two lines, always (waiting included) — the footer never
          grows/shrinks when the band lands mid-round. */}
      <span
        className="sk-num"
        style={{
          marginTop: 4,
          textAlign: "center",
          fontSize: 11,
          fontWeight: 700,
          lineHeight: 1.3,
          color: labelColor,
        }}
      >
        {topLine}
        <br />
        <span style={{ color: color.ink }}>{bottomLine}</span>
      </span>
      <PickedSeal selected={selected} locked={locked} />
    </motion.button>
  );
}

/**
 * The three move buttons, wired to a DuelGame — the direct replacement
 * for the move row in the phase-3 DuelControls. Band values come from
 * `game` (frozen per round), never from a constant here.
 */
export default function MoveButtons({ game }: { game: DuelGame }) {
  const { hint, showHint } = useHint();
  const [shakeMoves, setShakeMoves] = useState(0);
  const locked = game.phase !== "open";
  const band = game.band;
  const highLabel = band ? `Above ${formatPrice(band.high)}` : "Above the range";
  const lowLabel = band ? `Below ${formatPrice(band.low)}` : "Below the range";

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
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}
        >
          <MoveButton
            move="high"
            selected={game.choice === "high"}
            locked={locked}
            topLine={highLabel}
            hint={MOVE_HINTS.high}
            onPick={tapMove}
          />
          <GuardButton
            bandPct={game.bandPct}
            bandLabel={game.bandLabel}
            bandLow={band !== null ? band.low : null}
            bandHigh={band !== null ? band.high : null}
            bandSource={game.bandSource ?? "fallback"}
            selected={game.choice === "guard"}
            locked={locked}
            onPick={tapMove}
          />
          <MoveButton
            move="low"
            selected={game.choice === "low"}
            locked={locked}
            topLine={lowLabel}
            hint={MOVE_HINTS.low}
            onPick={tapMove}
          />
        </div>
        {/* Fixed-height hint slot: the hint never pushes the footer down. */}
        <p
          role="status"
          style={{
            minHeight: 20,
            marginTop: 6,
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
