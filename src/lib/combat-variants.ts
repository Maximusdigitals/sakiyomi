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
    across the ~2.4s cycle — the live check samples two cycle points.
    PHASE 6: amp 0.022 -> 0.03 — the idle must read at a glance on a
    phone within 1s of the duel opening, not just on a sampled diff. */
export function idleTorsoScaleY(t: number, phase: number, amp: number): number {
  return 1 + 0.03 * Math.sin(t * 2.1 + phase) * amp;
}

/** Idle weight shift: lateral group offset at time t.
    PHASE 6: 0.035 -> 0.05 — the sway must be visible, not just measurable. */
export function idleSwayX(t: number, phase: number, amp: number): number {
  return 0.05 * Math.sin(t * 0.55 + phase) * amp;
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

// ---------------------------------------------------------------------------
// PHASE 6 — fluid combat: the five-beat exchange.
// ---------------------------------------------------------------------------
// The old variantPose timeline (windup -> slash -> recover in ~1.2-1.6s)
// played too fast to read as a fight: the strike landed before the eye
// found the blade, and the defender never got a block up. Phase 6 plays
// every variant as a READABLE fight in five beats, inside RESULT_MS 6000:
//
//   charge   — attacker visibly raises the katana and HOLDS a beat (the
//              strike is telegraphed); defender settles into block-ready.
//   strike   — the fast slash itself: BIG lunge in, arc ramps up, camera
//              pushes. Slow-mo (0.5x) lives here for crits / slow-mo
//              variants only, so the wall-clock stretch is bounded.
//   defend   — the defender raises the blade HORIZONTAL across the body
//              (a real block pose) and the blades meet; arc fades.
//   struggle — blades LOCKED: both fighters strain, blades tremble, sparks
//              burst at the contact point, small camera shake. The hold
//              is what makes it a fight instead of a single swing.
//   resolve  — the block breaks: the victim flinches + takes knockback
//              (win/lose) or both step back from the bind (draw); the
//              attacker recovers to ready.
//
// Beat lengths vary per variant (arc sets the charge, footwork sets the
// struggle) so the 15 still feel different; every total is 3.25-4.1s of
// exchange time, and even with the strike-beat slow-mo the wall clock
// stays under ~4.7s — inside RESULT_MS 6000 with >1.3s of margin.
// variantPose / clashPose above are UNTOUCHED (PaintedScene + unit tests
// still use them); the hybrid scene drives exchangePose instead.

export type ExchangeBeatName = "charge" | "strike" | "defend" | "struggle" | "resolve";

export interface ExchangeBeats {
  chargeMs: number;
  strikeMs: number;
  defendMs: number;
  struggleMs: number;
  resolveMs: number;
  /** Exchange-time total (before any strike-beat slow-mo stretch). */
  totalMs: number;
  /** Exchange-time ms at which the hit lands (end of the struggle). */
  hitMs: number;
}

const CHARGE_MS: Record<ArcType, number> = {
  overhead: 1300,
  rising: 1200,
  diagonal: 1100,
  horizontal: 1000,
  thrust: 800,
};
const STRUGGLE_MS: Record<Footwork, number> = {
  plant: 1200,
  spin: 1100,
  lunge: 1000,
  sidestep: 950,
  retreat: 900,
};

export function variantBeats(v: CombatVariant): ExchangeBeats {
  const chargeMs = CHARGE_MS[v.arc];
  // Phase 8: strike 350-450ms (was 450-500); the 100ms saved goes to the
  // rebuilt recovery. Resolve 700-1000ms (was 600): break + zanshin hold
  // + return along the cut path. Totals 3350-4350ms, cap 4400ms; worst
  // wall with the strike-beat slow-mo stays under ~4.7s, inside
  // RESULT_MS 6000.
  // Thrust strike is 320ms, not 350: the spec's own thrust numbers
  // (800ms charge / 350ms strike) give a 2.29x wind-up ratio, below the
  // spec's 2.5x proof bar (section 14). A thrust is the fastest cut, so
  // the strike takes the cut instead of the charge. Ratio is now 2.5x.
  const strikeMs = v.arc === "thrust" ? 320 : v.arc === "overhead" ? 450 : 400;
  const defendMs = v.arc === "thrust" ? 500 : 600;
  const struggleMs = STRUGGLE_MS[v.footwork];
  const resolveMs = 800;
  const totalMs = chargeMs + strikeMs + defendMs + struggleMs + resolveMs;
  return {
    chargeMs,
    strikeMs,
    defendMs,
    struggleMs,
    resolveMs,
    totalMs,
    // Phase 8: the hit lands at the START of the resolve break (the
    // block breaks and the victim reacts here), which is the end of the
    // struggle — same numeric value as before, new meaning.
    hitMs: chargeMs + strikeMs + defendMs + struggleMs,
  };
}

/** Which beat `tMs` (exchange time) falls in, and progress within it. */
export function beatAt(
  v: CombatVariant,
  tMs: number,
): { beat: ExchangeBeatName; beatT: number; beatStartMs: number; beatEndMs: number } {
  const b = variantBeats(v);
  const t = Math.max(0, tMs);
  const bounds: [ExchangeBeatName, number][] = [
    ["charge", b.chargeMs],
    ["strike", b.strikeMs],
    ["defend", b.defendMs],
    ["struggle", b.struggleMs],
    ["resolve", b.resolveMs],
  ];
  let start = 0;
  for (const [beat, len] of bounds) {
    if (t < start + len || beat === "resolve") {
      return {
        beat,
        beatT: clamp01((t - start) / len),
        beatStartMs: start,
        beatEndMs: start + len,
      };
    }
    start += len;
  }
  return { beat: "resolve", beatT: 1, beatStartMs: start, beatEndMs: start + b.resolveMs };
}

/** Block-ready katana (defender, charge/strike beats): blade lifted to
    centre, point up, ready to come across. */
const BLOCK_READY: [number, number] = [-0.9, -0.95];
/** Block katana (defender, defend/struggle beats): blade held HORIZONTAL
    across the body — the block. Must read as "held the line", not a swing. */
const BLOCK_POSE: [number, number] = [-0.15, 1.35];

export interface ExchangePose extends VariantPose {
  beat: ExchangeBeatName;
  /** 0..1 progress within the current beat. */
  beatT: number;
  /** Exchange-time ms (input, clamped). */
  tMs: number;
  /** 0..1 charge-up intensity (1 once the blade is raised + held). */
  charge: number;
  /** 0..1 defender block pose (1 = blade fully across the body). */
  blockAmt: number;
  /** 0..1 blades-locked struggle (1 = full bind + tremble + sparks). */
  clashAmt: number;
  /** Defender's katana rotation during this beat. */
  blockKatanaRotX: number;
  blockKatanaRotZ: number;
  /** Exchange-time ms at which the hit lands. */
  hitAt: number;
  /** Exchange-time total for this variant. */
  totalMs: number;
  /** 0..1 tame compression (charge only). */
  tameAmt: number;
  /** 0..1 follow-through overshoot past the slash key (defend/resolve). */
  followThrough: number;
  /** 0..1 defender absorb (block gives ground on contact). */
  absorbAmt: number;
  /** 0..1 defender push-back (defend tail + struggle). */
  pushAmt: number;
  /** 0..1 victim forced stagger step (resolve break). */
  staggerStep: number;
  /** 0..1 fumikomi stamp at impact (strike end; group y dip + shadow). */
  stamp: number;
  /** Forward lean toward the opponent, torso.rotation.x (struggle bind). */
  leanX: number;
}

/** Charge sub-phases per arc (tame / raise / hold, ms). Wind-up : strike
    ratio stays ~2.5:1 to 4:1. The thrust has almost no raise: its tame
    is the whole wind-up. */
const CHARGE_PHASES: Record<ArcType, [number, number, number]> = {
  overhead: [300, 600, 400],
  rising: [300, 600, 300],
  diagonal: [300, 500, 300],
  horizontal: [300, 400, 300],
  thrust: [300, 200, 300],
};

/** Ground gained in the bind, by footwork: plant wins the push most, a
    retreating fighter least. */
const PUSH_GAIN: Record<Footwork, number> = {
  plant: 0.1,
  spin: 0.08,
  lunge: 0.07,
  sidestep: 0.06,
  retreat: 0.05,
};

export function exchangePose(v: CombatVariant, tMs: number): ExchangePose {
  const b = variantBeats(v);
  const t = Math.max(0, Math.min(tMs, b.totalMs));
  const { beat, beatT } = beatAt(v, t);
  const keys: Record<ArcType, { w: [number, number]; s: [number, number] }> = {
    overhead: { w: [-0.9, -1.7], s: [0.15, 1.5] },
    horizontal: { w: [-0.15, -1.9], s: [-0.1, 1.3] },
    diagonal: { w: [-0.95, -1.3], s: [0.45, 1.35] },
    thrust: { w: [-1.45, -0.1], s: [-1.55, 0.05] },
    rising: { w: [0.25, 1.3], s: [-0.7, -1.5] },
  };
  const k = keys[v.arc];
  const isDraw = v.outcome === "draw";

  // --- attacker katana / charge / lunge / arc per beat ---
  let katanaRotX = READY.rotX;
  let katanaRotZ = READY.rotZ;
  let charge = 0;
  let lunge = 0;
  let stepX = 0;
  let stepBack = 0;
  let spinY = 0;
  let crouch = 0;
  let torsoTwist = 0;
  let arcOpacity = 0;
  let arcScale = 0.8;
  let camPush = 0;
  let camShiftX = 0;
  let shake = 0;
  let blockAmt = 0;
  let clashAmt = 0;
  let blockKatanaRotX = BLOCK_READY[0];
  let blockKatanaRotZ = BLOCK_READY[1];
  let tameAmt = 0;
  let followThrough = 0;
  let absorbAmt = 0;
  let pushAmt = 0;
  let staggerStep = 0;
  let stamp = 0;
  let leanX = 0;

  // Tremble: small high-frequency shake on the held blade so the charge
  // and the struggle read as strain, not a frozen pose. ~4-6 Hz: fast
  // enough to read as strain, slow enough not to alias at 60fps.
  const tremble = (amp: number, hz: number) =>
    amp * Math.sin(t * 0.012 * hz + v.id.length);

  if (beat === "charge") {
    // Phase 8: SPLIT into tame -> raise -> hold. Tame: the body
    // compresses before anything else moves (blade stays at READY, head
    // stays on the opponent). Raise: the blade draws back, driven by
    // the torso uncoiling halfway, and the rear foot pushes a half
    // okuri-ashi step forward (lunge 0.1). Hold: the blade is up and
    // still, trembling under strain; the defender answers to block-ready.
    const [tameMs, raiseMs] = CHARGE_PHASES[v.arc];
    const tIn = beatT * b.chargeMs;
    if (tIn < tameMs) {
      const tp = tIn / tameMs;
      tameAmt = tp;
      crouch = 0.1 * tp;
      torsoTwist = -0.3 * tp;
      charge = 0.33 * tp;
      blockAmt = 0.4 * tp * 0.5;
      blockKatanaRotX = lerp(READY.rotX, BLOCK_READY[0], tp * 0.5);
      blockKatanaRotZ = lerp(READY.rotZ, BLOCK_READY[1], tp * 0.5);
    } else if (tIn < tameMs + raiseMs) {
      const rp = easeOut((tIn - tameMs) / raiseMs);
      tameAmt = 1 - rp * 0.4;
      katanaRotX = lerp(READY.rotX, k.w[0], rp);
      katanaRotZ = lerp(READY.rotZ, k.w[1], rp);
      charge = 0.33 + 0.34 * rp;
      // The torso uncoils halfway during the raise; the blade follows
      // the body, never the reverse.
      torsoTwist = lerp(-0.3, -0.15, rp);
      crouch = lerp(0.1, 0.08, rp);
      lunge = 0.1 * easeInOut(rp);
      camPush = 0.25 * rp;
      blockAmt = 0.4 * rp;
      blockKatanaRotX = lerp(READY.rotX, BLOCK_READY[0], rp);
      blockKatanaRotZ = lerp(READY.rotZ, BLOCK_READY[1], rp);
    } else {
      katanaRotX = k.w[0] + tremble(0.02, 2.7);
      katanaRotZ = k.w[1] + tremble(0.035, 3.2);
      tameAmt = 0.6;
      charge = 1;
      torsoTwist = -0.15;
      crouch = 0.08;
      lunge = 0.1;
      camPush = 0.25;
      blockAmt = 0.4;
      blockKatanaRotX = BLOCK_READY[0];
      blockKatanaRotZ = BLOCK_READY[1];
    }
    if (v.footwork === "plant") crouch = Math.max(crouch, 0.12 * charge);
    if (v.footwork === "retreat") stepBack = Math.max(stepBack, 0.4 * charge);
  } else if (beat === "strike") {
    // Phase 8: the slash is ONE event (ki-ken-tai-ichi). The blade and
    // the lunge both accelerate into impact and arrive together: the
    // blade factor carries initial velocity across the wind-up join
    // (0.25 linear term, so it never starts from a dead stop), the
    // lunge uses the same factor, and the hips lead — the twist crosses
    // zero no later than halfway through the beat. At the impact frame
    // the fumikomi stamp lands and the tenouchi snap tightens the grip.
    const sRaw = easeIn(beatT);
    const s = v.arc === "thrust" ? easeInOut(beatT) : clamp01(0.25 * beatT + 0.75 * sRaw);
    katanaRotX = lerp(k.w[0], k.s[0], s);
    katanaRotZ = lerp(k.w[1], k.s[1], s);
    charge = 1;
    // Phase 8 fix: the strike CARRIES the charge's half okuri-ashi step
    // (lunge 0.1) into the cut instead of dropping it: the old `lunge =
    // s` restarted at 0 and teleported the attacker 0.1 back (x1.5-1.7
    // world units) on the first strike frame. Same end (1.0 / 0.5).
    lunge = 0.1 + (isDraw ? 0.4 : 0.9) * s;
    torsoTwist = lerp(-0.15, 0.3, easeOut(clamp01(beatT / 0.5)));
    arcOpacity = 0.95 * Math.sin(clamp01(beatT / 0.85) * Math.PI * 0.5);
    arcScale = 0.8 + 0.3 * s;
    camPush = 0.25 + 0.6 * s;
    if (v.camera === "angle-shift") camShiftX = 0.55 * Math.sin(s * Math.PI);
    if (v.footwork === "sidestep") stepX = 0.45 * Math.sin(s * Math.PI);
    // Phase 8: spin capped at PI (a half turn, a turning cut) and the
    // blade leads the turn (its factor runs ahead of the spin ease).
    if (v.footwork === "spin") spinY = Math.PI * easeInOut(s);
    if (v.footwork === "plant") crouch = 0.18 * Math.sin(s * Math.PI);
    if (v.footwork === "retreat") stepBack = 0.4 * (1 - s);
    blockAmt = 0.4 + 0.6 * s;
    blockKatanaRotX = lerp(BLOCK_READY[0], BLOCK_POSE[0], s);
    blockKatanaRotZ = lerp(BLOCK_READY[1], BLOCK_POSE[1], s);
    stamp = Math.exp(-Math.pow((1 - beatT) / 0.08, 2));
    if (beatT > 0.8) {
      const snap = 0.06 * Math.sin(clamp01((beatT - 0.8) / 0.2) * Math.PI);
      katanaRotZ += snap * Math.sign(k.s[1] - k.w[1]);
      katanaRotX += 0.03 * Math.sin(clamp01((beatT - 0.8) / 0.2) * Math.PI) * Math.sign(k.s[0] - k.w[0]);
    }
  } else if (beat === "defend") {
    // Phase 8: follow-through + absorb + push-back, inside one beat.
    // The blade continues 0.2 rad past the slash key (the defender's
    // block is what stops it), the body travels 0.12 past the hit, and
    // the rear foot follows (yobumi is in the stance, not a new mesh).
    // The defender ABSORBS first (pushed back, blade driven back, lean
    // back), holds, then PUSHES back into the struggle.
    const ftProg = clamp01(beatT / 0.35);
    followThrough = ftProg;
    const overX = 0.2 * Math.sign(k.s[0] - k.w[0]);
    const overZ = 0.2 * Math.sign(k.s[1] - k.w[1]);
    katanaRotX = k.s[0] + overX * ftProg;
    katanaRotZ = k.s[1] + overZ * ftProg;
    charge = 1;
    // Phase 8 fix: the defend starts where the strike ended (lunge 1.0,
    // the hit), not at 0.9: the old base dropped the attacker 0.1 back on
    // the first defend frame. The follow-through still carries the body
    // 0.12 past the hit, so the defend now runs 1.0 -> 1.12. Draw is
    // unchanged (strike ends at 0.5, defend starts at 0.5).
    lunge = (isDraw ? 0.5 : 1.0) + 0.12 * ftProg;
    torsoTwist = lerp(0.3, 0.45, ftProg);
    arcOpacity = 0.35 * (1 - beatT);
    arcScale = 1.1;
    camPush = 0.85 - 0.15 * beatT;
    blockAmt = 1;
    absorbAmt = clamp01(beatT / 0.25);
    pushAmt = clamp01((beatT - 0.6) / 0.4);
    absorbAmt = absorbAmt * (1 - 0.5 * pushAmt);
    blockKatanaRotX = BLOCK_POSE[0];
    blockKatanaRotZ = BLOCK_POSE[1] - absorbAmt * 0.08 + pushAmt * 0.06;
    if (v.footwork === "sidestep") stepX = 0.45 * (1 - beatT * 0.4);
    if (v.footwork === "plant") crouch = 0.18 * (1 - beatT * 0.3);
  } else if (beat === "struggle") {
    // Phase 8: a true tsuba-zeriai. Low posture, the bind pushes at
    // 2.5Hz, the stronger side gains ground over the beat (by footwork),
    // blades grind at 4-6Hz. The defender's push-back continues in.
    katanaRotX = k.s[0] + 0.2 * Math.sign(k.s[0] - k.w[0]) + tremble(0.05, 5.1);
    katanaRotZ = k.s[1] + 0.2 * Math.sign(k.s[1] - k.w[1]) + tremble(0.045, 4.3);
    charge = 1;
    clashAmt = Math.min(1, beatT / 0.25);
    // Phase 8 fix: the bind starts where the defend ended (1.0 + 0.12
    // follow-through = 1.12), not at the old 1.02 base: the defend fix
    // above moved the follow-through up 0.1, so the base moves with it
    // and the defend -> struggle handoff stays continuous.
    const base = (isDraw ? 0.5 : 1.0) + 0.12;
    const gain = PUSH_GAIN[v.footwork] * beatT;
    const osc = 0.05 * Math.sin(beatT * Math.PI * 2 * 2.5 * (b.struggleMs / 1000));
    lunge = base + gain + osc;
    torsoTwist = 0.45 - 0.1 * beatT + 0.08 * Math.sin(beatT * Math.PI * 3);
    arcOpacity = 0;
    camPush = 0.7;
    shake = 0.02 * clashAmt;
    blockAmt = 1;
    pushAmt = clamp01(beatT / 0.4);
    blockKatanaRotX = BLOCK_POSE[0] + tremble(0.05, 4.7);
    blockKatanaRotZ = BLOCK_POSE[1] - 0.04 + tremble(0.04, 5.3) + pushAmt * 0.06;
    crouch = 0.15;
    leanX = 0.06;
    if (v.footwork === "sidestep") stepX = 0.3;
  } else {
    // Phase 8 resolve: SPLIT into break (hit lands at its start) +
    // zanshin hold (200ms, blade forward, nothing moves but breathing)
    // + return (blade returns ALONG THE CUT PATH: slash key back to
    // wind-up key back to READY, never a straight lerp to READY), with
    // 2 okuri-ashi steps back to distance. The victim's stagger step
    // fires inside the break; on a draw both step back (wakare).
    const returnProg = clamp01((beatT - 0.5) / 0.5);
    const r = easeOut(returnProg);
    followThrough = 1 - returnProg;
    const overX = 0.2 * Math.sign(k.s[0] - k.w[0]);
    const overZ = 0.2 * Math.sign(k.s[1] - k.w[1]);
    if (returnProg <= 0) {
      katanaRotX = k.s[0] + overX;
      katanaRotZ = k.s[1] + overZ;
    } else if (returnProg < 0.5) {
      const u = easeOut(returnProg * 2);
      katanaRotX = lerp(k.s[0] + overX, k.w[0], u);
      katanaRotZ = lerp(k.s[1] + overZ, k.w[1], u);
    } else {
      const u = easeOut(returnProg * 2 - 1);
      katanaRotX = lerp(k.w[0], READY.rotX, u);
      katanaRotZ = lerp(k.w[1], READY.rotZ, u);
    }
    charge = 1 - r;
    // Phase 8 fix: the resolve starts exactly where the struggle ended
    // (base + the ground the bind won + the bind oscillation's end
    // value) and unwinds from there. The old code restarted at the
    // pre-gain base (1.02), dropping the attacker by the gained amount
    // (up to ~0.15) on the first resolve frame. The zanshin hold
    // (returnProg 0, r 0) keeps the extended lunge, then it unwinds.
    const oscEnd = 0.05 * Math.sin(5 * Math.PI * (b.struggleMs / 1000));
    const struggleEndLunge =
      (isDraw ? 0.5 : 1.0) + 0.12 + PUSH_GAIN[v.footwork] + oscEnd;
    lunge = struggleEndLunge * (1 - r);
    stepBack = isDraw ? 0.3 * r : 0;
    // Phase 8 fix: the twist also starts where the struggle ended
    // (0.45 - 0.1 + 0.08*sin(3*PI) = 0.35), not at the defend's 0.45.
    torsoTwist = 0.35 * (1 - returnProg);
    arcOpacity = 0;
    camPush = 0.7 * (1 - r);
    blockAmt = 1 - r;
    blockKatanaRotX = lerp(BLOCK_POSE[0], READY.rotX, r);
    blockKatanaRotZ = lerp(BLOCK_POSE[1], READY.rotZ, r);
    staggerStep = easeOut(clamp01((beatT - 0.1) / 0.375));
    if (v.footwork === "plant") crouch = 0.15 * (1 - returnProg);
    if (v.footwork === "sidestep") stepX = 0.3 * (1 - r);
  }

  // Camera shake variants add their shake through the strike window.
  if (v.camera === "shake" && (beat === "strike" || beat === "defend")) {
    shake = Math.max(shake, 0.05);
  }

  const arcBase: Record<EffectType, number> = {
    trail: 0.95,
    flash: 0.7,
    particles: 0.6,
    "impact-frame": 0.9,
    ring: 0.6,
  };
  // Arc visibility is the beat ramp above, scaled by the variant's
  // effect strength (a ring variant's arc is dimmer than a trail's).
  arcOpacity = arcOpacity * arcBase[v.effect];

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
    slowmo: beat === "strike",
    arcOpacity: Math.max(0, Math.min(1, arcOpacity)),
    arcRot: arcRotation(v.arc),
    arcScale,
    beat,
    beatT,
    tMs: t,
    charge,
    blockAmt,
    clashAmt,
    blockKatanaRotX,
    blockKatanaRotZ,
    hitAt: b.hitMs,
    totalMs: b.totalMs,
    tameAmt,
    followThrough,
    absorbAmt,
    pushAmt,
    staggerStep,
    stamp,
    leanX,
  };
}
// ---------------------------------------------------------------------------
// PHASE 8 - fight choreography (kendo/kenjutsu-grounded rebuild).
// ---------------------------------------------------------------------------
// Maxwell's verdict (2026-12-05 06:04 WAT): "the fight doesn't look real",
// and he picked "the way they move". The Phase 7 skirmish is replaced beat
// by beat per verify/phase8/CHOREOGRAPHY-SPEC.md. Governing principle:
// ki-ken-tai-ichi (spirit, sword, body arrive as one event). What changed:
//
// - STEP STAIRCASE: every stance change is quantized into 0.15-0.25 unit
//   okuri-ashi steps (stepPhase / staircaseProgress), with a y-bob, an
//   alternating weight shift (roll) and a sandal-lift cue per step. No
//   position change without a visible step.
// - WIND-UP AS A SEQUENCE: tame (compress) -> raise (blade up, rear foot
//   pushes a half step) -> hold. New `windup` beat; the exchange charge is
//   split the same way (see exchangePose).
// - NO MORE READY SNAP: beats are keyframed (start -> peak -> end) and the
//   pose at p=1 of beat N equals the pose at p=0 of beat N+1. The old rule
//   "blade at READY at every beat boundary" is replaced by "pose at p=1
//   equals the next beat's pose at p=0". READY is reached only after a
//   `recover` (or `kamae` / `stagger`) beat has played.
// - STRIKE AS ONE EVENT: fumikomi stamp + tenouchi snap at impact, blade
//   and body accelerating together (velocity handoff, not dead-stop easeIn).
// - FOLLOW-THROUGH + ZANSHIN: the blade overshoots the slash key 15-20%,
//   the body travels past the hit, 200ms zanshin hold, then the blade
//   returns ALONG THE CUT PATH (slash -> wind-up -> READY).
// - REAL REACTIONS: block absorbs then pushes back; a hit forces a stagger
//   step and a `stagger` beat with the guard broken; the bind is a true
//   tsuba-zeriai (low posture, 2.5Hz push oscillation, ground gained, exit).
// - MAAI: stance z maps to toma / issoku-itto / chika-ma bands; the planner
//   only offers beats legal at the current distance, and rounds arc
//   toma -> issoku-itto -> chika-ma into the locked phase.
// - TEMPO: three planner templates (Patient / Pressing / Explosive, never
//   repeated twice running), bursts as fixed sequences, stillness via the
//   quiet `measure` beat and the wind-up hold.
// - `guard` is renamed `kamae`: the Guard game mechanic was removed
//   2026-12-04 and the name must not return through the pose system.
// - `variantPose` / `clashPose` above are UNTOUCHED (PaintedScene + tests).

