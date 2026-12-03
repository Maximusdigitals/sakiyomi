/* Sakiyomi Perps — combat variants (DATA, not code).
   The animation system is data-driven: adding a new strike pattern later
   is adding one entry to VARIANTS, not new scene code. The scene
   (DuelScene.tsx) plays the picked variant parametrically via variantPose().
   Pure helpers (idle pose, spring, pose keyframes) live here too so the
   exact numbers the scene uses are unit-testable without a browser.

   Direction revision (Maxwell, 3 Dec 2026 ~11:47 WAT): clean actual Japan,
   white/black palette. Player: WHITE kimono, ink trim, gold accents only
   (the Hyperliquid-mint proposal is RETIRED). Opponent: Solana purple/green.
   Base first — scenery polish is post-gate. */

export type ExchangeOutcome = "win" | "lose" | "draw";

export type ArcType = "overhead" | "horizontal" | "diagonal" | "thrust" | "rising";
export type Footwork = "lunge" | "sidestep" | "spin" | "retreat" | "plant";
export type CameraMove = "push-in" | "shake" | "slow-mo" | "angle-shift" | "static";
export type EffectType = "trail" | "flash" | "particles" | "impact-frame" | "ring";

export interface CombatVariant {
  id: string;
  outcome: ExchangeOutcome;
  name: string;
  arc: ArcType;
  footwork: Footwork;
  camera: CameraMove;
  effect: EffectType;
  /** Slash-arc colour (sector + ribbon + burst), DISTINCT per variant so
      the arc reads differently in a still: WIN = ukiyo-e set (vermillion /
      gold / deep green / ink / indigo), LOSE = Solana set (purple / green /
      magenta / teal / amber), DRAW = mixed clash set. Phase-3 polish. */
  arcColor: number;
  /** Nominal wall-clock length of the exchange in ms (<= 3000). Slow-mo
      variants / critical wins stretch the internal clock a little past this. */
  durationMs: number;
}

/**
 * 15 variants — 5 per outcome. Within one outcome every pair of variants
 * differs in at least THREE of arc/footwork/camera/effect (the WIN and LOSE
 * sets are built as Latin squares: each column is a permutation, so any two
 * rows differ in all four fields; the DRAW set differs in >= 3).
 *
 * WIN  = the PLAYER attacks (correct call = critical: slow-mo + shake +
 *        brighter flash layered on top of the variant by the scene).
 * LOSE = the ENEMY attacks (same arc vocabulary from his side; the camera
 *        favours his motion; the player flinches + takes the knockback).
 * DRAW = no pick before lock: both step back, blades meet in a crossed
 *        clash, spark + ring, small shake, no flinch, no life change.
 */
