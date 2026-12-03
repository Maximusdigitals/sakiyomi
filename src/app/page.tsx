"use client";

/* Sakiyomi Perps — full build page (Phase 4B: modern UI + adaptive band).
   Screens: loading (once per page load) → menu (home) → duel.
   The duel hook (src/lib/duel.ts) is safe to mount while the menu shows:
   the price feed ticks, but no rounds run until startDuel().
   The painted scene owns the rAF loop; this page adds no other per-frame work.
   "Back to menu" mid-duel PAUSES the duel (actions.pauseDuel()): the
   round clock freezes and resumes where it left off on "RETURN TO THE
   DUEL" (actions.resumeDuel()). The price feed keeps ticking while
   paused, so the menu ticker stays live; no rounds resolve as no-move
   while you're on the menu. The menu says so in plain words.

   Phase 4B wiring (DESIGN-DIRECTION.md §5), one screen at a time:
   menu → ModernMenu (owns the economy sheet; Past rounds opens the
   history sheet mounted here), HUD → ModernHud, footer → the new
   ModernDuelControls (ModernPriceBlock + MoveButtons with the frozen
   adaptive Guard band + StakeChipsForGame + attribution line),
   result → ModernResultBanner (duel-won line + fresh-start note live
   inside it), loading → ModernLoading, history → HistorySheet.
   NOT mounted, deliberately: ModernPauseMenu (no pause trigger exists
   in the flow — pausing is "back to menu", and the paused state is
   ModernMenu's paused chip + RETURN TO THE DUEL) and ModernEndScreens
   (its duel-won + fresh-start renderings duplicate what
   ModernResultBanner already shows — mounting both would double them).
   The OLD components (hud.tsx, menu.tsx, economy.tsx, history.tsx,
   loading-screen.tsx, result-banner.tsx) stay in the tree until the
   verifier confirms — do not delete them yet. ModernMenu still imports
   PriceTicker from ../hud, so hud.tsx is live code either way.
   DuelScene is replaced by PaintedScene (Phase 5): the same exchange
   contract, painted ink-wash art instead of the Three.js arena. */

import { useCallback, useState } from "react";
import { useDuelGame } from "../lib/duel";
import PaintedScene from "../components/PaintedScene";
import ModernLoading from "../components/modern/ModernLoading";
import ModernMenu from "../components/modern/ModernMenu";
import ModernHud from "../components/modern/ModernHud";
import ModernDuelControls from "../components/modern/ModernDuelControls";
import ModernResultBanner from "../components/modern/ModernResultBanner";
import HistorySheet from "../components/modern/HistorySheet";

type Screen = "loading" | "menu" | "duel";

export default function Page() {
  const game = useDuelGame();
  const [screen, setScreen] = useState<Screen>("loading");
  const [historyOpen, setHistoryOpen] = useState(false);

  const onPlay = useCallback(() => {
    if (!game.running) {
      game.actions.startDuel();
    } else if (game.paused) {
      game.actions.resumeDuel();
    }
    setScreen("duel");
  }, [game]);

  const onQuit = useCallback(() => {
    game.actions.pauseDuel();
    setScreen("menu");
  }, [game]);

  // Stable identity: ModernLoading's timers must not restart on re-render.
  const onLoadingDone = useCallback(() => setScreen("menu"), []);

  if (screen === "loading") {
    return (
      <ModernLoading ready={game.mounted} onDone={onLoadingDone} />
    );
  }

  if (screen === "menu") {
    return (
      <main className="relative mx-auto h-dvh w-full max-w-[430px] overflow-y-auto bg-[#F2EAD8]">
        {/* Phase 5: painted valley behind the menu (fixed; the menu scrolls
            over it). The menu's own root is forced transparent by
            .painted-menu-content in modern.css — layout/copy untouched. */}
        <div className="painted-menu-backdrop" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="painted/menu-backdrop.jpg" alt="" draggable={false} />
          <div className="painted-menu-scrim" />
        </div>
        <div className="painted-menu-content">
          <ModernMenu
            game={game}
            onPlay={onPlay}
            onOpenHistory={() => setHistoryOpen(true)}
          />
        </div>
        {historyOpen && (
          <HistorySheet
            history={game.history}
            onClose={() => setHistoryOpen(false)}
          />
        )}
      </main>
    );
  }

  // Duel screen. The scene's phase type has no "idle" — the duel screen
  // only mounts once a duel is running, so idle maps to "open" (unreachable
  // in practice, kept for type safety).
  const scenePhase = game.phase === "idle" ? "open" : game.phase;
  const playerLifePct = Math.max(0, Math.min(100, (game.playerLife / 1000) * 100));
  const enemyLifePct = Math.max(0, Math.min(100, (game.enemyLife / 500) * 100));

  return (
    <main className="mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-[#1A1712]">
      <ModernHud
        game={game}
        onQuit={onQuit}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      {/* Arena — the painted scene fills this zone; banners overlay it.
          Phase 5: DuelScene (Three.js) is replaced by PaintedScene; the
          DuelScene.tsx file stays on disk, unused, for reference. */}
      <div className="relative min-h-0 flex-1">
        <PaintedScene
          exchange={game.exchange}
          phase={scenePhase}
          playerLifePct={playerLifePct}
          enemyLifePct={enemyLifePct}
          onExchangeDone={game.actions.onExchangeDone}
        />
        {game.price.demo && (
          <div className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-center px-4">
            <span className="seal-stamp rounded-[2px] px-2.5 py-1 text-[12px] font-black tracking-wide">
              Demo data — sample prices, not live
            </span>
          </div>
        )}
        <ModernResultBanner game={game} />
      </div>

      <ModernDuelControls game={game} />

      {historyOpen && (
        <HistorySheet
          history={game.history}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </main>
  );
}
