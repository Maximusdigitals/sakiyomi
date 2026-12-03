"use client";

/* Sakiyomi Perps — modern demo economy (Phase 4, Wave 2).
   Same rules as economy.tsx, mirrored exactly — nothing changed:
   $1 = 100 points both ways; mock wallet starts at $10; you are charged
   ONLY for the points actually received (buying $5 at life 800 adds 200
   points and spends $2, not $5); cash-out must leave at least 10 life.
   "Demo — no real money moves" stays on EVERY screen, now a vermillion
   pill (.sk-stamp) plus the plain sentence. No payment integration of
   any kind, anywhere — the wallet is pretend, nothing leaves the phone.
   Props mirror Economy ({ game, initialTab, onClose }) for a one-for-one
   Phase B swap. Sheet shell is ModernSheet; amount pickers are Motion
   buttons with pressProps (no CSS :active scale on top — their gold-ring
   picked state is a box-shadow, not a border). */

import { useState } from "react";
import { motion } from "motion/react";
import type { CSSProperties } from "react";
import type { DuelGame } from "../../lib/duel";
import { POINTS_PER_USD, applyBuy, applyCashOut } from "../../lib/points";
import { pressPropsChip, useReducedMotionPref } from "../../lib/motion";
import { color, type as typeScale } from "../../lib/design-tokens";
import ModernSheet from "./ModernSheet";
import ModernButton from "./ModernButton";

const BUY_AMOUNTS = [1, 5, 10];
const CASH_AMOUNTS = [100, 500, 1000];

function money(n: number): string {
  return `$${n.toFixed(2)}`;
}

