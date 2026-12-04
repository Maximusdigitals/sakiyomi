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
   menu.tsx owned Economy.
   Phase 7 (4 Dec 2026): smaller and deeper. Menu elements shrank
   (seals, title, cards, spacing) for a minimal feel; cards use the
   deeper menuCard surface and the painted valley reads through a
   lighter scrim, so the menu is ink and mountains, not blank paper.
   Movement left the menu: it lives in SettingsSheet now, behind the
   gear icon. Your record is untouched. */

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
  useReducedMotionPref,
} from "../../lib/motion";
import { color, type as typeScale } from "../../lib/design-tokens";
import { ClockIcon, CoinsIcon, HistoryIcon, PauseIcon, PlayIcon, StrikeHighIcon, StrikeLowIcon, SwordIcon } from "./icons";
import ModernButton from "./ModernButton";
import ModernEconomy from "./ModernEconomy";
import SettingsSheet, { GearIcon } from "./SettingsSheet";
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
    text: "You think SOL is going up.",
  },
  {
    icon: StrikeLowIcon,
    kanji: "斬下",
    name: "Short",
    text: "You think SOL is going down.",
  },
] as const;

export default function ModernMenu({ game, onPlay, onOpenHistory, pfpSrc = "void-pfp.jpg" }: ModernMenuProps) {
  const [economyTab, setEconomyTab] = useState<"buy" | "cashout" | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pfpOk, setPfpOk] = useState(true);
  const reduced = useReducedMotionPref();
  const sealIdle = idleProps("breathe", reduced);

  const biggestHit =
    game.history.length === 0
      ? null
      : Math.max(0, ...game.history.map((h) => h.pointsChange));

  /* Your record keeps its own spacing (Phase 7: untouched). Every other
     section uses the tighter menu spacing. */
  const sectionStyle = { marginTop: 24 } as const;
  const menuSectionStyle = { marginTop: 18 } as const;

  return (
    <MotionConfig {...motionConfigProps}>
      <motion.div
        variants={resolveVariants(screenVariants, screenVariantsReduced, reduced)}
        initial="hidden"
        animate="visible"
        style={{
          position: "relative",
          minHeight: "100dvh",
          background: color.paper,
          color: color.ink,
          padding: "16px 14px 24px",
        }}
      >
        {/* Settings gear (Phase 7): the movement switch lives in the
            sheet this opens. Small, top right, out of the way. */}
        <ModernButton
          variant="icon"
          icon={<GearIcon size={20} />}
          ariaLabel="Settings"
          onClick={() => setSettingsOpen(true)}
          style={{ position: "absolute", top: 10, right: 10, zIndex: 5 }}
        />

        {/* ---------- Title ---------- */}
        <header style={{ textAlign: "center" }}>
          <motion.div
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}
            animate={sealIdle.animate}
            transition={sealIdle.transition}
          >
            <span className="sk-seal" style={{ width: 46, height: 46, fontSize: 28 }}>
              先
            </span>
            <span className="sk-seal" style={{ width: 46, height: 46, fontSize: 28 }}>
              読
            </span>
          </motion.div>
          <h1
            style={{
              marginTop: 10,
              fontSize: 24,
              lineHeight: 1.1,
              letterSpacing: "-0.015em",
              fontWeight: 800,
            }}
          >
            SAKIYOMI PERPS
          </h1>
          <p
            style={{
              marginTop: 6,
              fontSize: 12,
              letterSpacing: "0.14em",
              color: color.inkSecondary,
            }}
          >
            read the market, strike first
          </p>
          <p
            style={{
              margin: "6px auto 0",
              maxWidth: 280,
              fontSize: 14,
              lineHeight: 1.4,
            }}
          >
            A 10-second prediction duel. Read SOL, pick your move, and strike
            before the other samurai does.
          </p>
          <p
            style={{
              marginTop: 4,
              fontSize: 11,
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
              margin: "10px auto 0",
              width: 40,
              height: 2,
              borderRadius: 2,
              background: color.gold,
            }}
          />
        </header>

        {/* ---------- Live ticker ---------- */}
        <section aria-label="Live SOL price" style={{ marginTop: 14 }}>
          <div
            className="sk-card"
            style={{
              padding: "8px 10px",
              background: color.menuCard,
              textAlign: "center",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <ClockIcon size={16} />
            <p style={{ fontSize: 14, fontWeight: 700 }}>
              <PriceTicker game={game} />
            </p>
          </div>
          {game.price.demo && (
            <p
              style={{
                marginTop: 6,
                textAlign: "center",
                fontSize: 11,
                fontWeight: 700,
                color: color.vermillion,
              }}
            >
              Demo data. Sample prices, not live
            </p>
          )}
        </section>

        {/* ---------- Play ---------- */}
        <div style={{ marginTop: 12 }}>
          <ModernButton
            variant="primary"
            size="lg"
            onClick={onPlay}
            ariaLabel={game.running ? "Return to the duel" : "Fight. Enter the duel"}
            style={{ width: "100%", minHeight: 56, flexDirection: "column", gap: 2, borderRadius: 20 }}
          >
            <span style={{ fontSize: 20, fontWeight: 800, lineHeight: 1 }}>斬</span>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: "0.2em",
              }}
            >
              {game.running ? <PlayIcon size={18} /> : <SwordIcon size={18} />}
              {game.running ? "RETURN TO THE DUEL" : "FIGHT!"}
            </span>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", opacity: 0.85 }}>
              {game.running
                ? game.paused
                  ? "paused. Pick up where you left off"
                  : "your duel is still running"
                : "enter the duel"}
            </span>
          </ModernButton>
          {game.running && game.paused && (
            <div
              style={{
                marginTop: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <span className="sk-chip">
                <PauseIcon size={14} />
                Duel {game.duel} · Round {game.round} paused. Pick up where you left off
              </span>
            </div>
          )}
        </div>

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
              One bar, two lives. It shifts as damage lands.
            </p>
          </div>
        </section>

        {/* ---------- How to play ---------- */}
        <section aria-label="How to play" style={menuSectionStyle}>
          <h2 className="sk-eyebrow">How to play</h2>
          <div className="sk-card" style={{ marginTop: 8, padding: 12, background: color.menuCard }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {MOVE_ROWS.map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.name} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span
                      style={{
                        flexShrink: 0,
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: color.paperDeep,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: color.ink,
                      }}
                    >
                      <Icon size={18} />
                    </span>
                    <p style={{ fontSize: 14, lineHeight: 1.35 }}>
                      <span style={{ fontWeight: 800 }}>
                        {row.name} {row.kanji}.
                      </span>{" "}
                      {row.text}
                    </p>
                  </div>
                );
              })}
            </div>
            <div
              style={{
                marginTop: 12,
                paddingTop: 12,
                borderTop: `1px solid ${color.hairline}`,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                fontSize: 14,
                lineHeight: 1.35,
              }}
            >
              <p>One round lasts 10 seconds. Pick before the last 2 seconds. Then your move is locked in.</p>
              <p>
                <span style={{ fontWeight: 800 }}>Your life IS your points.</span>{" "}
                {DAMAGE_LINE} Drain his life to zero and you win the duel. +100 life, fresh opponent.
              </p>
              <p>{DRAW_LINE}</p>
              <p>Stake 10, 50 or 100. Never more than your life.</p>
              <p>Lose all your life and you start again at 1,000. You are never stuck, and you never pay.</p>
            </div>
          </div>
        </section>

        {/* ---------- Local leaderboard — your records only ---------- */}
        <section aria-label="Your records" style={menuSectionStyle}>
          <h2 className="sk-eyebrow">Your records</h2>
          <p style={{ marginTop: 4, fontSize: typeScale.caption.size, color: color.inkSecondary }}>
            Just you. No fake rivals, no made-up players.
          </p>
          <div className="sk-card" style={{ marginTop: 8, padding: "4px 12px" }}>
            {[
              { label: "Best streak", value: game.bestStreak > 0 ? `${game.bestStreak} wins in a row` : "0" },
              { label: "Duels won", value: String(game.duelsWon) },
              { label: "Biggest single hit", value: biggestHit !== null && biggestHit > 0 ? `−${biggestHit} to him` : "0" },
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
        <section aria-label="Points and money" style={menuSectionStyle}>
          <h2 className="sk-eyebrow">Points &amp; money · demo</h2>
          <div className="sk-card" style={{ marginTop: 8, padding: 12, background: color.menuCard }}>
            <p style={{ fontSize: 14, lineHeight: 1.35 }}>
              Mock wallet:{" "}
              <span className="sk-num" style={{ fontWeight: 800 }}>
                ${game.economy.walletUsd.toFixed(2)}
              </span>{" "}
              · $1 = 100 points, both ways.
            </p>
            <p style={{ marginTop: 4, fontSize: 11, lineHeight: 1.35, color: color.inkSecondary }}>
              A preview of how buying points and cashing out could work. Demo.
              No real money moves.
            </p>
            <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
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
        <section aria-label="About the maker" style={menuSectionStyle}>
          <h2 className="sk-eyebrow">Made by</h2>
          <div
            className="sk-card"
            style={{ marginTop: 8, padding: 10, background: color.menuCard, display: "flex", alignItems: "center", gap: 12 }}
          >
            {pfpOk ? (
              <img
                src={pfpSrc}
                alt="Maxwell's profile picture, Hyper character"
                width={44}
                height={44}
                onError={() => setPfpOk(false)}
                style={{
                  width: 44,
                  height: 44,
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
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                  borderRadius: 999,
                  background: color.paperDeep,
                  boxShadow: `0 0 0 1px ${color.hairlineGold}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  fontWeight: 800,
                  color: color.inkSecondary,
                }}
              >
                V
              </span>
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
              <p style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>@voidHL</p>
              <p style={{ fontSize: 12, lineHeight: 1.35, color: color.inkSecondary }}>
                Hyperliquid mind | Opinions are half satire
              </p>
              <p className="sk-num" style={{ marginTop: 2, fontSize: 11, color: color.inkSecondary }}>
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
                // 46px, not 44: the verifier measured 39.6px against a
                // 40px min-height, so 44 would risk landing just under
                // the 44px tap-target floor. Same look, just taller.
                minHeight: 46,
                padding: "0 12px",
                borderRadius: 999,
                background: color.vermillion,
                color: "#FDF6EC",
                fontSize: 13,
                fontWeight: 800,
                textDecoration: "none",
              }}
              {...(reduced ? {} : pressProps)}
            >
              Follow
            </motion.a>
          </div>
        </section>

        <footer style={{ marginTop: 18, textAlign: "center" }}>
          <p style={{ fontSize: 16, lineHeight: 1, color: color.vermillion }} aria-hidden="true">
            ⛩
          </p>
          <p
            style={{
              marginTop: 6,
              fontSize: 11,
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
        {settingsOpen && (
          <SettingsSheet onClose={() => setSettingsOpen(false)} />
        )}
      </motion.div>
    </MotionConfig>
  );
}