export const VARIANTS: CombatVariant[] = [
  // ---- WIN (player attacks) — ukiyo-e arc colours, one distinct hue each ----
  { id: "win-overhead", outcome: "win", name: "Overhead Cut", arc: "overhead", footwork: "lunge", camera: "push-in", effect: "trail", arcColor: 0xc73e2c, durationMs: 1400 },
  { id: "win-horizontal", outcome: "win", name: "Horizontal Slash", arc: "horizontal", footwork: "sidestep", camera: "shake", effect: "flash", arcColor: 0xc9a227, durationMs: 1200 },
  { id: "win-diagonal", outcome: "win", name: "Diagonal Cut", arc: "diagonal", footwork: "spin", camera: "angle-shift", effect: "particles", arcColor: 0x1f7a5c, durationMs: 1600 },
  { id: "win-thrust", outcome: "win", name: "Thrust", arc: "thrust", footwork: "retreat", camera: "slow-mo", effect: "impact-frame", arcColor: 0x1a1712, durationMs: 1500 },
  { id: "win-rising", outcome: "win", name: "Rising Cut", arc: "rising", footwork: "plant", camera: "static", effect: "ring", arcColor: 0x2b4c9b, durationMs: 1500 },
  // ---- LOSE (enemy attacks) — Solana arc colours, one distinct hue each ----
  { id: "lose-overhead", outcome: "lose", name: "Ronin Overhead", arc: "overhead", footwork: "lunge", camera: "push-in", effect: "trail", arcColor: 0x9945ff, durationMs: 1400 },
  { id: "lose-horizontal", outcome: "lose", name: "Ronin Sweep", arc: "horizontal", footwork: "sidestep", camera: "shake", effect: "flash", arcColor: 0x14f195, durationMs: 1200 },
  { id: "lose-diagonal", outcome: "lose", name: "Ronin Diagonal", arc: "diagonal", footwork: "spin", camera: "angle-shift", effect: "particles", arcColor: 0xd946ef, durationMs: 1600 },
  { id: "lose-thrust", outcome: "lose", name: "Ronin Thrust", arc: "thrust", footwork: "retreat", camera: "slow-mo", effect: "impact-frame", arcColor: 0x0e7490, durationMs: 1500 },
  { id: "lose-rising", outcome: "lose", name: "Ronin Rising", arc: "rising", footwork: "plant", camera: "static", effect: "ring", arcColor: 0xf59e0b, durationMs: 1500 },
  // ---- DRAW (blades clash, nobody lands) — mixed clash colours ----
  { id: "draw-clash-overhead", outcome: "draw", name: "High Clash", arc: "overhead", footwork: "plant", camera: "shake", effect: "ring", arcColor: 0xc73e2c, durationMs: 1300 },
  { id: "draw-clash-horizontal", outcome: "draw", name: "Crossed Blades", arc: "horizontal", footwork: "retreat", camera: "static", effect: "particles", arcColor: 0xc9a227, durationMs: 1300 },
  { id: "draw-clash-diagonal", outcome: "draw", name: "Diagonal Bind", arc: "diagonal", footwork: "sidestep", camera: "angle-shift", effect: "flash", arcColor: 0x9945ff, durationMs: 1400 },
  { id: "draw-clash-thrust", outcome: "draw", name: "Tip to Tip", arc: "thrust", footwork: "plant", camera: "slow-mo", effect: "impact-frame", arcColor: 0x1a1712, durationMs: 1400 },
  { id: "draw-clash-rising", outcome: "draw", name: "Rising Bind", arc: "rising", footwork: "retreat", camera: "push-in", effect: "trail", arcColor: 0x14f195, durationMs: 1400 },
];

export function variantsFor(outcome: ExchangeOutcome): CombatVariant[] {
  return VARIANTS.filter((v) => v.outcome === outcome);
}

/** Random variant for an outcome, never the same one twice in a row. */
export function pickVariant(outcome: ExchangeOutcome, excludeId?: string): CombatVariant {
  const pool = variantsFor(outcome).filter((v) => v.id !== excludeId);
  const list = pool.length > 0 ? pool : variantsFor(outcome);
  return list[Math.floor(Math.random() * list.length)];
}

// ---------------------------------------------------------------------------
// Pure helpers — the scene calls these every frame; unit tests assert them.
// ---------------------------------------------------------------------------

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
export const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Idle breathing: torso vertical scale at time t (seconds). Must differ
    across the ~2.4s cycle — the live check samples two cycle points. */
export function idleTorsoScaleY(t: number, phase: number, amp: number): number {
  return 1 + 0.022 * Math.sin(t * 2.1 + phase) * amp;
}

/** Idle weight shift: lateral group offset at time t. */
export function idleSwayX(t: number, phase: number, amp: number): number {
  return 0.035 * Math.sin(t * 0.55 + phase) * amp;
}

/** Idle katana sway (pivot rotation.z) at time t. Ready pose is -0.55:
    the blade rests across the shoulder, not vertical like a pole. */
export function idleKatanaRotZ(t: number, phase: number, amp: number): number {
  return -0.55 + 0.06 * Math.sin(t * 1.7 + phase) * amp;
}

/** One damped-spring step (semi-implicit Euler). Used for knockback: the
    hit fighter is displaced and springs back to base. With k=120, c=16 a
    0.55-unit knock settles inside 0.02 within ~0.5s (see unit test). */
export function springStep(
  s: { x: number; v: number },
  target: number,
  k: number,
  c: number,
  dt: number,
): { x: number; v: number } {
  const a = -k * (s.x - target) - c * s.v;
  const v = s.v + a * dt;
  return { x: s.x + v * dt, v };
}

