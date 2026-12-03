/* Sakiyomi Perps — painted pose slots (Phase 5).
   Every fighter image lives in public/painted/ (prepared by
   scripts/painted-assets.py from the originals in design-refs/art/).
   Paths are RELATIVE ("painted/...", same convention as "void-pfp.jpg")
   so they resolve under the /sakiyomi base path on GitHub Pages.

   All fighter images share ONE common crop frame per fighter, so a pose
   swap never jumps in size or position — only the figure inside moves.
     player   aspect 560/896  (0.625), crop x 0.03-0.97 / y 0.05-0.90
     opponent aspect 560/872  (0.642), crop x 0.00-1.00 / y 0.06-0.94
   `feetFrac` is where the figure's feet sit inside its cropped frame
   (fraction of frame height) — the scene uses it to plant every pose's
   feet on the same arena line. `kanjiTop` is where the Saki-yomi
   back-print sits on the player's back (fraction of frame height).

   POSE STATUS (2026-12-03 19:37 WAT — all 4 generated poses LIVE):
     player-strike, player-guard, opponent-strike, opponent-recoil:
       real art, wired in. NO idle fallback for these slots.
     Re-rolled 2026-12-03 ~21:00 WAT (v2, clearly better than v1):
     player-strike now has the idle's topknot (was a flowing ponytail
     with a red tie); opponent-recoil's blade tip is inside the frame
     (was cropped at the right edge). kanjiTop for the new strike is
     0.37 (the v2 back sits lower in its frame); feet fractions were
     re-measured from the v2 crops and are unchanged (0.906 / 0.955).
     player-recoil, opponent-guard: NO such art was generated — these
       slots fall back to the idle image BY DESIGN, and the hit still
       reads through the knockback / flinch / flash transform. Do not
       treat that fallback as a missing file.
   If a future pose file drops into public/painted/, point its slot's
   `src` at it — no scene rework needed. The scene also falls back to
   the idle image at runtime if a pose image fails to load (onError). */

export type PlayerPose = "idle" | "strike" | "guard" | "recoil";
export type OpponentPose = "idle" | "strike" | "recoil" | "guard";

export interface PoseDef {
  /** Relative public path, e.g. "painted/fighter-player-idle.jpg". */
  src: string;
  /** Feet position inside the cropped frame (0..1 of frame height). */
  feetFrac: number;
  /** Back-print top for the player (0..1 of frame height). Omit for opponent. */
  kanjiTop?: number;
  /** Back-print horizontal centre for the player (0..1 of frame width). */
  kanjiX?: number;
  /** Extra horizontal shift of the img inside its frame (fraction of width). */
  imgShiftX?: number;
  /** True when this slot is the idle image standing in for a pose that
      was never generated (NOT a missing file). */
  isIdleFallback?: boolean;
}

export const PLAYER_ASPECT = 560 / 896; // width / height of the cropped frame
export const OPPONENT_ASPECT = 560 / 872;

export const PLAYER_POSES: Record<PlayerPose, PoseDef> = {
  idle: { src: "painted/fighter-player-idle.jpg", feetFrac: 0.976, kanjiTop: 0.3, kanjiX: 0.5 },
  strike: { src: "painted/fighter-player-strike.jpg", feetFrac: 0.906, kanjiTop: 0.37, kanjiX: 0.48 },
  guard: { src: "painted/fighter-player-guard.jpg", feetFrac: 0.882, kanjiTop: 0.37, kanjiX: 0.5 },
  // No player-recoil art was generated: idle + knockback/flinch/flash.
  recoil: { src: "painted/fighter-player-idle.jpg", feetFrac: 0.976, kanjiTop: 0.3, kanjiX: 0.5, isIdleFallback: true },
};

export const OPPONENT_POSES: Record<OpponentPose, PoseDef> = {
  idle: { src: "painted/fighter-opponent-idle.jpg", feetFrac: 0.989 },
  strike: { src: "painted/fighter-opponent-strike.jpg", feetFrac: 0.977 },
  recoil: {
    src: "painted/fighter-opponent-recoil.jpg",
    feetFrac: 0.955,
    // Re-rolled 2026-12-03 (v2): the blade tip now sits inside the frame
    // (it was cropped at the right edge in v1); the -0.03 shift is kept
    // so the tip stays comfortably clear of the edge.
    imgShiftX: -0.03,
  },
  // No opponent-guard art was generated: idle + step-back transform.
  guard: { src: "painted/fighter-opponent-idle.jpg", feetFrac: 0.989, isIdleFallback: true },
};

export const ARENA_BACKDROP_SRC = "painted/arena-backdrop.jpg";
export const MENU_BACKDROP_SRC = "painted/menu-backdrop.jpg";

/** Arc colour (0xRRGGBB from combat-variants) -> CSS hex string. */
export function arcHex(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}

/** Ink-brush slash arcs, drawn in the arena's own pixel space (w × h).
    Each arc is a FILLED tapered brush shape — wide belly, pointed ends —
    built from the centreline below, plus a second offset path at low
    opacity for dry-brush texture. The shapes are already in SCREEN
    orientation (overhead is vertical, horizontal is horizontal): the
    scene must NEVER rotate them. (Fix 2026-12-03: the old code stroked
    the centreline at constant width and rotated it by the 3D katana
    angle, so horizontal slashes rendered as flat vertical bars and the
    thrust rendered as a straight digital bar, not a brush stroke.) */