export type MaaiBand = "toma" | "issoku-itto" | "chika-ma";
export type RoundTemplate = "patient" | "pressing" | "explosive";

/** Maai band for a combined closing distance (mean of the two fighters'
    stance z, 0 = base gap 2.55, 0.9 = blades can touch). toma: no strike
    can land. issoku-itto: one step, one strike. chika-ma: binds live. */
export function maaiForClose(close: number): MaaiBand {
  return close < 0.25 ? "toma" : close < 0.65 ? "issoku-itto" : "chika-ma";
}

export type SkirmishBeatType =
  | "measure"
  | "approach"
  | "tsugi"
  | "windup"
  | "strike"
  | "feint"
  | "clash"
  | "retreat"
  | "circle"
  | "kamae"
  | "recover"
  | "stagger";

export type SkirmishActor = "player" | "enemy" | "both";

export interface SkirmishBeat {
  type: SkirmishBeatType;
  durationMs: number;
  actor: SkirmishActor;
  /** Circle direction: -1 = screen-left, +1 = screen-right. */
  dir: -1 | 1;
  /** 0.7..1 - how committed the approach is (approach beats only). */
  close: number;
  /** Maai band at the START of this beat (planner-tracked). */
  maai: MaaiBand;
}

export interface SkirmishPlan {
  beats: SkirmishBeat[];
  totalMs: number;
  /** ms into the round where the escalation window opens (== LOCK_AT_MS). */
  escalationAtMs: number;
  /** Round rhythm template (section 11 of the spec). */
  template: RoundTemplate;
}

