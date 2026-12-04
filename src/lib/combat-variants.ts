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
  const strikeMs = v.arc === "thrust" ? 450 : 500;
  const defendMs = v.arc === "thrust" ? 500 : 600;
  const struggleMs = STRUGGLE_MS[v.footwork];
  const resolveMs = 600;
  const totalMs = chargeMs + strikeMs + defendMs + struggleMs + resolveMs;
  return {
    chargeMs,
    strikeMs,
    defendMs,
    struggleMs,
    resolveMs,
    totalMs,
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
}

// ---------------------------------------------------------------------------
// PHASE 7 — continuous skirmish loop (Worker 4).
// ---------------------------------------------------------------------------
// Maxwell's live play-test complaint (2026-12-04 17:37 WAT): "they just
// hit and they rest... there's no actual action going on... the samurai
// themselves they don't fight they don't actually go through a sequence."
// The resolve exchange (five beats, above) is only the END of the round.
// This section is the REST of the round: a living duel that runs
// continuously through the open + locked phases, built from short
// randomized beats (~1.5-2.5s, shorter in the locked escalation window),
// never the same beat twice in a row, escalating as the clock runs down.
//
// Design rules (all enforced by the pure helpers here, unit-tested):
// - The PLAN is data: planSkirmish(roundMs) lays out the whole round's
//   beats up front (types, durations, actors, directions) from the live
//   ROUND_MS / LOCK_AT_MS, so the 30s -> 10s change needs no scene edit.
// - STANCE continuity: every beat leaves a persistent stance delta
//   (approach = closer, retreat = further, circle = lateral drift). The
//   scene lerps the stance from -> to across the beat and commits it at
//   the boundary, so a fighter NEVER teleports between beats. The pose
//   at p=0 is exactly the from-stance and at p=1 exactly the to-stance.
// - KATANA continuity: every transient katana/twist/crouch term is 0 at
//   p=0 and p=1, so the blade is always at READY at a beat boundary —
//   and the resolving phase eases the whole skirmish out before the
//   exchange starts, so the resolve never snaps from a mid-swing pose.
// - The scene applies the pose as an OFFSET on top of the idle fighter
//   (breathing/sway keep running underneath), and only while no exchange
//   is active; the exchange block owns the fighters untouched.
// - Reduced motion: the scene damps the skirmish blend to 0 — the
//   fighters fall back to the (already damped) idle, no sparks, no shake.

export type SkirmishBeatType =
  | "approach"
  | "feint"
  | "clash"
  | "retreat"
  | "circle"
  | "guard";

export type SkirmishActor = "player" | "enemy" | "both";

export interface SkirmishBeat {
  type: SkirmishBeatType;
  durationMs: number;
  actor: SkirmishActor;
  /** Circle direction: -1 = screen-left, +1 = screen-right. */
  dir: -1 | 1;
  /** 0.7..1 — how committed the approach is (approach beats only). */
  close: number;
}

