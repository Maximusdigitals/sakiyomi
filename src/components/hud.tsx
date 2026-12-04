"use client";

/* Sakiyomi Perps — duel HUD (spec §5.5 ukiyo-e).
   Top: back button, duel + round counters, one slim life line, big
   countdown + draining ink stroke.
   Bottom (DuelControls): live price line drawn ONLY from the round's real
   ticks (§4.2d — never an invented curve), the two move tablets with
   the round-start price as the line to beat, a small stake button that
   opens the stake sheet, price attribution.
   Phase 7 slim: the two life bars are one thin line (TugOfWarBar),
   the header is compact, the tablets are 56px, the stake coin row is
   a small button + sheet (shared with the modern controls).
   All tap targets >= 44px. No second rAF loop — everything here is
   state-driven text/style only. */

import { useRef, useState } from "react";
import type { DuelGame } from "../lib/duel";
import { type Move } from "../lib/points";
import { formatPrice, providerOf, type PriceSource } from "../lib/price";
import TugOfWarBar from "./modern/TugOfWarBar";
import { StakeButton, StakePickerForGame } from "./modern/StakeChips";
import { LOCK_MS, ROUND_MS } from "../lib/round-clock";

export const MOVE_NAMES: Record<Move, string> = {
  long: "Long",
  short: "Short",
};

export const MOVE_KANJI: Record<Move, string> = {
  long: "斬上",
  short: "斬下",
};

/** Short source name for the ticker, e.g. "Jupiter". */
export function sourceLabel(source: PriceSource): string {
  const p = providerOf(source);
  if (p === "jupiter") return "Jupiter";
  if (p === "coingecko") return "CoinGecko API";
  return "Demo";
}

/** Honest attribution line (§4.2b). */
export function attributionLabel(source: PriceSource): string {
  const p = providerOf(source);
  if (p === "jupiter") return "Data by Jupiter";
  if (p === "coingecko") return "Data by CoinGecko API";
  return "Demo data";
}

/** How fresh the latest tick is, in plain words. */
export function freshnessLabel(ageMs: number | null): string {
  if (ageMs === null) return "waiting…";
  const s = Math.round(ageMs / 1000);
  if (s < 2) return "just now";
  return `${s}s ago`;
}

/** "SOL $64.71 · Jupiter · 2s ago" — stall and demo are labelled, never hidden. */
export function PriceTicker({ game }: { game: DuelGame }) {
  const { price } = game;
  if (price.value === null) {
    return <span className="num">SOL · waiting for the first price…</span>;
  }
  if (price.demo) {
    return (
      <span className="num">
        SOL {formatPrice(price.value)} · Demo data. Sample prices, not live
      </span>
    );
  }
  if (price.stalled) {
    const s = price.ageMs !== null ? Math.round(price.ageMs / 1000) : 0;
    return (
      <span className="num text-[#C73E2C]">
        SOL {formatPrice(price.value)} · {sourceLabel(price.source)} · Price feed
        stalled. Last tick {s}s ago
      </span>
    );
  }
  return (
    <span className="num">
      SOL {formatPrice(price.value)} · {sourceLabel(price.source)} ·{" "}
      {freshnessLabel(price.ageMs)}
    </span>
  );
}

/** In-round price line: thin ink line on paper, start → now, from real ticks only.
    Labels live in their own 20px strip ABOVE the chart area (microfix
    3 Dec 2026): the old absolute overlay sat on top of the SVG, so whenever
    the line ran near the top of the box it struck straight through the
    "Start $X / Now $Y" text at 390px. The chart keeps its 48px; the box
    is 68px in every state (empty included) so the footer never shifts
    when the first tick lands. */