/** Persistent fighter stance: x = world-lateral drift, z = distance
    CLOSED toward the opponent (0 = base gap, 0.9 = blades can touch).
    Clamped by clampStance so a long round never walks a fighter off
    the ring or through the other fighter. */
export interface SkirmishStance {
  x: number;
  z: number;
}

export interface SkirmishFighterPose {
  /** Lateral offset (world units) - stance + transient. */
  x: number;
  /** Toward-opponent offset (world units) - stance + transient. */
  z: number;
  katanaRotX: number;
  katanaRotZ: number;
  torsoTwist: number;
  /** 0..1 crouch. */
  crouch: number;
  /** Extra group rotation.y. */
  rotY: number;
  /** 0..1 progress within the current okuri-ashi step. */
  stepPhase: number;
  /** Which step of the beat this is (0-based). */
  stepIndex: number;
  /** 0..1 left sandal lift (drives the sandal cue in the scene). */
  footLiftL: number;
  /** 0..1 right sandal lift. */
  footLiftR: number;
  /** Forward lean, torso.rotation.x (positive = lean back, away from the
      opponent; the scene multiplies by the fighter's backSign). */
  leanX: number;
  /** 0..1 tame compression (body sinking before a strike). */
  tameAmt: number;
  /** 0..1 fumikomi stamp at impact (group y dip + shadow squash). */
  stamp: number;
  /** 0..1 group y dip from the step bob (scene subtracts it). */
  bobY: number;
  /** Group roll (rotation.z) from the step weight shift. */
  roll: number;
  /** -1..1 bind push oscillation (clash only; scene adds it to z). */
  pushAmt: number;
}

export interface SkirmishPose {
  player: SkirmishFighterPose;
  enemy: SkirmishFighterPose;
  /** 0..1 clash spark/flash intensity (peaks mid-clash-beat). */
  clashFlash: number;
  /** 0..1 camera push-in for this beat. */
  camPush: number;
  /** Camera shake amplitude (world units, 0 when none). */
  shake: number;
}

/** Quantize a beat's travel into okuri-ashi steps. Returns which step the
    beat is in, progress within that step, and the staircase progress
    (0..1): flat between steps, moving only during a step. A delta of
    0.15-0.25 per step, 180-260ms per step at typical beat lengths. */