export type ArcType = "overhead" | "horizontal" | "diagonal" | "thrust" | "rising";

interface Pt {
  x: number;
  y: number;
}

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

/** Centreline control points per arc, in arena px. The clash point is
    between the two fighters (cx ~51% w, cy ~58% h). */
function arcControlPoints(arc: ArcType, w: number, h: number): [Pt, Pt, Pt, Pt] {
  const cx = w * 0.51;
  const cy = h * 0.58;
  const rx = w * 0.16;
  const ry = h * 0.16;
  switch (arc) {
    case "overhead":
      return [
        { x: cx, y: cy - ry * 2.1 },
        { x: cx - rx, y: cy - ry * 0.7 },
        { x: cx - rx, y: cy + ry * 1.3 },
        { x: cx, y: cy + ry * 2.2 },
      ];
    case "horizontal":
      return [
        { x: cx - w * 0.36, y: cy - h * 0.02 },
        { x: cx - w * 0.12, y: cy - h * 0.14 },
        { x: cx + w * 0.14, y: cy + h * 0.12 },
        { x: cx + w * 0.36, y: cy },
      ];
    case "diagonal":
      return [
        { x: cx - w * 0.26, y: cy - h * 0.3 },
        { x: cx - w * 0.1, y: cy - h * 0.08 },
        { x: cx + w * 0.1, y: cy + h * 0.12 },
        { x: cx + w * 0.26, y: cy + h * 0.32 },
      ];
    case "thrust":
      // Straight stab, base (t=0, low) to tip (t=1, high): the taper
      // peaks near the base and runs to a sharp point at the tip.
      return [
        { x: cx, y: cy + h * 0.34 },
        { x: cx, y: cy + h * 0.1 },
        { x: cx, y: cy - h * 0.12 },
        { x: cx, y: cy - h * 0.32 },
      ];
    case "rising":
      return [
        { x: cx - w * 0.22, y: cy + h * 0.32 },
        { x: cx - w * 0.1, y: cy + h * 0.1 },
        { x: cx + w * 0.04, y: cy - h * 0.1 },
        { x: cx + w * 0.18, y: cy - h * 0.3 },
      ];
  }
}

const BRUSH_SAMPLES = 26;

/** Brush width profile: 0 at both ends (pointed), belly at `peak`
    (fraction along the stroke). sin(pi * t^a) peaks where t^a = 0.5. */
function brushProfile(t: number, peak: number): number {
  const a = Math.log(0.5) / Math.log(peak);
  return Math.pow(Math.sin(Math.PI * Math.pow(t, a)), 0.9);
}

export interface ArcBrushPaths {
  /** Main tapered stroke (belly ~20px at 390px arena). */
  main: string;
  /** Narrow second stroke, offset a few px — dry-brush texture. */
  dry: string;
  /** Wide soft stroke, rendered blurred — ink bleed / glow. */
  glow: string;
}

/** Filled tapered brush paths for an arc in arena px (w × h). */
export function arcBrushPaths(arc: ArcType, w: number, h: number): ArcBrushPaths {
  const [p0, p1, p2, p3] = arcControlPoints(arc, w, h);
  const pts: Pt[] = [];
  for (let i = 0; i <= BRUSH_SAMPLES; i++) {
    pts.push(cubic(p0, p1, p2, p3, i / BRUSH_SAMPLES));
  }
  // Thrust peaks near the base so the tip is a sharp point; the slashes
  // peak just past the middle, like a real brush flick.
  const peak = arc === "thrust" ? 0.32 : 0.55;
  const build = (maxHalf: number, offX: number, offY: number): string => {
    const left: Pt[] = [];
    const right: Pt[] = [];
    for (let i = 0; i < pts.length; i++) {
      const t = i / (pts.length - 1);
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      // A whisper of deterministic unevenness so the edge reads
      // hand-painted, not vector-perfect.
      const wob = 1 + 0.12 * Math.sin(i * 2.7 + (arc === "thrust" ? 1.3 : 0));
      const hw = Math.max(0.4, maxHalf * brushProfile(t, peak) * wob);
      left.push({ x: pts[i].x + nx * hw + offX, y: pts[i].y + ny * hw + offY });
      right.push({ x: pts[i].x - nx * hw + offX, y: pts[i].y - ny * hw + offY });
    }
    const fmt = (p: Pt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    return (
      `M${fmt(left[0])} ` +
      left
        .slice(1)
        .map((p) => `L${fmt(p)}`)
        .join(" ") +
      " " +
      right
        .reverse()
        .map((p) => `L${fmt(p)}`)
        .join(" ") +
      " Z"
    );
  };
  return {
    main: build(10, 0, 0),
    dry: build(4.5, 5, -3),
    glow: build(17, 0, 0),
  };
}

/** Back-compat centreline path (single stroke). The scene renders the
    filled brush paths from arcBrushPaths; this stays for any caller that
    still strokes an arc. */
export function arcPathFor(arc: ArcType, w: number, h: number): string {
  const [p0, p1, p2, p3] = arcControlPoints(arc, w, h);
  return `M${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
}