export default function ModernEconomy({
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
  const reduced = useReducedMotionPref();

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

  // Amount picker: pill with a gold ring when picked (box-shadow, the
  // same values as .sk-amount / .sk-amount-on in modern.css), dimmed
  // when it can't be used. Press feedback is Motion only.
  const amountStyle = (picked: boolean, dimmed: boolean): CSSProperties => ({
    flex: 1,
    minHeight: 56,
    minWidth: 52,
    borderRadius: 999,
    border: `1px solid ${color.hairline}`,
    background: color.paperSoft,
    color: color.ink,
    fontSize: 17,
    fontWeight: 800,
    cursor: "pointer",
    userSelect: "none",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    ...(picked
      ? { borderColor: "transparent", boxShadow: `0 0 0 2px ${color.gold}, 0 6px 16px rgba(201, 162, 39, 0.25)` }
      : {}),
    ...(dimmed ? { opacity: 0.45 } : {}),
  });

  const tabStyle = (on: boolean): CSSProperties => ({
    flex: 1,
    minHeight: 44,
    borderRadius: 999,
    border: "none",
    background: on ? color.paperSoft : "transparent",
    color: color.ink,
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    userSelect: "none",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    ...(on ? { boxShadow: "0 1px 4px rgba(26, 23, 18, 0.15)" } : {}),
  });

  return (
    <ModernSheet
      title="Points & money"
      subtitle="Rate: $1 = 100 points, both ways."
      onClose={onClose}
      ariaLabel="Demo economy — no real money moves"
    >
      {/* Demo label — on EVERY buy/cash-out screen */}
      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
        <span className="sk-stamp">Demo — no real money moves</span>
        <p style={{ fontSize: typeScale.caption.size, lineHeight: 1.35, color: color.inkSecondary }}>
          Concept preview. The wallet is pretend — no payment, no real money,
          nothing leaves your phone.
        </p>
      </div>

      {/* Balances */}
      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div className="sk-stat" style={{ textAlign: "left", padding: "10px 12px" }}>
          <p className="sk-eyebrow" style={{ fontSize: 11 }}>Your life</p>
          <p className="sk-num" style={{ marginTop: 2, fontSize: 20, fontWeight: 800, lineHeight: 1.2 }}>
            {life} points
          </p>
        </div>
        <div className="sk-stat" style={{ textAlign: "left", padding: "10px 12px" }}>
          <p className="sk-eyebrow" style={{ fontSize: 11 }}>Mock wallet</p>
          <p className="sk-num" style={{ marginTop: 2, fontSize: 20, fontWeight: 800, lineHeight: 1.2 }}>
            {money(wallet)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="sk-tabs" style={{ marginTop: 12 }} role="tablist" aria-label="Buy or cash out">
        <motion.button
          type="button"
          role="tab"
          aria-selected={tab === "buy"}
          onClick={() => {
            setTab("buy");
            setLastAction(null);
          }}
          style={tabStyle(tab === "buy")}
          {...(reduced ? {} : pressPropsChip)}
        >
          Buy points
        </motion.button>
        <motion.button
          type="button"
          role="tab"
          aria-selected={tab === "cashout"}
          onClick={() => {
            setTab("cashout");
            setLastAction(null);
          }}
          style={tabStyle(tab === "cashout")}
          {...(reduced ? {} : pressPropsChip)}
        >
          Cash out
        </motion.button>
      </div>

      {tab === "buy" ? (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontSize: 13, fontWeight: 700 }}>How much (mock dollars)?</p>
          <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
            {BUY_AMOUNTS.map((usd) => (
              <motion.button
                key={usd}
                type="button"
                onClick={() => {
                  setBuyUsd(usd);
                  setLastAction(null);
                }}
                aria-pressed={buyUsd === usd}
                style={amountStyle(buyUsd === usd, buyAtFullLife)}
                {...(reduced ? {} : pressPropsChip)}
              >
                <span className="sk-num" style={{ fontSize: 17, fontWeight: 800, lineHeight: 1 }}>
                  ${usd}
                </span>
              </motion.button>
            ))}
          </div>

          <div className="sk-card" style={{ marginTop: 12, padding: "10px 12px" }}>
            {buyAtFullLife ? (
              <p style={{ fontSize: 14, fontWeight: 700 }}>
                Already at full life — you can&apos;t buy more points right now.
              </p>
            ) : buyPreview.refused ? (
              <p style={{ fontSize: 14, fontWeight: 700, color: color.vermillion }}>
                {buyPreview.refused}
              </p>
            ) : buyPreview.capped ? (
              <p style={{ fontSize: 14, lineHeight: 1.35 }}>
                Life full at 1,000 — you only pay for the {buyPreview.pointsAdded}{" "}
                points you receive: {money(buyPreview.usdSpent)}.
              </p>
            ) : (
              <p className="sk-num" style={{ fontSize: 14, lineHeight: 1.35 }}>
                ${buyUsd}.00 → {buyUsd * POINTS_PER_USD} points. Life after:{" "}
                {Math.min(1000, life + buyUsd * POINTS_PER_USD)}.
              </p>
            )}
          </div>

          <div style={{ marginTop: 12 }}>
            <ModernButton
              variant="primary"
              size="lg"
              onClick={confirmBuy}
              disabled={buyBlocked}
              style={{ width: "100%" }}
            >
              {buyAtFullLife
                ? "Already at full life"
                : buyPreview.capped && !buyPreview.refused
                  ? `Buy ${buyPreview.pointsAdded} points for ${money(buyPreview.usdSpent)}`
                  : `Buy ${buyUsd * POINTS_PER_USD} points for ${money(buyUsd)}`}
            </ModernButton>
          </div>
          <p style={{ marginTop: 6, textAlign: "center", fontSize: typeScale.caption.size, color: color.inkSecondary }}>
            Demo — no real money moves. This button spends pretend dollars only.
          </p>
        </div>
      ) : (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontSize: 13, fontWeight: 700 }}>How many points?</p>
          <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
            {CASH_AMOUNTS.map((pts) => (
              <motion.button
                key={pts}
                type="button"
                onClick={() => {
                  setCashQuick(pts);
                  setCashCustom("");
                  setLastAction(null);
                }}
                aria-pressed={cashCustom.trim() === "" && cashQuick === pts}
                style={amountStyle(cashCustom.trim() === "" && cashQuick === pts, false)}
                {...(reduced ? {} : pressPropsChip)}
              >
                <span className="sk-num" style={{ fontSize: 16, fontWeight: 800, lineHeight: 1 }}>
                  {pts}
                </span>
              </motion.button>
            ))}
          </div>
          <label
            htmlFor="cash-custom"
            style={{ display: "block", marginTop: 8, fontSize: 13, fontWeight: 700 }}
          >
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
            className="sk-input"
            style={{ marginTop: 4 }}
          />

          <div className="sk-card" style={{ marginTop: 12, padding: "10px 12px" }}>
            {!cashValid ? (
              <p style={{ fontSize: 14, fontWeight: 700 }}>
                Enter whole points above 0 to cash out.
              </p>
            ) : cashPreview?.refused ? (
              <p style={{ fontSize: 14, fontWeight: 700, color: color.vermillion }}>
                {cashPreview.refused.includes("less than 10 life")
                  ? "You need at least 10 life left to keep fighting."
                  : cashPreview.refused}
              </p>
            ) : cashPreview ? (
              <p className="sk-num" style={{ fontSize: 14, lineHeight: 1.35 }}>
                {cashPoints} points → {money(cashPreview.usdGained)}. Life after:{" "}
                {life - cashPoints} (10 minimum).
              </p>
            ) : null}
          </div>

          <div style={{ marginTop: 12 }}>
            <ModernButton
              variant="primary"
              size="lg"
              onClick={confirmCashOut}
              disabled={cashBlocked}
              style={{ width: "100%" }}
            >
              {cashValid && cashPreview && !cashPreview.refused
                ? `Cash out ${cashPoints} points for ${money(cashPreview.usdGained)}`
                : "Cash out"}
            </ModernButton>
          </div>
          <p style={{ marginTop: 6, textAlign: "center", fontSize: typeScale.caption.size, color: color.inkSecondary }}>
            Demo — no real money moves. This button pays pretend dollars only.
          </p>
        </div>
      )}

      {lastAction && (
        <p
          role="status"
          style={{
            marginTop: 12,
            padding: "10px 12px",
            borderRadius: 16,
            border: `1px solid ${color.hairlineGold}`,
            background: color.goldWash,
            fontSize: 14,
            fontWeight: 700,
            lineHeight: 1.35,
          }}
        >
          {lastAction}
        </p>
      )}

      {game.economy.log.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <p className="sk-eyebrow">Recent demo moves</p>
          <ul style={{ marginTop: 4, display: "flex", flexDirection: "column", gap: 4 }}>
            {game.economy.log.map((e, i) => (
              <li key={`${e.at}-${i}`} className="sk-num" style={{ fontSize: 13 }}>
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
    </ModernSheet>
  );
}
