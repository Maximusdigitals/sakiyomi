"use client";

/* Sakiyomi Perps — painted duel scene (Phase 5).
   Replaces the low-poly Three.js DuelScene: the same game (same props,
   same exchange contract, same onExchangeDone) now plays on painted
   ink-wash art — arena backdrop + two composited fighters + ink-brush
   slash arcs. NO Three.js in this path (the package stays installed,
   just unused); no per-frame canvas redraws — motion is WAAPI /
   CSS transforms on composited layers only, so this scene is LIGHTER
   than the 3D one it replaces.

   COMPOSITION (390px arena, OTS view kept):
   - backdrop: painted arena, very slow Ken Burns drift (CSS, transform-only)
   - mist wash + falling sakura petals (DOM, transform-only, light)
   - opponent: smaller, mid-ground, feet on the enso ring (~62% height)
   - player: large, foreground bottom-centre, from behind, feet at the floor
   - fighters composite with mix-blend-mode: multiply + a soft radial mask,
     so their light parchment grounds melt into the arena floor. No seam.
   - Saki-yomi back-print: painted in CODE (crisp text, models garble kanji)
     as a white-ink vertical stack on the player's back, positioned per pose.

   COMBAT (data-driven, same as the 3D scene): the 15 variants in
   src/lib/combat-variants.ts drive this scene through the SAME pure
   helpers (pickVariant / variantPose / clashPose / springStep) — the
   3D numbers are mapped to 2D: lunge -> translate toward the enemy,
   stepX -> sidestep, spinY -> a twist flourish (a full 360deg spin of a
   painted figure would read as a cartwheel, so the spin maps to a
   +/-20deg twist at the spin's peak), crouch -> sink + squash,
   camPush/camShiftX -> backdrop scale/shift, shake -> stage shake,
   arcOpacity/arcScale -> the SVG ink arc. The arc paths are filled
   tapered brush shapes, already in screen orientation — the scene
   scales and fades them, NEVER rotates them. Arc colour is the
   variant's own arcColor, so every variant reads differently in a still.
   Pose images swap per outcome (strike / guard / recoil slots in
   src/lib/painted-poses.ts); a pose that was never generated falls back
   to the idle image BY DESIGN and the hit still reads via knockback +
   flinch + flash. Reduced motion: static pose swaps only — no arcs, no
   shake, no drift, no slow-mo (same contract as the Phase B pass). */

import { useEffect, useRef, useState } from "react";
import {
  pickVariant,
  variantPose,
  clashPose,
  springStep,
  type CombatVariant,
  type ExchangeOutcome,
} from "../lib/combat-variants";
import {
  PLAYER_POSES,
  OPPONENT_POSES,
  PLAYER_ASPECT,
  OPPONENT_ASPECT,
  ARENA_BACKDROP_SRC,
  arcBrushPaths,
  arcHex,
  type PlayerPose,
  type OpponentPose,
} from "../lib/painted-poses";
import { useReducedMotionPref } from "../lib/motion";

export type { ExchangeOutcome };
export interface ExchangeEvent {
  outcome: ExchangeOutcome;
  nonce: number;
}
export type DuelPhase = "open" | "locked" | "resolving" | "result";

export interface PaintedSceneProps {
  /** Set at result start; scene plays one variant, then calls onExchangeDone. */
  exchange: ExchangeEvent | null;
  phase: DuelPhase;
  /** 0..100 */
  playerLifePct: number;
  /** 0..100 */
  enemyLifePct: number;
  onExchangeDone: () => void;
}

/** Deterministic petal set: 10 petals, spread across the arena. */
const PETALS = Array.from({ length: 10 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  dur: 9 + (i % 5) * 2.4,
  delay: -(i * 1.9),
  size: 6 + (i % 3) * 2.5,
  sway: (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 8),
  rot: (i * 47) % 360,
}));

const BURST_N = 12;

