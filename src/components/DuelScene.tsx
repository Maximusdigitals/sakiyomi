"use client";

/* Sakiyomi Perps — duel scene (full build).
   TRACK A (Phase 6 revised, 2026-12-04): FULLSCREEN — the scene fills
   the entire 390x844 screen edge to edge as the background layer the
   floating UI sits on. The camera is pulled back (z 5.4) for the tall
   portrait aspect so the spread-out fighters never clip at the sides.
   CAMERA (Maxwell 11:31 WAT): third-person OVER-THE-SHOULDER — behind and
   slightly above the player's samurai, angled down from the top of his head.
   Player seen from the back, full form, katana in hand; enemy faces camera.
   VISUAL DIRECTION (Maxwell 11:47 WAT): CLEAN ACTUAL JAPAN — white/black
   scenery (pale paper arena/sky, ink accents), sakura trees + drifting
   petals, traditional dueling ring with STONES around it, vermillion torii.
   Player: WHITE kimono, ink trim, gold accents, 先読み back-print in ink
   (the Hyperliquid-mint proposal is RETIRED). Opponent: Solana kimono
   (purple robe, green sash/headband). Both fighters: human proportions,
   full-length kimono, longer katana with a proper guard.
   API: the scene is visual-only — driven ONLY by props, no click-to-strike,
   no window.__duel* hooks of any kind. Damage numbers are the HUD's job,
   not the scene's; the scene keeps flash + flinch subtle and clean.
   Combat is data-driven (src/lib/combat-variants.ts): 15 variants, the
   scene plays the picked one parametrically. */

import { useEffect, useRef } from "react";
import { useReducedMotionPref } from "../lib/motion";
import * as THREE from "three";
import {
  pickVariant,
  exchangePose,
  variantBeats,
  beatAt,
  planSkirmish,
  skirmishPose,
  skirmishStanceDelta,
  clampStance,
  addStance,
  idleTorsoScaleY,
  idleSwayX,
  idleKatanaRotZ,
  springStep,
  clamp01,
  lerp,
  type CombatVariant,
  type ExchangeOutcome,
  type ExchangeBeats,
  type RoundTemplate,
  type SkirmishFighterPose,
  type SkirmishPlan,
  type SkirmishStance,
} from "../lib/combat-variants";
import { ROUND_MS, LOCK_AT_MS } from "../lib/duel";
import { arcBrushPaths, arcHex } from "../lib/painted-poses";

export type { ExchangeOutcome };
export interface ExchangeEvent {
  outcome: ExchangeOutcome;
  nonce: number;
}
export type DuelPhase = "open" | "locked" | "resolving" | "result";

export interface DuelSceneProps {
  /** Set at result start; scene plays one variant, then calls onExchangeDone. */
  exchange: ExchangeEvent | null;
  phase: DuelPhase;
  /** 0..100 */
  playerLifePct: number;
  /** 0..100 */
  enemyLifePct: number;
  onExchangeDone: () => void;
}

type Palette = {
  robe: number;
  dark: number; // ink under-robe / trim
  accent: number; // headband, sash, trim accent
  accent2: number; // secondary accent
  skin: number;
  blade: number;
};

/* White kimono, ink trim, gold accents only. No mint. */
const PLAYER: Palette = {
  robe: 0xf7f3e8,
  dark: 0x1a1712,
  accent: 0xc9a227,
  accent2: 0x1a1712,
  skin: 0xd9b48f,
  blade: 0xeaeaea,
};

/* Solana kimono: purple robe, green sash/headband. */
const OPPONENT: Palette = {
  robe: 0x6d28b8,
  dark: 0x1a0b2e,
  accent: 0x14f195,
  accent2: 0x9945ff,
  skin: 0xd9b48f,
  blade: 0xe8e2f5,
};

/* PHASE 4 (Worker 3 — scene/characters): smooth shading is the default for
   the fighters. flatShading was faceting every sphere/cylinder (skull,
   skirt, sleeves, shoulders) — a large part of the "boxy Java" read.
   Smooth normals cost nothing: same geometry, same triangle count, no
   per-frame work. Boxes keep their hard edges (a blade IS flat), so only
   the curved forms soften. */
function std(
  color: number,
  opts: { emissive?: number; ei?: number; rough?: number; metal?: number } = {},
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.85,
    metalness: opts.metal ?? 0.08,
    flatShading: false,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.ei ?? 1,
  });
}

/* NOTE (Phase 4, perf A/B 2026-12-03): the robe was first given a
   MeshPhysicalMaterial sheen. It looked good, but on this VM's software
   renderer (SwiftShader) it HALVED the frame rate (2.2–2.6 fps vs 4.0–4.8
   with the sheen off, same scene, same contention) — the sheen lobe is
   pure fragment cost on a big screen area. The robe therefore stays a
   MeshStandardMaterial: the smooth-normal + softer-roughness change is
   where the visual win is, and it costs nothing. Sheen is NOT worth
   re-adding without a real-GPU measurement on Maxwell's iPhone. */

/** Soft radial blob-shadow texture (opaque centre fading to transparent),
    so the fighters' shadows fall off softly instead of ending in a hard
    disc edge. One shared texture; same geometry, same draw calls. No
    shadow maps anywhere — the renderer still has shadowMap disabled. */
let softShadowTex: THREE.CanvasTexture | null = null;
function getSoftShadowTex(): THREE.CanvasTexture {
  if (softShadowTex) return softShadowTex;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, "rgba(26,23,18,0.55)");
  grad.addColorStop(0.55, "rgba(26,23,18,0.28)");
  grad.addColorStop(1, "rgba(26,23,18,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  softShadowTex = new THREE.CanvasTexture(c);
  return softShadowTex;
}

/**
 * PHASE 6 (hybrid) — ink-wash texture, painted in code: mottled wash
 * blotches, long brush streaks, paper speckles and a few metallic flecks
 * (gold on the white kimono, Solana green on the purple). Original art,
 * never the reference's pixels. Baked into the robe material's map so
 * the low-poly figure reads as painted, not plastic. One canvas per
 * fighter; zero per-frame cost.
 */
