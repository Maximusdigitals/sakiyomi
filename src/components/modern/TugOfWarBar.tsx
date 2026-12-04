"use client";

/**
 * Sakiyomi Perps — the ONE life line (Phase 7, HUD minimalism).
 *
 * The bulky tug-of-war pill is gone. The duel balance is now a single
 * long thin line, almost no space: gold (you) from the left, Solana
 * purple to green (him) from the right, the split point riding the
 * NORMALIZED fractions, exactly as the pill did:
 *   yourShare = (you/1000) / ((you/1000) + (him/500))
 * Both full = split dead centre. You win rounds, your side grows and
 * the split marches right. One glance, no pill, no paragraph.
 *
 * Above the line, one tiny caption row carries the life numbers
 * ("YOU 842/1000" / "RONIN 310/500") so no game information is lost.
 * No lead line ("You lead" / "He leads") any more — the line shows it.
 *
 * `tone="dark"` floats bare over the arena (paper text, translucent
 * track, soft text shadow); `tone="light"` sits on paper (ink text,
 * hairline track) for the menu card. No third move, no range — two
 * moves only (SPEC §3).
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
  const dark = tone === "dark";
  const mainText = dark ? color.paperSoft : color.ink;
  const subText = dark
    ? "rgba(247, 241, 227, 0.72)"
    : color.inkSecondary;
  const track = dark
    ? "rgba(247, 241, 227, 0.18)"
    : "rgba(26, 23, 18, 0.12)";
  const shadow = dark ? "0 1px 3px rgba(26, 23, 18, 0.6)" : "none";

  return (
    <div>
      {/* Tiny caption row: the life numbers, nothing else. */}
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <span
          className="sk-num"
          style={{
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: "0.08em",
            lineHeight: 1.2,
            color: mainText,
            textShadow: shadow,
            whiteSpace: "nowrap",
          }}
        >
          YOU{" "}
          <span style={{ color: subText }}>
            {playerLife}/1000
          </span>
        </span>
        <span
          className="sk-num"
          style={{
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: "0.08em",
            lineHeight: 1.2,
            color: mainText,
            textShadow: shadow,
            whiteSpace: "nowrap",
          }}
        >
          RONIN{" "}
          <span style={{ color: subText }}>
            {enemyLife}/500
          </span>
        </span>
      </div>

      {/* The line: 3px tall, gold from the left, Solana purple to green
          from the right, split at yourShare. */}
      <div
        role="progressbar"
        aria-label={`Duel balance. Your life ${playerLife} out of 1000, his life ${enemyLife} out of 500.`}
        aria-valuenow={Math.round(sharePct)}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{
          position: "relative",
          marginTop: 3,
          height: 3,
          width: "100%",
          overflow: "visible",
          borderRadius: 999,
          background: track,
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
        {/* His side — Solana purple to green, from the right. */}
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
        {/* The split point — a small paper diamond riding the balance. */}
        <div
          className="sk-tug-fill"
          aria-hidden="true"
          style={{
            position: "absolute",
            left: `${sharePct}%`,
            top: "50%",
            width: 8,
            height: 8,
            transform: "translate(-50%, -50%) rotate(45deg)",
            borderRadius: 2,
            background: color.paperSoft,
            border: `1px solid ${color.hairlineGold}`,
            boxShadow: "0 1px 3px rgba(26, 23, 18, 0.35)",
          }}
        />
      </div>
    </div>
  );
}
