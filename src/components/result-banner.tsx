"use client";

/* Sakiyomi Perps — result banners + damage number (spec §4, §5.5).
   A hanging-scroll banner drops in at result. Copy stays kind and plain.
   Damage number: HIGH CONTRAST ONLY — ink numeral on a paper disc with a
   gold ring. The prototype's pale-on-salmon "-100" failed; never repeat it.
   The fresh-start note is dismissible and never blocks the next round. */

import type { DuelGame } from "../lib/duel";
import type { Winner } from "../lib/points";
import { formatPrice } from "../lib/price";
import { MOVE_NAMES } from "./hud";

function winnerWords(winner: Winner): string {
  if (winner === "long") return "up — above where it started";
  if (winner === "short") return "down — below where it started";
  return "flat — exactly where it started";
}

export default function ResultBanner({ game }: { game: DuelGame }) {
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

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {showResult && r && (
        <>
        <div className="banner-drop absolute inset-x-0 top-[10%] flex flex-col items-center px-5">
          {/* Hanging scroll */}
          <div className="paper-panel w-full max-w-[330px] rounded-[2px] px-4 py-3 text-center text-[#1A1712]">
            <div className="flex items-center justify-center gap-2">
              <span className="seal flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] text-[18px] font-black leading-none">
                {r.outcome === "win" ? "勝" : r.outcome === "loss" ? "斬" : "合"}
              </span>
              <p className="text-[19px] font-black leading-tight">{headline}</p>
            </div>
            <p className="num mt-1.5 text-[13px] leading-snug">
              Started {formatPrice(r.startPrice)} → ended {formatPrice(r.finalPrice)} (
              {r.pct >= 0 ? "+" : ""}
              {r.pct.toFixed(2)}%) — {winnerWords(r.winner)}
              {r.choice !== "none" ? ` · you picked ${MOVE_NAMES[r.choice]}` : ""}
            </p>
            {r.finishedOnFallback && (
              <p className="mt-1 text-[12px] font-bold text-[#C73E2C]">
                Finished on CoinGecko fallback
              </p>
            )}
            {r.duelWon && (
              <p className="mt-2 border-t-2 border-[#C9A227] pt-2 text-[15px] font-black text-[#8a6d0b]">
                Duel won! +100 life · fresh opponent at 500
              </p>
            )}
          </div>
        </div>

        {/* Damage number — ink on a paper disc, gold ring.
            Phase-3 polish (item 2): SIDE-DOCKED, not centred. Centred at
            84px it sat over the enemy's torso (and the player's head) for
            the whole result beat. Now it docks to the VICTIM's side —
            right (his side) on a win, left (your side) on a loss — at
            72px, clear of both fighters' torsos. */}
        {dmg !== null && dmg > 0 && (
          <div
            className={`dmg-disc dmg-disc-side-anim absolute top-[46%] flex h-[72px] w-[72px] items-center justify-center rounded-full ${
              r.outcome === "win" ? "right-3" : "left-3"
            }`}
            aria-label={dmgLabel}
          >
            <span className="num text-[26px] font-black leading-none">−{dmg}</span>
          </div>
        )}
        </>
      )}

      {/* Fresh start — dismissible, never blocks the next round.
          Pinned to the BOTTOM of the arena: at the top it covered the
          result banner's headline (and would collide with the demo badge
          in demo mode). The banner stays at the top, the note at the bottom. */}
      {game.freshStartNote && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-2 flex justify-center px-5">
          <div className="paper-panel flex w-full max-w-[330px] items-center gap-2 rounded-[2px] px-3 py-2 text-[#1A1712]">
            <span className="seal flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] text-[16px] font-black leading-none">
              再
            </span>
            <p className="min-w-0 flex-1 text-[13px] font-bold leading-snug">
              Fresh start — 1,000 points back in your pocket. Go again!
            </p>
            <button
              type="button"
              onClick={game.actions.dismissFreshStart}
              className="brush-btn flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] text-[16px] font-black"
              aria-label="Dismiss fresh start note"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
