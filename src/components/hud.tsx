"use client";

/* Sakiyomi Perps — duel HUD (spec §5.5 ukiyo-e).
   Top: back button, duel + round counters, two brush-stroke life bars,
   big countdown + draining ink stroke.
   Bottom (DuelControls): live price line drawn ONLY from the round's real
   ticks (§4.2d — never an invented curve), the three move tablets with
   thresholds, gold-coin stake chips, price attribution.
   All tap targets >= 44px. No second rAF loop — everything here is
   state-driven text/style only. */

import { useRef, useState } from "react";
import type { DuelGame } from "../lib/duel";
import { STAKES, type Move } from "../lib/points";
import { formatPrice, providerOf, type PriceSource } from "../lib/price";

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
    return <span className="num">SOL — · waiting for the first price…</span>;
  }
  if (price.demo) {
    return (
      <span className="num">
        SOL {formatPrice(price.value)} · Demo data — sample prices, not live
      </span>
    );
  }
  if (price.stalled) {
    const s = price.ageMs !== null ? Math.round(price.ageMs / 1000) : 0;
    return (
      <span className="num text-[#C73E2C]">
        SOL {formatPrice(price.value)} · {sourceLabel(price.source)} · Price feed
        stalled — last tick {s}s ago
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
          <span className="min-w-0 truncate text-[#C73E2C]">Stalled — flat line</span>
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
  const hot = game.phase === "open" || game.phase === "locked" ? game.timeLeftMs <= 5000 : false;
  const drain = Math.max(0, Math.min(1, game.timeLeftMs / 30000));
  const playerPct = Math.max(0, Math.min(100, Math.round((game.playerLife / 1000) * 100)));
  const enemyPct = Math.max(0, Math.min(100, Math.round((game.enemyLife / 500) * 100)));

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
          <div className="text-[15px] leading-none text-[#C73E2C]" aria-hidden="true">
            ⛩
          </div>
          <p className="num mt-0.5 whitespace-nowrap text-[14px] font-black tracking-wide">
            Duel {game.duel} · Round {game.round}
          </p>
          <p className="num whitespace-nowrap text-[11px] text-[#5a4632]">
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

      {/* Life bars */}
      <div className="mt-2 grid grid-cols-2 gap-2">
        <div>
          <div className="flex items-baseline justify-between">
            <span className="text-[12px] font-black tracking-wider">
              YOU <span className="text-[#0f7a5c]">· 侍</span>
            </span>
            <span className="num text-[12px] font-bold">
              {game.playerLife} / 1000
            </span>
          </div>
          <div className="lifebar-you-track mt-1 h-3.5 w-full overflow-hidden rounded-[2px]">
            <div className="lifebar h-full" style={{ width: `${playerPct}%` }} />
          </div>
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <span className="text-[12px] font-black tracking-wider">
              RONIN <span className="text-[#C73E2C]">· 浪人</span>
            </span>
            <span className="num text-[12px] font-bold">
              {game.enemyLife} / 500
            </span>
          </div>
          <div className="lifebar-ronin-track mt-1 h-3.5 w-full overflow-hidden rounded-[2px]">
            <div className="lifebar h-full" style={{ width: `${enemyPct}%` }} />
          </div>
        </div>
      </div>

      {/* Countdown + draining ink stroke.
          The countdown cell is fixed h-[34px] (microfix 3 Dec 2026):
          the ":28" numeral is 34px but the result "—" / "Settling…" spans
          are 15px, so the header shrank 6px at result and the flex-1
          arena grew to fill it — same jump as the seal, different cause.
          Fixed height keeps the arena constant in every phase. */}
      <div className="mt-2 flex items-center gap-3">
        <div className="flex h-[34px] w-[64px] shrink-0 items-center justify-center text-center">
          {game.phase === "resolving" ? (
            <span className="text-[15px] font-black">Settling…</span>
          ) : game.phase === "result" ? (
            <span className="text-[15px] font-black">—</span>
          ) : (
            <span
              className={`num text-[34px] font-black leading-none ${hot ? "countdown-hot" : ""}`}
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
          <p className="mt-1 truncate text-[13px] font-bold">
            {game.phase === "locked"
              ? game.choice === "none"
                ? "Locked in — no move this round. Watch it play out."
                : `Locked in! — ${MOVE_NAMES[game.choice as Move]}`
              : game.phase === "open"
                ? game.choice === "none"
                  ? "Pick a move — the clock is running."
                  : `${MOVE_NAMES[game.choice as Move]} — tap another move to change it.`
                : game.phase === "resolving"
                  ? "The price settles…"
                  : "Round over — next round starts on its own."}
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
  const [shakeChips, setShakeChips] = useState(0);
  const hintTimer = useRef<number | null>(null);

  const showHint = (text: string) => {
    setHint(text);
    if (hintTimer.current) window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(null), 1800);
  };

  const locked = game.phase !== "open";
  const band = game.band;
  // Adaptive Guard band (§3): the number on the Guard button is the
  // round's FROZEN band, with its one-word volatility label beside it —
  // e.g. "±0.13% · lively". A "fallback" label means the band is the last
  // good band or the fixed ±0.12% (no trailing history). Before the first
  // tick of the round lands there is no band yet: show the waiting text,
  // never a fake number. The sub is ALWAYS two lines (waiting included)
  // so the footer never grows/shrinks when the band lands mid-round.
  const guardTop =
    band !== null && game.bandPct !== null
      ? `±${game.bandPct.toFixed(2)}% · ${game.bandLabel ?? ""}`
      : "±—% · waiting…";
  const guardBottom = band
    ? `${formatPrice(band.low)} – ${formatPrice(band.high)}`
    : "$— – $—";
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

  const tapStake = (stake: number) => {
    if (game.phase !== "open") {
      setShakeChips((n) => n + 1);
      showHint("Locked in — stakes can't change now.");
      return;
    }
    if (!game.stakeAllowed(stake)) {
      setShakeChips((n) => n + 1);
      showHint("Not enough life — that stake is bigger than your life.");
      return;
    }
    game.actions.setStake(stake);
  };

  const moves: { move: Move; label: string; sub: string; sub2?: string; hint: string }[] = [
    { move: "high", label: "Strike High", sub: highLabel, hint: "SOL goes up" },
    { move: "guard", label: "Guard", sub: guardTop, sub2: guardBottom, hint: "SOL stays still" },
    { move: "low", label: "Strike Low", sub: lowLabel, hint: "SOL goes down" },
  ];

  return (
    <footer className="relative z-20 shrink-0 bg-[#F2EAD8] px-3 pb-3 pt-2 text-[#1A1712]">
      <PriceLine game={game} />
      <p className="mt-1.5 text-center text-[13px] font-bold">
        <PriceTicker game={game} />
      </p>

      {/* Move tablets */}
      <div key={`moves-${shakeMoves}`} className={`mt-2 grid grid-cols-3 gap-2 ${shakeMoves > 0 ? "shake" : ""}`}>
        {moves.map((m) => {
          const selected = game.choice === m.move;
          return (
            <button
              key={m.move}
              type="button"
              onClick={() => tapMove(m.move)}
              aria-pressed={selected}
              className={`tablet flex min-h-[64px] flex-col items-center justify-center rounded-[2px] px-1 py-1.5 ${
                selected ? "tablet-on" : ""
              } ${locked ? "tablet-locked" : ""}`}
            >
              <span className="text-[20px] font-black leading-none">
                {m.label === "Guard" ? "守" : m.move === "high" ? "斬上" : "斬下"}
                {locked && selected ? " · 封" : ""}
              </span>
              <span className="mt-1 text-[13px] font-black leading-none">{m.label}</span>
              <span className="mt-0.5 text-[11px] leading-tight">{m.hint}</span>
              {/* Guard carries two lines (band + label, then the price
                  range); the other tablets carry one. The grid row
                  stretches all three to the same height, so the footer
                  is a fixed height in every state — the band landing
                  mid-round never moves the arena. */}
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
                  conditional seal grew the footer ~14px / ~27px on Guard
                  and shrank the flex-1 arena every pick). Look unchanged
                  when shown. */}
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
      </div>

      {/* Stake coins */}
      <div key={`chips-${shakeChips}`} className={`mt-2 flex items-center justify-center gap-3 ${shakeChips > 0 ? "shake" : ""}`}>
        <span className="text-[12px] font-black tracking-wider text-[#5a4632]">STAKE</span>
        {STAKES.map((s) => {
          const allowed = game.stakeAllowed(s);
          const selected = game.stake === s;
          return (
            <button
              key={s}
              type="button"
              onClick={() => tapStake(s)}
              aria-pressed={selected}
              aria-label={`Stake ${s} points${allowed ? "" : " — not enough life"}`}
              className={`coin flex h-[48px] w-[48px] flex-col items-center justify-center rounded-full ${
                selected && allowed ? "coin-on" : ""
              } ${!allowed ? "coin-off" : ""}`}
            >
              <span className="num text-[16px] font-black leading-none">{s}</span>
              <span className="text-[8px] font-black leading-none tracking-widest">POINTS</span>
            </button>
          );
        })}
        <span className="max-w-[92px] text-[11px] leading-tight text-[#5a4632]">
          Your life is your points — a stake can never be bigger than your life.
        </span>
      </div>

      {hint && (
        <p role="status" className="mt-1.5 text-center text-[13px] font-bold text-[#C73E2C]">
          {hint}
        </p>
      )}

      <p className="mt-1.5 text-center text-[11px] tracking-[0.08em] text-[#5a4632]">
        {game.price.demo
          ? "Demo data — sample prices, not live"
          : attributionLabel(game.price.source)}
        {" · "}30-second rounds · No real money
      </p>
    </footer>
  );
}