// ---------------------------------------------------------------------------
// Parametric variant pose — one function drives every exchange.
// p is normalised progress 0..1: windup [0, 0.28], slash [0.28, 0.55],
// recover [0.55, 1]. The hit lands at p = 0.5.
// ---------------------------------------------------------------------------

export interface VariantPose {
  katanaRotX: number;
  katanaRotZ: number;
  /** 0..1 forward-step factor (multiplied by the lunge distance). */
  lunge: number;
  torsoTwist: number;
  /** Lateral step (world units, attacker-local +X). */
  stepX: number;
  /** Retreat step (world units, away from the opponent). */
  stepBack: number;
  /** Extra group rotation.y (spin footwork). */
  spinY: number;
  /** 0..1 crouch (plant footwork). */
  crouch: number;
  /** 0..1 camera push-in factor. */
  camPush: number;
  /** Camera lateral offset (world units). */
  camShiftX: number;
  /** Camera shake amplitude (world units, 0 when none). */
  shake: number;
  /** True while the exchange wants slow motion (time warp). */
  slowmo: boolean;
  /** Slash-arc sector opacity 0..1. */
  arcOpacity: number;
  /** Slash-arc sector rotation (orients the sector to the arc). */
  arcRot: number;
  /** Slash-arc sector scale. */
  arcScale: number;
}

const READY = { rotX: -0.5, rotZ: -0.55 };

/** Katana keyframes per arc type. Returns [rotX, rotZ] at progress p. */
function arcKatana(arc: ArcType, p: number): [number, number] {
  // windup keys, slash keys, then recover to READY
  const keys: Record<ArcType, { w: [number, number]; s: [number, number] }> = {
    overhead: { w: [-0.9, -1.7], s: [0.15, 1.5] },
    horizontal: { w: [-0.15, -1.9], s: [-0.1, 1.3] },
    diagonal: { w: [-0.95, -1.3], s: [0.45, 1.35] },
    thrust: { w: [-1.45, -0.1], s: [-1.55, 0.05] },
    rising: { w: [0.25, 1.3], s: [-0.7, -1.5] },
  };
  const k = keys[arc];
  if (p < 0.28) {
    const w = easeOut(p / 0.28);
    return [lerp(READY.rotX, k.w[0], w), lerp(READY.rotZ, k.w[1], w)];
  }
  if (p < 0.55) {
    const s = easeIn((p - 0.28) / 0.27);
    return [lerp(k.w[0], k.s[0], s), lerp(k.w[1], k.s[1], s)];
  }
  const r = easeOut((p - 0.55) / 0.45);
  return [lerp(k.s[0], READY.rotX, r), lerp(k.s[1], READY.rotZ, r)];
}

/** Arc orientation (radians). ALWAYS 0: the 2D brush paths in
    painted-poses.ts are already drawn in screen orientation (overhead is
    vertical, horizontal is horizontal). Rotating the 2D path by the 3D
    katana angle turned horizontal slashes vertical and diagonals
    near-vertical (fix 2026-12-03). DuelScene.tsx, the retired Three.js
    scene, also reads this field — it is not rendered. */
function arcRotation(_arc: ArcType): number {
  return 0;
}