export function stepPhase(
  beatT: number,
  stepCount: number,
): { stepIndex: number; stepPhase: number; stepProgress: number } {
  const n = Math.max(1, Math.round(stepCount));
  const total = clamp01(beatT) * n;
  const stepIndex = Math.min(n - 1, Math.floor(total));
  const within = total - stepIndex;
  // Move during the middle 60% of the step segment, still at both ends.
  const moveLocal = clamp01((within - 0.15) / 0.6);
  const eased = easeInOut(moveLocal);
  return { stepIndex, stepPhase: within, stepProgress: (stepIndex + eased) / n };
}

export function staircaseProgress(beatT: number, stepCount: number): number {
  return stepPhase(beatT, stepCount).stepProgress;
}

const SKIRMISH_TYPES: SkirmishBeatType[] = [
  "measure",
  "approach",
  "tsugi",
  "windup",
  "strike",
  "feint",
  "clash",
  "retreat",
  "circle",
  "kamae",
  "recover",
  "stagger",
];

/** Duration ranges per beat (spec section 12.1). The planner clamps the
    template range into these. */
const BEAT_DUR: Record<SkirmishBeatType, [number, number]> = {
  measure: [1200, 2000],
  approach: [1500, 2500],
  tsugi: [900, 1200],
  windup: [700, 1000],
  strike: [500, 700],
  feint: [900, 1200],
  clash: [900, 1400],
  retreat: [1500, 2500],
  circle: [1500, 2500],
  kamae: [1200, 1800],
  recover: [600, 900],
  stagger: [600, 900],
};

const TEMPLATE_RANGES: Record<RoundTemplate, { open: [number, number]; locked: [number, number] }> = {
  patient: { open: [2200, 2500], locked: [1000, 1300] },
  pressing: { open: [1600, 1900], locked: [1000, 1200] },
  explosive: { open: [1400, 1700], locked: [900, 1100] },
};

/** Beats legal at a maai band, before the sequence rules are applied. */
function maaiLegalTypes(maai: MaaiBand, chikaWindupUsed: boolean): SkirmishBeatType[] {
  if (maai === "toma") {
    return ["measure", "approach", "tsugi", "circle", "feint", "kamae", "recover"];
  }
  if (maai === "issoku-itto") {
    // Stagger lives here too: it follows a strike (the guard-broken hit
    // reaction), and the sequence rules below only ever offer it when
    // the previous beat is a strike. Before this fix it was in neither
    // list, so no plan could ever contain it.
    return ["measure", "approach", "windup", "strike", "feint", "clash", "retreat", "circle", "kamae", "recover", "stagger"];
  }
  // chika-ma: binds live here; a wind-up from close is dangerous and
  // therefore interesting - allowed once per round.
  const list: SkirmishBeatType[] = ["measure", "clash", "strike", "retreat", "recover", "kamae", "feint", "stagger"];
  if (!chikaWindupUsed) list.push("windup");
  return list;
}

/**
 * Lay out one round's skirmish beats. Durations are template-driven
 * (Patient / Pressing / Explosive, never the same template twice running
 * when prevTemplate is passed), beats are chosen from the maai-legal set
 * at the running distance, bursts are scheduled as fixed sequences
 * (windup -> strike -> recover, windup -> strike -> clash -> recover,
 * feint -> strike -> recover), and the first beat is always `measure`:
 * the round opens with the fighters sizing each other up at toma.
 * `rand` is injectable so the plan is unit-testable with a seeded rng.
 */
export function planSkirmish(
  roundMs: number,
  lockAtMs: number,
  rand: () => number = Math.random,
  prevTemplate?: RoundTemplate,
): SkirmishPlan {
  const escalationAtMs = Math.max(0, Math.min(lockAtMs, roundMs));
  // Template pick: patient 40%, pressing 40%, explosive 20% (at most one
  // round in three is Explosive, so it stays special). Re-pick once if it
  // would repeat the previous round's template.
  let template: RoundTemplate = rand() < 0.4 ? "patient" : rand() < 0.67 ? "pressing" : "explosive";
  if (prevTemplate && template === prevTemplate) {
    const others: RoundTemplate[] = (["patient", "pressing", "explosive"] as RoundTemplate[]).filter(
      (t) => t !== prevTemplate,
    );
    template = others[Math.floor(rand() * others.length)];
  }
  const beats: SkirmishBeat[] = [];
  let t = 0;
  let prevType: SkirmishBeatType | null = null;
  let prevPrevType: SkirmishBeatType | null = null;
  let prevActor: SkirmishActor | null = null;
  let sP: SkirmishStance = { x: 0, z: 0 };
  let sE: SkirmishStance = { x: 0, z: 0 };
  let chikaWindupUsed = false;
  let burstQueue: SkirmishBeatType[] = [];
  let burstActor: SkirmishActor = rand() < 0.5 ? "player" : "enemy";
  let lastStrikeActor: SkirmishActor | null = null;
  let burstCount = 0;

  const burstProb = (escalated: boolean): number => {
    if (template === "patient") return escalated ? 0.8 : 0.5;
    if (template === "pressing") return escalated ? 0.85 : 0.65;
    return escalated ? 0.9 : 0.75;
  };
  const durationFor = (type: SkirmishBeatType, escalated: boolean, inBurst: boolean): number => {
    const [lo, hi] = BEAT_DUR[type];
    // Bursts run at their minimum durations: a fixed sequence must fit
    // inside the round it started in, never truncated by the tail fold.
    if (inBurst) return lo;
    const range = escalated ? TEMPLATE_RANGES[template].locked : TEMPLATE_RANGES[template].open;
    // Template range clamped into the beat's own range; locked measure
    // beats shrink to 900-1200ms (less rest between bursts).
    let d = range[0] + rand() * (range[1] - range[0]);
    if (escalated && type === "measure") d = Math.min(d, 1200);
    return Math.round(Math.max(lo, Math.min(hi, d)));
  };

  while (t < roundMs) {
    const remaining = roundMs - t;
    if (remaining < 600 && beats.length > 0) {
      // Tail too short for its own beat (600ms is the smallest beat
      // minimum - strike / recover): fold it into the last beat.
      beats[beats.length - 1].durationMs += remaining;
      t = roundMs;
      break;
    }
    const escalated = t >= escalationAtMs;
    const maai = maaiForClose((sP.z + sE.z) / 2);
    // Default is measure (the quiet beat); every path below replaces it.
    let type: SkirmishBeatType = "measure";
    let inBurst = false;
    if (burstQueue.length > 0) {
      type = burstQueue.shift()!;
      inBurst = true;
    } else if (beats.length === 0) {
      type = "measure";
    } else {
      // Maybe start a burst: only from issoku-itto or closer, never
      // straight after a recover / stagger / windup / strike, and only
      // when the WHOLE burst fits in the remaining round at minimum
      // durations. Patient rounds get their one burst in the locked
      // phase: force it if the lock arrived and none has happened yet.
      const burstable =
        maai !== "toma" &&
        prevType !== "recover" &&
        prevType !== "stagger" &&
        prevType !== "windup" &&
        prevType !== "strike";
      // Every round gets at least one burst: force it from mid-round
      // (t >= 5000) if none has happened yet, not only in the lock.
      const forceBurst = (t >= 4000 || escalated) && burstCount === 0 && maai !== "toma";
      let started = false;
      if (burstable && (forceBurst || rand() < burstProb(escalated))) {
        // Try the burst kinds in random order (forced bursts try the
        // smallest kind first) and take the first one whose minimum
        // total fits in the remaining round.
        const kinds: SkirmishBeatType[][] = [
          ["windup", "strike", "recover"],
          ["windup", "strike", "clash", "recover"],
          ["feint", "strike", "recover"],
          // Phase 8 fix: the guard-broken burst. The strike lands, the
          // victim plays stagger (guard broken, blade low) while the
          // attacker plays recover in the same window. Without a burst
          // kind, stagger could only follow a free-picked strike (rare:
          // ~2 in 200 plans), so no seeded plan ever contained it.
          ["windup", "strike", "stagger"],
        ];
        if (!forceBurst) kinds.sort(() => rand() - 0.5);
        for (const cand of kinds) {
          // A burst must not open with the same type as the previous
          // two beats (no-repeat rule applies to bursts too).
          const first: SkirmishBeatType[] = cand[0] === prevType || cand[0] === prevPrevType ? ["windup", "strike", "recover"] : cand;
          const minTotal = first.reduce((a, x) => a + BEAT_DUR[x][0], 0);
          if (remaining < minTotal) continue;
          // The fighter who lost the last burst leads the next one.
          if (lastStrikeActor === "player" || lastStrikeActor === "enemy") {
            burstActor = lastStrikeActor === "player" ? "enemy" : "player";
          }
          burstQueue = first;
          burstCount++;
          type = burstQueue.shift()!;
          inBurst = true;
          started = true;
          break;
        }
      }
      if (!started) {
        // Sequence legality (hard rules, spec section 12.1).
        let legal = maaiLegalTypes(maai, chikaWindupUsed);
        if (prevType === "windup") legal = legal.filter((x) => x === "strike" || x === "feint" || x === "recover");
        else if (prevType === "strike") legal = legal.filter((x) => x === "recover" || x === "clash" || x === "stagger");
        else if (prevType === "recover") legal = legal.filter((x) => x === "measure" || x === "approach" || x === "circle" || x === "retreat");
        else if (prevType === "stagger") legal = legal.filter((x) => x === "measure" || x === "approach" || x === "circle" || x === "retreat" || x === "kamae");
        else if (prevType === "clash") legal = legal.filter((x) => x === "strike" || x === "recover" || x === "retreat" || x === "measure");
        // Stagger is only ever the strike's defender, never a free pick.
        legal = legal.filter((x) => x !== "stagger" || prevType === "strike");
        // A free-picked strike has no wind-up behind it, so it never
        // appears outside a burst (or a clash push-through, above).
        if (prevType !== "clash" && prevType !== "windup") {
          legal = legal.filter((x) => x !== "strike");
        }
        // Late in a burst-less round, never pick a beat that blocks the
        // next burst (recover) or re-opens the distance (retreat): the
        // round must still get its burst before the clock runs out.
        if (burstCount === 0 && t >= 4000) {
          legal = legal.filter((x) => x !== "recover" && x !== "retreat");
        }
        // No type repeats within three beats.
        let pool = legal.filter((x) => x !== prevType && x !== prevPrevType);
        if (pool.length === 0) pool = legal.filter((x) => x !== prevType);
        if (pool.length === 0) pool = legal;
        if (pool.length === 0) pool = ["measure"];
        // From toma the round must CLOSE: the second beat is always a
        // closer, and until the gap reaches issoku-itto the planner keeps
        // picking closers (approach / tsugi alternate under the
        // no-repeat rule), so the gap breathes through two bands.
        if (beats.length === 1) {
          type = rand() < 0.6 ? "approach" : "tsugi";
        } else if (maai === "toma") {
          const closers = pool.filter((x) => x === "approach" || x === "tsugi");
          type = closers.length > 0
            ? closers[Math.floor(rand() * closers.length)]
            : pool[Math.floor(rand() * pool.length)];
        } else {
          type = pool[Math.floor(rand() * pool.length)];
        }
      }
    }
    if (type === "windup" && maai === "chika-ma") chikaWindupUsed = true;
    // The duration is drawn ONCE: the dangle guard below and the beat
    // itself must use the same number (two draws could approve a short
    // duration and then roll a long one, stranding the follow beat).
    let dur = durationFor(type, escalated, inBurst);
    if (!inBurst && (type === "windup" || type === "clash")) {
      // A wind-up needs its strike AND the strike's recover after it;
      // a clash needs its recover. Each follow beat needs >= 700ms of
      // remaining round to be created at all (below that the tail folds),
      // so the room is 1400 for a wind-up and 700 for a clash.
      const followRoom = type === "windup" ? 1400 : 700;
      if (remaining - dur < followRoom) {
        // Phase 8 fix: the replacement must still be legal AFTER
        // prevType. A clash picked after a strike can only be replaced
        // by a strike follow (recover / stagger): the old neutral set
        // (approach / circle / retreat / measure) produced strike ->
        // circle, an illegal sequence the suite caught on seed 182.
        // (Adding stagger to the maai lists shifted the rand stream so
        // seed 182 now hits this pre-existing guard path.)
        const neutralPool: SkirmishBeatType[] =
          prevType === "strike" ? ["recover", "stagger"] : ["approach", "circle", "retreat", "measure"];
        const neutral = maaiLegalTypes(maai, chikaWindupUsed).filter(
          (x) => neutralPool.includes(x) && x !== prevType && x !== prevPrevType,
        );
        type =
          neutral.length > 0
            ? neutral[Math.floor(rand() * neutral.length)]
            : prevType === "strike"
              ? "recover"
              : "measure";
        dur = durationFor(type, escalated, false);
      }
    }
    if (dur > remaining) dur = remaining;
    const d = Math.round(dur);
    let actor: SkirmishActor;
    if (type === "measure" || type === "clash" || type === "circle" || type === "kamae") {
      actor = "both";
    } else if (type === "recover" && prevType === "strike" && lastStrikeActor) {
      actor = lastStrikeActor;
    } else if (type === "recover" && prevType === "clash") {
      actor = "both";
    } else if (type === "stagger") {
      // The victim is the strike's defender.
      actor = lastStrikeActor === "player" ? "enemy" : "player";
    } else if (type === "windup" || type === "strike") {
      actor = burstActor;
      if (type === "strike") lastStrikeActor = actor;
    } else {
      actor = rand() < 0.5 ? "player" : "enemy";
      if (actor === prevActor && rand() < 0.7) {
        actor = actor === "player" ? "enemy" : "player";
      }
    }
    const beat: SkirmishBeat = {
      type,
      durationMs: d,
      actor,
      dir: rand() < 0.5 ? -1 : 1,
      close: 0.7 + rand() * 0.3,
      maai,
    };
    beats.push(beat);
    // Track the running stance so the next beat's maai is honest.
    const delta = skirmishStanceDelta(beat);
    sP = clampStance(addStance(sP, delta.player));
    sE = clampStance(addStance(sE, delta.enemy));
    prevPrevType = prevType;
    prevType = type;
    prevActor = actor;
    t += d;
  }
  return { beats, totalMs: t, escalationAtMs, template };
}