function inkWashTexture(p: {
  base: string;
  dark: string;
  light: string;
  fleck: string;
}): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = p.base;
  g.fillRect(0, 0, 256, 256);
  // wash blotches: soft radial blooms, alternating dark / light
  for (let i = 0; i < 26; i++) {
    const x = (i * 97) % 256;
    const y = (i * 173) % 256;
    const r = 18 + ((i * 53) % 60);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, i % 3 === 0 ? p.light : p.dark);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = 0.1 + (i % 5) * 0.02;
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  // long brush streaks (vertical, low alpha — kimono fold direction)
  for (let i = 0; i < 9; i++) {
    const x = (i * 37) % 256;
    g.strokeStyle = p.dark;
    g.globalAlpha = 0.05 + (i % 3) * 0.02;
    g.lineWidth = 3 + (i % 4) * 2;
    g.beginPath();
    g.moveTo(x, 0);
    g.bezierCurveTo(x + 14, 90, x - 10, 170, x + 6, 256);
    g.stroke();
  }
  g.globalAlpha = 1;
  // speckles: paper grain + a metallic fleck every 9th dot
  for (let i = 0; i < 420; i++) {
    const x = (i * 41) % 256;
    const y = (i * 113) % 256;
    g.fillStyle = i % 9 === 0 ? p.fleck : p.dark;
    g.globalAlpha = 0.05 + (((i * 7) % 10) / 10) * 0.08;
    g.fillRect(x, y, 1 + (i % 2), 1 + ((i * 3) % 2));
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function box(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

function cyl(
  rt: number,
  rb: number,
  h: number,
  seg: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  return m;
}

/** 先読み back-print, drawn in code on a canvas (procedural, no downloads).
    Noto Serif CJK renders the kanji; ink on transparent so the white robe
    shows through. Vertical stack, gold seal underneath. */
function backPrintTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 384;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 384);
  g.fillStyle = "#1a1712";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "900 96px 'Noto Serif CJK JP', 'Hiragino Mincho ProN', serif";
  g.fillText("先", 128, 74);
  g.fillText("読", 128, 178);
  g.fillText("み", 128, 282);
  // gold seal stamp
  g.fillStyle = "#c9a227";
  g.fillRect(100, 322, 56, 44);
  g.fillStyle = "#f7f3e8";
  g.font = "900 30px 'Noto Serif CJK JP', serif";
  g.fillText("印", 128, 345);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type FlashMat = {
  mat: THREE.MeshStandardMaterial;
  base: THREE.Color;
  baseI: number;
};

type Fighter = {
  group: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  katanaPivot: THREE.Group;
  katanaTip: THREE.Object3D;
  katanaBase: THREE.Object3D;
  tailL: THREE.Mesh;
  tailR: THREE.Mesh;
  /** Phase 8: named sandals so the step cue can lift them (okuri-ashi). */
  footL: THREE.Mesh;
  footR: THREE.Mesh;
  cracks: THREE.Mesh[];
  shadow: THREE.Mesh;
  flashMats: FlashMat[];
  baseX: number;
  baseZ: number;
  baseRotY: number;
  /** +1 = moves toward +Z when lunging (enemy), -1 = toward -Z (player). */
  dirZ: number;
  /** rotation.x sign for "leaning back" (away from the opponent). */
  backSign: number;
  knock: { x: number; v: number };
  flinch: number;
  flash: number;
  lifePct: number;
};

/** One human-proportioned samurai in a full-length kimono. Built facing +Z
    locally; the caller rotates the group (player: PI, back to camera). */
function buildSamurai(p: Palette, isPlayer: boolean): Fighter {
  const group = new THREE.Group();
  const flashMats: FlashMat[] = [];
  const track = (mat: THREE.MeshStandardMaterial) => {
    flashMats.push({ mat, base: mat.emissive.clone(), baseI: mat.emissiveIntensity });
    return mat;
  };

  // Phase-4 materials: softer robe/skin, polished steel. Roughness and
  // metalness only — no new geometry here, no new per-frame work. (The
  // cloth-sheen idea was A/B'd out: it halved SwiftShader fps — see the
  // note where cloth() used to be. Smooth normals do the heavy lifting.)
  // PHASE 6: the robe wears the ink-wash map (colour baked into the
  // texture; material colour stays white so the map shows true).
  const robeMat = track(
    new THREE.MeshStandardMaterial({
      map: inkWashTexture(
        isPlayer
          ? { base: "#f7f3e8", dark: "rgba(26,23,18,0.4)", light: "rgba(255,255,255,0.55)", fleck: "rgba(201,162,39,0.65)" }
          : { base: "#6d28b8", dark: "rgba(26,11,46,0.5)", light: "rgba(153,69,255,0.45)", fleck: "rgba(20,241,145,0.6)" },
      ),
      roughness: 0.72,
      metalness: 0.08,
    }),
  );
  const darkMat = track(std(p.dark, { rough: 0.75 }));
  const accentMat = track(std(p.accent, { emissive: p.accent, ei: 0.35, rough: 0.5 }));
  const accent2Mat = track(std(p.accent2, { emissive: p.accent2, ei: 0.3, rough: 0.6 }));
  const skinMat = track(std(p.skin, { rough: 0.55 }));
  const bladeMat = track(std(p.blade, { emissive: 0xffffff, ei: 0.08, rough: 0.22, metal: 0.6 }));
  const goldMat = track(
    std(0xc9a227, { emissive: 0xc9a227, ei: 0.25, rough: 0.32, metal: 0.85 }),
  );

  // --- Sandals (just peeking out under the robe hem) ---
  // Phase 8: named children (footL / footR) so the step cue in the rAF
  // loop can lift the lead sandal per okuri-ashi step. 4 extra draw
  // calls total for both fighters, no new textures.
  const footL = box(0.13, 0.05, 0.26, darkMat, -0.12, 0.025, 0.04);
  const footR = box(0.13, 0.05, 0.26, darkMat, 0.12, 0.025, 0.04);
  group.add(footL, footR);

  // --- Kimono skirt: full-length tapered robe, ankles to waist ---
  const skirt = cyl(0.24, 0.37, 1.02, 10, robeMat, 0, 0.59, 0);
  group.add(skirt);
  // front overlap flap + ink trim line (kimono cross-over)
  const flap = box(0.13, 0.92, 0.02, robeMat, 0.05, 0.6, 0.33);
  flap.rotation.z = 0.22;
  group.add(flap);
  const trim = box(0.025, 0.92, 0.022, darkMat, -0.02, 0.6, 0.335);
  trim.rotation.z = 0.22;
  group.add(trim);

  // --- Torso group (breathes; waist at y 1.07) ---
  const torso = new THREE.Group();
  torso.position.y = 1.07;
  group.add(torso);
  // kimono upper body
  torso.add(cyl(0.22, 0.26, 0.5, 10, robeMat, 0, 0.25, 0));
  // collar V (crossed, front)
  const colL = box(0.07, 0.34, 0.02, darkMat, -0.07, 0.38, 0.21);
  colL.rotation.z = 0.5;
  const colR = box(0.07, 0.34, 0.02, darkMat, 0.07, 0.38, 0.21);
  colR.rotation.z = -0.5;
  torso.add(colL, colR);
  // obi sash: a WRAPPING band (short cylinder, same 10-seg budget as the
  // torso) instead of the old flat box slab — the box was narrower than the
  // torso front-to-back, so the body poked out past the sash from the side.
  // The knot stays a small box at the back: a tied knot is a lump.
  torso.add(cyl(0.27, 0.28, 0.13, 10, accentMat, 0, 0.03, 0));
  torso.add(box(0.14, 0.16, 0.1, accentMat, 0, 0.03, -0.27));
  // soft shoulders (rounded, not plates)
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6), robeMat);
  shoulders.scale.set(1.55, 0.5, 0.9);
  shoulders.position.y = 0.48;
  torso.add(shoulders);
  // shoulder trim line
  torso.add(box(0.56, 0.025, 0.3, accent2Mat, 0, 0.52, 0));

  // --- Wide kimono sleeves ---
  const sleeveL = cyl(0.07, 0.14, 0.52, 8, robeMat, -0.32, 0.28, 0.02);
  sleeveL.rotation.z = 0.32;
  torso.add(sleeveL);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), skinMat);
  handL.position.set(-0.42, 0.04, 0.04);
  torso.add(handL);
  const sleeveR = cyl(0.07, 0.13, 0.48, 8, robeMat, 0.3, 0.3, 0.1);
  sleeveR.rotation.z = -0.45;
  sleeveR.rotation.x = -0.35;
  torso.add(sleeveR);

  // --- Right forearm (skin) reaching to the katana grip ---
  const foreR = cyl(0.045, 0.04, 0.3, 6, skinMat, 0.36, 0.16, 0.24);
  foreR.rotation.x = -1.0;
  foreR.rotation.z = -0.3;
  torso.add(foreR);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), skinMat);
  handR.position.set(0.3, 0.06, 0.36);
  torso.add(handR);

  // --- Head group (proper human proportion: head ~1/7.5 of height) ---
  const head = new THREE.Group();
  head.position.y = 0.56; // -> ~1.63 world
  torso.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), skinMat);
  skull.position.y = 0.12;
  skull.scale.set(1, 1.12, 0.98);
  head.add(skull);
  // hair cap + topknot
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), darkMat);
  hair.scale.set(1, 0.78, 1);
  hair.position.set(0, 0.17, -0.02);
  head.add(hair);
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), darkMat);
  knot.position.set(0, 0.28, -0.04);
  head.add(knot);
  // headband + knot + two fluttering tails (at the BACK of the head)
  const band = cyl(0.132, 0.132, 0.045, 10, accentMat, 0, 0.15, 0);
  head.add(band);
  head.add(box(0.08, 0.07, 0.05, accentMat, 0, 0.15, -0.13));
  const tailL = box(0.045, 0.26, 0.012, accentMat, -0.05, 0.02, -0.15);
  const tailR = box(0.045, 0.3, 0.012, accentMat, 0.05, 0.0, -0.15);
  tailL.rotation.x = 0.35;
  tailR.rotation.x = 0.45;
  head.add(tailL, tailR);

  // --- Katana: longer blade, proper gold guard (tsuba) ---
  const katanaPivot = new THREE.Group();
  katanaPivot.position.set(0.2, 0.24, 0.38); // grip, front-right of the torso
  torso.add(katanaPivot);
  const grip = cyl(0.03, 0.03, 0.24, 6, darkMat, 0, 0.1, 0);
  katanaPivot.add(grip);
  const tsuba = cyl(0.1, 0.1, 0.022, 10, goldMat, 0, 0.23, 0);
  katanaPivot.add(tsuba);
  // blade: enemy's is THICKER so it reads at 390px (verifier fix #4).
  // Kept shorter than the prototype's beam-like 0.95 so the katana reads
  // as held, not as a lightsaber pole; low emissive so it does not glow.
  // Phase-3 polish: the enemy's blade ALSO turns ~32° toward the camera
  // (rotation.y is never overwritten by idle/exchange code, which only
  // touches rotation.x/z) so its flat face — not its hairline edge —
  // faces the viewer. Without this the enemy blade read as a 1px line.
  const bladeW = isPlayer ? 0.035 : 0.075;
  const bladeD = isPlayer ? 0.075 : 0.11;
  const blade = box(bladeW, 0.82, bladeD, bladeMat, 0, 0.65, 0);
  katanaPivot.add(blade);
  const bladeTipSeg = box(bladeW * 0.85, 0.18, bladeD * 0.85, bladeMat, 0, 1.12, -0.03);
  bladeTipSeg.rotation.x = -0.12;
  katanaPivot.add(bladeTipSeg);
  // bright cutting edge
  const edge = box(0.008, 1.1, 0.014, accentMat, 0, 0.76, bladeD / 2 + 0.004);
  katanaPivot.add(edge);
  const katanaTip = new THREE.Object3D();
  katanaTip.position.set(0, 1.2, -0.04);
  katanaPivot.add(katanaTip);
  const katanaBase = new THREE.Object3D();
  katanaBase.position.set(0, 0.1, 0);
  katanaPivot.add(katanaBase);
  // ready pose: blade held across the shoulder, not vertical like a pole
  katanaPivot.rotation.set(-0.5, 0, -0.55);
  // Phase-3 polish (item 5): the enemy's blade turns toward the camera so
  // its flat face reads instead of its hairline edge (see blade note above).
  if (!isPlayer) katanaPivot.rotation.y = 0.55;

  // --- 先読み back-print (player only; on the BACK of the robe, facing the
  // OTS camera). Local -Z is the back: the plane faces -Z (rotation.y = PI).
  if (isPlayer) {
    const print = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.42),
      new THREE.MeshBasicMaterial({ map: backPrintTexture(), transparent: true }),
    );
    print.position.set(0, 0.28, -0.27);
    print.rotation.y = Math.PI;
    torso.add(print);
  }

  // --- Cracked armour (injury < 30% life): thin decals on the
  // camera-visible side — the player's BACK, the enemy's FRONT.
  // Crack colour must read on the robe: ink on the white kimono, pale
  // gold on the purple kimono (dark-on-dark would be invisible).
  const crackMat = isPlayer
    ? darkMat
    : track(std(0xe6c96a, { emissive: 0xe6c96a, ei: 0.35, rough: 0.6 }));
  const cracks: THREE.Mesh[] = [];
  const crackZ = isPlayer ? -0.265 : 0.265;
  const crackDefs: [number, number, number][] = [
    [-0.08, 0.32, 0.5],
    [0.07, 0.22, -0.7],
    [0.0, 0.42, 0.15],
  ];
  for (const [cx, cy, rz] of crackDefs) {
    const crack = box(0.018, 0.17, 0.012, crackMat, cx, cy, crackZ);
    crack.rotation.z = rz;
    crack.visible = false;
    torso.add(crack);
    cracks.push(crack);
  }

  // --- Blob shadow (cheap, no shadow maps). Phase 4: a soft radial
  // gradient texture instead of a flat disc, so the shadow feathers out
  // instead of ending in a hard edge. Same geometry, same draw call. ---
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 24),
    new THREE.MeshBasicMaterial({
      map: getSoftShadowTex(),
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;

  return {
    group,
    torso,
    head,
    katanaPivot,
    katanaTip,
    katanaBase,
    tailL,
    tailR,
    footL,
    footR,
    cracks,
    shadow,
    flashMats,
    baseX: 0,
    baseZ: 0,
    baseRotY: 0,
    dirZ: isPlayer ? -1 : 1,
    backSign: isPlayer ? 1 : -1,
    knock: { x: 0, v: 0 },
    flinch: 0,
    flash: 0,
    lifePct: 100,
  };
}

type ExchangeState = {
  event: ExchangeEvent;
  variant: CombatVariant;
  beats: ExchangeBeats;
  /** Exchange-time ms into the five-beat timeline (charge->resolve). */
  tMs: number;
  hitDone: boolean;
  /** Sparks fired once at the start of the struggle beat. */
  struggleDone: boolean;
  done: boolean;
};

const RIBBON_N = 18;

export default function DuelScene({
  exchange,
  phase,
  playerLifePct,
  enemyLifePct,
  onExchangeDone,
}: DuelSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  // PHASE 6: the ink-brush slash arc is an SVG overlay above the canvas
  // (same tapered paths PaintedScene used), driven from the rAF loop —
  // the 3D sector arc alone read as a flat fan; the brush arc reads as ink.
  const arcSvgRef = useRef<SVGSVGElement>(null);
  const arcMainRef = useRef<SVGPathElement>(null);
  const arcDryRef = useRef<SVGPathElement>(null);
  const arcGlowRef = useRef<SVGPathElement>(null);
  const arenaSizeRef = useRef({ w: 390, h: 844 });
  const propsRef = useRef({ exchange, phase, playerLifePct, enemyLifePct, onExchangeDone });
  propsRef.current = { exchange, phase, playerLifePct, enemyLifePct, onExchangeDone };

  // Phase 6: motion comes from the IN-APP choice (useReducedMotionPref),
  // never from the OS prefers-reduced-motion query — the direct matchMedia
  // read that used to live inside the effect below froze the 3D scene
  // whenever the OS said reduce. The ref mirror keeps the live rAF loop
  // reading the current choice without rebuilding the WebGL scene (the
  // effect has empty deps), so a mid-session toggle takes effect at once.
  const reducedMotionPref = useReducedMotionPref();
  const reducedRef = useRef(reducedMotionPref);
  reducedRef.current = reducedMotionPref;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;


    // --- Scene: PHASE 6 hybrid — the painted arena IS the world ---
    // The painted arena backdrop (public/painted/arena-backdrop.jpg — the
    // same image Phase 5 used, enso ring / mountains / pagoda / torii /
    // red sun, painted in the reference's ink-wash manner) hangs as a
    // large cyclorama plane behind the 3D fighters. The 3D sky gradient,
    // sun, cone mountains and far tree line are GONE: the painting
    // already has all of them, and doubling them read as clutter. The
    // renderer is transparent (alpha) so the same image, layered in CSS
    // behind the canvas by HybridScene, shows through at the edges and
    // covers a WebGL failure with painted arena instead of a black void.
    // Fog stays, retinted to the painting's mid-tone, so the 3D ground
    // edge hazes out instead of cutting a line across the painting.
    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = new THREE.Fog(0xe8dcc3, 10, 26);
    const backdropTex = new THREE.TextureLoader().load(
      "painted/arena-backdrop.jpg",
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
      },
    );
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 17),
      new THREE.MeshBasicMaterial({ map: backdropTex, fog: false }),
    );
    backdrop.position.set(0, 2.6, -9.5);
    scene.add(backdrop);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);
    // Pulled UP and BACK vs the prototype so the player's FULL form reads
    // (head to feet inside the arena zone above the button row) — and close
    // enough that the fighters fill the frame (no dead floor below them).
    const CAM_BASE = new THREE.Vector3(0.3, 3.5, 6.8);
    const CAM_PUSH = new THREE.Vector3(0.15, 3.2, 5.9);
    const LOOK_BASE = new THREE.Vector3(-0.05, 1.15, -0.9);
    camera.position.copy(CAM_BASE);
    camera.lookAt(LOOK_BASE);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    // PHASE 6: pixel ratio capped at 1.5 (SPEC §5.4 allows it "if the
    // phone struggles") — on a dpr-3 iPhone this is ~44% fewer fragments
    // than the old 2.0 cap, for a barely-visible softening of a stylised
    // scene. The VM reports dpr 1, so VM numbers are unaffected.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = false;
    mount.appendChild(renderer.domElement);

    // --- Lights: bright paper daylight ---
    // Phase 4: the key is WARMER (0xfff2d8) and a touch stronger, and a soft
    // low fill from the front-left lifts the shadow side of both fighters
    // so the white kimono keeps its folds instead of going flat grey. No
    // new shadow maps — shadowMap stays disabled; these are lights only.
    scene.add(new THREE.HemisphereLight(0xfff9e8, 0xa89878, 1.25));
    const key = new THREE.DirectionalLight(0xfff2d8, 1.7);
    key.position.set(1.5, 4, 3);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffe9c9, 0.4);
    fill.position.set(-3, 2.5, 4);
    scene.add(fill);
    const goldLight = new THREE.PointLight(0xc9a227, 6, 5);
    goldLight.position.set(-1.5, 2, 2.5);
    scene.add(goldLight);
    const solLight = new THREE.PointLight(0x9945ff, 10, 6);
    solLight.position.set(1.5, 2, -2.5);
    scene.add(solLight);

    // --- Ground: pale paper, dueling circle, ink ring ---
    // Phase-3 polish (item 4): the floor read flat, so it now carries a
    // procedural canvas texture — paper base, speckles, soft darker/lighter
    // patches — plus scattered pebbles and faint tonal patches. No downloads.
    const groundCanvas = () => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      const g = c.getContext("2d")!;
      g.fillStyle = "#e6ddc6";
      g.fillRect(0, 0, 256, 256);
      // soft tonal patches (lighter + darker paper)
      const patch = (x: number, y: number, r: number, col: string) => {
        const grad = g.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, col);
        grad.addColorStop(1, "rgba(230,221,198,0)");
        g.fillStyle = grad;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      };
      patch(52, 60, 70, "rgba(214,202,170,0.55)");
      patch(190, 150, 80, "rgba(239,232,212,0.6)");
      patch(120, 210, 60, "rgba(214,202,170,0.45)");
      patch(210, 40, 55, "rgba(214,202,170,0.4)");
      // speckles: ink + gold + dark grain
      for (let i = 0; i < 900; i++) {
        const x = (i * 37.7) % 256;
        const y = (i * 91.3) % 256;
        const a = 0.04 + ((i * 13) % 10) / 10 * 0.09;
        g.fillStyle =
          i % 5 === 0
            ? `rgba(201,162,39,${a})`
            : `rgba(26,23,18,${a})`;
        g.fillRect(x, y, 1 + (i % 2), 1 + ((i * 7) % 2));
      }
      // faint brush strokes (long, low alpha)
      g.strokeStyle = "rgba(26,23,18,0.05)";
      g.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.moveTo((i * 41) % 256, 0);
        g.bezierCurveTo(80 + i * 20, 90, 40 + i * 30, 170, 200 - i * 15, 256);
        g.stroke();
      }
      return c;
    };
    const groundTexCanvas = groundCanvas();
    const makeGroundTex = (rx: number, ry: number) => {
      const t = new THREE.CanvasTexture(groundTexCanvas);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    };
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(11, 40),
      new THREE.MeshStandardMaterial({ map: makeGroundTex(4, 4), color: 0xffffff, roughness: 0.95 }),
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    const ringFloor = new THREE.Mesh(
      new THREE.CircleGeometry(2.7, 48),
      new THREE.MeshStandardMaterial({ map: makeGroundTex(2, 2), color: 0xffffff, roughness: 0.95 }),
    );
    ringFloor.rotation.x = -Math.PI / 2;
    ringFloor.position.y = 0.005;
    scene.add(ringFloor);
    // faint tonal patches lying on the floor (very low opacity discs)
    const patchCols = [0xd8cdae, 0xefe8d4, 0xdccfb0];
    for (let i = 0; i < 3; i++) {
      const patchDisc = new THREE.Mesh(
        new THREE.CircleGeometry(1.1 + i * 0.35, 24),
        new THREE.MeshBasicMaterial({ color: patchCols[i], transparent: true, opacity: 0.35, depthWrite: false }),
      );
      patchDisc.rotation.x = -Math.PI / 2;
      patchDisc.position.set([-3.4, 3.6, 0.6][i], 0.008, [1.8, -2.6, 3.4][i]);
      scene.add(patchDisc);
    }
    // scattered pebbles (deterministic, cheap) — inside and just outside the ring
    const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x9a9382, roughness: 1, flatShading: true });
    const pebbleGeo = new THREE.SphereGeometry(1, 5, 4);
    for (let i = 0; i < 22; i++) {
      const a = (i * 2.399) % (Math.PI * 2); // golden-angle spread
      const r = 1.15 + ((i * 53) % 100) / 100 * 2.35;
      const s = 0.04 + ((i * 29) % 10) / 10 * 0.055;
      const peb = new THREE.Mesh(pebbleGeo, pebbleMat);
      peb.scale.set(s * 1.4, s * 0.55, s);
      peb.position.set(Math.cos(a) * r, 0.015, -0.27 + Math.sin(a) * r);
      peb.rotation.y = i * 0.9;
      scene.add(peb);
    }
    const inkRing = new THREE.Mesh(
      new THREE.RingGeometry(2.58, 2.66, 48),
      new THREE.MeshBasicMaterial({ color: 0x1a1712, transparent: true, opacity: 0.5 }),
    );
    inkRing.rotation.x = -Math.PI / 2;
    inkRing.position.y = 0.012;
    scene.add(inkRing);
    // thin ground strips removed: they read as stray bars on the pale
    // floor. The blob shadows ground the fighters instead.




    // mist bank: a low vertical haze plane behind the enemy, in front of
    // the mountains — softens the mountain bases.
    const mist = new THREE.Mesh(
      new THREE.PlaneGeometry(17, 2.1),
      new THREE.MeshBasicMaterial({ color: 0xf7f1e2, transparent: true, opacity: 0.17, depthWrite: false }),
    );
    mist.position.set(0, 1.05, -6.8);
    scene.add(mist);

    // --- Vermillion torii (traditional Japan — stays in the new direction) ---
    const toriiMat = new THREE.MeshStandardMaterial({
      color: 0x9c2b1e,
      roughness: 0.85,
      emissive: 0x2a0a05,
      emissiveIntensity: 0.5,
    });
    const makeTorii = (s: number) => {
      const g = new THREE.Group();
      g.add(cyl(0.09, 0.11, 2.6, 8, toriiMat, -1.1, 1.3, 0));
      g.add(cyl(0.09, 0.11, 2.6, 8, toriiMat, 1.1, 1.3, 0));
      const beamTop = box(3.0, 0.18, 0.22, toriiMat, 0, 2.7, 0);
      beamTop.rotation.z = 0.02;
      g.add(beamTop);
      g.add(box(2.5, 0.14, 0.18, toriiMat, 0, 2.3, 0));
      g.add(box(0.16, 0.3, 0.16, toriiMat, 0, 2.95, 0));
      g.scale.setScalar(s);
      return g;
    };
    const torii = makeTorii(1);
    torii.position.set(0.4, 0, -5.4);
    scene.add(torii);

    // --- STONE RING: ~12 stones around the dueling circle ---
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8f8a7c, roughness: 1, flatShading: true });
    const stoneGeo = new THREE.SphereGeometry(1, 5, 4);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.13;
      const s = 0.11 + ((i * 37) % 10) / 10 * 0.07; // deterministic sizes
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.scale.set(s * 1.25, s * 0.7, s);
      stone.position.set(Math.cos(a) * 2.62, 0.05, -0.27 + Math.sin(a) * 2.62);
      stone.rotation.y = i * 0.7;
      scene.add(stone);
    }

    // --- Sakura trees (Japanese trees, pink blossom — replaces the pines) ---
    // Phase 4: blossom puffs + trunks are SMOOTH-shaded now (same geometry,
    // zero cost) — the faceted blobs were reading as pink rocks. Stones,
    // pebbles and mountains stay flat-shaded: those are meant to be craggy.
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2a2019, roughness: 0.9, flatShading: false });
    const blossomCols = [0xf7b8d0, 0xf2a0c0, 0xf9c9da];
    const sakura = (x: number, z: number, s: number) => {
      const g = new THREE.Group();
      g.add(cyl(0.09, 0.14, 1.7, 6, trunkMat, 0, 0.85, 0));
      blossomCols.forEach((c, i) => {
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.72 - i * 0.12, 7, 5),
          new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: false }),
        );
        b.scale.y = 0.62;
        b.position.set([-0.45, 0.1, 0.5][i], 1.95 + i * 0.32, [0.15, -0.2, 0.25][i]);
        g.add(b);
      });
      g.position.set(x, 0, z);
      g.scale.setScalar(s);
      scene.add(g);
    };
    sakura(-3.4, -3.0, 1.15);
    sakura(3.2, -3.6, 0.95);
    sakura(-3.9, -0.4, 0.85);
    // Phase-3 polish (item 3): two more trees, smaller and further back,
    // so the grove reads deeper instead of three isolated blobs.
    sakura(-4.8, -5.0, 0.75);
    sakura(4.6, -5.2, 0.85);

    // --- Sakura petals drifting (36 small pink planes, cheap) ---
    // Phase-3 polish (item 3): 16 → 36 petals, wider spread, two sizes.
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xf2a7c3,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    // PHASE 6: petals fall ~2.2x faster than Phase 3 (0.35-0.67 u/s over
    // a ~3.1-unit drop = a petal crosses the frame in ~5-9s, and moves
    // 1-2 units — clearly visible — inside any 3s glance) and are bigger.
    const petalGeo = new THREE.PlaneGeometry(0.09, 0.12);
    const petalGeoBig = new THREE.PlaneGeometry(0.13, 0.17);
    const petals: { mesh: THREE.Mesh; seed: number; speed: number }[] = [];
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(i % 3 === 0 ? petalGeoBig : petalGeo, petalMat);
      m.position.set(-4 + ((i * 1.7) % 8), 0.3 + ((i * 0.9) % 3.2), -5 + ((i * 1.3) % 6.5));
      m.rotation.set(0.4 * i, i, 0.3 * i);
      scene.add(m);
      petals.push({ mesh: m, seed: i * 0.63, speed: 0.35 + (i % 5) * 0.08 });
    }

    // --- The two samurai ---
    const player = buildSamurai(PLAYER, true);
    player.baseX = -0.4;
    player.baseZ = 1.15;
    player.baseRotY = Math.PI; // back to camera, facing the enemy (-Z)
    player.group.position.set(player.baseX, 0, player.baseZ);
    player.group.rotation.y = player.baseRotY;
    scene.add(player.group);
    player.shadow.position.set(player.baseX, 0.012, player.baseZ);
    scene.add(player.shadow);

    const enemy = buildSamurai(OPPONENT, false);
    enemy.baseX = 0.15;
    enemy.baseZ = -1.4;
    enemy.baseRotY = 0; // faces the camera / player (+Z)
    enemy.group.position.set(enemy.baseX, 0, enemy.baseZ);
    scene.add(enemy.group);
    enemy.shadow.position.set(enemy.baseX, 0.012, enemy.baseZ);
    scene.add(enemy.shadow);

    // --- Slash trail: a NARROW ribbon hugging the blade-tip arc.
    // PHASE 6 FIX (2026-12-04): the strip used to run tip-to-grip
    // (full ~1.1-unit blade length) at opacity 0.85, so a slash read as
    // a giant flat triangle/slab from the hand to the tip path. Now the
    // strip spans only the outer 30% of the blade near the tip and runs
    // at 0.25 — a faint trail under the ink-brush SVG arc, which leads. ---
    const ribbonPos = new Float32Array(RIBBON_N * 2 * 3);
    const ribbonGeo = new THREE.BufferGeometry();
    ribbonGeo.setAttribute("position", new THREE.BufferAttribute(ribbonPos, 3));
    const ribbonIdx: number[] = [];
    for (let i = 0; i < RIBBON_N - 1; i++) {
      const a = i * 2;
      ribbonIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    ribbonGeo.setIndex(ribbonIdx);
    const ribbonMat = new THREE.MeshBasicMaterial({
      color: 0xc73e2c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbon.frustumCulled = false;
    ribbon.visible = false;
    scene.add(ribbon);
    const ribbonPts: { tip: THREE.Vector3; base: THREE.Vector3 }[] = [];

    // --- Arc-sector mesh + two ghost arcs. PHASE 6 FIX (2026-12-04):
    // the sector used to be a FAT fan (RingGeometry 0.55-1.05, opacity
    // 0.9x arc, ghosts scaled 1.25x/1.5x) that read as a flat translucent
    // polygon and swallowed the fighters + torii. Now it is a THIN
    // crescent (0.86-1.05) at low opacity — a faint glow hugging the
    // ink-brush SVG arc, which leads. The brush belly is ~20px; the
    // sector band is ~0.19 world units so it never out-reads it. ---
    const sectorGeo = new THREE.RingGeometry(0.86, 1.05, 32, 1, 0, 1.9);
    const makeSector = (color: number) => {
      const m = new THREE.Mesh(
        sectorGeo,
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      m.visible = false;
      scene.add(m);
      return m;
    };
    const sector = makeSector(0xc73e2c);
    const ghost1 = makeSector(0xc73e2c);
    const ghost2 = makeSector(0xc73e2c);
    const setSectorColor = (hex: number) => {
      for (const s of [sector, ghost1, ghost2]) {
        (s.material as THREE.MeshBasicMaterial).color.setHex(hex);
      }
    };

    // --- Particles (sparks): one Points pool, reused per burst ---
    const P_N = 48;
    const pPos = new Float32Array(P_N * 3);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffd76a,
      size: 0.08,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    points.frustumCulled = false;
    scene.add(points);
    let pLife = 0;
    const pVel = new Float32Array(P_N * 3);
    const burstParticles = (at: THREE.Vector3, color: number) => {
      pMat.color.setHex(color);
      for (let i = 0; i < P_N; i++) {
        pPos[i * 3] = at.x;
        pPos[i * 3 + 1] = at.y;
        pPos[i * 3 + 2] = at.z;
        const a = Math.random() * Math.PI * 2;
        const sp = 0.8 + Math.random() * 1.6;
        pVel[i * 3] = Math.cos(a) * sp;
        pVel[i * 3 + 1] = Math.random() * 1.8 + 0.4;
        pVel[i * 3 + 2] = Math.sin(a) * sp;
      }
      pGeo.attributes.position.needsUpdate = true;
      pLife = 0.6;
      pMat.opacity = 1;
    };

    // --- Expanding ring at the impact point ---
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.52, 32),
      new THREE.MeshBasicMaterial({
        color: 0xc9a227,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.visible = false;
    scene.add(ring);
    let ringLife = 0;

    // --- Impact glow (soft flash AT the hit point — the enemy silhouette
    // stays visible through it; never a full-screen wash) ---
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(0.22, 24),
      new THREE.MeshBasicMaterial({
        color: 0xfff2c8,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    glow.visible = false;
    scene.add(glow);
    let glowLife = 0;

    // --- Impact-frame: brief pale wash, low opacity, fast decay ---
    const frameFlash = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 6),
      new THREE.MeshBasicMaterial({ color: 0xfff8e6, transparent: true, opacity: 0, depthWrite: false }),
    );
    frameFlash.position.set(0, 1.4, 2.4);
    frameFlash.visible = false;
    scene.add(frameFlash);
    let frameLife = 0;

    // --- Exchange state ---
    let current: ExchangeState | null = null;
    let exchangeStartWall = 0;
    let playedNonce: number | null = null; // last nonce STARTED (not finished)
    let lastVariantId: string | undefined;
    let shake = 0;

    // --- Skirmish state (Phase 7) ---
    // The continuous fight through the round. The plan is laid out from
    // the live ROUND_MS / LOCK_AT_MS when a round opens (phase ->
    // "open"); the clock advances on dtRaw (same capped-real-gap
    // approach as the exchange clock) so a slow device lags the duel
    // clock instead of desyncing from it. Stances persist across beats
    // (see combat-variants.ts); the blend eases in at round start and
    // out through "resolving" so the exchange always starts from idle.
    let skirmishPlan: SkirmishPlan | null = null;
    // Phase 8: the planner never repeats a template twice running - the
    // scene remembers the last round's template and passes it in.
    let lastTemplate: RoundTemplate | null = null;
    let skirmishClockMs = 0;
    let skirmishBeatIdx = 0;
    let skirmishBeatStartMs = 0;
    let stanceP: SkirmishStance = { x: 0, z: 0 };
    let stanceE: SkirmishStance = { x: 0, z: 0 };
    let fromP: SkirmishStance = { x: 0, z: 0 };
    let toP: SkirmishStance = { x: 0, z: 0 };
    let fromE: SkirmishStance = { x: 0, z: 0 };
    let toE: SkirmishStance = { x: 0, z: 0 };
    let skirmishBlend = 0;
    let skirmishEsc = 0;
    let clashFiredBeat = -1;
    let prevPhase: DuelPhase | "" = "";
    let clashCount = 0;
    const setBeatEndpoints = (idx: number) => {
      if (!skirmishPlan) return;
      const d = skirmishStanceDelta(skirmishPlan.beats[idx]);
      fromP = { ...stanceP };
      fromE = { ...stanceE };
      toP = clampStance(addStance(stanceP, d.player));
      toE = clampStance(addStance(stanceE, d.enemy));
    };
    /** Jump the skirmish clock to `ms` (used when the locked phase
        starts: the phase prop IS the round clock, so a slow device whose
        clock lagged behind the duel snaps to LOCK_AT_MS instead of
        losing the escalation beats. On a 60fps phone the clock is
        already there and this is a no-op. Stances are recomputed from
        the plan so the fighters never teleport. */
    const seekSkirmish = (ms: number) => {
      if (!skirmishPlan) return;
      let acc = 0;
      let sP: SkirmishStance = { x: 0, z: 0 };
      let sE: SkirmishStance = { x: 0, z: 0 };
      let idx = 0;
      for (let i = 0; i < skirmishPlan.beats.length; i++) {
        const b = skirmishPlan.beats[i];
        if (ms >= acc + b.durationMs) {
          const d = skirmishStanceDelta(b);
          sP = clampStance(addStance(sP, d.player));
          sE = clampStance(addStance(sE, d.enemy));
          acc += b.durationMs;
          idx = i + 1;
        } else break;
      }
      if (idx >= skirmishPlan.beats.length) idx = skirmishPlan.beats.length - 1;
      stanceP = sP;
      stanceE = sE;
      skirmishBeatIdx = idx;
      skirmishBeatStartMs = acc;
      setBeatEndpoints(idx);
      const seen = dbg.skirmishBeatsSeen as string[];
      seen.length = 0;
      for (let i = 0; i <= idx; i++) seen.push(skirmishPlan.beats[i].type);
    };
    const planSkirmishRound = () => {
      skirmishPlan = planSkirmish(ROUND_MS, LOCK_AT_MS, Math.random, lastTemplate ?? undefined);
      lastTemplate = skirmishPlan.template;
      dbg.skirmishTemplate = skirmishPlan.template;
      skirmishClockMs = 0;
      skirmishBeatIdx = 0;
      skirmishBeatStartMs = 0;
      stanceP = { x: 0, z: 0 };
      stanceE = { x: 0, z: 0 };
      clashFiredBeat = -1;
      dbg.skirmishPlan = skirmishPlan.beats.map((b) => ({
        type: b.type,
        durationMs: b.durationMs,
        actor: b.actor,
        maai: b.maai,
      }));
      (dbg.skirmishBeatsSeen as string[]).length = 0;
      (dbg.skirmishBeatsSeen as string[]).push(skirmishPlan.beats[0].type);
      setBeatEndpoints(0);
    };
    // Manual clock (THREE.Clock is deprecated in three 0.187).
    let lastNow = performance.now();
    let elapsed = 0;
    let raf = 0;
    let disposed = false;
    let running = true;
    const tmpV = new THREE.Vector3();
    const tmpV2 = new THREE.Vector3();
    const impactPoint = new THREE.Vector3();

    // Set the SVG brush-arc layers' opacity + scale. The brush paths
    // are already in screen orientation — NO rotation is applied here.
    const setArcSvg = (opacity: number, scale: number) => {
      const { w, h } = arenaSizeRef.current;
      const cx = w * 0.51;
      const cy = h * 0.58;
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

    // Live debug probe for the verifier (window.__sakiyomiScene).
    const dbg: Record<string, unknown> & {
      project: (x: number, y: number, z: number) => [number, number] | null;
    } = {
      t: 0,
      beat: "none",
      variantId: "",
      tMs: 0,
      totalMs: 0,
      playerTorsoScaleY: 1,
      playerGroupX: 0,
      playerKatanaRotZ: 0,
      lunge: 0,
      arcOpacity: 0,
      camPush: 0,
      petalY0: 0,
      petalY1: 0,
      exchangeActive: false,
      reduced: false,
      // Phase 7 skirmish probe (verify_motion_live): the verifier samples
      // these through a round instead of polling evaluates mid-fight.
      skirmishBeat: "none",
      skirmishBeatIndex: -1,
      skirmishBeatT: 0,
      skirmishTms: 0,
      skirmishBlend: 0,
      skirmishEsc: 0,
      skirmishPlan: [] as { type: string; durationMs: number; actor: string; maai: string }[],
      skirmishTemplate: "",
      skirmishBeatsSeen: [] as string[],
      playerZ: 0,
      enemyZ: 0,
      playerX: 0,
      enemyX: 0,
      clashCount: 0,
      clashFlash: 0,
      phase: "open",
      // Frame-accurate trace of the live exchange (one entry per rAF
      // frame while an exchange is active, capped at 800): the verifier
      // reads this AFTER the exchange instead of polling evaluates
      // mid-fight, which starved the rAF loop on SwiftShader and made
      // the fight itself run slow while being measured.
      trace: [] as { t: number; beat: string; tMs: number; lunge: number; arc: number; cam: number }[],
      exchangeWallMs: 0,
      lastVariantId: "",
      // Phase 7 skirmish trace (same idea, one entry per rAF frame while
      // the skirmish is blended in, capped at 1500 — a 10s round at
      // 60fps is 600 frames, at SwiftShader ~5fps it is ~50): the
      // verifier reads this AFTER the round for beat counts, position
      // ranges, petal fall and blend/escalation curves.
      skirmishTrace: [] as {
        t: number;
        beat: string;
        beatT: number;
        tMs: number;
        playerZ: number;
        enemyZ: number;
        playerX: number;
        enemyX: number;
        katanaRotZ: number;
        blend: number;
        esc: number;
        flash: number;
        petalY0: number;
        // Phase 8: step proof - the verifier reads stepIndex / tameAmt /
        // maai from the trace instead of guessing from screenshots.
        stepIndex: number;
        tameAmt: number;
        maai: string;
      }[],
      project: (x, y, z) => {
        const w = mount.clientWidth;
        const h = mount.clientHeight;
        if (!w || !h) return null;
        const v = new THREE.Vector3(x, y, z).project(camera);
        return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h];
      },
    };
    (window as unknown as { __sakiyomiScene?: unknown }).__sakiyomiScene = dbg;

    const startExchange = (ev: ExchangeEvent) => {
      const variant = pickVariant(ev.outcome, lastVariantId);
      lastVariantId = variant.id;
      exchangeStartWall = performance.now();
      dbg.lastVariantId = variant.id;
      dbg.exchangeWallMs = 0;
      (dbg.trace as { t: number; beat: string; tMs: number; lunge: number; arc: number; cam: number }[]).length = 0;
      current = {
        event: ev,
        variant,
        beats: variantBeats(variant),
        tMs: 0,
        hitDone: false,
        struggleDone: false,
        done: false,
      };
      ribbonPts.length = 0;
      ribbon.visible = false;
      ribbonMat.opacity = 0;
      // Phase-3 polish (item 6): the arc colour is the VARIANT's own
      // colour (combat-variants.ts arcColor) — every variant reads
      // differently in a still, instead of all wins vermillion / all
      // losses purple.
      setSectorColor(variant.arcColor);
      ribbonMat.color.setHex(variant.arcColor);
      // SVG brush arc: paths for this variant's arc type, in the real
      // arena px, coloured the variant's own colour.
      const { w, h } = arenaSizeRef.current;
      const paths = arcBrushPaths(variant.arc, w, h);
      const hex = arcHex(variant.arcColor);
      const svg = arcSvgRef.current;
      if (svg) svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      for (const [ref, d] of [
        [arcMainRef, paths.main],
        [arcDryRef, paths.dry],
        [arcGlowRef, paths.glow],
      ] as const) {
        const el = ref.current;
        if (!el) continue;
        el.setAttribute("d", d);
        el.setAttribute("fill", hex);
      }
      setArcSvg(0, 1);
    };

    const animate = () => {
      if (disposed) return;
      raf = requestAnimationFrame(animate);
      if (!running || document.hidden) {
        // keep the clock from jumping while hidden; render one static frame
        lastNow = performance.now();
        return;
      }
      const now = performance.now();
      // dtRaw is the REAL frame gap; dt is clamped for ambient motion
      // (idle/petals) so a hitch never teleports a fighter. The EXCHANGE
      // clock below uses dtRaw (capped at 0.25s) instead — see the note
      // there. Do not "simplify" these into one variable.
      const dtRaw = (now - lastNow) / 1000;
      const dt = Math.min(dtRaw, 0.05);
      lastNow = now;
      elapsed += dt;
      const t = elapsed;
      const props = propsRef.current;

      // --- pick up a new exchange from props (exactly once per nonce:
      // props.exchange stays set after the exchange ends, so the played
      // nonce — not `current` — is what guards against replay) ---
      if (props.exchange && props.exchange.nonce !== playedNonce) {
        playedNonce = props.exchange.nonce;
        startExchange(props.exchange);
      }

      // --- life-driven injury (both fighters) ---
      player.lifePct = props.playerLifePct;
      enemy.lifePct = props.enemyLifePct;
      const phaseAmp = props.phase === "locked" || props.phase === "resolving" ? 0.7 : 1;

      const idleFighter = (f: Fighter, phaseOff: number) => {
        const injury = clamp01(1 - f.lifePct / 100);
        const amp = (reducedRef.current ? 0.3 : 1) * (1 - 0.55 * injury) * phaseAmp;
        // breathing: torso scale + bob (values from the shared pure helpers)
        f.torso.scale.y = idleTorsoScaleY(t, phaseOff, amp);
        f.torso.position.y = 1.07 + 0.02 * Math.sin(t * 2.1 + phaseOff) * amp;
        // injury lean (forward, toward the opponent) + bowed head
        f.torso.rotation.x = -f.backSign * 0.14 * injury;
        f.head.rotation.x = -f.backSign * 0.15 * injury;
        // weight shifting foot to foot
        const sway = Math.sin(t * 0.9 + phaseOff);
        f.group.rotation.z = 0.018 * sway * amp;
        f.group.position.x = f.baseX + idleSwayX(t, phaseOff, amp);
        // head: slow scan, slight tilt
        f.head.rotation.y = 0.12 * Math.sin(t * 0.7 + phaseOff * 2) * amp;
        f.head.rotation.z = 0.03 * Math.sin(t * 1.3 + phaseOff) * amp;
        // katana held ready: gentle sway (base pose matches READY in
        // combat-variants.ts: blade across the shoulder)
        f.katanaPivot.rotation.z = idleKatanaRotZ(t, phaseOff, amp);
        f.katanaPivot.rotation.x = -0.5 + 0.04 * Math.sin(t * 1.4 + phaseOff) * amp;
        // headband tails flutter — limp when badly hurt (<30% life)
        const limp = f.lifePct < 30;
        const flutter = limp ? 0.05 : 1;
        const tailBase = limp ? 1.15 : 0.35;
        f.tailL.rotation.x = tailBase + 0.22 * Math.sin(t * 3.1 + phaseOff) * amp * flutter;
        f.tailR.rotation.x = tailBase + 0.1 + 0.26 * Math.sin(t * 2.7 + phaseOff + 1) * amp * flutter;
        // cracked armour shows below 30% life
        for (const c of f.cracks) c.visible = limp;
        // knockback spring (fast return: settles ~0.28s, budget 0.6s)
        f.knock = springStep(f.knock, 0, 120, 16, dt);
        // flinch decay
        if (f.flinch > 0) f.flinch = Math.max(0, f.flinch - dt * 0.85);
        // flash decay + restore base emissive when done. CAPPED: the
        // victim's silhouette must stay visible through the flash — a
        // white kimono washed to pink reads as a costume change, not a hit.
        if (f.flash > 0) {
          f.flash = Math.max(0, f.flash - dt * 2.0);
          for (const fm of f.flashMats) {
            fm.mat.emissive.setRGB(f.flash * 0.45, f.flash * 0.08, f.flash * 0.1);
            fm.mat.emissiveIntensity = 0.4 + f.flash * 0.35;
          }
          if (f.flash === 0) {
            for (const fm of f.flashMats) {
              fm.mat.emissive.copy(fm.base);
              fm.mat.emissiveIntensity = fm.baseI;
            }
          }
        }
      };
      idleFighter(player, 0);
      idleFighter(enemy, 2.1);

      // base group transforms (idle may have set x; z/y/rotation set here)
      for (const f of [player, enemy]) {
        f.group.position.z = f.baseZ + -f.dirZ * f.knock.x;
        f.group.position.y = f.flinch * 0.15;
        f.group.rotation.x = f.backSign * f.flinch * 0.6;
        f.group.rotation.y = f.baseRotY;
        f.shadow.position.x = f.group.position.x;
        f.shadow.position.z = f.group.position.z;
        // Phase 8: the fumikomi stamp squashes the shadow (scale > 1);
        // reset it every frame so the squash is a timed curve, not state.
        f.shadow.scale.setScalar(1);
      }

      // ---------- SKIRMISH CLOCK (PHASE 7) ----------
      // A new round (phase -> "open") lays out a fresh beat plan from the
      // live ROUND_MS / LOCK_AT_MS; a remount mid-round plans from 0
      // (beats restart — visual only, the duel clock is untouched). The
      // clock advances on the real frame gap (capped 0.5s, like the
      // exchange clock) so it never runs ahead of the duel clock; the
      // blend eases in over ~0.4s at round start and out over ~0.5s
      // through "resolving", so the exchange always starts from idle.
      // Reduced motion: the blend damps to 0 and the clock freezes — the
      // fighters fall back to the (already damped) idle, no sparks.
      const ph = props.phase;
      const prev = prevPhase;
      if ((ph === "open" || ph === "locked") && !skirmishPlan) {
        planSkirmishRound();
        // Remounted mid-locked-round: the round is already at the lock,
        // so start the plan there instead of replaying the open beats.
        if (ph === "locked") {
          skirmishClockMs = LOCK_AT_MS;
          seekSkirmish(LOCK_AT_MS);
        }
      } else if (ph === "open" && prev !== "open" && prev !== "") {
        planSkirmishRound();
      } else if (ph === "locked" && prev === "open" && skirmishPlan) {
        // Lock snap: the phase prop is the round clock. A slow device
        // whose skirmish clock lagged snaps to LOCK_AT_MS so the
        // escalation beats play in the locked window, not after it.
        if (skirmishClockMs < LOCK_AT_MS) {
          skirmishClockMs = LOCK_AT_MS;
          seekSkirmish(LOCK_AT_MS);
        }
      }
      prevPhase = ph;
      const skirmishActive =
        (ph === "open" || ph === "locked") && !current && !!skirmishPlan;
      // Blend / escalation ease over WALL time (dtRaw, capped) — the
      // ambient dt clamped at 0.05s made the blend-in take ~3s and the
      // escalation ~2s to converge on a 3fps device, while on a 60fps
      // phone both ramps are identical. A blend step after a hitch
      // cannot teleport a fighter (blend is 0..1, monotonic).
      if (reducedRef.current) {
        skirmishBlend = Math.max(0, skirmishBlend - Math.min(dtRaw, 0.5) * 3);
      } else if (skirmishActive) {
        skirmishEsc += ((ph === "locked" ? 1 : 0) - skirmishEsc) * Math.min(1, dtRaw * 4);
        skirmishClockMs += Math.min(dtRaw, 0.5) * 1000;
        const plan = skirmishPlan!;
        while (
          skirmishBeatIdx < plan.beats.length - 1 &&
          skirmishClockMs >= skirmishBeatStartMs + plan.beats[skirmishBeatIdx].durationMs
        ) {
          skirmishBeatStartMs += plan.beats[skirmishBeatIdx].durationMs;
          skirmishBeatIdx++;
          stanceP = toP;
          stanceE = toE;
          setBeatEndpoints(skirmishBeatIdx);
          (dbg.skirmishBeatsSeen as string[]).push(plan.beats[skirmishBeatIdx].type);
        }
        skirmishBlend = Math.min(1, skirmishBlend + Math.min(dtRaw, 0.5) * 2.5);
      } else if (ph === "resolving") {
        skirmishBlend = Math.max(0, skirmishBlend - Math.min(dtRaw, 0.5) * 2);
      } else {
        skirmishBlend = 0;
      }

      // --- petals drift + mist drifts (frozen only under IN-APP reduced) ---
      if (!reducedRef.current) {
        for (const p of petals) {
          p.mesh.position.y -= p.speed * dt;
          p.mesh.position.x += Math.sin(t * 0.6 + p.seed * 6) * dt * 0.18;
          p.mesh.rotation.z += dt * 0.6;
          p.mesh.rotation.x += dt * 0.2;
          if (p.mesh.position.y < 0.05) {
            p.mesh.position.y = 3.1 + (p.seed % 0.5);
            p.mesh.position.x = -4 + ((p.seed * 7) % 8);
            p.mesh.position.z = -5 + ((p.seed * 11) % 6.5);
          }
        }
        mist.position.x = Math.sin(t * 0.07) * 1.4;
        (mist.material as THREE.MeshBasicMaterial).opacity =
          0.15 + 0.04 * Math.sin(t * 0.11);
      }

      // ---------- EXCHANGE TIMELINE (PHASE 6: five beats) ----------
      // exchangePose(v, tMs) drives the fight: charge -> strike -> defend
      // -> struggle -> resolve. The hit lands at beats.hitMs (end of the
      // struggle); slow-mo (0.5x) applies ONLY through the strike beat,
      // so the worst wall clock is totalMs + 0.5 * strikeMs (<= ~4.7s),
      // inside RESULT_MS 6000 with >1.3s of margin.
      let camTarget = CAM_BASE;
      let camShiftX = 0;
      let liveBeat = "none";
      let liveVariantId = "";
      let liveTms = 0;
      let liveTotal = 0;
      let liveLunge = 0;
      let liveArc = 0;
      let liveCamPush = 0;
      if (current) {
        const v = current.variant;
        const b = current.beats;
        const crit = current.event.outcome === "win"; // correct strike = critical
        liveVariantId = v.id;
        liveTms = current.tMs;
        liveTotal = b.totalMs;
        // EXCHANGE CLOCK (Phase 6 fix): advance by the REAL frame gap
        // (capped at 0.5s), NOT by the ambient dt clamped at 0.05s.
        // At 60fps the two are identical; on a slow device (SwiftShader
        // here runs 2.7-7fps between runs) the 0.05 clamp made exchange
        // time run at ~1/4 wall speed, so a 3.9s exchange needed ~16s of
        // wall time and NEVER finished inside RESULT_MS 6000 — the fight
        // was cut off mid-struggle by the next round. The 0.25s cap tried
        // first still bound below ~4fps (measured walls 7.0-8.4s at
        // 2.7fps). 0.5s covers down to ~1.5fps: worst wall is then
        // ~totalMs + slow-mo stretch + ~1s of screenshot/stall loss,
        // ~5.2s worst — inside 6000. The cost is a jump cut of up to
        // 0.5s after a genuine >0.5s hitch (GC, tab jank); that beats
        // desyncing from the duel clock, and the visibility handler
        // already resets the clock after a tab-hide.
        let pose = exchangePose(v, current.tMs);
        let rate = 1;
        if (!reducedRef.current && pose.beat === "strike" && (crit || v.camera === "slow-mo")) {
          rate = 0.5;
        }
        current.tMs = Math.min(
          b.totalMs,
          current.tMs + Math.min(dtRaw, 0.5) * 1000 * rate,
        );
        pose = exchangePose(v, current.tMs);
        liveBeat = pose.beat;
        liveTms = current.tMs;
        liveLunge = pose.lunge;
        liveArc = pose.arcOpacity;
        liveCamPush = pose.camPush;
        if (reducedRef.current) {
          // stepped poses: snap to the START of the current beat — the
          // pose still changes per beat, but there is no travel, no arc,
          // no shake, no slow-mo.
          const { beatStartMs } = beatAt(v, current.tMs);
          pose = exchangePose(v, beatStartMs);
          pose.arcOpacity = 0;
          pose.shake = 0;
          pose.camPush = 0;
          liveArc = 0;
          liveCamPush = 0;
        }
        // frame-accurate trace (see the dbg note above)
        const trace = dbg.trace as { t: number; beat: string; tMs: number; lunge: number; arc: number; cam: number }[];
        trace.push({ t, beat: liveBeat, tMs: current.tMs, lunge: pose.lunge, arc: pose.arcOpacity, cam: pose.camPush });
        if (trace.length > 800) trace.shift();

        if (v.outcome === "draw") {
          // --- DRAW: both step IN to meet, blades cross, bind + struggle,
          // then both step back. No hit, no flinch, no life change. ---
          for (const [f, kx, kz] of [
            [player, pose.katanaRotX, pose.katanaRotZ],
            [enemy, pose.blockKatanaRotX, pose.blockKatanaRotZ],
          ] as [Fighter, number, number][]) {
            f.group.position.z =
              f.baseZ + f.dirZ * pose.lunge * 0.9 - f.dirZ * pose.stepBack;
            f.group.position.x =
              f.baseX + (f === player ? pose.stepX : -pose.stepX) * 0.5;
            f.group.position.y -= pose.crouch * 0.4;
            // Phase 8: the bind leans both fighters in (tsuba-zeriai).
            f.torso.rotation.x += -f.backSign * pose.leanX;
            f.katanaPivot.rotation.x = kx;
            // Both blades angle INWARD so the tips meet at the centre
            // point: the same local sign reads mirrored on screen because
            // the player group is rotated PI (his local +X is screen-left).
            f.katanaPivot.rotation.z = f === player ? kz : -kz;
            f.torso.rotation.y = f === player ? pose.torsoTwist : -pose.torsoTwist;
          }
          // the bind: sparks + ring fire once, at the START of the struggle
          if (pose.beat === "struggle" && !current.struggleDone) {
            current.struggleDone = true;
            impactPoint.set(0, 1.5, -0.27);
            burstParticles(impactPoint, v.arcColor);
            (ring.material as THREE.MeshBasicMaterial).color.setHex(v.arcColor);
            ring.position.copy(impactPoint);
            ring.visible = true;
            ringLife = 0.5;
            shake = Math.max(shake, 0.03);
          }
          ring.quaternion.copy(camera.quaternion);
          if (pose.shake > 0) shake = Math.max(shake, pose.shake);
        } else {
          // --- WIN / LOSE: one attacker, one defender ---
          const attacker = v.outcome === "win" ? player : enemy;
          const victim = v.outcome === "win" ? enemy : player;
          const lungeDist = v.arc === "thrust" ? 1.7 : 1.5; // PHASE 6: BIG lunge
          attacker.group.position.z =
            attacker.baseZ + attacker.dirZ * pose.lunge * lungeDist - attacker.dirZ * pose.stepBack
            // Phase 8: the defender's push-back gives the attacker ground.
            - attacker.dirZ * pose.pushAmt * 0.05;
          attacker.group.position.x += pose.stepX;
          attacker.group.position.y -= pose.crouch * 0.5;
          // Phase 8: the fumikomi stamp lands with the blade (ki-ken-
          // tai-ichi): group dips 0.04 and the shadow squashes 1.12x.
          attacker.group.position.y -= pose.stamp * 0.04;
          attacker.shadow.scale.setScalar(1 + pose.stamp * 0.12);
          attacker.group.rotation.y = attacker.baseRotY + pose.spinY;
          attacker.torso.rotation.y = pose.torsoTwist;
          // Phase 8: the bind leans the attacker in toward the opponent.
          attacker.torso.rotation.x += -attacker.backSign * pose.leanX;
          attacker.katanaPivot.rotation.x = pose.katanaRotX;
          attacker.katanaPivot.rotation.z = pose.katanaRotZ;

          // defender: block-ready through the charge/strike, blade across
          // the body for the defend + struggle beats (a real block pose,
          // not just taking the hit), bracing a half-step back.
          victim.katanaPivot.rotation.x = pose.blockKatanaRotX;
          victim.katanaPivot.rotation.z = pose.blockKatanaRotZ;
          victim.torso.rotation.y = -pose.torsoTwist * 0.6;
          // Phase 8: absorb (lean back as the block gives), then push
          // back; the bind leans the defender in like the attacker.
          victim.torso.rotation.x +=
            victim.backSign * pose.absorbAmt * 0.12 - victim.backSign * pose.leanX;
          const brace = 0.12 * pose.blockAmt;
          victim.group.position.z =
            victim.baseZ - victim.dirZ * victim.knock.x - victim.dirZ * brace
            // Phase 8: absorb pushes the defender back 0.12-0.20, the
            // push-back drives him forward 0.08, and the hit forces a
            // stagger step back 0.25-0.35 (resolve break).
            - victim.dirZ * pose.absorbAmt * 0.16
            + victim.dirZ * pose.pushAmt * 0.08
            - victim.dirZ * pose.staggerStep * 0.3;
          victim.group.position.x = victim.baseX;

          // struggle sparks: blades locked — burst once at the bind.
          if (pose.beat === "struggle" && !current.struggleDone) {
            current.struggleDone = true;
            const midX = (attacker.group.position.x + victim.group.position.x) / 2;
            const midZ = (attacker.group.position.z + victim.group.position.z) / 2;
            impactPoint.set(midX, 1.45, midZ);
            burstParticles(impactPoint, v.arcColor);
            shake = Math.max(shake, 0.03);
          }

          // ribbon: record blade tip + grip world positions through the
          // slash + the block. Reduced motion: no arc at all.
          if (!reducedRef.current && (pose.beat === "strike" || pose.beat === "defend")) {
            attacker.katanaTip.getWorldPosition(tmpV);
            attacker.katanaBase.getWorldPosition(tmpV2);
            ribbonPts.push({ tip: tmpV.clone(), base: tmpV2.clone() });
            if (ribbonPts.length > RIBBON_N) ribbonPts.shift();
          }
          // sector arc (3D) + ink-brush arc (SVG overlay): same numbers.
          // Reduced motion: no arc — the stepped pose + flinch carry it.
          if (!reducedRef.current && pose.arcOpacity > 0.02) {
            const midX = (attacker.group.position.x + victim.group.position.x) / 2;
            const midZ = (attacker.group.position.z + victim.group.position.z) / 2;
            sector.position.set(midX, 1.35, midZ);
            sector.quaternion.copy(camera.quaternion);
            sector.rotateZ(pose.arcRot);
            sector.scale.setScalar(pose.arcScale);
            // PHASE 6 FIX (2026-12-04): faint glow only — the SVG brush
            // arc leads. Was 0.9x (flat fan); ghosts were 1.25x/1.5x at
            // 0.3/0.16 (a second, bigger fan on top of the first).
            (sector.material as THREE.MeshBasicMaterial).opacity = pose.arcOpacity * 0.3;
            sector.visible = true;
            ghost1.position.copy(sector.position);
            ghost1.quaternion.copy(sector.quaternion);
            ghost1.rotateZ(0.3);
            ghost1.scale.setScalar(pose.arcScale * 1.1);
            (ghost1.material as THREE.MeshBasicMaterial).opacity = pose.arcOpacity * 0.12;
            ghost1.visible = true;
            ghost2.position.copy(sector.position);
            ghost2.quaternion.copy(sector.quaternion);
            ghost2.rotateZ(-0.3);
            ghost2.scale.setScalar(pose.arcScale * 1.2);
            (ghost2.material as THREE.MeshBasicMaterial).opacity = pose.arcOpacity * 0.06;
            ghost2.visible = true;
            setArcSvg(pose.arcOpacity, pose.arcScale);
          } else {
            sector.visible = false;
            ghost1.visible = false;
            ghost2.visible = false;
            setArcSvg(0, 1);
          }

          // HIT at the end of the struggle (beats.hitMs) — one clear
          // signal: flinch + knockback + flash + ring/glow by effect.
          if (!current.hitDone && current.tMs >= b.hitMs) {
            current.hitDone = true;
            victim.knock = { x: crit ? 0.7 : 0.55, v: 0 };
            // Phase 8: a critical hit flinches harder (0.45, was 0.38);
            // the forced stagger step in the resolve break does the rest.
            victim.flinch = crit ? 0.45 : 0.38;
            victim.flash = 1;
            if (crit || v.camera === "shake") shake = Math.max(shake, crit ? 0.09 : 0.05);
            impactPoint.set(victim.group.position.x, 1.35, victim.group.position.z + victim.dirZ * 0.2);
            // Phase-3 polish (item 6): burst + ring take the variant's own
            // arc colour, so two variants of one outcome look different.
            if (v.effect === "particles") burstParticles(impactPoint, v.arcColor);
            if (v.effect === "ring") {
              (ring.material as THREE.MeshBasicMaterial).color.setHex(v.arcColor);
              ring.position.copy(impactPoint);
              ring.visible = true;
              ringLife = 0.5;
            }
            if (v.effect === "flash" || crit) {
              glow.position.copy(impactPoint);
              glow.quaternion.copy(camera.quaternion);
              glow.visible = true;
              glowLife = 0.35;
            }
            // Reduced motion (§5.4): no full-arena impact flash.
            if (!reducedRef.current && v.effect === "impact-frame") {
              frameFlash.visible = true;
              frameLife = 0.45;
            }
          }
          // camera for this variant
          if (pose.camPush > 0) {
            camTarget = new THREE.Vector3().lerpVectors(CAM_BASE, CAM_PUSH, pose.camPush);
          }
          camShiftX = pose.camShiftX;
          if (pose.shake > 0) shake = Math.max(shake, pose.shake);
        }

        if (current.tMs >= b.totalMs) {
          const done = current;
          current = null;
          dbg.exchangeWallMs = Math.round(performance.now() - exchangeStartWall);
          // reset the fighters to idle baseline so the next frame is clean
          for (const f of [player, enemy]) {
            f.torso.rotation.y = 0;
            f.group.rotation.y = f.baseRotY;
          }
          ribbon.visible = false;
          ribbonMat.opacity = 0;
          sector.visible = false;
          ghost1.visible = false;
          ghost2.visible = false;
          setArcSvg(0, 1);
          if (!done.done) {
            done.done = true;
            propsRef.current.onExchangeDone();
          }
        }
      }

      // ---------- SKIRMISH POSE (PHASE 7) ----------
      // Applied ONLY while no exchange is active: the skirmish is an
      // offset on top of the idle fighter (breathing/sway keep running
      // underneath), blended in at round start and out through
      // "resolving". The exchange block above owns the fighters fully
      // once `current` is set — the two never fight over a transform.
      let liveSkirmishBeat = "none";
      let liveSkirmishBeatT = 0;
      let liveSkirmishFlash = 0;
      if (skirmishPlan && skirmishBlend > 0 && !current) {
        const beat = skirmishPlan.beats[skirmishBeatIdx];
        const beatT = clamp01(
          (skirmishClockMs - skirmishBeatStartMs) / beat.durationMs,
        );
        liveSkirmishBeat = beat.type;
        liveSkirmishBeatT = beatT;
        // Phase 8: the pose is keyframed across the plan, so the scene
        // passes the previous and next beat types — the pose at p=1 of
        // this beat is the pose at p=0 of the next, and the blade never
        // snaps back to READY between beats.
        // Phase 8 fix: the previous beat is passed as the whole object,
        // not just its type, so each fighter starts from his OWN end
        // pose in it (the reactor's block, the attacker's lunge). Passing
        // only the type was the glitch: the defender was restarted from
        // READY and handed the attacker's transient at every burst end.
        const nextBeat = skirmishPlan.beats[skirmishBeatIdx + 1];
        const prevBeat = skirmishBeatIdx > 0 ? skirmishPlan.beats[skirmishBeatIdx - 1] : null;
        const pose = skirmishPose(
          beat,
          beatT,
          skirmishEsc,
          fromP,
          toP,
          fromE,
          toE,
          nextBeat ? nextBeat.type : null,
          prevBeat,
        );
        liveSkirmishFlash = pose.clashFlash;
        const applyFighter = (f: Fighter, sp: SkirmishFighterPose) => {
          f.group.position.x += sp.x * skirmishBlend;
          f.group.position.z += f.dirZ * sp.z * skirmishBlend;
          // Phase 8: the bind pushes both fighters (tsuba-zeriai).
          f.group.position.z += f.dirZ * sp.pushAmt * 0.05 * skirmishBlend;
          // Phase 8: crouch + step bob + fumikomi stamp, all as timed
          // curves on top of the idle base (no new spring, no new loop).
          f.group.position.y -= (sp.crouch * 0.5 + sp.bobY + sp.stamp * 0.04) * skirmishBlend;
          if (sp.stamp > 0) f.shadow.scale.setScalar(1 + sp.stamp * 0.12);
          f.group.rotation.y = f.baseRotY + sp.rotY * skirmishBlend;
          // Phase 8: the step weight shift ADDS to the idle sway instead
          // of overwriting it, and the lean (seme / bind / stagger)
          // adds to the idle injury lean.
          f.group.rotation.z += sp.roll * skirmishBlend;
          f.torso.rotation.x += f.backSign * sp.leanX * skirmishBlend;
          f.torso.rotation.y = sp.torsoTwist * skirmishBlend;
          // Phase 8: idle and fight motion COMPOSE instead of overwrite.
          // The katana is the pose value plus a damped share of the idle
          // sway that was just written, so breathing still reads under
          // the fight instead of being discarded at blend 1.
          const idleKatX = f.katanaPivot.rotation.x;
          const idleKatZ = f.katanaPivot.rotation.z;
          f.katanaPivot.rotation.x =
            lerp(idleKatX, sp.katanaRotX, skirmishBlend) + (idleKatX + 0.5) * 0.4 * skirmishBlend;
          f.katanaPivot.rotation.z =
            lerp(idleKatZ, sp.katanaRotZ, skirmishBlend) + (idleKatZ + 0.55) * 0.4 * skirmishBlend;
          // Phase 8: the sandal cue - the lead sandal lifts and tilts
          // during its step, the trailing sandal half as much.
          f.footL.position.y = 0.025 + sp.footLiftL * 0.03 * skirmishBlend;
          f.footL.rotation.x = -sp.footLiftL * 0.2 * skirmishBlend;
          f.footR.position.y = 0.025 + sp.footLiftR * 0.03 * skirmishBlend;
          f.footR.rotation.x = -sp.footLiftR * 0.2 * skirmishBlend;
          f.shadow.position.x = f.group.position.x;
          f.shadow.position.z = f.group.position.z;
        };
        applyFighter(player, pose.player);
        applyFighter(enemy, pose.enemy);
        // Clash sparks: once per clash beat, at the bind (beatT ~0.5).
        // Reduced motion: no sparks — the blend is already 0, but the
        // guard is explicit so a mid-toggle cannot fire one.
        if (
          beat.type === "clash" &&
          !reducedRef.current &&
          clashFiredBeat !== skirmishBeatIdx &&
          beatT >= 0.5
        ) {
          clashFiredBeat = skirmishBeatIdx;
          clashCount++;
          const midX = (player.group.position.x + enemy.group.position.x) / 2;
          const midZ = (player.group.position.z + enemy.group.position.z) / 2;
          impactPoint.set(midX, 1.45, midZ);
          burstParticles(impactPoint, 0xffd76a);
          (ring.material as THREE.MeshBasicMaterial).color.setHex(0xc9a227);
          ring.position.copy(impactPoint);
          ring.visible = true;
          ringLife = 0.4;
          shake = Math.max(shake, 0.03);
        }
        if (pose.camPush > 0) {
          camTarget = new THREE.Vector3().lerpVectors(
            CAM_BASE,
            CAM_PUSH,
            pose.camPush * 0.4,
          );
        }
        if (pose.shake > 0) shake = Math.max(shake, pose.shake);

        // Frame-accurate skirmish trace (see the dbg note above).
        const sTrace = dbg.skirmishTrace as {
          t: number;
          beat: string;
          beatT: number;
          tMs: number;
          playerZ: number;
          enemyZ: number;
          playerX: number;
          enemyX: number;
          katanaRotZ: number;
          blend: number;
          esc: number;
          flash: number;
          petalY0: number;
          stepIndex: number;
          tameAmt: number;
          maai: string;
        }[];
        sTrace.push({
          t,
          beat: liveSkirmishBeat,
          beatT,
          tMs: skirmishClockMs,
          playerZ: player.group.position.z,
          enemyZ: enemy.group.position.z,
          playerX: player.group.position.x,
          enemyX: enemy.group.position.x,
          katanaRotZ: player.katanaPivot.rotation.z,
          blend: skirmishBlend,
          esc: skirmishEsc,
          flash: liveSkirmishFlash,
          petalY0: petals[0] ? petals[0].mesh.position.y : 0,
          stepIndex: pose.player.stepIndex,
          tameAmt: pose.player.tameAmt,
          maai: beat.maai,
        });
        if (sTrace.length > 1500) sTrace.shift();
      }

      // ---------- RIBBON geometry ----------
      // PHASE 6 FIX: the inner edge sits 30% of the way from tip toward
      // grip (was the full grip) — the strip is a narrow trail hugging
      // the tip arc, not a fan from the hand. Opacity 0.25 (was 0.85).
      if (ribbonPts.length > 1) {
        ribbon.visible = true;
        for (let i = 0; i < RIBBON_N; i++) {
          const pt = ribbonPts[Math.min(i, ribbonPts.length - 1)];
          ribbonPos[i * 6] = pt.tip.x;
          ribbonPos[i * 6 + 1] = pt.tip.y;
          ribbonPos[i * 6 + 2] = pt.tip.z;
          ribbonPos[i * 6 + 3] = pt.tip.x + (pt.base.x - pt.tip.x) * 0.3;
          ribbonPos[i * 6 + 4] = pt.tip.y + (pt.base.y - pt.tip.y) * 0.3;
          ribbonPos[i * 6 + 5] = pt.tip.z + (pt.base.z - pt.tip.z) * 0.3;
        }
        ribbonGeo.attributes.position.needsUpdate = true;
        ribbonGeo.setDrawRange(0, (ribbonPts.length - 1) * 6);
        ribbonMat.opacity = current ? 0.25 : Math.max(0, ribbonMat.opacity - dt * 2.5);
      } else {
        ribbon.visible = false;
        ribbonMat.opacity = 0;
      }
      if (!current && ribbonPts.length > 0) {
        ribbonPts.shift();
        if (ribbonPts.length === 0) ribbon.visible = false;
      }

      // ---------- PARTICLES / RING / GLOW / FRAME decay ----------
      if (pLife > 0) {
        pLife -= dt;
        for (let i = 0; i < P_N; i++) {
          pPos[i * 3] += pVel[i * 3] * dt;
          pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt;
          pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
          pVel[i * 3 + 1] -= 3.5 * dt;
        }
        pGeo.attributes.position.needsUpdate = true;
        pMat.opacity = Math.max(0, pLife / 0.6);
        if (pLife <= 0) pMat.opacity = 0;
      }
      if (ringLife > 0) {
        ringLife -= dt;
        const k = 1 - Math.max(0, ringLife / 0.5);
        ring.scale.setScalar(0.5 + k * 1.9);
        ring.quaternion.copy(camera.quaternion);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.9 * Math.max(0, ringLife / 0.5);
        if (ringLife <= 0) ring.visible = false;
      }
      if (glowLife > 0) {
        glowLife -= dt;
        const k = 1 - Math.max(0, glowLife / 0.35);
        glow.scale.setScalar(0.5 + k * 0.9);
        (glow.material as THREE.MeshBasicMaterial).opacity = 0.5 * Math.max(0, glowLife / 0.35);
        if (glowLife <= 0) glow.visible = false;
      }
      if (frameLife > 0) {
        frameLife -= dt;
        (frameFlash.material as THREE.MeshBasicMaterial).opacity =
          0.16 * Math.max(0, frameLife / 0.45);
        if (frameLife <= 0) frameFlash.visible = false;
      }

      // ---------- CAMERA: push-in + shake + idle breathing drift ----------
      shake = Math.max(0, shake - dt * 0.14);
      if (reducedRef.current) shake = 0;
      const camT = camTarget.clone();
      if (!reducedRef.current) camT.y += 0.03 * Math.sin(t * 0.9);
      camera.position.lerp(camT, 1 - Math.pow(0.001, dt));
      const shX = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      const shY = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      camera.position.x += shX + camShiftX;
      camera.position.y += shY;
      camera.lookAt(LOOK_BASE.x + shX * 2, LOOK_BASE.y + shY * 2, LOOK_BASE.z);
      camera.position.x -= shX + camShiftX;
      camera.position.y -= shY;

      renderer.render(scene, camera);

      // --- live debug probe (verify_motion_live): the verifier samples
      // these every frame instead of guessing from screenshots. project()
      // maps a world point to arena px for lunge / petal measurements. ---
      dbg.t = t;
      dbg.beat = liveBeat;
      dbg.variantId = liveVariantId;
      dbg.tMs = liveTms;
      dbg.totalMs = liveTotal;
      dbg.playerTorsoScaleY = player.torso.scale.y;
      dbg.playerGroupX = player.group.position.x;
      dbg.playerKatanaRotZ = player.katanaPivot.rotation.z;
      dbg.lunge = liveLunge;
      dbg.arcOpacity = liveArc;
      dbg.camPush = liveCamPush;
      dbg.petalY0 = petals[0] ? petals[0].mesh.position.y : 0;
      dbg.petalY1 = petals[1] ? petals[1].mesh.position.y : 0;
      dbg.exchangeActive = current !== null;
      dbg.reduced = reducedRef.current;
      dbg.skirmishBeat = liveSkirmishBeat;
      dbg.skirmishBeatIndex = skirmishPlan ? skirmishBeatIdx : -1;
      dbg.skirmishBeatT = liveSkirmishBeatT;
      dbg.skirmishTms = skirmishClockMs;
      dbg.skirmishBlend = skirmishBlend;
      dbg.skirmishEsc = skirmishEsc;
      dbg.playerZ = player.group.position.z;
      dbg.enemyZ = enemy.group.position.z;
      dbg.playerX = player.group.position.x;
      dbg.enemyX = enemy.group.position.x;
      dbg.clashCount = clashCount;
      dbg.clashFlash = liveSkirmishFlash;
      dbg.phase = props.phase;
      if (mount.dataset.beat !== liveBeat) mount.dataset.beat = liveBeat;
      if (mount.dataset.variant !== liveVariantId) mount.dataset.variant = liveVariantId;
    };
    animate();

    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      arenaSizeRef.current = { w, h };
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    onResize();
    window.addEventListener("resize", onResize);

    const onVis = () => {
      running = !document.hidden;
      if (running) {
        lastNow = performance.now(); // discard the hidden gap
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(animate);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = (mesh as THREE.Mesh).material as
          | THREE.Material
          | THREE.Material[]
          | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
      backdropTex.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div ref={mountRef} className="absolute inset-0" aria-label="Duel arena" data-testid="duel-scene">
      {/* PHASE 6: ink-brush slash arc (SVG, tapered paths from
          painted-poses.ts, per-variant colour) above the 3D canvas. */}
      <svg
        ref={arcSvgRef}
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        viewBox="0 0 390 430"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path ref={arcGlowRef} d="" fill="#c73e2c" style={{ opacity: 0, filter: "blur(7px)" }} />
        <path ref={arcDryRef} d="" fill="#c73e2c" style={{ opacity: 0 }} />
        <path ref={arcMainRef} d="" fill="#c73e2c" style={{ opacity: 0 }} />
      </svg>
    </div>
  );
}
