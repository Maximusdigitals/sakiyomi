"use client";

/**
 * Sakiyomi Perps — the ONE life bar (Phase 6 Revised, Track B).
 *
 * INTERPRETATION CALL (flagged for the gate): one SHARED tug-of-war bar
 * for the whole duel — your life on one side, his on the other, the
 * balance shifting as damage lands. The two lives have different caps
 * (you 1,000, him 500), so the bar is built from NORMALIZED fractions:
 *   yourShare = (you/1000) / ((you/1000) + (him/500))
 * The gold (you) fill grows from the left, the Solana purple→green
 * (him) fill grows from the right, and the divider between them sits at
 * yourShare of the width. Both full = divider dead centre. You win
 * rounds → your side grows, his shrinks; the divider marching right
 * means you are winning. One glance, no two bars to compare.
 *
 * A plain-words lead line under the bar says who is ahead ("You lead" /
 * "He leads" / "Dead even") so the bar never needs interpreting.
 *
 * `tone="dark"` floats over the arena (paper text, translucent track);
 * `tone="light"` sits on paper (ink text, hairline track) for the menu.
 * No third move, no range — two moves only (SPEC §3).
 */

import { color } from "../../lib/design-tokens";

export const YOU_MAX = 1000;
export const OPPONENT_MAX = 500;

export function tugShare(playerLife: number, enemyLife: number): number {
  const p = Math.max(0, Math.min(1, playerLife / YOU_MAX));
  const e = Math.max(0, Math.min(1, enemyLife / OPPONENT_MAX));
  if (p + e <= 0) return 0.5;
  return p / (p + e);
}

export function leadWords(playerLife: number, enemyLife: number): string {
  const share = tugShare(playerLife, enemyLife);
  if (share > 0.505) return "You lead — keep striking";
  if (share < 0.495) return "He leads — strike back";
  return "Dead even — next strike decides it";
}

export default function TugOfWarBar({
  playerLife,
  enemyLife,
  tone = "dark",
}: {
  playerLife: number;
  enemyLife: number;
  tone?: "dark" | "light";
}) {
  const share = tugShare(playerLife, enemyLife);
  const sharePct = Math.max(0, Math.min(100, share * 100));
  const lead = leadWords(playerLife, enemyLife);
  const dark = tone === "dark";
  const mainText = dark ? color.paperSoft : color.ink;
  const subText = dark
    ? "rgba(247, 241, 227, 0.72)"
    : color.inkSecondary;

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: "0.06em",
            lineHeight: 1.2,
            color: mainText,
            whiteSpace: "nowrap",
          }}
        >
          YOU <span style={{ color: dark ? color.mint : color.mintDeep }}>· 侍</span>
        </span>
        <span
          className="sk-num"
          style={{
            fontSize: 11,
            fontWeight: 700,
            lineHeight: 1.2,
            color: mainText,
            whiteSpace: "nowrap",
          }}
        >
          {playerLife}{" "}
          <span style={{ color: subText }}>/ 1000</span>
        </span>
        <span
          aria-hidden="true"
          style={{ fontSize: 11, lineHeight: 1, color: color.vermillion }}
        >
          ⛩
        </span>
        <span
          className="sk-num"
          style={{
            fontSize: 11,
            fontWeight: 700,
            lineHeight: 1.2,
            color: mainText,
            whiteSpace: "nowrap",
          }}
        >
          {enemyLife}{" "}
          <span style={{ color: subText }}>/ 500</span>
        </span>
        <span
          style={{
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: "0.06em",
            lineHeight: 1.2,
            color: mainText,
            whiteSpace: "nowrap",
          }}
        >
          RONIN <span style={{ color: dark ? color.solGreen : "#0B8A4B" }}>· 浪人</span>
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={`Duel balance — your life ${playerLife} out of 1000, his life ${enemyLife} out of 500. ${lead}.`}
        aria-valuenow={Math.round(sharePct)}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{
          position: "relative",
          marginTop: 4,
          height: 10,
          width: "100%",
          overflow: "visible",
          borderRadius: 999,
          background: dark
            ? "rgba(247, 241, 227, 0.18)"
            : "rgba(26, 23, 18, 0.12)",
        }}
      >
        {/* Your side — gold, from the left. */}
        <div
          className="sk-tug-fill"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${sharePct}%`,
            borderRadius: "999px 0 0 999px",
            background: "linear-gradient(90deg, #D9B64A, #C9A227)",
          }}
        />
        {/* His side — Solana purple → green, from the right. */}
        <div
          className="sk-tug-fill"
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: `${100 - sharePct}%`,
            borderRadius: "0 999px 999px 0",
            background: "linear-gradient(90deg, #9945FF, #14F195)",
          }}
        />
        {/* The divider — a small paper diamond riding the balance point. */}
        <div
          className="sk-tug-fill"
          aria-hidden="true"
          style={{
            position: "absolute",
            left: `${sharePct}%`,
            top: "50%",
            width: 12,
            height: 12,
            transform: "translate(-50%, -50%) rotate(45deg)",
            borderRadius: 2,
            background: color.paperSoft,
            border: `1px solid ${color.hairlineGold}`,
            boxShadow: "0 1px 4px rgba(26, 23, 18, 0.35)",
          }}
        />
      </div>

      <p
        style={{
          marginTop: 4,
          textAlign: "center",
          fontSize: 11,
          fontWeight: 700,
          lineHeight: 1.2,
          color: subText,
        }}
      >
        {lead}
      </p>
    </div>
  );
}