/** The persistent stance change a beat leaves behind (committed at the
    beat boundary). Approach closes distance, retreat opens it, circle
    drifts both fighters laterally together (an orbit, not a sidestep),
    clash ends a touch closer, tsugi closes a long gap, a skirmish strike
    carries the attacker 0.15 closer (the fumikomi), recover steps both
    0.10 back to distance, stagger forces the victim 0.25 back;
    measure, windup, feint and kamae leave the stance alone. */
export function skirmishStanceDelta(beat: SkirmishBeat): {
  player: SkirmishStance;
  enemy: SkirmishStance;
} {
  const zero: SkirmishStance = { x: 0, z: 0 };
  switch (beat.type) {
    case "approach": {
      const dz = 0.5 * beat.close;
      if (beat.actor === "player") return { player: { x: 0, z: dz }, enemy: { x: 0, z: 0.06 } };
      if (beat.actor === "enemy") return { player: { x: 0, z: 0.06 }, enemy: { x: 0, z: dz } };
      return { player: { x: 0, z: dz * 0.6 }, enemy: { x: 0, z: dz * 0.6 } };
    }
    case "tsugi": {
      const dz = 0.35 + 0.1 * beat.close;
      if (beat.actor === "player") return { player: { x: 0, z: dz }, enemy: { x: 0, z: 0 } };
      if (beat.actor === "enemy") return { player: { x: 0, z: 0 }, enemy: { x: 0, z: dz } };
      return { player: { x: 0, z: dz * 0.6 }, enemy: { x: 0, z: dz * 0.6 } };
    }
    case "strike": {
      const dz = 0.15;
      if (beat.actor === "player") return { player: { x: 0, z: dz }, enemy: { x: 0, z: 0 } };
      if (beat.actor === "enemy") return { player: { x: 0, z: 0 }, enemy: { x: 0, z: dz } };
      return { player: { x: 0, z: dz }, enemy: { x: 0, z: dz } };
    }
    case "retreat": {
      const dz = -0.5;
      if (beat.actor === "player") return { player: { x: 0, z: dz }, enemy: { x: 0, z: 0.1 } };
      if (beat.actor === "enemy") return { player: { x: 0, z: 0.1 }, enemy: { x: 0, z: dz } };
      return { player: { x: 0, z: dz * 0.6 }, enemy: { x: 0, z: dz * 0.6 } };
    }
    case "circle": {
      const dx = 0.3 * beat.dir;
      return { player: { x: dx, z: -0.05 }, enemy: { x: dx, z: -0.05 } };
    }
    case "clash":
      return { player: { x: 0, z: 0.15 }, enemy: { x: 0, z: 0.15 } };
    case "recover":
      return { player: { x: 0, z: -0.1 }, enemy: { x: 0, z: -0.1 } };
    case "stagger": {
      const dz = -0.25;
      if (beat.actor === "player") return { player: { x: 0, z: dz }, enemy: { x: 0, z: 0 } };
      if (beat.actor === "enemy") return { player: { x: 0, z: 0 }, enemy: { x: 0, z: dz } };
      return { player: { x: 0, z: dz }, enemy: { x: 0, z: dz } };
    }
    case "measure":
    case "windup":
    case "feint":
    case "kamae":
    default:
      return { player: zero, enemy: zero };
  }
}

/** Stance bounds: lateral drift never leaves the ring, closing never
    passes through the opponent (base gap 2.55, max close 0.9 + 0.9). */
export function clampStance(s: SkirmishStance): SkirmishStance {
  return {
    x: Math.max(-0.7, Math.min(0.7, s.x)),
    z: Math.max(0, Math.min(0.9, s.z)),
  };
}

export function addStance(a: SkirmishStance, b: SkirmishStance): SkirmishStance {
  return { x: a.x + b.x, z: a.z + b.z };
}

/** Block katana (defender's blade across the body) - same pose the
    resolve exchange uses, so a kamae beat reads as the same block. */
const SKIRMISH_BLOCK: [number, number] = [-0.15, 1.35];
/** Clash katana (blades meet at the centre point) - same as clashPose. */
const SKIRMISH_CLASH: [number, number] = [-0.55, -0.85];
/** Wind-up key (blade raised, coiled) and slash key (blade through). */
const SKIRMISH_WINDUP: [number, number] = [-0.9, -1.4];
const SKIRMISH_SLASH: [number, number] = [0.15, 1.5];
/** Block-ready katana (defender, wind-up / strike beats). */
const SKIRMISH_BLOCK_READY: [number, number] = [-0.9, -0.95];

// --- Keyframed beat poses -----------------------------------------------
// A beat is a list of keys (progress 0..1, katana, twist, crouch, lean,
// tame). The pose at p=1 of beat N is the pose at p=0 of beat N+1: the
// end pose of each type is the start pose of the beats that may legally
// follow it, so the blade never snaps. READY is an end pose only for
// beats that return to guard (approach, feint, retreat, circle, kamae,
// measure, recover, stagger); windup ends raised, strike ends extended
// past the slash key, clash ends locked.
interface PoseKey {
  at: number;
  katanaRotX: number;
  katanaRotZ: number;
  torsoTwist: number;
  crouch: number;
  leanX: number;
  tameAmt: number;
}
const pk = (
  at: number,
  katanaRotX: number,
  katanaRotZ: number,
  torsoTwist = 0,
  crouch = 0,
  leanX = 0,
  tameAmt = 0,
): PoseKey => ({ at, katanaRotX, katanaRotZ, torsoTwist, crouch, leanX, tameAmt });
const READY_KEY = pk(0, READY.rotX, READY.rotZ);