export function PriceLine({ game }: { game: DuelGame }) {
  const ticks = game.ticks;
  const stalled = game.price.stalled && !game.price.demo;
  if (ticks.length === 0) {
    return (
      <div className="price-line flex h-[68px] items-center justify-center rounded-[2px] px-3">
        <span className="text-[13px] text-[#5a4632]">
          Price line starts with the first tick…
        </span>
      </div>
    );
  }
  const prices = ticks.map((t) => t.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = max - min;
  const W = 300;
  const H = 48;
  const x = (i: number) => (ticks.length === 1 ? W / 2 : (i / (ticks.length - 1)) * W);
  const y = (p: number) => (span === 0 ? H / 2 : H - 4 - ((p - min) / span) * (H - 8));
  const points = ticks.map((t, i) => `${x(i).toFixed(1)},${y(t.price).toFixed(1)}`).join(" ");
  const first = ticks[0];
  const last = ticks[ticks.length - 1];
  return (
    <div className="price-line relative h-[68px] overflow-hidden rounded-[2px]">
      <div className="flex h-[20px] items-center justify-between gap-2 px-2 text-[11px] font-bold text-[#1A1712]">
        <span className="flex shrink-0 gap-2">
          <span className="num whitespace-nowrap">Start {formatPrice(first.price)}</span>
          <span className="num whitespace-nowrap">Now {formatPrice(last.price)}</span>
        </span>
        {stalled ? (
          <span className="min-w-0 truncate text-[#C73E2C]">Stalled. Flat line</span>
        ) : span === 0 ? (
          <span className="shrink-0 text-[#5a4632]">Flat so far</span>
        ) : null}
      </div>
      <div className="relative h-[48px]">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-label="Live SOL price line for this round"
        >
          {span === 0 ? (
            <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="#1A1712" strokeWidth="2" strokeDasharray="5 4" />
          ) : (
            <polyline points={points} fill="none" stroke="#1A1712" strokeWidth="2" strokeLinejoin="round" />
          )}
          <circle cx={x(0)} cy={y(first.price)} r="4" fill="#C9A227" stroke="#1A1712" strokeWidth="1.5" />
          <circle cx={x(ticks.length - 1)} cy={y(last.price)} r="4" fill="#C73E2C" stroke="#1A1712" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Top HUD
// ---------------------------------------------------------------------------

export default function Hud({
  game,
  onQuit,
  onOpenHistory,
}: {
  game: DuelGame;
  onQuit: () => void;
  onOpenHistory: () => void;
}) {
  const seconds = Math.ceil(game.timeLeftMs / 1000);
  const hot = game.phase === "open" || game.phase === "locked" ? game.timeLeftMs <= LOCK_MS : false;
  const drain = Math.max(0, Math.min(1, game.timeLeftMs / ROUND_MS));

  return (
    <header className="relative z-20 shrink-0 bg-[#F2EAD8] px-3 pb-2 pt-3 text-[#1A1712]">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onQuit}
          className="brush-btn flex min-h-[44px] min-w-[64px] items-center justify-center rounded-[2px] px-2 text-[14px] font-black"
          aria-label="Back to menu"
        >
          ‹ Menu
        </button>
        <div className="min-w-0 flex-1 text-center">
          <p className="num whitespace-nowrap text-[13px] font-black tracking-wide">
            Duel {game.duel} · Round {game.round}
          </p>
          <p className="num whitespace-nowrap text-[10px] text-[#5a4632]">
            Streak {game.streak} · Best {game.bestStreak} · Duels won {game.duelsWon}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenHistory}
          className="brush-btn flex min-h-[44px] min-w-[64px] items-center justify-center rounded-[2px] px-2 text-[14px] font-black"
          aria-label="Past rounds"
        >
          Past rounds
        </button>
      </div>

      {/* Life line — one slim line, same fractions as the modern HUD. */}
      <div className="mt-2">
        <TugOfWarBar
          playerLife={game.playerLife}
          enemyLife={game.enemyLife}
          tone="light"
        />
      </div>

      {/* Countdown + draining ink stroke.
          The countdown cell is fixed h-[26px] (microfix 3 Dec 2026):
          the ":28" numeral is 24px but the result "·" / "Settling…" spans
          are 15px, so the header shrank 6px at result and the flex-1
          arena grew to fill it — same jump as the seal, different cause.
          Fixed height keeps the arena constant in every phase. */}
      <div className="mt-2 flex items-center gap-3">
        <div className="flex h-[26px] w-[52px] shrink-0 items-center justify-center text-center">
          {game.phase === "resolving" ? (
            <span className="text-[15px] font-black">Settling…</span>
          ) : game.phase === "result" ? (
            <span className="text-[15px] font-black">·</span>
          ) : (
            <span
              className={`num text-[24px] font-black leading-none ${hot ? "countdown-hot" : ""}`}
              aria-label={`${seconds} seconds left`}
            >
              :{String(seconds).padStart(2, "0")}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="h-[6px] w-full overflow-hidden rounded-full bg-[#1A1712]/15">
            <div
              className={`h-full w-full origin-left rounded-full ${hot ? "bg-[#C73E2C]" : "bg-[#1A1712]"}`}
              style={{ transform: `scaleX(${game.phase === "open" || game.phase === "locked" ? drain : 0})` }}
            />
          </div>
          <p className="mt-1 truncate text-[12px] font-bold">
            {game.phase === "locked"
              ? game.choice === "none"
                ? "Locked in. No move this round. Watch it play out."
                : `Locked in! ${MOVE_NAMES[game.choice as Move]}`
              : game.phase === "open"
                ? game.choice === "none"
                  ? "Pick a move. The clock is running."
                  : `${MOVE_NAMES[game.choice as Move]}. Tap another move to change it.`
                : game.phase === "resolving"
                  ? "The price settles…"
                  : "Round over. Next round starts on its own."}
          </p>
        </div>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// Bottom controls: price line, move tablets, stake coins, attribution
// ---------------------------------------------------------------------------

export function DuelControls({ game }: { game: DuelGame }) {
  const [hint, setHint] = useState<string | null>(null);
  const [shakeMoves, setShakeMoves] = useState(0);
  const [stakeOpen, setStakeOpen] = useState(false);
  const hintTimer = useRef<number | null>(null);

  const showHint = (text: string) => {
    setHint(text);
    if (hintTimer.current) window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(null), 1800);
  };

  const locked = game.phase !== "open";
  const start = game.startPrice;
  // The line to beat is the round-start snapshot: Long wins above it,
  // Short wins below it, exactly flat is a draw (§4, Phase 6 Revised).
  // Before the first tick of the round lands there is no snapshot yet:
  // show the waiting text, never a fake number. The sub is ALWAYS one
  // line so the footer never grows/shrinks when the snapshot lands
  // mid-round.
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

  const moves: { move: Move; label: string; sub: string; sub2?: string }[] = [
    { move: "long", label: "Long", sub: longLabel },
    { move: "short", label: "Short", sub: shortLabel },
  ];

  return (
    <footer className="relative z-20 shrink-0 bg-[#F2EAD8] px-3 pb-3 pt-2 text-[#1A1712]">
      <PriceLine game={game} />
      <p className="mt-1.5 text-center text-[13px] font-bold">
        <PriceTicker game={game} />
      </p>

      {/* Move tablets + small stake button beside them. */}
      <div key={`moves-${shakeMoves}`} className={`mt-2 grid grid-cols-[1fr_1fr_auto] gap-2 ${shakeMoves > 0 ? "shake" : ""}`}>
        {moves.map((m) => {
          const selected = game.choice === m.move;
          return (
            <button
              key={m.move}
              type="button"
              onClick={() => tapMove(m.move)}
              aria-pressed={selected}
              className={`tablet flex min-h-[56px] flex-col items-center justify-center rounded-[2px] px-1 py-1 ${
                selected ? "tablet-on" : ""
              } ${locked ? "tablet-locked" : ""}`}
            >
              <span className="text-[15px] font-black leading-none">
                {MOVE_KANJI[m.move]} {m.label}
                {locked && selected ? " · 封" : ""}
              </span>
              {/* The tablet carries one sub line (the line to beat); the
                  grid row stretches both to the same height, so the
                  footer is a fixed height in every state — the snapshot
                  landing mid-round never moves the arena. */}
              <span className="num mt-0.5 text-center text-[11px] font-bold leading-tight">
                {m.sub}
                {m.sub2 ? (
                  <>
                    <br />
                    {m.sub2}
                  </>
                ) : null}
              </span>
              {/* PICKED/LOCKED seal — ALWAYS rendered, invisible when
                  unselected, so picking never grows the footer and the
                  arena never jumps mid-round (microfix 3 Dec 2026: the
                  conditional seal grew the footer ~14px and shrank the
                  flex-1 arena every pick). Look unchanged when shown. */}
              <span
                className={`seal mt-1 rounded-[2px] px-1.5 py-0.5 text-[10px] font-black tracking-widest ${
                  selected ? "" : "invisible"
                }`}
              >
                {locked ? "LOCKED" : "PICKED"}
              </span>
            </button>
          );
        })}
        <StakeButton stake={game.stake} onOpen={() => setStakeOpen(true)} />
      </div>

      {/* Stake sheet — tap the small stake button to open it. */}
      <StakePickerForGame
        game={game}
        open={stakeOpen}
        onClose={() => setStakeOpen(false)}
      />

      {hint && (
        <p role="status" className="mt-1.5 text-center text-[13px] font-bold text-[#C73E2C]">
          {hint}
        </p>
      )}

      <p className="mt-1.5 text-center text-[11px] tracking-[0.08em] text-[#5a4632]">
        {game.price.demo
          ? "Demo data. Sample prices, not live"
          : attributionLabel(game.price.source)}
        {" · "}10-second rounds · No real money
      </p>
    </footer>
  );
}