export function variantPose(v: CombatVariant, p: number): VariantPose {
  const pc = clamp01(p);
  const [katanaRotX, katanaRotZ] = arcKatana(v.arc, pc);

  // --- footwork: lunge / step profile over the exchange ---
  let lunge = 0;
  let stepX = 0;
  let stepBack = 0;
  let spinY = 0;
  let crouch = 0;
  const slashP = clamp01((pc - 0.28) / 0.27); // 0..1 across the slash window
  const lungeCurve = // 0 at start, 1 at hit (p=0.5), back to 0 at end
    pc < 0.5 ? easeOut(pc / 0.5) : 1 - easeOut((pc - 0.5) / 0.5);
  switch (v.footwork) {
    case "lunge":
      lunge = lungeCurve;
      break;
    case "sidestep":
      stepX = 0.45 * Math.sin(Math.min(pc / 0.3, 1) * Math.PI) * (1 - clamp01((pc - 0.6) / 0.4));
      lunge = lungeCurve * 0.6;
      break;
    case "spin":
      spinY = Math.PI * 2 * easeInOut(clamp01((pc - 0.12) / 0.6));
      lunge = lungeCurve * 0.7;
      break;
    case "retreat":
      stepBack = pc < 0.3 ? easeOut(pc / 0.3) * 0.4 : 0.4 * (1 - easeOut((pc - 0.3) / 0.25));
      lunge = pc < 0.3 ? 0 : easeOut((pc - 0.3) / 0.25) * (1 - clamp01((pc - 0.55) / 0.45));
      break;
    case "plant":
      crouch = Math.sin(Math.min(pc / 0.5, 1) * Math.PI) * 0.18;
      lunge = lungeCurve * 0.35;
      break;
  }
  const torsoTwist =
    pc < 0.28
      ? -0.35 * Math.sin((pc / 0.28) * Math.PI * 0.5)
      : 0.3 * easeOut(clamp01((pc - 0.28) / 0.22)) * (1 - clamp01((pc - 0.55) / 0.45));

  // --- camera ---
  const camPush = v.camera === "push-in" ? Math.sin(clamp01(pc / 0.6) * Math.PI) : 0;
  const camShiftX = v.camera === "angle-shift" ? 0.55 * Math.sin(slashP * Math.PI) : 0;
  const shake = v.camera === "shake" ? (pc > 0.42 && pc < 0.8 ? 0.05 : 0) : 0;
  const slowmo = v.camera === "slow-mo";

  // --- effect: arc visibility peaks through the slash window ---
  const arcBase: Record<EffectType, number> = {
    trail: 0.95,
    flash: 0.7,
    particles: 0.6,
    "impact-frame": 0.9,
    ring: 0.6,
  };
  const arcOpacity =
    pc < 0.28 ? 0 : arcBase[v.effect] * Math.sin(clamp01((pc - 0.28) / 0.45) * Math.PI);
  const arcScale = 0.7 + 0.25 * slashP;

  return {
    katanaRotX,
    katanaRotZ,
    lunge,
    torsoTwist,
    stepX,
    stepBack,
    spinY,
    crouch,
    camPush,
    camShiftX,
    shake,
    slowmo,
    arcOpacity,
    arcRot: arcRotation(v.arc),
    arcScale,
  };
}

// ---------------------------------------------------------------------------
// DRAW — crossed-blade clash. Both fighters step back, blades meet at the
// centre point, sparks + ring, small shake. No flinch, no knockback, no
// life change. p is normalised progress 0..1, hit/clash at p = 0.5.
// ---------------------------------------------------------------------------

export interface ClashPose {
  /** Each fighter's retreat distance (world units). */
  stepBack: number;
  /** Katana rotation for the clash pose (both fighters mirror it). */
  katanaRotX: number;
  katanaRotZ: number;
  /** 0..1 spark/ring burst (peaks at the clash, p = 0.5). */
  burst: number;
  /** Small camera shake during the clash. */
  shake: number;
}

export function clashPose(p: number): ClashPose {
  const pc = clamp01(p);
  const stepBack =
    pc < 0.5 ? easeOut(pc / 0.5) * 0.3 : 0.3 * (1 - easeOut((pc - 0.5) / 0.5));
  let katanaRotX: number;
  let katanaRotZ: number;
  if (pc < 0.28) {
    const w = easeOut(pc / 0.28);
    katanaRotX = lerp(READY.rotX, -0.7, w);
    katanaRotZ = lerp(READY.rotZ, -0.95, w);
  } else if (pc < 0.55) {
    const s = easeIn((pc - 0.28) / 0.27);
    katanaRotX = lerp(-0.7, -0.55, s);
    katanaRotZ = lerp(-0.95, -0.85, s);
  } else {
    const r = easeOut((pc - 0.55) / 0.45);
    katanaRotX = lerp(-0.55, READY.rotX, r);
    katanaRotZ = lerp(-0.85, READY.rotZ, r);
  }
  const burst = Math.exp(-Math.pow((pc - 0.5) / 0.09, 2));
  const shake = pc > 0.45 && pc < 0.65 ? 0.03 : 0;
  return { stepBack, katanaRotX, katanaRotZ, burst, shake };
}
