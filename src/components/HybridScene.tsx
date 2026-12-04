"use client";

/* Sakiyomi Perps — HYBRID duel scene (Phase 6).
   The middle ground Maxwell asked for: the low-poly Three.js fighters
   (DuelScene — they MOVE) dressed in the painterly look (the painted
   arena, ink-wash robes, ink-brush arcs — they looked RIGHT).

   Layers, back to front:
   1. Painted arena backdrop (public/painted/arena-backdrop.jpg, CSS) —
      the far layer. It is ALSO the 3D scene's cyclorama plane, so the
      canvas and the CSS agree; if WebGL fails, the arena still shows
      painted instead of black.
   2. DuelScene (Three.js, transparent canvas): low-poly samurai with
      canvas-painted ink-wash robes, the painted backdrop as their world,
      painted slash arcs as an SVG overlay, 36 falling petals + drifting
      mist in-scene.
   3. DOM sakura petals (12, CSS transform-only) + a drifting mist wash
      above the canvas — a second, independent motion layer, so petals
      fall even if the 3D loop ever stalls. Own `hybrid-*` classes:
      they are NOT in the old prefers-reduced-motion media-query block,
      and they only render when the IN-APP motion choice is fluid
      (useReducedMotionPref — default fluid; the OS setting never
      freezes this scene again).

   Same exchange contract as PaintedScene/DuelScene (exchange / phase /
   playerLifePct / enemyLifePct / onExchangeDone) — the page mounts this
   in place of PaintedScene with no other change. PaintedScene.tsx
   stays in the build, unused by the duel path, as the painterly layer's
   source (its pose art + arc paths live on inside the hybrid). */

import { useReducedMotionPref } from "../lib/motion";
import DuelScene, {
  type DuelPhase,
  type ExchangeEvent,
} from "./DuelScene";

export type { DuelPhase, ExchangeEvent };

export interface HybridSceneProps {
  exchange: ExchangeEvent | null;
  phase: DuelPhase;
  /** 0..100 */
  playerLifePct: number;
  /** 0..100 */
  enemyLifePct: number;
  onExchangeDone: () => void;
}

/** Deterministic DOM petal set: 12 petals across the arena. */
const PETALS = Array.from({ length: 12 }, (_, i) => ({
  left: (i * 41 + 7) % 100,
  dur: 7 + (i % 5) * 1.8,
  delay: -(i * 1.7),
  size: 7 + (i % 3) * 3,
  sway: (i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 9),
  rot: (i * 53) % 360,
}));

export default function HybridScene({
  exchange,
  phase,
  playerLifePct,
  enemyLifePct,
  onExchangeDone,
}: HybridSceneProps) {
  const reduced = useReducedMotionPref();

  return (
    <div
      data-testid="hybrid-arena"
      className="hybrid-arena absolute inset-0 overflow-hidden"
      role="img"
      aria-label="Ink-wash dueling arena with two samurai"
    >
      {/* 1 — painted arena behind everything (slow drift when fluid). */}
      <div
        className={`absolute inset-0 ${reduced ? "" : "hybrid-backdrop-drift"}`}
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="painted/arena-backdrop.jpg"
          alt=""
          draggable={false}
          className="h-full w-full object-cover"
          style={{ objectPosition: "50% 30%" }}
        />
      </div>

      {/* 2 — the 3D fighters (transparent canvas over the painting). */}
      <DuelScene
        exchange={exchange}
        phase={phase}
        playerLifePct={playerLifePct}
        enemyLifePct={enemyLifePct}
        onExchangeDone={onExchangeDone}
      />

      {/* 3 — DOM petals + mist (fluid only; reduced = static scene). */}
      {!reduced && (
        <>
          <div className="hybrid-mist" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            {PETALS.map((pt, i) => (
              <span
                key={i}
                data-petal={i}
                className="hybrid-petal"
                style={{
                  left: `${pt.left}%`,
                  width: pt.size,
                  height: pt.size * 0.75,
                  animationDuration: `${pt.dur}s`,
                  animationDelay: `${pt.delay}s`,
                  ["--sway" as string]: `${pt.sway}px`,
                  ["--rot" as string]: `${pt.rot}deg`,
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
