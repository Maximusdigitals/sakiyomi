"use client";

/* Sakiyomi Perps — modern menu / home (Phase 4, Wave 2).
   Same content as the phase-3 menu.tsx, rebuilt on the modern system:
   soft seals, iOS type scale, hairlines + soft shadows, 4pt grid, Motion
   press states (0.97) and screen entrance. Props mirror menu.tsx
   ({ game, onPlay }) so Phase B swaps it one-for-one in page.tsx.
   - onOpenHistory is optional: the Past rounds sheet (ModernHistory,
     a parallel worker's file) is not this worker's file. Pass it from
     Phase B once ModernHistory lands; until then the button still
     renders and does nothing — it is never a dead-looking control.
   - pfpSrc is optional (default "void-pfp.jpg", the same relative path
     menu.tsx uses, so it resolves under the /sakiyomi base path). The
     preview route passes "/void-pfp.jpg" because it mounts one level
     deeper. The menu never blocks on X: a failed pfp falls back to a
     plain initial disc, and the Follow link is a plain anchor.
   The economy sheet (ModernEconomy) is owned here, exactly like
   menu.tsx owned Economy. */

import { useState } from "react";
import { motion, MotionConfig } from "motion/react";
import type { DuelGame } from "../../lib/duel";
import {
  idleProps,
  motionConfigProps,
  pressProps,
  resolveVariants,
  screenVariants,
  screenVariantsReduced,
  useMotionPref,
  useReducedMotionPref,
} from "../../lib/motion";
import { color, type as typeScale } from "../../lib/design-tokens";
import { ClockIcon, CoinsIcon, HistoryIcon, PauseIcon, PlayIcon, StrikeHighIcon, StrikeLowIcon, SwordIcon } from "./icons";
import ModernButton from "./ModernButton";
import ModernEconomy from "./ModernEconomy";
import { DAMAGE_LINE, DRAW_LINE } from "./MoveButtons";
import { PriceTicker } from "../hud";
import TugOfWarBar from "./TugOfWarBar";

export interface ModernMenuProps {
  game: DuelGame;
  onPlay: () => void;
  /** Wired by Phase B to the ModernHistory sheet. Optional for now. */
  onOpenHistory?: () => void;
  /** Override the maker pfp path (preview only). Default "void-pfp.jpg". */
  pfpSrc?: string;
}

const MOVE_ROWS = [
  {
    icon: StrikeHighIcon,
    kanji: "斬上",
    name: "Long",
    text: "you think SOL is going up.",
  },
  {
    icon: StrikeLowIcon,
    kanji: "斬下",
    name: "Short",
    text: "you think SOL is going down.",
  },
] as const;

