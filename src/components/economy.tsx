"use client";

/* Sakiyomi Perps — demo economy (CONCEPT PREVIEW, NEVER real money).
   Shows the points↔money loop so people understand it can be done.
   Rate $1 = 100 points both ways. The mock wallet is local fiction.
   RESOLVED RULE: you are charged ONLY for the points actually received —
   buying $5 at life 800 adds 200 points and spends $2, not $5.
   Cash-out must leave at least 10 life.
   EVERY screen carries a visible "Demo — no real money moves" label.
   No payment integration of any kind, anywhere. */

import { useState } from "react";
import type { DuelGame } from "../lib/duel";
import { POINTS_PER_USD, applyBuy, applyCashOut } from "../lib/points";

const BUY_AMOUNTS = [1, 5, 10];
const CASH_AMOUNTS = [100, 500, 1000];

function money(n: number): string {
  return `$${n.toFixed(2)}`;
}

export default function Economy({
  game,
  initialTab,
  onClose,
}: {
  game: DuelGame;
  initialTab: "buy" | "cashout";
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"buy" | "cashout">(initialTab);
  const [buyUsd, setBuyUsd] = useState(5);
  const [cashQuick, setCashQuick] = useState(500);
  const [cashCustom, setCashCustom] = useState("");
  const [lastAction, setLastAction] = useState<string | null>(null);

  const life = game.playerLife;
  const wallet = game.economy.walletUsd;

  // ---- buy preview (pure calc — nothing moves until Confirm) ----
  const buyPreview = applyBuy(life, wallet, buyUsd);
  const buyAtFullLife = life >= 1000;
  const buyBlocked = buyAtFullLife || !!buyPreview.refused;

  const confirmBuy = () => {
    if (buyBlocked) return;
    const calc = game.economy.buyPoints(buyUsd);
    if (calc.refused) {
      setLastAction(calc.refused);
      return;
    }
    const newLife = Math.min(1000, life + calc.pointsAdded);
    const newWallet = Math.round((wallet - calc.usdSpent) * 100) / 100;
    setLastAction(
      `Done — +${calc.pointsAdded} points. Life now ${newLife} · mock wallet ${money(newWallet)}.`,
    );
  };

  // ---- cash-out preview ----
  const cashPoints =
    cashCustom.trim() === "" ? cashQuick : Number.parseInt(cashCustom, 10);
  const cashValid = Number.isInteger(cashPoints) && cashPoints > 0;
  const cashPreview = cashValid ? applyCashOut(life, cashPoints) : null;
  const cashBlocked = !cashValid || !cashPreview || !!cashPreview.refused;

  const confirmCashOut = () => {
    if (cashBlocked || !cashPreview) return;
    const calc = game.economy.cashOut(cashPoints);
    if (calc.refused) {
      setLastAction(
        calc.refused.includes("less than 10 life")
          ? "You need at least 10 life left to keep fighting."
          : calc.refused,
      );
      return;
    }
    const newLife = life - calc.pointsRemoved;
    const newWallet = Math.round((wallet + calc.usdGained) * 100) / 100;
    setLastAction(
      `Done — cashed out ${calc.pointsRemoved} points for ${money(calc.usdGained)}. Life now ${newLife} · mock wallet ${money(newWallet)}.`,
    );
  };

  const tabBtn =
    "flex min-h-[48px] flex-1 items-center justify-center rounded-[2px] border-2 border-[#1A1712] text-[15px] font-black";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A1712]/60 sm:items-center"
      role="dialog"
      aria-label="Demo economy — no real money moves"
      onClick={onClose}
    >
      <div
        className="paper-panel max-h-[88%] w-full max-w-[400px] overflow-y-auto rounded-[3px] p-4 text-[#1A1712]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[19px] font-black tracking-wide">Points &amp; money</h2>
            <p className="text-[12px] text-[#5a4632]">Rate: $1 = 100 points, both ways.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="brush-btn flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[2px] text-[16px] font-black"
            aria-label="Close points and money"
          >
            ✕
          </button>
        </div>

        {/* Demo label — on EVERY buy/cash-out screen */}
        <div className="mt-3 flex flex-col items-start gap-1">
          <span className="seal-stamp rounded-[2px] px-2.5 py-1.5 text-[14px] font-black tracking-wide">
            Demo — no real money moves
          </span>
          <p className="text-[12px] leading-snug text-[#5a4632]">
            Concept preview. The wallet is pretend — no payment, no real money,
            nothing leaves your phone.
          </p>
        </div>

        {/* Balances */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-[2px] border-2 border-[#1A1712] bg-[#F2EAD8] px-3 py-2">
            <p className="text-[11px] font-black tracking-wider text-[#5a4632]">YOUR LIFE</p>
            <p className="num text-[20px] font-black leading-tight">{life} points</p>
          </div>
          <div className="rounded-[2px] border-2 border-[#1A1712] bg-[#F2EAD8] px-3 py-2">
            <p className="text-[11px] font-black tracking-wider text-[#5a4632]">
              MOCK WALLET
            </p>
            <p className="num text-[20px] font-black leading-tight">{money(wallet)}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-3 flex gap-2" role="tablist" aria-label="Buy or cash out">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "buy"}
            onClick={() => {
              setTab("buy");
              setLastAction(null);
            }}
            className={`${tabBtn} ${tab === "buy" ? "bg-[#C73E2C] text-[#F2EAD8]" : "bg-[#F2EAD8]"}`}
          >
            Buy points
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "cashout"}
            onClick={() => {
              setTab("cashout");
              setLastAction(null);
            }}
            className={`${tabBtn} ${tab === "cashout" ? "bg-[#C73E2C] text-[#F2EAD8]" : "bg-[#F2EAD8]"}`}
          >
            Cash out
          </button>
        </div>

        {tab === "buy" ? (
          <div className="mt-3">
            <p className="text-[13px] font-bold">How much (mock dollars)?</p>
            <div className="mt-2 flex gap-2">
              {BUY_AMOUNTS.map((usd) => (
                <button
                  key={usd}
                  type="button"
                  onClick={() => {
                    setBuyUsd(usd);
                    setLastAction(null);
                  }}
                  aria-pressed={buyUsd === usd}
                  className={`coin flex h-[52px] min-w-[52px] flex-1 items-center justify-center rounded-full ${
                    buyUsd === usd ? "coin-on" : ""
                  } ${buyAtFullLife ? "coin-off" : ""}`}
                >
                  <span className="num text-[17px] font-black leading-none">${usd}</span>
                </button>
              ))}
            </div>

            <div className="mt-3 rounded-[2px] border-2 border-[#1A1712] bg-[#F2EAD8] px-3 py-2">
              {buyAtFullLife ? (
                <p className="text-[14px] font-bold">
                  Already at full life — you can&apos;t buy more points right now.
                </p>
              ) : buyPreview.refused ? (
                <p className="text-[14px] font-bold text-[#C73E2C]">{buyPreview.refused}</p>
              ) : buyPreview.capped ? (
                <p className="text-[14px] leading-snug">
                  Life full at 1,000 — you only pay for the {buyPreview.pointsAdded}{" "}
                  points you receive: {money(buyPreview.usdSpent)}.
                </p>
              ) : (
                <p className="num text-[14px] leading-snug">
                  ${buyUsd}.00 → {buyUsd * POINTS_PER_USD} points. Life after:{" "}
                  {Math.min(1000, life + buyUsd * POINTS_PER_USD)}.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={confirmBuy}
              disabled={buyBlocked}
              className="brush-btn mt-3 flex min-h-[56px] w-full items-center justify-center rounded-[2px] text-[16px] font-black"
            >
              {buyAtFullLife
                ? "Already at full life"
                : buyPreview.capped && !buyPreview.refused
                  ? `Buy ${buyPreview.pointsAdded} points for ${money(buyPreview.usdSpent)}`
                  : `Buy ${buyUsd * POINTS_PER_USD} points for ${money(buyUsd)}`}
            </button>
            <p className="mt-1.5 text-center text-[12px] text-[#5a4632]">
              Demo — no real money moves. This button spends pretend dollars only.
            </p>
          </div>
        ) : (
          <div className="mt-3">
            <p className="text-[13px] font-bold">How many points?</p>
            <div className="mt-2 flex gap-2">
              {CASH_AMOUNTS.map((pts) => (
                <button
                  key={pts}
                  type="button"
                  onClick={() => {
                    setCashQuick(pts);
                    setCashCustom("");
                    setLastAction(null);
                  }}
                  aria-pressed={cashCustom.trim() === "" && cashQuick === pts}
                  className={`coin flex h-[52px] min-w-[52px] flex-1 items-center justify-center rounded-full ${
                    cashCustom.trim() === "" && cashQuick === pts ? "coin-on" : ""
                  }`}
                >
                  <span className="num text-[16px] font-black leading-none">{pts}</span>
                </button>
              ))}
            </div>
            <label className="mt-2 block text-[13px] font-bold" htmlFor="cash-custom">
              Or type points:
            </label>
            <input
              id="cash-custom"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={cashCustom}
              placeholder="e.g. 250"
              onChange={(e) => {
                setCashCustom(e.target.value);
                setLastAction(null);
              }}
              className="num mt-1 h-[48px] w-full rounded-[2px] border-2 border-[#1A1712] bg-[#F2EAD8] px-3 text-[16px] font-bold text-[#1A1712]"
            />

            <div className="mt-3 rounded-[2px] border-2 border-[#1A1712] bg-[#F2EAD8] px-3 py-2">
              {!cashValid ? (
                <p className="text-[14px] font-bold">
                  Enter whole points above 0 to cash out.
                </p>
              ) : cashPreview?.refused ? (
                <p className="text-[14px] font-bold text-[#C73E2C]">
                  {cashPreview.refused.includes("less than 10 life")
                    ? "You need at least 10 life left to keep fighting."
                    : cashPreview.refused}
                </p>
              ) : cashPreview ? (
                <p className="num text-[14px] leading-snug">
                  {cashPoints} points → {money(cashPreview.usdGained)}. Life after:{" "}
                  {life - cashPoints} (10 minimum).
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={confirmCashOut}
              disabled={cashBlocked}
              className="brush-btn mt-3 flex min-h-[56px] w-full items-center justify-center rounded-[2px] text-[16px] font-black"
            >
              {cashValid && cashPreview && !cashPreview.refused
                ? `Cash out ${cashPoints} points for ${money(cashPreview.usdGained)}`
                : "Cash out"}
            </button>
            <p className="mt-1.5 text-center text-[12px] text-[#5a4632]">
              Demo — no real money moves. This button pays pretend dollars only.
            </p>
          </div>
        )}

        {lastAction && (
          <p role="status" className="mt-3 rounded-[2px] border-2 border-[#C9A227] bg-[#F2EAD8] px-3 py-2 text-[14px] font-bold">
            {lastAction}
          </p>
        )}

        {game.economy.log.length > 0 && (
          <div className="mt-3">
            <p className="text-[12px] font-black tracking-wider text-[#5a4632]">
              RECENT DEMO MOVES
            </p>
            <ul className="mt-1 space-y-1">
              {game.economy.log.map((e, i) => (
                <li key={`${e.at}-${i}`} className="num text-[13px]">
                  {e.kind === "buy"
                    ? `Bought ${e.points} points for ${money(e.usd)}`
                    : `Cashed out ${e.points} points for ${money(e.usd)}`}
                  {" · "}
                  {new Date(e.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