export default function PaintedScene({
  exchange,
  phase,
  playerLifePct,
  enemyLifePct,
  onExchangeDone,
}: PaintedSceneProps) {
  const reduced = useReducedMotionPref();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const backdropWrapRef = useRef<HTMLDivElement>(null);
  const playerMoveRef = useRef<HTMLDivElement>(null);
  const oppMoveRef = useRef<HTMLDivElement>(null);
  const playerFlashRef = useRef<HTMLDivElement>(null);
  const oppFlashRef = useRef<HTMLDivElement>(null);
  const arcMainRef = useRef<SVGPathElement>(null);
  const arcDryRef = useRef<SVGPathElement>(null);
  const arcGlowRef = useRef<SVGPathElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);
  const burstDotsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const propsRef = useRef({ exchange, phase, onExchangeDone });
  propsRef.current = { exchange, phase, onExchangeDone };

  const [arenaW, setArenaW] = useState(390);
  const [arenaH, setArenaH] = useState(430);
  const [playerPose, setPlayerPose] = useState<PlayerPose>("idle");
  const [oppPose, setOppPose] = useState<OpponentPose>("idle");
  const [arcPaths, setArcPaths] = useState(() => arcBrushPaths("overhead", 390, 430));
  const [arcColor, setArcColor] = useState("#c73e2c");
  const [variantId, setVariantId] = useState<string>("");
  const [failedSrcs, setFailedSrcs] = useState<ReadonlySet<string>>(new Set());

  const playedNonceRef = useRef<number | null>(null);
  const lastVariantIdRef = useRef<string | undefined>(undefined);
  const animsRef = useRef<Animation[]>([]);

  // Measure the arena so fighter sizes + feet lines track the real layout.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const r = root.getBoundingClientRect();
      if (r.width > 0) setArenaW(r.width);
      if (r.height > 0) setArenaH(r.height);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  // Preload every pose + the backdrop so the first exchange never waits
  // on a download (all 8 files together are 758 KB / 740.1 KiB after the
  // 2026-12-03 melt re-prepare + v2 re-rolls; was 775 KB / 756.9 KiB).
  useEffect(() => {
    const srcs = [
      ARENA_BACKDROP_SRC,
      ...Object.values(PLAYER_POSES).map((p) => p.src),
      ...Object.values(OPPONENT_POSES).map((p) => p.src),
    ];
    for (const s of new Set(srcs)) {
      const im = new Image();
      im.src = s;
    }
  }, []);

  const playerDef = PLAYER_POSES[playerPose];
  const oppDef = OPPONENT_POSES[oppPose];
  const playerSrc = failedSrcs.has(playerDef.src)
    ? PLAYER_POSES.idle.src
    : playerDef.src;
  const oppSrc = failedSrcs.has(oppDef.src) ? OPPONENT_POSES.idle.src : oppDef.src;

  // Fighter geometry from the measured arena. The arena is short
  // (~230px at 390x844: HUD + price line + controls take the rest), so
  // the fighters are placed side-by-side, OTS style — player left of
  // centre, opponent right — NEVER both centred, or the player occludes
  // the opponent entirely (found in the first live screenshots).
  const PLAYER_X = 0.37; // player centre, fraction of arena width
  const OPP_X = 0.65; // opponent centre, fraction of arena width
  // Fix 2026-12-03: fighters were oversized (player 1.02x, opponent
  // 0.62x the arena height) — the player's head and feet were cropped by
  // the arena edges and the opponent's hat grazed the top, with no sky
  // reading. Shrunk so full bodies, visible feet and a strip of sky read.
  const playerH = Math.max(200, arenaH * 0.88);
  const playerW = playerH * PLAYER_ASPECT;
  const oppH = Math.max(140, arenaH * 0.55);
  const oppW = oppH * OPPONENT_ASPECT;
  // Feet lines: player at the arena floor, opponent on the enso ring.
  const playerBottom = 6 - (1 - playerDef.feetFrac) * playerH;
  const oppBottom = arenaH * 0.38 - (1 - oppDef.feetFrac) * oppH;
  const kanjiSize = Math.max(16, playerW * 0.1);

  const markFailed = (src: string) =>
    setFailedSrcs((prev) => {
      if (prev.has(src)) return prev;
      const next = new Set(prev);
      next.add(src);
      return next;
    });

  const trackAnim = (a: Animation | null) => {
    if (a) animsRef.current.push(a);
  };
  const cancelAnims = () => {
    for (const a of animsRef.current) {
      try {
        a.cancel();
      } catch {
        /* already finished */
      }
    }
    animsRef.current = [];
  };

  /** Impact point in arena px for a victim (player = low-left,
      opponent = high-right, clash = between them). */
  const impactPoint = (victim: "player" | "opponent" | "clash") => {
    if (victim === "player") return { x: arenaW * PLAYER_X, y: arenaH * 0.74 };
    if (victim === "opponent") return { x: arenaW * OPP_X, y: arenaH * 0.44 };
    return { x: arenaW * 0.51, y: arenaH * 0.58 };
  };

  const fireBurst = (x: number, y: number, color: string, seed: number) => {
    const box = burstRef.current;
    if (!box) return;
    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
    box.style.opacity = "1";
    burstDotsRef.current.forEach((dot, i) => {
      if (!dot) return;
      dot.style.background = color;
      const ang = ((i * 30 + seed * 47) * Math.PI) / 180;
      const dist = 42 + (i % 4) * 14;
      trackAnim(
        dot.animate(
          [
            { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
            {
              transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(0.2)`,
              opacity: 0,
            },
          ],
          { duration: 550, easing: "cubic-bezier(.2,.9,.3,1)", fill: "forwards" },
        ),
      );
    });
  };

  const fireRing = (x: number, y: number, color: string) => {
    const ring = ringRef.current;
    if (!ring) return;
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.borderColor = color;
    ring.style.opacity = "1";
    trackAnim(
      ring.animate(
        [
          { transform: "translate(-50%, -50%) scale(0.4)", opacity: 0.9 },
          { transform: "translate(-50%, -50%) scale(1.9)", opacity: 0 },
        ],
        { duration: 520, easing: "ease-out", fill: "forwards" },
      ),
    );
  };

  const fireFlash = (x: number, y: number) => {
    const f = flashRef.current;
    if (!f) return;
    f.style.left = `${x}px`;
    f.style.top = `${y}px`;
    trackAnim(
      f.animate([{ opacity: 0.75 }, { opacity: 0 }], {
        duration: 350,
        easing: "ease-out",
        fill: "forwards",
      }),
    );
  };

  const fireFrameFlash = () => {
    const f = frameRef.current;
    if (!f) return;
    trackAnim(
      f.animate([{ opacity: 0.22 }, { opacity: 0 }], {
        duration: 300,
        easing: "ease-out",
        fill: "forwards",
      }),
    );
  };

  const fireShake = (amp: number) => {
    const stage = stageRef.current;
    if (!stage || amp <= 0) return;
    trackAnim(
      stage.animate(
        [
          { transform: "translate(0, 0)" },
          { transform: `translate(${-amp}px, ${amp * 0.6}px)` },
          { transform: `translate(${amp}px, ${-amp * 0.5}px)` },
          { transform: `translate(${-amp * 0.6}px, ${-amp * 0.4}px)` },
          { transform: "translate(0, 0)" },
        ],
        { duration: 320, easing: "ease-out" },
      ),
    );
  };

  /** Set the ink-arc layers' opacity + scale. The brush paths are
      already in screen orientation — NO rotation is applied here (the
      old code rotated the 2D path by the 3D katana angle and turned
      horizontal slashes vertical). Filled tapered paths, so there is no
      stroke dash draw-on: the slash reads through the opacity ramp +
      scale that variantPose already drives. */
  const setArc = (opacity: number, scale: number) => {
    const cx = arenaW * 0.51;
    const cy = arenaH * 0.58;
    const tf = `translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`;
    for (const [ref, op] of [
      [arcMainRef, opacity],
      [arcGlowRef, opacity * 0.25],
      [arcDryRef, opacity * 0.35],
    ] as const) {
      const el = ref.current;
      if (!el) continue;
      el.style.opacity = String(Math.max(0, Math.min(1, op)));
      el.setAttribute("transform", tf);
    }
  };

  const clearArc = () => setArc(0, 1);

  const clearTransforms = () => {
    for (const ref of [playerMoveRef, oppMoveRef]) {
      if (ref.current) ref.current.style.transform = "";
    }
    if (backdropWrapRef.current) backdropWrapRef.current.style.transform = "";
    if (stageRef.current) stageRef.current.style.transform = "";
    for (const ref of [playerFlashRef, oppFlashRef]) {
      if (ref.current) ref.current.style.opacity = "0";
    }
    clearArc();
    // Fix 2026-12-03 (stale impact ring): fireRing sets the ring's INLINE
    // opacity to 1 and the WAAPI animation only holds it at 0 via
    // fill:forwards — cancelAnims() strips that fill, so the ring came
    // back as a static 120px circle in every later round. Never rely on
    // fill-forwards to hide anything: reset every fired effect explicitly.
    // Same risk for the burst dots (their animation ends at opacity 0;
    // cancelling it restores the default opacity 1).
    if (ringRef.current) ringRef.current.style.opacity = "0";
    if (burstRef.current) burstRef.current.style.opacity = "0";
    for (const dot of burstDotsRef.current) {
      if (dot) {
        dot.style.opacity = "0";
        dot.style.transform = "";
      }
    }
    if (flashRef.current) flashRef.current.style.opacity = "0";
    if (frameRef.current) frameRef.current.style.opacity = "0";
  };

  // ---------- REDUCED MOTION: static pose swaps only ----------
  useEffect(() => {
    if (!exchange || !reduced) return;
    if (playedNonceRef.current === exchange.nonce) return;
    playedNonceRef.current = exchange.nonce;
    const variant = pickVariant(exchange.outcome, lastVariantIdRef.current);
    lastVariantIdRef.current = variant.id;
    setVariantId(variant.id);
    setArcPaths(arcBrushPaths(variant.arc, arenaW, arenaH));
    setArcColor(arcHex(variant.arcColor));
    if (exchange.outcome === "win") {
      setPlayerPose("strike");
      setOppPose("recoil");
    } else if (exchange.outcome === "lose") {
      setPlayerPose("idle");
      setOppPose("strike");
    } else {
      setPlayerPose("guard");
      setOppPose("strike");
    }
    const t = setTimeout(() => {
      setPlayerPose("idle");
      setOppPose("idle");
      propsRef.current.onExchangeDone();
    }, 900);
    return () => {
      clearTimeout(t);
      if (playedNonceRef.current === exchange.nonce) playedNonceRef.current = null;
    };
  }, [exchange, reduced]);

  // ---------- FULL MOTION: rAF-driven exchange ----------
  useEffect(() => {
    if (!exchange || reduced) return;
    if (playedNonceRef.current === exchange.nonce) return;
    playedNonceRef.current = exchange.nonce;

    const ev = exchange;
    const variant: CombatVariant = pickVariant(ev.outcome, lastVariantIdRef.current);
    lastVariantIdRef.current = variant.id;
    setVariantId(variant.id);
    setArcPaths(arcBrushPaths(variant.arc, arenaW, arenaH));
    setArcColor(arcHex(variant.arcColor));
    const color = arcHex(variant.arcColor);
    const crit = ev.outcome === "win";

    // Pose swap at exchange start.
    if (ev.outcome === "win") {
      setPlayerPose("strike");
      setOppPose("recoil");
    } else if (ev.outcome === "lose") {
      setPlayerPose("idle"); // no player-recoil art: idle + flinch carries it
      setOppPose("strike");
    } else {
      setPlayerPose("guard");
      setOppPose("strike");
    }

    let cancelled = false;
    let raf = 0;
    let prog = 0;
    let hitDone = false;
    let burstDone = false;
    let done = false;
    let shakeAmp = 0;
    let last = performance.now();
    const knockP = { x: 0, v: 0 };
    const knockO = { x: 0, v: 0 };
    let flinchP = 0;
    let flinchO = 0;
    let flashP = 0;
    let flashO = 0;

    const applyHit = () => {
      const victim: "player" | "opponent" = variant.outcome === "win" ? "opponent" : "player";
      if (victim === "player") {
        knockP.x = crit ? 0.7 : 0.55;
        knockP.v = 0;
        flinchP = crit ? 0.38 : 0.3;
        flashP = 1;
      } else {
        knockO.x = crit ? 0.7 : 0.55;
        knockO.v = 0;
        flinchO = crit ? 0.38 : 0.3;
        flashO = 1;
      }
      if (crit || variant.camera === "shake") {
        shakeAmp = Math.max(shakeAmp, crit ? 0.09 : 0.05);
        fireShake(crit ? 5 : 3.5);
      }
      const pt = impactPoint(victim);
      const seed = variant.id.length;
      if (variant.effect === "particles") fireBurst(pt.x, pt.y, color, seed);
      if (variant.effect === "ring") fireRing(pt.x, pt.y, color);
      if (variant.effect === "flash" || crit) fireFlash(pt.x, pt.y);
      if (variant.effect === "impact-frame") fireFrameFlash();
    };

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // Slow-mo window: time runs at 0.35x through the hit (win crit, or
      // any slow-mo variant). Same rule as the 3D scene.
      let rate = 1;
      if (prog > 0.3 && prog < 0.55 && (crit || variant.camera === "slow-mo")) rate = 0.35;
      prog = Math.min(1, prog + (dt * rate) / (variant.durationMs / 1000));
      const p = prog;
      const t = now / 1000;

      const pEl = playerMoveRef.current;
      const oEl = oppMoveRef.current;
      const bw = backdropWrapRef.current;
      const stage = stageRef.current;

      if (variant.outcome === "draw") {
        // Both step back, blades meet at the centre: spark + ring.
        const cp = clashPose(p);
        if (pEl) {
          pEl.style.transform = `translate(0px, ${cp.stepBack * 34}px) rotate(${-1.5 * cp.stepBack * 3}deg)`;
        }
        if (oEl) {
          oEl.style.transform = `translate(0px, ${-cp.stepBack * 34}px) rotate(${1.5 * cp.stepBack * 3}deg)`;
        }
        clearArc();
        if (!burstDone && p >= 0.45) {
          burstDone = true;
          const pt = impactPoint("clash");
          fireBurst(pt.x, pt.y, color, variant.id.length);
          fireRing(pt.x, pt.y, color);
          shakeAmp = Math.max(shakeAmp, 0.03);
          fireShake(2.5);
        }
      } else {
        const pose = variantPose(variant, p);
        const attackerIsPlayer = variant.outcome === "win";
        const aEl = attackerIsPlayer ? pEl : oEl;
        const vEl = attackerIsPlayer ? oEl : pEl;
        // Attacker: lunge toward the enemy (player up, opponent down),
        // sidestep, crouch-sink, twist flourish for spin footwork.
        const dir = attackerIsPlayer ? -1 : 1;
        const ty = dir * pose.lunge * 52 - dir * pose.stepBack * 30 + pose.crouch * 90;
        const tx = pose.stepX * 34;
        const rot = pose.torsoTwist * 12 + Math.sin(pose.spinY / 2) * 20;
        const sy = 1 - pose.crouch * 0.5;
        if (aEl) {
          aEl.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scaleY(${sy.toFixed(3)})`;
        }
        // Victim: knockback spring + flinch + flash (decays every frame).
        const knock = attackerIsPlayer ? knockO : knockP;
        const kNext = springStep(knock, 0, 120, 16, dt);
        if (attackerIsPlayer) {
          knockO.x = kNext.x;
          knockO.v = kNext.v;
        } else {
          knockP.x = kNext.x;
          knockP.v = kNext.v;
        }
        if (attackerIsPlayer) flinchO = Math.max(0, flinchO - dt * 0.85);
        else flinchP = Math.max(0, flinchP - dt * 0.85);
        if (attackerIsPlayer) flashO = Math.max(0, flashO - dt * 1.4);
        else flashP = Math.max(0, flashP - dt * 1.4);
        const vdir = attackerIsPlayer ? -1 : 1; // knocked away from the attacker
        const vKnock = attackerIsPlayer ? knockO.x : knockP.x;
        const vFlinch = attackerIsPlayer ? flinchO : flinchP;
        const vFlash = attackerIsPlayer ? flashO : flashP;
        if (vEl) {
          vEl.style.transform = `translate(0px, ${(vdir * vKnock * 46).toFixed(1)}px) rotate(${(vdir * vFlinch * 10).toFixed(1)}deg)`;
        }
        const vFlashEl = attackerIsPlayer ? oppFlashRef.current : playerFlashRef.current;
        if (vFlashEl) vFlashEl.style.opacity = String(Math.min(0.85, vFlash));
        // Arc: variant's own colour, scaled per variant, drawn on
        // through the slash window. Never rotated (see setArc).
        setArc(pose.arcOpacity, pose.arcScale);
        // Camera: push-in / angle-shift on the backdrop wrapper.
        if (bw) {
          bw.style.transform = `scale(${(1 + pose.camPush * 0.05).toFixed(3)}) translateX(${(pose.camShiftX * 22).toFixed(1)}px)`;
        }
        if (pose.shake > 0) shakeAmp = Math.max(shakeAmp, pose.shake);
        if (!hitDone && p >= 0.5) {
          hitDone = true;
          applyHit();
        }
      }

      // Stage shake decay (fires from the variant + the hit).
      shakeAmp = Math.max(0, shakeAmp - dt * 0.22);
      if (stage) {
        stage.style.transform =
          shakeAmp > 0.004
            ? `translate(${(Math.sin(t * 97) * shakeAmp * 90).toFixed(1)}px, ${(Math.cos(t * 83) * shakeAmp * 60).toFixed(1)}px)`
            : "";
      }

      if (prog >= 1 && !done) {
        done = true;
        cancelAnims();
        clearTransforms();
        setPlayerPose("idle");
        setOppPose("idle");
        propsRef.current.onExchangeDone();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      cancelAnims();
      clearTransforms();
      if (playedNonceRef.current === ev.nonce) playedNonceRef.current = null;
    };
  }, [exchange, reduced]);

  const playerInjured = playerLifePct < 30;
  const oppInjured = enemyLifePct < 30;

  return (
    <div
      ref={rootRef}
      data-testid="painted-arena"
      data-player-pose={playerPose}
      data-opponent-pose={oppPose}
      data-variant={variantId}
      className="painted-arena absolute inset-0 overflow-hidden"
      role="img"
      aria-label="Painted ink-wash dueling arena"
    >
      <div ref={stageRef} className="absolute inset-0">
        {/* Backdrop: painted arena, slow Ken Burns drift (CSS). */}
        <div ref={backdropWrapRef} className="absolute inset-0 will-change-transform">
          <div className="painted-kenburns absolute -inset-[2%]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ARENA_BACKDROP_SRC}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-full w-full object-cover"
              style={{ objectPosition: "50% 42%" }}
            />
          </div>
        </div>

        {/* Mist wash drifting across the ring. */}
        <div className="painted-mist" aria-hidden="true" />

        {/* Falling sakura petals (DOM, transform-only). */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {PETALS.map((pt, i) => (
            <span
              key={i}
              data-petal={i}
              className="painted-petal"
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

        {/* Opponent — mid-ground, feet on the enso ring. */}
        <div
          className="absolute"
          style={{
            left: `${OPP_X * 100}%`,
            marginLeft: -oppW / 2,
            bottom: oppBottom,
            width: oppW,
            height: oppH,
          }}
        >
          <div
          ref={oppMoveRef}
          data-fighter="opponent"
          className="h-full w-full will-change-transform"
        >
            <div className={`painted-breathe relative h-full w-full ${oppInjured ? "painted-injured" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={oppSrc}
                alt="Ronin opponent in a purple and green kimono"
                draggable={false}
                onError={() => markFailed(oppDef.src)}
                className="painted-fighter-img h-full w-full"
                style={
                  oppDef.imgShiftX
                    ? { marginLeft: `${oppDef.imgShiftX * 100}%` }
                    : undefined
                }
              />
              <div
                ref={oppFlashRef}
                className="painted-hit-flash"
                style={{ opacity: 0 }}
                aria-hidden="true"
              />
              <div
                className="painted-ground-shadow"
                style={{ bottom: `${(1 - oppDef.feetFrac) * oppH - 6}px` }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Player — foreground bottom-centre, from behind. */}
        <div
          className="absolute z-10"
          style={{
            left: `${PLAYER_X * 100}%`,
            marginLeft: -playerW / 2,
            bottom: playerBottom,
            width: playerW,
            height: playerH,
          }}
        >
          <div
          ref={playerMoveRef}
          data-fighter="player"
          className="h-full w-full will-change-transform"
        >
            <div className={`painted-breathe relative h-full w-full ${playerInjured ? "painted-injured" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={playerSrc}
                alt="Your samurai, seen from behind in a black kimono"
                draggable={false}
                onError={() => markFailed(playerDef.src)}
                className="painted-fighter-img h-full w-full"
              />
              {/* Saki-yomi back-print, painted in code: crisp white ink on
                  the player's back, positioned per pose (see painted-poses). */}
              <div
                className="painted-kanji"
                style={{
                  left: `${(playerDef.kanjiX ?? 0.5) * 100}%`,
                  top: `${(playerDef.kanjiTop ?? 0.3) * 100}%`,
                  fontSize: kanjiSize,
                }}
                aria-hidden="true"
              >
                <span>先</span>
                <span>読</span>
                <span>み</span>
                <span className="painted-kanji-seal">印</span>
              </div>
              <div
                ref={playerFlashRef}
                className="painted-hit-flash"
                style={{ opacity: 0 }}
                aria-hidden="true"
              />
              <div
                className="painted-ground-shadow"
                style={{ bottom: `${(1 - playerDef.feetFrac) * playerH - 6}px` }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Ink-brush slash arcs (SVG, per-variant colour + shape).
            Filled tapered brush paths — main stroke, a blurred wide
            bleed underneath, and a narrow dry-brush offset. No strokes,
            no rotation: the paths are pre-oriented. */}
        <svg
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          viewBox={`0 0 ${arenaW} ${arenaH}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            ref={arcGlowRef}
            d={arcPaths.glow}
            fill={arcColor}
            style={{ opacity: 0, filter: "blur(7px)" }}
          />
          <path
            ref={arcDryRef}
            d={arcPaths.dry}
            fill={arcColor}
            style={{ opacity: 0 }}
          />
          <path
            ref={arcMainRef}
            d={arcPaths.main}
            fill={arcColor}
            style={{ opacity: 0 }}
          />
        </svg>

        {/* Impact ring + flash + particle burst (WAAPI, fired on the hit). */}
        <div ref={ringRef} className="painted-ring" style={{ opacity: 0 }} aria-hidden="true" />
        <div ref={flashRef} className="painted-flash" style={{ opacity: 0 }} aria-hidden="true" />
        <div ref={burstRef} className="pointer-events-none absolute z-20" aria-hidden="true">
          {Array.from({ length: BURST_N }, (_, i) => (
            <span
              key={i}
              ref={(el) => {
                burstDotsRef.current[i] = el;
              }}
              className="painted-burst-dot"
            />
          ))}
        </div>
        <div ref={frameRef} className="painted-frame-flash" style={{ opacity: 0 }} aria-hidden="true" />
      </div>
    </div>
  );
}