/** The pose a beat ENDS in (its p=1 pose, before mirroring). */
export function skirmishEndPose(type: SkirmishBeatType): PoseKey {
  switch (type) {
    case "windup":
      return pk(1, SKIRMISH_WINDUP[0], SKIRMISH_WINDUP[1], -0.15, 0.08, 0, 0.6);
    case "strike":
      return pk(1, SKIRMISH_SLASH[0] + 0.05, SKIRMISH_SLASH[1] + 0.2, 0.45, 0, 0, 0);
    case "clash":
      return pk(1, SKIRMISH_CLASH[0], SKIRMISH_CLASH[1], 0.15, 0.14, -0.06, 0);
    default:
      return pk(1, READY.rotX, READY.rotZ, 0, 0, 0, 0);
  }
}

/** The pose a beat STARTS in: the previous beat's end pose (continuity),
    except `stagger`, whose victim starts in the block pose he was holding. */
export function skirmishStartPose(type: SkirmishBeatType, prevType: SkirmishBeatType | null): PoseKey {
  if (type === "stagger") {
    return pk(0, SKIRMISH_BLOCK[0], SKIRMISH_BLOCK[1], 0, 0.06, 0, 0);
  }
  if (!prevType) return { ...READY_KEY };
  const end = skirmishEndPose(prevType);
  return { ...end, at: 0 };
}

/** The pose the REACTOR (non-actor) ends a beat in. After a wind-up he is
    at block-ready, after a strike he is holding the block; a clash leaves
    both fighters locked (it has no reactor, but the value is the same
    locked pose either fighter ends in); every other beat leaves him at
    READY. Phase 8 fix: the old `otherKeys` restarted the reactor from
    READY whatever the previous beat was, so his blade snapped from the
    block pose (rotZ 1.35) to READY (-0.55) at strike -> recover. */
export function skirmishOtherEndPose(prevType: SkirmishBeatType | null): PoseKey {
  switch (prevType) {
    case "windup":
      return pk(0, SKIRMISH_BLOCK_READY[0], SKIRMISH_BLOCK_READY[1], 0.05, 0.06, 0, 0);
    case "strike":
      return pk(0, SKIRMISH_BLOCK[0], SKIRMISH_BLOCK[1], 0, 0.06, 0, 0);
    case "clash":
      return pk(0, SKIRMISH_CLASH[0], SKIRMISH_CLASH[1], 0.15, 0.14, -0.06, 0);
    default:
      return { ...READY_KEY };
  }
}

/** The transient z a skirmish strike always ends at: the 0.12 wind-up
    half-step plus the 0.65 fumikomi. It is a constant, not a function of
    what preceded the strike: the old code ended at 0.65 when the strike
    had no wind-up behind it (feint / clash), while recover started at
    0.77, so the ATTACKER jumped +0.12 at strike -> recover too. */
/** The transient z a wind-up leaves behind (the rear-foot half-step). */
const STRIKE_END_Z = 0.77;
const WINDUP_END_Z = 0.12;

function sampleKeys(keys: PoseKey[], pc: number): PoseKey {
  const p = clamp01(pc);
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1].at) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const span = Math.max(1e-6, b.at - a.at);
  const u = easeInOut(clamp01((p - a.at) / span));
  return {
    at: p,
    katanaRotX: lerp(a.katanaRotX, b.katanaRotX, u),
    katanaRotZ: lerp(a.katanaRotZ, b.katanaRotZ, u),
    torsoTwist: lerp(a.torsoTwist, b.torsoTwist, u),
    crouch: lerp(a.crouch, b.crouch, u),
    leanX: lerp(a.leanX, b.leanX, u),
    tameAmt: lerp(a.tameAmt, b.tameAmt, u),
  };
}

/** Actor keys for one beat. `start` is the continuity pose (previous
    beat's end). */
function actorKeys(type: SkirmishBeatType, start: PoseKey): PoseKey[] {
  const ready = pk(1, READY.rotX, READY.rotZ);
  switch (type) {
    case "windup":
      return [
        start,
        pk(0.3, READY.rotX, READY.rotZ, -0.3, 0.1, 0, 1),
        pk(0.7, SKIRMISH_WINDUP[0], SKIRMISH_WINDUP[1], -0.15, 0.08, 0, 0.6),
        pk(1, SKIRMISH_WINDUP[0], SKIRMISH_WINDUP[1], -0.15, 0.08, 0, 0.6),
      ];
    case "strike": {
      const slash = pk(0.85, SKIRMISH_SLASH[0], SKIRMISH_SLASH[1], 0.3, 0);
      const over = pk(1, SKIRMISH_SLASH[0] + 0.05, SKIRMISH_SLASH[1] + 0.2, 0.45, 0);
      const raised = Math.abs(start.katanaRotZ - SKIRMISH_WINDUP[1]) < 0.05;
      const locked = Math.abs(start.katanaRotZ - SKIRMISH_CLASH[1]) < 0.05;
      if (raised) return [start, slash, over];
      if (locked) return [start, pk(0.7, SKIRMISH_SLASH[0], SKIRMISH_SLASH[1], 0.3, 0), over];
      return [
        start,
        pk(0.3, SKIRMISH_WINDUP[0], SKIRMISH_WINDUP[1], -0.3, 0.1, 0, 1),
        slash,
        over,
      ];
    }
    case "recover": {
      const mid =
        Math.abs(start.katanaRotZ - (SKIRMISH_SLASH[1] + 0.2)) < 0.05
          ? pk(0.6, SKIRMISH_SLASH[0], SKIRMISH_SLASH[1], 0.3, 0)
          : Math.abs(start.katanaRotZ - SKIRMISH_CLASH[1]) < 0.05
            ? pk(0.6, SKIRMISH_CLASH[0], SKIRMISH_CLASH[1], 0.15, 0.14, -0.06, 0)
            : pk(0.6, READY.rotX, READY.rotZ);
      return [start, { ...start, at: 0.25 }, mid, ready];
    }
    case "clash":
      return [
        start,
        pk(0.45, SKIRMISH_CLASH[0], SKIRMISH_CLASH[1], 0.15, 0.14, -0.06, 0),
        pk(0.75, SKIRMISH_CLASH[0], SKIRMISH_CLASH[1], 0.15, 0.14, -0.06, 0),
        pk(1, SKIRMISH_CLASH[0], SKIRMISH_CLASH[1], 0.15, 0.14, -0.06, 0),
      ];
    case "kamae":
      return [
        start,
        pk(0.3, SKIRMISH_BLOCK[0], SKIRMISH_BLOCK[1], 0.08, 0.12, 0, 0),
        pk(0.7, SKIRMISH_BLOCK[0], SKIRMISH_BLOCK[1], 0.08, 0.12, 0, 0),
        ready,
      ];
    case "stagger":
      return [
        pk(0, SKIRMISH_BLOCK[0], SKIRMISH_BLOCK[1], 0, 0.06, 0, 0),
        pk(0.2, -0.7, -0.25, -0.1, 0.06, 0.12, 0),
        pk(0.75, -0.7, -0.25, -0.1, 0.06, 0.12, 0),
        ready,
      ];
    case "measure":
      return [start, pk(0.5, -0.55, -0.5, 0, 0.02, -0.03, 0), ready];
    case "approach":
      return [start, pk(0.5, -0.7, -0.9, -0.15, 0.06, 0, 0), ready];
    case "tsugi":
      return [
        start,
        pk(0.3, -0.6, -0.75, -0.1, 0.08, 0, 0),
        pk(0.7, -0.65, -0.8, -0.1, 0.06, 0, 0),
        ready,
      ];
    case "feint":
      return [start, pk(0.3, -0.75, -0.8, 0.2, 0.03, 0, 0), ready];
    case "retreat":
      return [start, pk(0.5, -0.5, -0.35, 0.1, 0.1, 0, 0), ready];
    case "circle":
      return [start, pk(0.5, -0.55, -0.7, 0.05, 0.03, 0, 0), ready];
    default:
      return [start, ready];
  }
}

/** Reactor (non-actor) keys for a single-actor beat. `start` is the
    reactor's OWN end pose from the previous beat (block after a strike,
    block-ready after a wind-up, locked after a clash, READY otherwise):
    the old code restarted him from READY whatever the previous beat was,
    so his blade snapped 1.9 rad (block 1.35 -> READY -0.55) at every
    strike -> recover, and 0.3 rad (clash -0.85 -> READY -0.55) after
    every clash. */
function otherKeys(type: SkirmishBeatType, start: PoseKey): PoseKey[] {
  const ready1 = pk(1, READY.rotX, READY.rotZ);
  const blockReady = (at: number) => pk(at, SKIRMISH_BLOCK_READY[0], SKIRMISH_BLOCK_READY[1], 0.05, 0.06, 0, 0);
  const block = (at: number) => pk(at, SKIRMISH_BLOCK[0], SKIRMISH_BLOCK[1], 0, 0.06, 0, 0);
  switch (type) {
    case "windup":
      return [start, blockReady(0.5), blockReady(1)];
    case "strike": {
      return [start, blockReady(0.35), block(0.8), block(1)];
    }
    case "feint":
      return [start, pk(0.3, -0.55, -0.75, -0.12, 0.04, 0.08, 0), ready1];
    case "approach":
      return [start, pk(0.5, -0.55, -0.7, 0.05, 0.02, 0, 0), ready1];
    case "tsugi":
      return [start, blockReady(0.6), ready1];
    case "retreat":
      return [start, pk(0.5, -0.55, -0.65, -0.05, 0.02, 0, 0), ready1];
    case "stagger": {
      // The attacker plays recover in the same window (zanshin + return):
      // his keys start where the strike left him (slash + overshoot),
      // which is exactly `start` when the previous beat is a strike.
      return [start, { ...start, at: 0.25 }, pk(0.6, SKIRMISH_SLASH[0], SKIRMISH_SLASH[1], 0.3, 0), ready1];
    }
    case "recover":
      // Hold the block through the zanshin window (first 25%), then
      // lower the guard as the attacker returns: the defender does not
      // drop his block the instant the strike ends.
      return [start, { ...start, at: 0.25 }, ready1];
    default:
      return [start, ready1];
  }
}

