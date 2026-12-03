"use client";

/* Sakiyomi Perps — round history.
   Last 10 rounds, newest first: round, duel, move, outcome, points change,
   start → final price. Honest numbers only — nothing invented. */

import type { HistoryEntry } from "../lib/storage";
import { formatPrice } from "../lib/price";
import { MOVE_NAMES } from "./hud";

function outcomeLabel(outcome: HistoryEntry["outcome"]): string {
  if (outcome === "win") return "Win";
  if (outcome === "loss") return "Loss";
  return "No move";
}

export default function History({
  history,
  onClose,
}: {
  history: HistoryEntry[];
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A1712]/60 sm:items-center"
      role="dialog"
      aria-label="Past rounds"
      onClick={onClose}
    >
      <div
        className="paper-panel max-h-[82%] w-full max-w-[400px] overflow-y-auto rounded-[3px] p-4 text-[#1A1712]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[19px] font-black tracking-wide">Past rounds</h2>
          <button
            type="button"
            onClick={onClose}
            className="brush-btn flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] text-[16px] font-black"
            aria-label="Close past rounds"
          >
            ✕
          </button>
        </div>
        <p className="mt-0.5 text-[12px] text-[#5a4632]">
          Last {history.length === 0 ? "0" : Math.min(10, history.length)} rounds,
          newest first.
        </p>

        {history.length === 0 ? (
          <p className="mt-4 text-center text-[15px] leading-snug">
            No rounds yet — fight your first duel and they will show up here.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {history.map((h, i) => {
              const change = h.pointsChange;
              return (
                <li
                  key={`${h.at}-${i}`}
                  className="rounded-[2px] border-2 border-[#1A1712] bg-[#F2EAD8] px-3 py-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="num text-[13px] font-black">
                      Duel {h.duel} · Round {h.round}
                    </span>
                    <span
                      className={`num text-[14px] font-black ${
                        change > 0
                          ? "text-[#0f7a5c]"
                          : change < 0
                            ? "text-[#C73E2C]"
                            : "text-[#5a4632]"
                      }`}
                    >
                      {change > 0 ? `+${change}` : `${change}`}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[13px] leading-snug">
                    {h.choice === "none" ? "No move" : MOVE_NAMES[h.choice]} ·{" "}
                    {outcomeLabel(h.outcome)}
                    {h.stake > 0 ? ` · stake ${h.stake}` : ""}
                  </p>
                  <p className="num mt-0.5 text-[12px] text-[#5a4632]">
                    {formatPrice(h.startPrice)} → {formatPrice(h.finalPrice)} · life
                    after {h.balanceAfter} · him {h.opponentLifeAfter}
                  </p>
                  {h.finishedOnFallback && (
                    <p className="mt-0.5 text-[11px] font-bold text-[#C73E2C]">
                      Finished on CoinGecko fallback
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