export default function ModernMenu({ game, onPlay, onOpenHistory, pfpSrc = "void-pfp.jpg" }: ModernMenuProps) {
  const [economyTab, setEconomyTab] = useState<"buy" | "cashout" | null>(null);
  const [pfpOk, setPfpOk] = useState(true);
  const reduced = useReducedMotionPref();
  const { motion: motionPref, setMotion } = useMotionPref();
  const sealIdle = idleProps("breathe", reduced);

  const biggestHit =
    game.history.length === 0
      ? null
      : Math.max(0, ...game.history.map((h) => h.pointsChange));

  const sectionStyle = { marginTop: 24 } as const;

  return (
    <MotionConfig {...motionConfigProps}>
      <motion.div
        variants={resolveVariants(screenVariants, screenVariantsReduced, reduced)}
        initial="hidden"
        animate="visible"
        style={{
          minHeight: "100dvh",
          background: color.paper,
          color: color.ink,
          padding: "20px 16px 32px",
        }}
      >
        {/* ---------- Title ---------- */}
        <header style={{ textAlign: "center" }}>
          <motion.div
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}
            animate={sealIdle.animate}
            transition={sealIdle.transition}
          >
            <span className="sk-seal" style={{ width: 56, height: 56, fontSize: 34 }}>
              先
            </span>
            <span className="sk-seal" style={{ width: 56, height: 56, fontSize: 34 }}>
              読
            </span>
          </motion.div>
          <h1
            style={{
              marginTop: 12,
              fontSize: typeScale.title.size,
              lineHeight: typeScale.title.lineHeight,
              letterSpacing: typeScale.title.tracking,
              fontWeight: typeScale.title.weight,
            }}
          >
            SAKIYOMI PERPS
          </h1>
          <p
            style={{
              marginTop: 8,
              fontSize: 14,
              letterSpacing: "0.16em",
              color: color.inkSecondary,
            }}
          >
            read the market, strike first
          </p>
          <p
            style={{
              margin: "8px auto 0",
              maxWidth: 300,
              fontSize: typeScale.subhead.size,
              lineHeight: typeScale.subhead.lineHeight,
            }}
          >
            A 30-second prediction duel. Read SOL, pick your move, and strike
            before the other samurai does.
          </p>
          <p
            style={{
              marginTop: 4,
              fontSize: typeScale.caption.size,
              letterSpacing: "0.1em",
              color: color.inkSecondary,
            }}
          >
            SOLANA PERPS &amp; PREDICTION MARKETS HACKATHON
          </p>
          {/* Phase 6 Revised (Track B): a thin gold rule under the title
              block — the menu's one fresh ornament, same structure. */}
          <div
            aria-hidden="true"
            style={{
              margin: "14px auto 0",
              width: 48,
              height: 2,
              borderRadius: 2,
              background: color.gold,
            }}
          />
        </header>

        {/* ---------- Live ticker ---------- */}
        <section aria-label="Live SOL price" style={{ marginTop: 20 }}>
          <div
            className="sk-card"
            style={{
              padding: "10px 12px",
              textAlign: "center",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <ClockIcon size={18} />
            <p style={{ fontSize: typeScale.subhead.size, fontWeight: 700 }}>
              <PriceTicker game={game} />
            </p>
          </div>
          {game.price.demo && (
            <p
              style={{
                marginTop: 6,
                textAlign: "center",
                fontSize: typeScale.caption.size,
                fontWeight: 700,
                color: color.vermillion,
              }}
            >
              Demo data — sample prices, not live
            </p>
          )}
        </section>

        {/* ---------- Play ---------- */}
        <div style={{ marginTop: 16 }}>
          <ModernButton
            variant="primary"
            size="lg"
            onClick={onPlay}
            ariaLabel={game.running ? "Return to the duel" : "Fight — enter the duel"}
            style={{ width: "100%", minHeight: 68, flexDirection: "column", gap: 2, borderRadius: 24 }}
          >
            <span style={{ fontSize: 24, fontWeight: 800, lineHeight: 1 }}>斬</span>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 19,
                fontWeight: 800,
                letterSpacing: "0.2em",
              }}
            >
              {game.running ? <PlayIcon size={18} /> : <SwordIcon size={18} />}
              {game.running ? "RETURN TO THE DUEL" : "FIGHT!"}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", opacity: 0.85 }}>
              {game.running
                ? game.paused
                  ? "paused — pick up where you left off"
                  : "your duel is still running"
                : "enter the duel"}
            </span>
          </ModernButton>
          {game.running && game.paused && (
            <div
              style={{
                marginTop: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <span className="sk-chip">
                <PauseIcon size={14} />
                Duel {game.duel} · Round {game.round} paused — pick up where you left off
              </span>
            </div>
          )}
        </div>

        {/* ---------- Movement — in-app motion switch (Phase 6) ----------
            Plain words, default On. This is the ONLY thing that can still
            the game: the phone's own Reduce Motion setting can no longer
            freeze it silently. The choice is saved on this phone. */}
        <section aria-label="Movement" style={sectionStyle}>
          <h2 className="sk-eyebrow">Movement</h2>
          <div className="sk-card" style={{ marginTop: 8, padding: 16 }}>
            <p style={{ fontSize: typeScale.subhead.size, lineHeight: 1.35 }}>
              On — the fight moves. Off — still images, no petals, no sway.
            </p>
            <div
              role="group"
              aria-label="Movement"
              style={{ marginTop: 12, display: "flex", gap: 8 }}
            >
              {(
                [
                  { value: "fluid", label: "On — the fight moves" },
                  { value: "reduced", label: "Off — still images" },
                ] as const
              ).map((opt) => {
                const selected = motionPref === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    data-testid={`motion-toggle-${opt.value}`}
                    aria-pressed={selected}
                    onClick={() => setMotion(opt.value)}
                    style={{
                      flex: 1,
                      minHeight: 48,
                      padding: "10px 8px",
                      borderRadius: 12,
                      border: selected
                        ? `2px solid ${color.vermillion}`
                        : `1px solid ${color.hairline}`,
                      background: selected ? color.vermillion : color.paperDeep,
                      color: selected ? "#FDF6EC" : color.ink,
                      fontSize: 14,
                      fontWeight: 800,
                      lineHeight: 1.25,
                      cursor: "pointer",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p
              style={{
                marginTop: 8,
                fontSize: typeScale.caption.size,
                lineHeight: 1.35,
                color: color.inkSecondary,
              }}
            >
              Your phone&apos;s own motion setting can&apos;t freeze the game —
              this switch is the only thing that stills it, and it stays how
              you left it.
            </p>
          </div>
        </section>

        {/* ---------- Your record ---------- */}
        <section aria-label="Your record" style={sectionStyle}>
          <h2 className="sk-eyebrow">Your record</h2>
          <div
            style={{
              marginTop: 8,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 8,
            }}
          >
            {[
              { value: game.playerLife, label: "Life / points" },
              { value: game.duelsWon, label: "Duels won" },
              { value: game.bestStreak, label: "Best streak" },
              { value: game.streak, label: "Streak now" },
            ].map((s) => (
              <div key={s.label} className="sk-stat">
                <span
                  className="sk-num"
                  style={{ fontSize: 19, fontWeight: 800, lineHeight: 1 }}
                >
                  {s.value}
                </span>
                <span
                  style={{
                    display: "block",
                    marginTop: 4,
                    fontSize: 10,
                    fontWeight: 700,
                    lineHeight: 1.2,
                    letterSpacing: "0.04em",
                    color: color.inkSecondary,
                  }}
                >
                  {s.label}
                </span>
              </div>
            ))}
          </div>
          {/* Phase 6 Revised (Track B): the duel at a glance — the same
              single tug-of-war bar the duel HUD shows, so the menu
              teaches the mechanic before the first round. */}
          <div className="sk-card" style={{ marginTop: 8, padding: "12px 14px 10px" }}>
            <TugOfWarBar
              playerLife={game.playerLife}
              enemyLife={game.enemyLife}
              tone="light"
            />
            <p style={{ marginTop: 6, fontSize: typeScale.caption.size, lineHeight: 1.35, color: color.inkSecondary, textAlign: "center" }}>
              One bar, two lives — it shifts as damage lands.
            </p>
          </div>
        </section>

        {/* ---------- How to play ---------- */}
        <section aria-label="How to play" style={sectionStyle}>
          <h2 className="sk-eyebrow">How to play</h2>
          <div className="sk-card" style={{ marginTop: 8, padding: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {MOVE_ROWS.map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.name} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span
                      style={{
                        flexShrink: 0,
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: color.paperDeep,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: color.ink,
                      }}
                    >
                      <Icon size={22} />
                    </span>
                    <p style={{ fontSize: typeScale.subhead.size, lineHeight: 1.35 }}>
                      <span style={{ fontWeight: 800 }}>
                        {row.name} {row.kanji}
                      </span>{" "}
                      — {row.text}
                    </p>
                  </div>
                );
              })}
            </div>
            <div
              style={{
                marginTop: 14,
                paddingTop: 14,
                borderTop: `1px solid ${color.hairline}`,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                fontSize: typeScale.subhead.size,
                lineHeight: 1.35,
              }}
            >
              <p>One round lasts 30 seconds. Pick before the last 5 — then your move is locked in.</p>
              <p>
                <span style={{ fontWeight: 800 }}>Your life IS your points.</span>{" "}
                {DAMAGE_LINE} Drain his life to zero and you win the duel —
                +100 life, fresh opponent.
              </p>
              <p>{DRAW_LINE}</p>
              <p>Lose all your life and you start again at 1,000. You are never stuck, and you never pay.</p>
            </div>
          </div>
        </section>

        {/* ---------- Local leaderboard — your records only ---------- */}
        <section aria-label="Your records" style={sectionStyle}>
          <h2 className="sk-eyebrow">Your records</h2>
          <p style={{ marginTop: 4, fontSize: typeScale.caption.size, color: color.inkSecondary }}>
            Just you — no fake rivals, no made-up players.
          </p>
          <div className="sk-card" style={{ marginTop: 8, padding: "4px 12px" }}>
            {[
              { label: "Best streak", value: game.bestStreak > 0 ? `${game.bestStreak} wins in a row` : "—" },
              { label: "Duels won", value: String(game.duelsWon) },
              { label: "Biggest single hit", value: biggestHit !== null && biggestHit > 0 ? `−${biggestHit} to him` : "—" },
              { label: "Fresh starts", value: String(game.resets) },
            ].map((row, i, arr) => (
              <div
                key={row.label}
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  padding: "10px 0",
                  borderTop: i === 0 ? "none" : `1px solid ${color.hairline}`,
                  fontSize: typeScale.subhead.size,
                }}
              >
                <span style={{ fontWeight: 700 }}>{row.label}</span>
                <span className="sk-num" style={{ fontWeight: 800 }}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 10 }}>
            <ModernButton
              variant="secondary"
              icon={<HistoryIcon size={18} />}
              onClick={onOpenHistory}
              disabled={!onOpenHistory}
              style={{ width: "100%" }}
            >
              Past rounds
            </ModernButton>
          </div>
        </section>

        {/* ---------- Points & money (demo) ---------- */}
        <section aria-label="Points and money" style={sectionStyle}>
          <h2 className="sk-eyebrow">Points &amp; money — demo</h2>
          <div className="sk-card" style={{ marginTop: 8, padding: 16 }}>
            <p style={{ fontSize: typeScale.subhead.size, lineHeight: 1.35 }}>
              Mock wallet:{" "}
              <span className="sk-num" style={{ fontWeight: 800 }}>
                ${game.economy.walletUsd.toFixed(2)}
              </span>{" "}
              · $1 = 100 points, both ways.
            </p>
            <p style={{ marginTop: 4, fontSize: typeScale.caption.size, lineHeight: 1.35, color: color.inkSecondary }}>
              A preview of how buying points and cashing out could work. Demo —
              no real money moves.
            </p>
            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <ModernButton
                variant="secondary"
                icon={<CoinsIcon size={18} />}
                onClick={() => setEconomyTab("buy")}
                style={{ flex: 1 }}
              >
                Buy points
              </ModernButton>
              <ModernButton
                variant="secondary"
                icon={<CoinsIcon size={18} />}
                onClick={() => setEconomyTab("cashout")}
                style={{ flex: 1 }}
              >
                Cash out
              </ModernButton>
            </div>
          </div>
        </section>

        {/* ---------- X card — Maxwell ---------- */}
        <section aria-label="About the maker" style={sectionStyle}>
          <h2 className="sk-eyebrow">Made by</h2>
          <div
            className="sk-card"
            style={{ marginTop: 8, padding: 12, display: "flex", alignItems: "center", gap: 12 }}
          >
            {pfpOk ? (
              <img
                src={pfpSrc}
                alt="Maxwell's profile picture — Hyper character"
                width={56}
                height={56}
                onError={() => setPfpOk(false)}
                style={{
                  width: 56,
                  height: 56,
                  flexShrink: 0,
                  borderRadius: 999,
                  objectFit: "cover",
                  boxShadow: `0 0 0 1px ${color.hairlineGold}`,
                }}
              />
            ) : (
              <span
                aria-hidden="true"
                style={{
                  width: 56,
                  height: 56,
                  flexShrink: 0,
                  borderRadius: 999,
                  background: color.paperDeep,
                  boxShadow: `0 0 0 1px ${color.hairlineGold}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 24,
                  fontWeight: 800,
                  color: color.inkSecondary,
                }}
              >
                V
              </span>
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
              <p style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2 }}>@voidHL</p>
              <p style={{ fontSize: 13, lineHeight: 1.35, color: color.inkSecondary }}>
                Hyperliquid mind | Opinions are half satire
              </p>
              <p className="sk-num" style={{ marginTop: 2, fontSize: 12, color: color.inkSecondary }}>
                ~3,367 followers · as of 2 Dec 2026
              </p>
            </div>
            <motion.a
              href="https://x.com/voidHL"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow @voidHL on X"
              style={{
                flexShrink: 0,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 44,
                padding: "0 14px",
                borderRadius: 999,
                background: color.vermillion,
                color: "#FDF6EC",
                fontSize: 14,
                fontWeight: 800,
                textDecoration: "none",
              }}
              {...(reduced ? {} : pressProps)}
            >
              Follow
            </motion.a>
          </div>
        </section>

        <footer style={{ marginTop: 24, textAlign: "center" }}>
          <p style={{ fontSize: 18, lineHeight: 1, color: color.vermillion }} aria-hidden="true">
            ⛩
          </p>
          <p
            style={{
              marginTop: 6,
              fontSize: typeScale.caption.size,
              lineHeight: 1.4,
              letterSpacing: "0.08em",
              color: color.inkSecondary,
            }}
          >
            SAKIYOMI PERPS · DEMO POINTS ONLY, NO REAL MONEY
            <br />
            Built for the Solana Perps &amp; Prediction Markets hackathon
          </p>
        </footer>

        {economyTab !== null && (
          <ModernEconomy
            game={game}
            initialTab={economyTab}
            onClose={() => setEconomyTab(null)}
          />
        )}
      </motion.div>
    </MotionConfig>
  );
}