/**
 * One skirmish beat's pose at progress p (0..1). The stance moves as a
 * staircase of okuri-ashi steps (see stepPhase), never a smooth glide;
 * the katana / twist / crouch follow keyframes whose p=1 pose equals the
 * next beat's p=0 pose. Continuity is per FIGHTER, not per beat: pass
 * the previous beat object (`prevBeat`) so each fighter starts from his
 * OWN end pose from that beat (the previous actor ended at the beat's
 * end pose, its reactor at the other-keys end pose). Passing only the
 * previous beat's TYPE was the Phase 8 glitch: after a strike the
 * reactor was restarted from READY (and handed the attacker's 0.77
 * lunge transient), so the defender teleported at every burst end.
 * When prevBeat is omitted, beats start at READY except windup / strike
 * / clash, which end in their held poses.
 * `escalation` 0..1 (locked phase) lifts amplitudes ~15% and brightens
 * the clash flash. Returned per-fighter z is "toward the opponent";
 * the scene multiplies by each fighter's dirZ. Enemy katanaRotZ /
 * torsoTwist are pre-mirrored (his group is rotated PI - same
 * convention as the draw clash in exchangePose).
 */
export function skirmishPose(
  beat: SkirmishBeat,
  p: number,
  escalation: number,
  fromP: SkirmishStance,
  toP: SkirmishStance,
  fromE: SkirmishStance,
  toE: SkirmishStance,
  nextType: SkirmishBeatType | null = null,
  prevBeat: SkirmishBeat | null = null,
): SkirmishPose {
  const pc = clamp01(p);
  const esc = clamp01(escalation);
  const amp = 1 + 0.15 * esc;
  const tremble = (a: number, hz: number, on: boolean) =>
    on ? a * Math.sin(pc * beat.durationMs * 0.012 * hz + beat.durationMs) : 0;
  void nextType;

  // --- stance staircase: quantize each fighter's stance delta into steps
  const stanceStep = (from: SkirmishStance, to: SkirmishStance, pcT: number) => {
    const dz = to.z - from.z;
    const dx = to.x - from.x;
    const n = Math.max(1, Math.round(Math.max(Math.abs(dz), Math.abs(dx)) / 0.2));
    const sp = stepPhase(pcT, n);
    return {
      x: lerp(from.x, to.x, sp.stepProgress),
      z: lerp(from.z, to.z, sp.stepProgress),
      step: sp,
      dz,
      dx,
    };
  };
  // tsugi creeps first (no travel for the first 25%), then one long step.
  const pcStance = beat.type === "tsugi" ? clamp01((pc - 0.25) / 0.75) : pc;
  const sP = stanceStep(fromP, toP, pcStance);
  const sE = stanceStep(fromE, toE, pcStance);

  // --- step cue (bob, roll, sandal lift) from the step phase ---
  const stepCue = (
    step: { stepIndex: number; stepPhase: number; stepProgress: number },
    dz: number,
    dx: number,
    dir: number,
    active: boolean,
  ) => {
    if (!active) return { footLiftL: 0, footLiftR: 0, bobY: 0, roll: 0 };
    const moveLocal = clamp01((step.stepPhase - 0.15) / 0.6);
    const lift = Math.sin(moveLocal * Math.PI);
    const forward = Math.abs(dz) >= Math.abs(dx) ? dz >= 0 : dir >= 0;
    const leadR = forward ? step.stepIndex % 2 === 0 : step.stepIndex % 2 === 1;
    return {
      footLiftL: leadR ? lift * 0.5 : lift,
      footLiftR: leadR ? lift : lift * 0.5,
      bobY: 0.02 * lift,
      roll: 0.025 * lift * (step.stepIndex % 2 === 0 ? 1 : -1),
    };
  };
  // Transient (non-stance) step cues: feint half-step, wind-up half-step,
  // measure probe, clash approach steps, recover steps back, stagger step.
  const cueFor = (
    role: "actor" | "other",
    fighterStep: { stepIndex: number; stepPhase: number; stepProgress: number },
    dz: number,
    dx: number,
  ) => {
    const stanceActive = Math.abs(dz) > 0.01 || Math.abs(dx) > 0.01;
    if (beat.type === "feint" && role === "actor") {
      const lift = pc < 0.5 ? Math.sin(clamp01(pc * 2) * Math.PI) : Math.sin(clamp01((pc - 0.5) * 2) * Math.PI) * 0.7;
      return { footLiftL: lift * 0.5, footLiftR: lift, bobY: 0.015 * lift, roll: 0.015 * lift, stepPhase: pc, stepIndex: 0 };
    }
    if (beat.type === "windup" && role === "actor") {
      const lift = Math.sin(clamp01((pc - 0.3) / 0.4) * Math.PI);
      return { footLiftL: lift * 0.5, footLiftR: lift, bobY: 0.015 * lift, roll: 0.015 * lift, stepPhase: clamp01((pc - 0.3) / 0.4), stepIndex: 0 };
    }
    if (beat.type === "measure") {
      const lift = Math.abs(Math.sin(pc * Math.PI * 2));
      return { footLiftL: lift * 0.5, footLiftR: lift, bobY: 0.01 * lift, roll: 0.01 * lift, stepPhase: pc, stepIndex: pc < 0.5 ? 0 : 1 };
    }
    if (beat.type === "clash" && pc < 0.45) {
      const sp = stepPhase(pc / 0.45, 2);
      const c = stepCue(sp, 1, 0, 1, true);
      return { ...c, stepPhase: sp.stepPhase, stepIndex: sp.stepIndex };
    }
    if (beat.type === "recover" && pc > 0.25) {
      const sp = stepPhase(clamp01((pc - 0.25) / 0.75), 2);
      const c = stepCue(sp, -1, 0, 1, true);
      return { ...c, stepPhase: sp.stepPhase, stepIndex: sp.stepIndex };
    }
    if (beat.type === "stagger" && role === "actor") {
      const sp = stepPhase(pc, 1);
      const c = stepCue(sp, -1, 0, 1, true);
      return { ...c, stepPhase: sp.stepPhase, stepIndex: sp.stepIndex };
    }
    if (beat.type === "strike" && role === "actor") {
      const lift = Math.sin(clamp01((pc - 0.6) / 0.4) * Math.PI);
      return { footLiftL: lift * 0.5, footLiftR: lift, bobY: 0.015 * lift, roll: 0.015 * lift, stepPhase: clamp01((pc - 0.6) / 0.4), stepIndex: 0 };
    }
    const c = stepCue(fighterStep, dz, dx, beat.dir, stanceActive);
    return { ...c, stepPhase: fighterStep.stepPhase, stepIndex: fighterStep.stepIndex };
  };

  // --- keyframed blade / body: one key list PER FIGHTER, each starting
  // from that fighter's own end pose in the previous beat. The previous
  // beat's actor ended at its end pose; its reactor ended at the
  // other-keys end pose (block after a strike, block-ready after a
  // wind-up, locked after a clash). A both-actor beat after a single
  // beat gives the two fighters DIFFERENT starts, which is why the
  // starts are computed per fighter instead of once per beat.
  const prevEndPoseFor = (fighter: "player" | "enemy"): PoseKey => {
    if (!prevBeat) return { ...READY_KEY };
    // The stagger's actor is the strike's victim: he was the previous
    // beat's reactor, so the general rule below (reactor -> other end
    // pose = block) already gives him the block pose he was holding.
    const wasPrevActor = prevBeat.actor === "both" || prevBeat.actor === fighter;
    const end = wasPrevActor ? skirmishEndPose(prevBeat.type) : skirmishOtherEndPose(prevBeat.type);
    return { ...end, at: 0 };
  };
  // --- transient starts: each fighter carries his own end transient
  // from the previous beat (the strike's attacker 0.77, the wind-up's
  // actor 0.12, everyone else 0). A beat's transient starts exactly
  // there and ends at that beat's own end transient, so no fighter's z
  // jumps at a boundary. The old code gave BOTH fighters the attacker's
  // transient in recover, teleporting the defender 0.77.
  const prevTransientFor = (fighter: "player" | "enemy"): number => {
    if (!prevBeat) return 0;
    const wasPrevActor = prevBeat.actor === "both" || prevBeat.actor === fighter;
    if (!wasPrevActor) return 0;
    if (prevBeat.type === "strike") return STRIKE_END_Z;
    if (prevBeat.type === "windup") return WINDUP_END_Z;
    return 0;
  };
  const both = beat.actor === "both";
  const playerStart = prevEndPoseFor("player");
  const enemyStart = prevEndPoseFor("enemy");
  const pKeys =
    both || beat.actor === "player" ? actorKeys(beat.type, playerStart) : otherKeys(beat.type, playerStart);
  const eKeys =
    both || beat.actor === "enemy" ? actorKeys(beat.type, enemyStart) : otherKeys(beat.type, enemyStart);
  const pKey = sampleKeys(pKeys, pc);
  const eKey = sampleKeys(eKeys, pc);
  // Transient starts, actor/other side: for a both-actor beat the
  // "actor" side is the player and the "other" side is the enemy.
  const startA = prevTransientFor(beat.actor === "enemy" ? "enemy" : "player");
  const startO = prevTransientFor(beat.actor === "enemy" ? "player" : "enemy");

  // --- transient displacements. Every beat's transient starts at the
  // fighter's own carried transient (startA / startO above) and ends at
  // that beat's own end transient, so z is continuous at both
  // boundaries. A carried transient the beat does not use unwinds over
  // the beat instead of dropping in one frame.
  let aZ = 0;
  let aX = 0;
  let oZ = 0;
  let oX = 0;
  let clashFlash = 0;
  let camPush = 0;
  let shake = 0;
  let aStamp = 0;
  let aPush = 0;
  let oPush = 0;
  if (beat.type === "feint") {
    const tri = pc < 0.5 ? easeInOut(pc * 2) : easeInOut((1 - pc) * 2);
    aZ = startA * (1 - pc) + 0.12 * amp * tri;
    oZ = startO * (1 - pc);
    camPush = 0.08 * Math.sin(pc * Math.PI);
  } else if (beat.type === "clash") {
    // Tsuba-zeriai: step in (2 steps), lock with a 2.5Hz push
    // oscillation and ground gained through the stance delta, then the
    // exit is the next beat's job. The approach blends each fighter
    // from HIS OWN carried transient (a strike's attacker from 0.77)
    // to the lock, and the exit blends both back to 0: the old code
    // started both at 0, dropping the attacker's lunge in one frame
    // at strike -> clash.
    const approach = pc < 0.45 ? stepPhase(pc / 0.45, 2).stepProgress : 1;
    const exit = pc > 0.75 ? 1 - stepPhase((pc - 0.75) / 0.25, 1).stepProgress : 1;
    const inProfile = approach * exit;
    const locking = pc > 0.45 && pc < 0.75;
    const pushOsc = Math.sin(pc * Math.PI * 2 * 2.5 * (beat.durationMs / 1000));
    aZ = (startA * (1 - approach) + 0.8 * amp * approach) * exit;
    oZ = (startO * (1 - approach) + 0.8 * amp * approach) * exit;
    // Phase 8 fix: outside the lock the push fades with the exit, so it
    // is exactly 0 at p=1: the old `pushOsc * 0.3` ended wherever the
    // 2.5Hz oscillation happened to be (up to 0.3, i.e. 0.015 z in the
    // scene), a small pop at clash -> next.
    aPush = locking ? pushOsc : pushOsc * 0.3 * exit;
    oPush = locking ? -pushOsc : -pushOsc * 0.3 * exit;
    clashFlash = Math.exp(-Math.pow((pc - 0.5) / 0.08, 2)) * (0.7 + 0.3 * esc);
    camPush = 0.25 * inProfile;
    shake = locking ? 0.02 : 0;
  } else if (beat.type === "circle") {
    aX = 0.15 * beat.dir * Math.sin(pc * Math.PI);
    oX = 0.15 * beat.dir * Math.sin(pc * Math.PI);
    aZ = startA * (1 - pc) - 0.05 * Math.sin(pc * Math.PI);
    oZ = startO * (1 - pc) - 0.05 * Math.sin(pc * Math.PI);
    camPush = 0.08 * Math.sin(pc * Math.PI);
  } else if (beat.type === "measure") {
    // Seme probe: one small step forward and back, net zero.
    aZ = startA * (1 - pc) + 0.06 * Math.sin(pc * Math.PI * 2);
    oZ = startO * (1 - pc) + 0.06 * Math.sin(pc * Math.PI * 2);
  } else if (beat.type === "windup") {
    // Rear foot pushes a half okuri-ashi step during the raise, from
    // wherever the actor already stands.
    aZ = startA + (WINDUP_END_Z - startA) * clamp01((pc - 0.3) / 0.4);
    oZ = startO * (1 - pc);
  } else if (beat.type === "strike") {
    // Fumikomi: the body drives in behind the blade, accelerating
    // (velocity handoff: the strike starts with speed, not from zero).
    // The strike always ends at STRIKE_END_Z, whatever preceded it.
    const strikeCurve = clamp01(0.25 * pc + 0.75 * easeIn(pc));
    aZ = startA + (STRIKE_END_Z - startA) * strikeCurve;
    oZ = startO * (1 - pc);
    aStamp = Math.exp(-Math.pow((1 - pc) / 0.08, 2));
    camPush = 0.25 * strikeCurve;
  } else if (beat.type === "recover") {
    // The lunge unwinds: the transient the strike left behind returns
    // over the beat (after the 200ms zanshin hold at the start). ONLY
    // the fighter who carries a transient unwinds one: the old code
    // gave the reactor the attacker's 0.77 too, teleporting him.
    const returnProg = easeOut(clamp01((pc - 0.25) / 0.75));
    aZ = startA * (1 - returnProg);
    oZ = startO * (1 - returnProg);
  } else if (beat.type === "stagger") {
    // The victim's forced step back is the stance delta; the ATTACKER
    // (other side) unwinds his lunge exactly like a recover. The old
    // code left the other side at 0, so the attacker dropped his 0.77
    // lunge in one frame at strike -> stagger, the same glitch.
    const returnProg = easeOut(clamp01((pc - 0.25) / 0.75));
    aZ = startA * (1 - returnProg);
    oZ = startO * (1 - returnProg);
  } else if (beat.type === "approach") {
    // No intrinsic transient; a carried transient unwinds over the beat.
    aZ = startA * (1 - pc);
    oZ = startO * (1 - pc);
    camPush = 0.12 * Math.sin(pc * Math.PI);
  } else {
    // tsugi / retreat / kamae: no intrinsic transient; a carried one
    // unwinds over the beat instead of dropping in one frame.
    aZ = startA * (1 - pc);
    oZ = startO * (1 - pc);
  }

  // Tremble on held blades (strain, under 8Hz so it cannot alias at 30fps).
  // aKey / oKey are the actor's and the other's sampled keys, so the
  // actor-only tremble (wind-up hold) and tenouchi land on the right
  // fighter whichever side leads the beat.
  const playerIsActor = beat.actor !== "enemy";
  const aKey = playerIsActor ? pKey : eKey;
  const oKey = playerIsActor ? eKey : pKey;
  let aKatX = aKey.katanaRotX;
  let aKatZ = aKey.katanaRotZ;
  let oKatX = oKey.katanaRotX;
  let oKatZ = oKey.katanaRotZ;
  if (beat.type === "clash" && pc > 0.45 && pc < 0.75) {
    aKatX += tremble(0.04, 5.1, true);
    aKatZ += tremble(0.035, 4.3, true);
    oKatX += tremble(0.04, 5.1, true);
    oKatZ += tremble(0.035, 4.3, true);
  }
  if (beat.type === "kamae" && pc > 0.3 && pc < 0.7) {
    aKatX += tremble(0.03, 4.7, true);
    aKatZ += tremble(0.025, 5.3, true);
    oKatX += tremble(0.03, 4.7, true);
    oKatZ += tremble(0.025, 5.3, true);
    camPush = 0.1;
  }
  if (beat.type === "windup" && pc > 0.7) {
    // Phase 8 fix: the hold tremble fades out over the last 10% of the
    // beat, so it is exactly 0 at p=1 and the strike starts clean: the
    // old code left up to 0.035 rad of tremble on the blade at the
    // wind-up -> strike boundary.
    const fade = 1 - clamp01((pc - 0.9) / 0.1);
    aKatZ += tremble(0.035, 3.0, true) * fade;
    aKatX += tremble(0.02, 2.7, true) * fade;
  }
  // Tenouchi snap: the grip tightens in the last 60-90ms before impact.
  if (beat.type === "strike" && pc > 0.8) {
    aKatZ += 0.06 * Math.sin(clamp01((pc - 0.8) / 0.2) * Math.PI);
  }

  const cueP = cueFor(beat.actor === "enemy" ? "other" : "actor", sP.step, sP.dz, sP.dx);
  const cueE = cueFor(beat.actor === "enemy" ? "actor" : "other", sE.step, sE.dz, sE.dx);

  // Assign actor/other to player/enemy. Enemy values are mirrored on
  // katanaRotZ / torsoTwist (his group is rotated PI).
  const assign = (
    f: { katanaRotX: number; katanaRotZ: number; torsoTwist: number; crouch: number; leanX: number; tameAmt: number },
    s: { x: number; z: number },
    tz: number,
    tx: number,
    cue: { footLiftL: number; footLiftR: number; bobY: number; roll: number; stepPhase: number; stepIndex: number },
    stamp: number,
    pushAmt: number,
    mirror: boolean,
  ): SkirmishFighterPose => ({
    x: s.x + tx,
    z: s.z + tz,
    katanaRotX: f.katanaRotX,
    katanaRotZ: mirror ? -f.katanaRotZ : f.katanaRotZ,
    torsoTwist: mirror ? -f.torsoTwist : f.torsoTwist,
    crouch: f.crouch,
    rotY: beat.type === "circle" ? 0.12 * beat.dir * Math.sin(pc * Math.PI) : 0,
    stepPhase: cue.stepPhase,
    stepIndex: cue.stepIndex,
    footLiftL: cue.footLiftL,
    footLiftR: cue.footLiftR,
    leanX: f.leanX,
    tameAmt: f.tameAmt,
    stamp,
    bobY: cue.bobY,
    roll: cue.roll,
    pushAmt,
  });
  const playerKey = playerIsActor ? { katanaRotX: aKatX, katanaRotZ: aKatZ, torsoTwist: aKey.torsoTwist, crouch: aKey.crouch, leanX: aKey.leanX, tameAmt: aKey.tameAmt } : { katanaRotX: oKatX, katanaRotZ: oKatZ, torsoTwist: oKey.torsoTwist, crouch: oKey.crouch, leanX: oKey.leanX, tameAmt: oKey.tameAmt };
  const enemyKey = playerIsActor ? { katanaRotX: oKatX, katanaRotZ: oKatZ, torsoTwist: oKey.torsoTwist, crouch: oKey.crouch, leanX: oKey.leanX, tameAmt: oKey.tameAmt } : { katanaRotX: aKatX, katanaRotZ: aKatZ, torsoTwist: aKey.torsoTwist, crouch: aKey.crouch, leanX: aKey.leanX, tameAmt: aKey.tameAmt };
  const playerTZ = playerIsActor ? aZ : oZ;
  const playerTX = playerIsActor ? aX : oX;
  const enemyTZ = playerIsActor ? oZ : aZ;
  const enemyTX = playerIsActor ? oX : aX;
  const playerPush = playerIsActor ? aPush : oPush;
  const enemyPush = playerIsActor ? oPush : aPush;
  const playerStamp = playerIsActor ? aStamp : 0;
  const enemyStamp = playerIsActor ? 0 : aStamp;
  return {
    player: assign(playerKey, sP, playerTZ, playerTX, cueP, playerStamp, playerPush, false),
    enemy: assign(enemyKey, sE, enemyTZ, enemyTX, cueE, enemyStamp, enemyPush, true),
    clashFlash,
    camPush,
    shake,
  };
}
