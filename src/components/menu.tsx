"use client";

/* Sakiyomi Perps — menu / home (the game OPENS here, not in a duel).
   Clean, minimal, Japanese vibe: paper-white ground, ink text, vermillion
   + gold accents, kanji seals, one torii motif. Plain words, no jargon.
   The X card bakes in Maxwell's known data — the pfp is a LOCAL file
   (public/void-pfp.jpg); X images are never hotlinked (they 403/expire)
   and the menu never blocks on fetching X. */

import { useState } from "react";
import type { DuelGame } from "../lib/duel";
import Economy from "./economy";
import History from "./history";
import { PriceTicker } from "./hud";

export default function Menu({ game, onPlay }: { game: DuelGame; onPlay: () => void }) {
  const [economyTab, setEconomyTab] = useState<"buy" | "cashout" | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const biggestHit =
    game.history.length === 0
      ? null
      : Math.max(0, ...game.history.map((h) => h.pointsChange));

  const stat =
    "flex flex-col items-center rounded-[2px] border-2 border-[#1A1712] bg-[#F2EAD8] px-1 py-2";

  return (
    <div className="min-h-dvh bg-[#F2EAD8] px-4 pb-8 pt-5 text-[#1A1712]">
      {/* ---------- Title ---------- */}
      <header className="text-center">
        <div className="flex items-center justify-center gap-3">
          <span className="seal flex h-14 w-14 items-center justify-center rounded-[2px] text-[34px] font-black leading-none">
            先
          </span>
          <span className="seal flex h-14 w-14 items-center justify-center rounded-[2px] text-[34px] font-black leading-none">
            読
          </span>
        </div>
        <h1 className="mt-3 text-[30px] font-black leading-none tracking-[0.06em]">
          SAKIYOMI PERPS
        </h1>
        <p className="mt-2 text-[14px] tracking-[0.16em] text-[#5a4632]">
          read the market, strike first
        </p>
        <p className="mx-auto mt-2 max-w-[300px] text-[14px] leading-snug">
          A 30-second prediction duel. Read SOL, pick your move, and strike
          before the other samurai does.
        </p>
        <p className="mt-1 text-[12px] tracking-[0.1em] text-[#5a4632]">
          SOLANA PERPS &amp; PREDICTION MARKETS HACKATHON
        </p>
      </header>

      {/* ---------- Live ticker ---------- */}
      <section
        aria-label="Live SOL price"
        className="paper-panel mt-5 rounded-[2px] px-3 py-2.5 text-center"
      >
        <p className="text-[15px] font-bold">
          <PriceTicker game={game} />
        </p>
        {game.price.demo && (
          <p className="mt-0.5 text-[12px] font-bold text-[#C73E2C]">
            Demo data — sample prices, not live
          </p>
        )}
      </section>

      {/* ---------- Play ---------- */}
      <button
        type="button"
        onClick={onPlay}
        className="brush-btn mt-4 flex min-h-[68px] w-full flex-col items-center justify-center rounded-[2px]"
      >
        <span className="text-[24px] font-black leading-none text-[#96281b]">斬</span>
        <span className="mt-1 text-[19px] font-black tracking-[0.2em]">
          {game.running ? "RETURN TO THE DUEL" : "FIGHT!"}
        </span>
        <span className="text-[12px] font-bold tracking-[0.1em] text-[#5a4632]">
          {game.running
            ? game.paused
              ? "paused — pick up where you left off"
              : "your duel is still running"
            : "enter the duel"}
        </span>
      </button>
      {game.running && game.paused && (
        <p className="mt-2 text-center text-[13px] leading-snug text-[#5a4632]">
          Duel {game.duel} · Round {game.round} paused — pick up where you
          left off.
        </p>
      )}

      {/* ---------- Your record ---------- */}
      <section aria-label="Your record" className="mt-5">
        <h2 className="text-[13px] font-black tracking-[0.2em] text-[#5a4632]">
          YOUR RECORD
        </h2>
        <div className="mt-2 grid grid-cols-4 gap-2">
          <div className={stat}>
            <span className="num text-[19px] font-black leading-none">{game.playerLife}</span>
            <span className="mt-1 text-center text-[10px] font-bold leading-tight tracking-wider">
              LIFE / POINTS
            </span>
          </div>
          <div className={stat}>
            <span className="num text-[19px] font-black leading-none">{game.duelsWon}</span>
            <span className="mt-1 text-center text-[10px] font-bold leading-tight tracking-wider">
              DUELS WON
            </span>
          </div>
          <div className={stat}>
            <span className="num text-[19px] font-black leading-none">{game.bestStreak}</span>
            <span className="mt-1 text-center text-[10px] font-bold leading-tight tracking-wider">
              BEST STREAK
            </span>
          </div>
          <div className={stat}>
            <span className="num text-[19px] font-black leading-none">{game.streak}</span>
            <span className="mt-1 text-center text-[10px] font-bold leading-tight tracking-wider">
              STREAK NOW
            </span>
          </div>
        </div>
      </section>

      {/* ---------- How to play ---------- */}
      <section aria-label="How to play" className="mt-5">
        <h2 className="text-[13px] font-black tracking-[0.2em] text-[#5a4632]">
          HOW TO PLAY
        </h2>
        <div className="paper-panel mt-2 space-y-2.5 rounded-[2px] px-3 py-3 text-[14px] leading-snug">
          <p>
            <span className="font-black">Strike High 斬上</span> — you think SOL
            is going up.
          </p>
          <p>
            <span className="font-black">Guard 守</span> — you think SOL stays
            almost still, inside the round&rsquo;s Guard band. The band follows
            the market (usually about ±0.10–0.15%), so read it fresh every
            round — it&rsquo;s on the Guard button. Guard hits only half as hard.
          </p>
          <p>
            <span className="font-black">Strike Low 斬下</span> — you think SOL
            is going down.
          </p>
          <p>
            One round lasts 30 seconds. Pick before the last 5 — then your move
            is locked in.
          </p>
          <p>
            <span className="font-black">Your life IS your points.</span> A right
            call slashes him; a wrong call costs you your stake. Drain his life
            to zero and you win the duel — +100 life, fresh opponent.
          </p>
          <p>
            Lose all your life and you start again at 1,000. You are never
            stuck, and you never pay.
          </p>
        </div>
      </section>

      {/* ---------- Local leaderboard — your records only ---------- */}
      <section aria-label="Your records" className="mt-5">
        <h2 className="text-[13px] font-black tracking-[0.2em] text-[#5a4632]">
          YOUR RECORDS
        </h2>
        <p className="mt-0.5 text-[12px] text-[#5a4632]">
          Just you — no fake rivals, no made-up players.
        </p>
        <div className="paper-panel mt-2 divide-y-2 divide-[#1A1712]/10 rounded-[2px] px-3 py-1 text-[14px]">
          <div className="flex items-baseline justify-between py-1.5">
            <span className="font-bold">Best streak</span>
            <span className="num font-black">
              {game.bestStreak > 0 ? `${game.bestStreak} wins in a row` : "—"}
            </span>
          </div>
          <div className="flex items-baseline justify-between py-1.5">
            <span className="font-bold">Duels won</span>
            <span className="num font-black">{game.duelsWon}</span>
          </div>
          <div className="flex items-baseline justify-between py-1.5">
            <span className="font-bold">Biggest single hit</span>
            <span className="num font-black">
              {biggestHit !== null && biggestHit > 0 ? `−${biggestHit} to him` : "—"}
            </span>
          </div>
          <div className="flex items-baseline justify-between py-1.5">
            <span className="font-bold">Fresh starts</span>
            <span className="num font-black">{game.resets}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          className="brush-btn mt-2 flex min-h-[48px] w-full items-center justify-center rounded-[2px] text-[15px] font-black"
        >
          Past rounds
        </button>
      </section>

      {/* ---------- Points & money (demo) ---------- */}
      <section aria-label="Points and money" className="mt-5">
        <h2 className="text-[13px] font-black tracking-[0.2em] text-[#5a4632]">
          POINTS &amp; MONEY — DEMO
        </h2>
        <div className="paper-panel mt-2 rounded-[2px] px-3 py-3">
          <p className="text-[14px] leading-snug">
            Mock wallet:{" "}
            <span className="num font-black">${game.economy.walletUsd.toFixed(2)}</span>
            {" · "}$1 = 100 points, both ways.
          </p>
          <p className="mt-1 text-[12px] leading-snug text-[#5a4632]">
            A preview of how buying points and cashing out could work. Demo —
            no real money moves.
          </p>
          <div className="mt-2.5 flex gap-2">
            <button
              type="button"
              onClick={() => setEconomyTab("buy")}
              className="brush-btn flex min-h-[48px] flex-1 items-center justify-center rounded-[2px] text-[15px] font-black"
            >
              Buy points
            </button>
            <button
              type="button"
              onClick={() => setEconomyTab("cashout")}
              className="brush-btn flex min-h-[48px] flex-1 items-center justify-center rounded-[2px] text-[15px] font-black"
            >
              Cash out
            </button>
          </div>
        </div>
      </section>

      {/* ---------- X card — Maxwell ---------- */}
      <section aria-label="About the maker" className="mt-5">
        <h2 className="text-[13px] font-black tracking-[0.2em] text-[#5a4632]">
          MADE BY
        </h2>
        <div className="paper-panel mt-2 flex items-center gap-3 rounded-[2px] px-3 py-3">
          <img
            src="void-pfp.jpg"
            alt="Maxwell's profile picture — Hyper character"
            width={56}
            height={56}
            className="h-14 w-14 shrink-0 rounded-full border-2 border-[#1A1712] object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-black leading-tight">@voidHL</p>
            <p className="text-[13px] leading-snug text-[#5a4632]">
              Hyperliquid mind | Opinions are half satire
            </p>
            <p className="num mt-0.5 text-[12px] text-[#5a4632]">
              ~3,367 followers · as of 2 Dec 2026
            </p>
          </div>
          <a
            href="https://x.com/voidHL"
            target="_blank"
            rel="noopener noreferrer"
            className="brush-btn flex min-h-[44px] shrink-0 items-center justify-center rounded-[2px] px-3 text-[14px] font-black"
          >
            Follow
          </a>
        </div>
      </section>

      <footer className="mt-6 text-center">
        <p className="text-[18px] leading-none text-[#C73E2C]" aria-hidden="true">
          ⛩
        </p>
        <p className="mt-1.5 text-[12px] leading-snug tracking-[0.08em] text-[#5a4632]">
          SAKIYOMI PERPS · DEMO POINTS ONLY, NO REAL MONEY
          <br />
          Built for the Solana Perps &amp; Prediction Markets hackathon
        </p>
      </footer>

      {economyTab !== null && (
        <Economy game={game} initialTab={economyTab} onClose={() => setEconomyTab(null)} />
      )}
      {historyOpen && <History history={game.history} onClose={() => setHistoryOpen(false)} />}
    </div>
  );
}
