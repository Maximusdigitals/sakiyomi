"use client";

/* Sakiyomi Perps — full build page (Phase 6 Revised: two moves, Long / Short).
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
   ModernDuelControls (ModernPriceBlock + MoveButtons with the
   round-start price as the line to beat + StakeChipsForGame +
   attribution line),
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
   contract, painted ink-wash art instead of the Three.js arena.
   Phase 6: HybridScene replaces PaintedScene — the Three.js fighters
   return, dressed painterly (see HybridScene.tsx).
   Phase 6 REVISED (Track A, 2026-12-04 07:29 WAT): the duel scene is the
   FULLSCREEN background layer — it fills the whole screen edge to edge
   and the HUD / controls float on top of it (Track B owns the floating
   UI). Two moves only now (LONG / SHORT); the rules
   rewrite is a separate worker's job, not this file's. */

import { useCallback, useState } from "react";
import { useDuelGame } from "../lib/duel";
import HybridScene from "../components/HybridScene";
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

  // TRACK B — floating UI layout (Phase 6 revised). The scene is the
  // FULLSCREEN background layer (absolute inset-0, Track A owns that
  // mount block below — do not touch its scene props). The UI floats on
  // top of it in two absolute layers, both pointer-events-none wrappers
  // with pointer-events-auto inner so the scene shows through every
  // gap: the HUD chips pinned top, the controls pinned bottom. No flex
  // spacer, no stacked header/footer strips — nothing eats the scene.
  // During the result beat the bottom controls hide entirely (no input
  // is possible then anyway) so the result banner owns the bottom and
  // the fighters stay visible around it. The demo seal lives inside
  // the HUD chips now (ModernHud), not as a separate absolute badge.
  return (
    <main className="relative mx-auto h-dvh w-full max-w-[430px] overflow-hidden bg-[#1A1712]">
      {/* TRACK A — fullscreen scene mount (Phase 6 revised). The hybrid
          scene is the BACKGROUND layer: absolute inset-0, filling the
          whole screen edge to edge, and the HUD / controls float on top
          of it (absolute z-10 layers owned by Track B below). This mount
          block is the only thing Track A owns here — no HUD, panels,
          buttons or layout heights. PaintedScene.tsx stays on disk,
          unused by the duel path, as the painterly layer's source. */}
      <div className="absolute inset-0 z-0">
        <HybridScene
          exchange={game.exchange}
          phase={scenePhase}
          playerLifePct={playerLifePct}
          enemyLifePct={enemyLifePct}
          onExchangeDone={game.actions.onExchangeDone}
        />
        <ModernResultBanner game={game} />
      </div>

      {/* TRACK B — floating HUD chips, pinned top. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 px-2 pt-2">
        <div className="pointer-events-auto">
          <ModernHud
            game={game}
            onQuit={onQuit}
            onOpenHistory={() => setHistoryOpen(true)}
          />
        </div>
      </div>

      {/* TRACK B — floating controls, pinned bottom only. Hidden during
          the result beat so the banner owns the bottom. */}
      {game.phase !== "result" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-2 pb-2">
          <div className="pointer-events-auto">
            <ModernDuelControls game={game} />
          </div>
        </div>
      )}

      {historyOpen && (
        <HistorySheet
          history={game.history}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </main>
  );
}