export interface SkirmishPlan {
  beats: SkirmishBeat[];
  totalMs: number;
  /** ms into the round where the escalation window opens (== LOCK_AT_MS). */
  escalationAtMs: number;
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
  /** Lateral offset (world units) — stance + transient. */
  x: number;
  /** Toward-opponent offset (world units) — stance + transient. */
  z: number;
  katanaRotX: number;
  katanaRotZ: number;
  torsoTwist: number;
  /** 0..1 crouch. */
  crouch: number;
  /** Extra group rotation.y. */
  rotY: number;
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

const SKIRMISH_TYPES: SkirmishBeatType[] = [
  "approach",
  "feint",
  "clash",
  "retreat",
  "circle",
  "guard",
];

/**
 * Lay out one round's skirmish beats. Durations 1500-2500ms while the
 * round is open, 1000-1500ms once the locked escalation window opens
 * (escalationAtMs = lockAtMs, so the pace quickens exactly when the
 * clock locks). Never the same type twice in a row; the first beat is
 * never a clash (the fighters are still at full distance); single-actor
 * beats alternate who leads so neither fighter is always the aggressor.
 * `rand` is injectable so the plan is unit-testable with a seeded rng.
 */
export function planSkirmish(
  roundMs: number,
  lockAtMs: number,
  rand: () => number = Math.random,
): SkirmishPlan {
  const escalationAtMs = Math.max(0, Math.min(lockAtMs, roundMs));
  const beats: SkirmishBeat[] = [];
  let t = 0;
  let prevType: SkirmishBeatType | null = null;
  let prevPrevType: SkirmishBeatType | null = null;
  let prevActor: SkirmishActor | null = null;
  while (t < roundMs) {
    const remaining = roundMs - t;
    const escalated = t >= escalationAtMs;
    let dur = escalated ? 1000 + rand() * 500 : 1500 + rand() * 1000;
    if (dur > remaining) dur = remaining;
    const d = Math.round(dur);
    if (d < 700) {
      // Tail too short for its own beat: fold it into the last beat.
      if (beats.length > 0) beats[beats.length - 1].durationMs += remaining;
      t = roundMs;
      break;
    }
    let type = SKIRMISH_TYPES[Math.floor(rand() * SKIRMISH_TYPES.length)];
    let guardN = 0;
    // Never the same type twice in a row — and never the same type
    // twice within three beats either, so a short 10s round (4-6 beats)
    // cannot come out 60% guard. With 6 types there are always >= 4
    // legal picks, so the loop always terminates.
    while (
      (type === prevType ||
        type === prevPrevType ||
        (beats.length === 0 && type === "clash")) &&
      guardN++ < 10
    ) {
      type = SKIRMISH_TYPES[Math.floor(rand() * SKIRMISH_TYPES.length)];
    }
    let actor: SkirmishActor;
    if (type === "clash" || type === "guard" || type === "circle") {
      actor = "both";
    } else {
      actor = rand() < 0.5 ? "player" : "enemy";
      if (actor === prevActor && rand() < 0.7) {
        actor = actor === "player" ? "enemy" : "player";
      }
    }
    beats.push({
      type,
      durationMs: d,
      actor,
      dir: rand() < 0.5 ? -1 : 1,
      close: 0.7 + rand() * 0.3,
    });
    prevPrevType = prevType;
    prevType = type;
    prevActor = actor;
    t += d;
  }
  return { beats, totalMs: t, escalationAtMs };
}

/** The persistent stance change a beat leaves behind (committed at the
    beat boundary). Approach closes distance, retreat opens it, circle
    drifts both fighters laterally together (an orbit, not a sidestep),
    clash ends a touch closer; feint and guard leave the stance alone. */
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
    case "feint":
    case "guard":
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

/** Block katana (defender's blade across the body) — same pose the
    resolve exchange uses, so a guard beat reads as the same block. */
const SKIRMISH_BLOCK: [number, number] = [-0.15, 1.35];
/** Clash katana (blades meet at the centre point) — same as clashPose. */
const SKIRMISH_CLASH: [number, number] = [-0.55, -0.85];

/**
 * One skirmish beat's pose at progress p (0..1). The stance lerps
 * from -> to across the beat (easeInOut — the persistent position
 * change); every katana / twist / crouch term is a transient that is 0
 * at p=0 and p=1, so the blade is at READY at every beat boundary.
 * `escalation` 0..1 (locked phase) lifts amplitudes ~15% and brightens
 * the clash flash. Returned per-fighter z is "toward the opponent";
 * the scene multiplies by each fighter's dirZ. Enemy katanaRotZ /
 * torsoTwist are pre-mirrored (his group is rotated PI — same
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
): SkirmishPose {
  const pc = clamp01(p);
  const esc = clamp01(escalation);
  const amp = 1 + 0.15 * esc;
  const pulse = Math.sin(pc * Math.PI); // 0 at both ends, 1 mid-beat
  const tremble = (a: number, hz: number, on: boolean) =>
    on ? a * Math.sin(pc * beat.durationMs * 0.012 * hz + beat.durationMs) : 0;

  // stance lerp: the persistent position change, eased across the beat.
  const sp = easeInOut(pc);
  const sP: SkirmishStance = {
    x: lerp(fromP.x, toP.x, sp),
    z: lerp(fromP.z, toP.z, sp),
  };
  const sE: SkirmishStance = {
    x: lerp(fromE.x, toE.x, sp),
    z: lerp(fromE.z, toE.z, sp),
  };

  const mk = (): SkirmishFighterPose => ({
    x: 0,
    z: 0,
    katanaRotX: READY.rotX,
    katanaRotZ: READY.rotZ,
    torsoTwist: 0,
    crouch: 0,
    rotY: 0,
  });
  const actorPose = mk();
  const otherPose = mk();
  let clashFlash = 0;
  let camPush = 0;
  let shake = 0;

  if (beat.type === "approach") {
    // Step in (the stance lerp IS the step) with the blade lifting and
    // the body coiling; the reactor braces a fraction.
    actorPose.katanaRotX = READY.rotX - 0.2 * pulse;
    actorPose.katanaRotZ = READY.rotZ - 0.35 * pulse;
    actorPose.torsoTwist = -0.15 * pulse;
    actorPose.crouch = 0.06 * pulse;
    otherPose.katanaRotZ = READY.rotZ - 0.15 * pulse;
    otherPose.torsoTwist = 0.05 * pulse;
    camPush = 0.12 * pulse;
  } else if (beat.type === "feint") {
    // A quick dart in and out with a blade flick; the reactor flinches.
    actorPose.z = 0.35 * amp * pulse;
    actorPose.katanaRotX = READY.rotX - 0.25 * pulse;
    actorPose.torsoTwist = 0.2 * pulse;
    otherPose.torsoTwist = -0.12 * pulse;
    otherPose.katanaRotZ = READY.rotZ - 0.2 * pulse;
    camPush = 0.08 * pulse;
  } else if (beat.type === "clash") {
    // Both step in, blades meet at p~0.5 and LOCK (tremble + sparks),
    // then part. The lock is the beat Maxwell asked for: a bind, not a
    // single swing.
    const inProfile =
      pc < 0.45 ? easeOut(pc / 0.45) : pc < 0.75 ? 1 : 1 - easeOut((pc - 0.75) / 0.25);
    const locking = pc > 0.45 && pc < 0.75;
    for (const f of [actorPose, otherPose]) {
      f.z = 0.8 * amp * inProfile;
      f.katanaRotX = lerp(READY.rotX, SKIRMISH_CLASH[0], inProfile) + tremble(0.04, 5.1, locking);
      f.katanaRotZ = lerp(READY.rotZ, SKIRMISH_CLASH[1], inProfile) + tremble(0.035, 4.3, locking);
      f.torsoTwist = 0.15 * inProfile;
    }
    clashFlash = Math.exp(-Math.pow((pc - 0.5) / 0.08, 2)) * (0.7 + 0.3 * esc);
    camPush = 0.25 * inProfile;
    shake = locking ? 0.02 : 0;
  } else if (beat.type === "retreat") {
    // Step back (the stance lerp IS the step), blade dropping low, a
    // half-crouch; the other fighter follows a fraction.
    actorPose.katanaRotZ = READY.rotZ + 0.2 * pulse;
    actorPose.crouch = 0.1 * pulse;
    actorPose.torsoTwist = 0.1 * pulse;
    otherPose.katanaRotZ = READY.rotZ - 0.1 * pulse;
  } else if (beat.type === "circle") {
    // Both drift laterally together (the stance lerp IS the orbit) with
    // an extra sidestep pulse and a turn to keep facing each other.
    for (const f of [actorPose, otherPose]) {
      f.x = 0.15 * beat.dir * pulse;
      f.rotY = 0.12 * beat.dir * pulse;
      f.katanaRotZ = READY.rotZ - 0.15 * pulse;
      f.z = -0.05 * pulse;
    }
    camPush = 0.08 * pulse;
  } else {
    // guard: both raise the blade across the body and HOLD it with a
    // strain tremble, then lower. Same block pose as the resolve.
    const blockProfile =
      pc < 0.3 ? easeOut(pc / 0.3) : pc < 0.7 ? 1 : 1 - easeOut((pc - 0.7) / 0.3);
    const holding = pc > 0.3 && pc < 0.7;
    for (const f of [actorPose, otherPose]) {
      f.katanaRotX =
        lerp(READY.rotX, SKIRMISH_BLOCK[0], blockProfile) + tremble(0.03, 4.7, holding);
      f.katanaRotZ =
        lerp(READY.rotZ, SKIRMISH_BLOCK[1], blockProfile) + tremble(0.025, 5.3, holding);
      f.crouch = 0.12 * blockProfile;
      f.torsoTwist = 0.08 * blockProfile;
    }
    camPush = 0.1 * blockProfile;
  }

  // Assign actor/other to player/enemy. Enemy values are mirrored on
  // katanaRotZ / torsoTwist (his group is rotated PI).
  const assign = (
    f: SkirmishFighterPose,
    s: SkirmishStance,
    mirror: boolean,
  ): SkirmishFighterPose => ({
    x: s.x + f.x,
    z: s.z + f.z,
    katanaRotX: f.katanaRotX,
    katanaRotZ: mirror ? -f.katanaRotZ : f.katanaRotZ,
    torsoTwist: mirror ? -f.torsoTwist : f.torsoTwist,
    crouch: f.crouch,
    rotY: f.rotY,
  });
  const playerF = beat.actor === "enemy" ? otherPose : actorPose;
  const enemyF = beat.actor === "enemy" ? actorPose : otherPose;
  return {
    player: assign(playerF, sP, false),
    enemy: assign(enemyF, sE, true),
    clashFlash,
    camPush,
    shake,
  };
}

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

  // Tremble: small high-frequency shake on the held blade so the charge
  // and the struggle read as strain, not a frozen pose. ~4-6 Hz: fast
  // enough to read as strain, slow enough not to alias at 60fps.
  const tremble = (amp: number, hz: number) =>
    amp * Math.sin(t * 0.012 * hz + v.id.length);

  if (beat === "charge") {
    // Raise the blade over the first 55% of the charge, then HOLD it —
    // the telegraph. The hold is the beat Maxwell asked for.
    const raise = easeOut(clamp01(beatT / 0.55));
    katanaRotX = lerp(READY.rotX, k.w[0], raise);
    katanaRotZ = lerp(READY.rotZ, k.w[1], raise);
    charge = raise;
    if (beatT > 0.55) {
      katanaRotZ += tremble(0.035, 3.2);
      katanaRotX += tremble(0.02, 2.7);
    }
    // Coil: slight crouch + a half-step back, then stillness.
    crouch = 0.1 * Math.sin(clamp01(beatT / 0.5) * Math.PI);
    stepBack = 0.06 * Math.sin(clamp01(beatT / 0.5) * Math.PI);
    torsoTwist = -0.35 * raise;
    camPush = 0.25 * raise;
    blockAmt = 0.4 * raise;
    blockKatanaRotX = lerp(READY.rotX, BLOCK_READY[0], raise);
    blockKatanaRotZ = lerp(READY.rotZ, BLOCK_READY[1], raise);
    if (v.footwork === "plant") crouch = Math.max(crouch, 0.12 * raise);
    if (v.footwork === "retreat") stepBack = Math.max(stepBack, 0.4 * raise);
  } else if (beat === "strike") {
    // The slash itself: fast, committed. Lunge peaks here; arc ramps.
    const s = easeIn(beatT);
    katanaRotX = lerp(k.w[0], k.s[0], s);
    katanaRotZ = lerp(k.w[1], k.s[1], s);
    charge = 1;
    lunge = isDraw ? 0.5 * s : s;
    torsoTwist = lerp(-0.35, 0.3, s);
    arcOpacity = 0.95 * Math.sin(clamp01(beatT / 0.85) * Math.PI * 0.5);
    arcScale = 0.8 + 0.3 * s;
    camPush = 0.25 + 0.6 * s;
    if (v.camera === "angle-shift") camShiftX = 0.55 * Math.sin(s * Math.PI);
    if (v.footwork === "sidestep") stepX = 0.45 * Math.sin(s * Math.PI);
    if (v.footwork === "spin") spinY = Math.PI * 2 * easeInOut(s);
    if (v.footwork === "plant") crouch = 0.18 * Math.sin(s * Math.PI);
    if (v.footwork === "retreat") stepBack = 0.4 * (1 - s);
    blockAmt = 0.4 + 0.6 * s;
    blockKatanaRotX = lerp(BLOCK_READY[0], BLOCK_POSE[0], s);
    blockKatanaRotZ = lerp(BLOCK_READY[1], BLOCK_POSE[1], s);
  } else if (beat === "defend") {
    // Blades meet: attacker holds the slash-end key, defender's blade is
    // fully across the body. The arc has done its job and fades.
    katanaRotX = k.s[0];
    katanaRotZ = k.s[1];
    charge = 1;
    lunge = isDraw ? 0.5 : 0.9;
    torsoTwist = 0.3 * (1 - beatT * 0.3);
    arcOpacity = 0.35 * (1 - beatT);
    arcScale = 1.1;
    camPush = 0.85 - 0.15 * beatT;
    blockAmt = 1;
    blockKatanaRotX = BLOCK_POSE[0];
    blockKatanaRotZ = BLOCK_POSE[1];
    if (v.footwork === "sidestep") stepX = 0.45 * (1 - beatT * 0.4);
    if (v.footwork === "plant") crouch = 0.18 * (1 - beatT * 0.3);
  } else if (beat === "struggle") {
    // Blades LOCKED: both strain. Blades tremble, bodies lean in with a
    // slow push-pulse, sparks + small shake. Nothing here is a still.
    katanaRotX = k.s[0] + tremble(0.05, 5.1);
    katanaRotZ = k.s[1] + tremble(0.045, 4.3);
    charge = 1;
    clashAmt = Math.min(1, beatT / 0.25);
    lunge = (isDraw ? 0.5 : 0.9) + 0.05 * Math.sin(beatT * Math.PI * 2.5);
    torsoTwist = 0.2 + 0.08 * Math.sin(beatT * Math.PI * 3);
    arcOpacity = 0;
    camPush = 0.7;
    shake = 0.02 * clashAmt;
    blockAmt = 1;
    blockKatanaRotX = BLOCK_POSE[0] + tremble(0.05, 4.7);
    blockKatanaRotZ = BLOCK_POSE[1] + tremble(0.04, 5.3);
    if (v.footwork === "plant") crouch = 0.14;
    if (v.footwork === "sidestep") stepX = 0.3;
  } else {
    // resolve: the block breaks (win/lose — the scene fires flinch +
    // knockback at hitMs) or both step back from the bind (draw).
    // Attacker recovers to ready; lunge unwinds.
    const r = easeOut(beatT);
    katanaRotX = lerp(k.s[0], READY.rotX, r);
    katanaRotZ = lerp(k.s[1], READY.rotZ, r);
    charge = 1 - r;
    lunge = (isDraw ? 0.5 : 0.9) * (1 - r);
    stepBack = isDraw ? 0.3 * r : 0;
    torsoTwist = 0.2 * (1 - r);
    arcOpacity = 0;
    camPush = 0.7 * (1 - r);
    blockAmt = 1 - r;
    blockKatanaRotX = lerp(BLOCK_POSE[0], READY.rotX, r);
    blockKatanaRotZ = lerp(BLOCK_POSE[1], READY.rotZ, r);
    if (v.footwork === "plant") crouch = 0.14 * (1 - r);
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
  };
}
