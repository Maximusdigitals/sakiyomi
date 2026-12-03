/**
 * Sakiyomi Perps — shared motion primitives (PHASE 4, Wave 1).
 *
 * ONE FILE, no edits to anything else. Wave 2 (HUD + screens) codes against
 * this API; nothing here touches game logic, prices, or the adaptive band.
 *
 * Authority: Emil Kowalski's apple-design skill (WWDC "Designing Fluid
 * Interfaces"): press states 0.97 scale, interruptible springs, damping
 * ratio ~1.0 / response 0.3–0.4s, velocity handoff, purposeful + cancellable
 * motion. Motion 14.14.0 owns gesture-driven UI here (GSAP owns scroll
 * choreography elsewhere; the 3D DuelScene owns its own rAF loop — this file
 * never touches it).
 *
 * ── Motion's spring API vs Apple's parameters ─────────────────────────────
 * Apple's two numbers are a damping RATIO (zeta: 1.0 = critically damped,
 * no overshoot; < 1.0 = overshoot) and a RESPONSE (seconds to visually reach
 * the target — NOT a fixed duration). Motion's physics `damping` coefficient
 * is NOT Apple's damping ratio, so the `transition` objects below use
 * Motion's duration-based spring form, exactly as the apple-design skill
 * maps it: `bounce: 0` == zeta 1.0 (no overshoot), `bounce: 0.2` == zeta
 * ~0.8 (a little overshoot, only where momentum earned it), and
 * `visualDuration` == Apple's response. Each preset ALSO carries a
 * `physics` triplet (stiffness / damping / mass, mass 1) computed as
 * damping = 2 * zeta * sqrt(stiffness * mass), for imperative use
 * (`animate()`, `useSpring()`) where a duration-based spring does not apply.
 * The `transition` is the authority; `physics` is the equivalent.
 *
 * ── API (everything exported from this file) ──────────────────────────────
 *   Springs (Apple-style, interruptible — Motion springs re-target from the
 *   live on-screen value, so a mid-flight reversal never jumps):
 *     springs.gentle       — screen / card entrances. zeta 1.0, resp 0.40s.
 *     springs.snappy       — button press/release + small UI. zeta 1.0, resp 0.30s.
 *     springs.bouncyLight  — result moments only (a win earned the bounce).
 *                            zeta 0.8, resp 0.40s, bounce 0.2.
 *     springTransition(name) -> Transition   (lookup by "gentle"|"snappy"|"bouncyLight")
 *   Press states (feedback on pointer-DOWN, via Motion's whileTap):
 *     PRESS_SCALE = 0.97
 *     pressProps        — { whileTap: { scale: 0.97 }, transition: snappy }
 *     pressPropsChip    — same, for chips / small targets (snappy, no hover grow)
 *     pressWhileTap     — { scale: 0.97 } (spread into your own MotionProps)
 *   Screen / panel transitions (enter and exit along the SAME path — Apple §7):
 *     screenVariants / screenVariantsReduced   — menu <-> duel (fade + small rise)
 *     sheetVariants  / sheetVariantsReduced    — bottom sheets (history, pause,
 *                                                economy). Slides from bottom.
 *     modalVariants  / modalVariantsReduced    — centred panels (fade + scale)
 *     resultBannerVariants / resultBannerVariantsReduced — result banner:
 *                                                springy drop-in, no shake/rotation.
 *     fadeVariants   / fadeVariantsReduced     — plain opacity cross-fade.
 *   Idle motion (transform/opacity ONLY — compositor-friendly, cheap):
 *     idleFloat   — gentle y bob for menu chrome / arena chrome.
 *     idleBreathe — slow scale breathe for the title seal / hero mark.
 *     idleProps(kind, reduced) -> { animate, transition } (reduced -> static)
 *   Reduced motion (matches the phase-3 reduced-motion PASS, 22/22):
 *     Every preset/variant above has a reduced twin: opacity cross-fades
 *     (<= 0.2s) or instant poses — NO arc, NO shake, NO spring overshoot,
 *     NO slow-mo. `prefersReducedMotion()` / `useReducedMotionPref()` read
 *     `prefers-reduced-motion: reduce`; `resolveTransition()` /
 *     `resolveVariants()` pick the right twin; `motionConfigProps` is the
 *     `<MotionConfig reducedMotion="user">` prop so Motion itself also
 *     honours the setting inside its own components.
 *   Gesture helpers (pure functions — no timers, no rAF):
 *     withVelocity(transition, velocityPxPerSec) — velocity handoff (§5):
 *       hand the finger's release velocity to the spring, no seam.
 *     projectEndpoint(current, velocityPxPerSec, decelerationRate = 0.998)
 *       — Apple's momentum projection (§6): animate to where the gesture
 *       is GOING, not to the nearest snap point from the release point.
 *     relativeVelocity(velocity, current, target) — velocity normalised by
 *       remaining distance, for APIs that want relative velocity.
 *     rubberband(overshoot, dimension, constant = 0.55) — soft boundaries (§9).
 *
 * ── Rules Wave 2 must keep ────────────────────────────────────────────────
 *   - Transform + opacity ONLY. Never animate width/height/top/left (layout
 *     thrash) and never add a new rAF loop or a timer that fights the duel
 *     clock. Idle motion is a Motion `repeat: Infinity` transform animation
 *     (Motion owns its frame loop); it stops the moment the component
 *     unmounts or `reduced` is true.
 *   - Never lock out input during a transition; never animate from a target
 *     value — Motion springs already start from the presentation value.
 *   - Reduced motion is not "no feedback": the fade twins still fire, so a
 *     state change stays visible. Keep opacity/color changes that aid
 *     comprehension; drop the travel.
 *   - Live visual verification happens in Wave 2 / Phase B when components
 *     mount (sampled live transforms, 390px, MP4 if any video — never WebM).
 *     This file is verified by `npx tsc --noEmit` + the node smoke test in
 *     verify/phase4/motion-primitives-smoke.cjs (config numbers only).
 */

import { useEffect, useState } from "react";
import type { MotionProps, Transition, Variants } from "motion/react";

/* ════════════════════════════════════════════════════════════════════════
   Springs
   ════════════════════════════════════════════════════════════════════════ */

/** Apple damping ratio (zeta) + response, the two numbers designers think in. */
export interface AppleSpring {
  /** Damping ratio: 1.0 = critically damped (no overshoot), < 1.0 = bounce. */
  dampingRatio: number;
  /** Seconds for the value to visually reach its target. NOT a duration. */
  response: number;
}

/** Physics triplet equivalent, for imperative `animate()` / `useSpring()`. */
export interface SpringPhysics {
  stiffness: number;
  /** Physics coefficient (NOT Apple's ratio) = 2 * zeta * sqrt(stiffness * mass). */
  damping: number;
  mass: number;
}

export interface SpringPreset extends AppleSpring {
  name: SpringPresetName;
  /** Motion transition — the authority. Duration-based spring form. */
  transition: Transition;
  /** Physics equivalent of the same spring. */
  physics: SpringPhysics;
}

export type SpringPresetName = "gentle" | "snappy" | "bouncyLight";

function makePreset(
  name: SpringPresetName,
  dampingRatio: number,
  response: number,
  bounce: number,
  stiffness: number,
): SpringPreset {
  return {
    name,
    dampingRatio,
    response,
    transition: {
      type: "spring",
      bounce,
      duration: response,
      visualDuration: response,
    },
    physics: {
      stiffness,
      damping: 2 * dampingRatio * Math.sqrt(stiffness * 1),
      mass: 1,
    },
  };
}

/**
 * The three springs. All interruptible (Motion re-targets from the live
 * on-screen value with the current velocity carried through).
 *
 * - gentle: screen / card entrances. zeta 1.0, response 0.40s (Apple's
 *   "move / reposition" row: 1.0 / 0.4).
 * - snappy: button press/release + small UI. zeta 1.0, response 0.30s.
 * - bouncyLight: result moments ONLY — a win earned the overshoot.
 *   zeta 0.8, response 0.40s, bounce 0.2 (Apple: bounce only when the
 *   gesture itself carried momentum; a menu fading in must never bounce).
 */
export const springs: Record<SpringPresetName, SpringPreset> = {
  gentle: makePreset("gentle", 1.0, 0.4, 0, 200),
  snappy: makePreset("snappy", 1.0, 0.3, 0, 400),
  bouncyLight: makePreset("bouncyLight", 0.8, 0.4, 0.2, 250),
};

export const springGentle: SpringPreset = springs.gentle;
export const springSnappy: SpringPreset = springs.snappy;
export const springBouncyLight: SpringPreset = springs.bouncyLight;

/** Look a spring's Motion transition up by name. */
export function springTransition(name: SpringPresetName): Transition {
  return springs[name].transition;
}

/* ════════════════════════════════════════════════════════════════════════
   Press states — feedback on pointer-down, spring return on release
   ════════════════════════════════════════════════════════════════════════ */

/** Apple press scale: a pressed button shrinks to 0.97, no more. */
export const PRESS_SCALE = 0.97;

/** The whileTap target. Spread into your own MotionProps if you need custom. */
export const pressWhileTap = { scale: PRESS_SCALE } as const;

/**
 * Ready-made props for buttons: press to 0.97, spring back on release
 * (snappy, critically damped — the return never overshoots).
 * Usage: `<motion.button {...pressProps} onClick={...}>`.
 * Motion fires whileTap on pointer-down, so feedback is instant, not on
 * release. Do NOT add a CSS :active scale on top of this — double feedback.
 */
export const pressProps: Pick<MotionProps, "whileTap" | "transition"> = {
  whileTap: pressWhileTap,
  transition: springs.snappy.transition,
};

/** Same press feel for chips / small targets (no hover grow — phones have no hover). */
export const pressPropsChip: Pick<MotionProps, "whileTap" | "transition"> = {
  whileTap: pressWhileTap,
  transition: springs.snappy.transition,
};

/* ════════════════════════════════════════════════════════════════════════
   Screen / panel transitions — enter and exit on the SAME path (Apple §7)
   ════════════════════════════════════════════════════════════════════════ */

/** Reduced-motion fade: short opacity cross-fade, no travel, no overshoot. */
export const reducedFadeTransition: Transition = {
  duration: 0.15,
  ease: "easeOut",
};

/** Opacity-only reduced twin of any fade+travel variant. */
export const fadeVariantsReduced: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: reducedFadeTransition },
  exit: { opacity: 0, transition: reducedFadeTransition },
};

/** Plain opacity cross-fade (full motion). */
export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: springs.gentle.transition },
  exit: { opacity: 0, transition: reducedFadeTransition },
};

/**
 * menu <-> duel. A small rise (12px) + fade, critically damped — the screen
 * arrives, it does not bounce in. Exit retraces the same path (down + fade).
 */
export const screenVariants: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: springs.gentle.transition,
  },
  exit: { opacity: 0, y: 12, scale: 0.99, transition: reducedFadeTransition },
};

export const screenVariantsReduced: Variants = fadeVariantsReduced;

/**
 * Bottom sheets: history sheet, pause menu, economy (buy / cash-out) sheets.
 * Slides from the bottom on the gentle spring; exit slides back down the
 * same path. Apple drawer row is zeta 0.8 / response 0.3 — a sheet is a
 * physical object the finger threw, so it gets the bouncy-light spring
 * (bounce 0.2) rather than the dead-flat gentle one.
 */
export const sheetVariants: Variants = {
  hidden: { opacity: 0, y: "100%" },
  visible: {
    opacity: 1,
    y: 0,
    transition: springs.bouncyLight.transition,
  },
  exit: { opacity: 0, y: "100%", transition: springs.gentle.transition },
};

export const sheetVariantsReduced: Variants = fadeVariantsReduced;

/**
 * Centred panels / modals. Fade + a whisper of scale (0.96 -> 1) from the
 * trigger's direction — set transform-origin on the panel to the trigger
 * (Apple §7: anchor to the source) rather than the centre where it matters.
 */
export const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: springs.gentle.transition,
  },
  exit: { opacity: 0, scale: 0.96, transition: reducedFadeTransition },
};

export const modalVariantsReduced: Variants = fadeVariantsReduced;

/**
 * Result banner: drops in springy (bouncy-light — the result EARNED the
 * bounce) but stays readable: no rotation, no shake, no sideways travel,
 * headline scale never exceeds 1. Exit is a plain fade so the next round's
 * timer is never visually fought.
 */
export const resultBannerVariants: Variants = {
  hidden: { opacity: 0, y: -14, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: springs.bouncyLight.transition,
  },
  exit: { opacity: 0, transition: reducedFadeTransition },
};

export const resultBannerVariantsReduced: Variants = fadeVariantsReduced;

/* ════════════════════════════════════════════════════════════════════════
   Idle motion — transform / opacity only, cancellable, cheap
   ════════════════════════════════════════════════════════════════════════ */

export type IdleKind = "float" | "breathe";

export interface IdleProps {
  animate: Record<string, number | number[]>;
  transition: Transition;
}

/**
 * Gentle y bob (±4px, ~4s mirror loop) for menu chrome / arena chrome
 * (seals, torii, ticker card). `repeat: Infinity` is owned by Motion —
 * this file creates NO rAF loop and NO timer. The animation dies with the
 * component (unmount / AnimatePresence exit) and never runs under
 * reduced motion.
 */
export const idleFloat: IdleProps = {
  animate: { y: [0, -4, 0] },
  transition: {
    duration: 4,
    repeat: Infinity,
    repeatType: "mirror",
    ease: "easeInOut",
  },
};

/**
 * Slow scale breathe (1 -> 1.02 -> 1, ~5s) for the title seal / hero mark.
 * Subtle on purpose: idle motion must be legible, never seasick. Same
 * ownership rules as idleFloat.
 */
export const idleBreathe: IdleProps = {
  animate: { scale: [1, 1.02, 1] },
  transition: {
    duration: 5,
    repeat: Infinity,
    repeatType: "mirror",
    ease: "easeInOut",
  },
};

/** Static twin: no motion at all. Used whenever `reduced` is true. */
export const idleStatic: IdleProps = {
  animate: {},
  transition: { duration: 0 },
};

/**
 * Pick idle props by kind + reduced-motion flag. Wave 2 usage:
 *   const idle = idleProps("float", reduced);
 *   <motion.div animate={idle.animate} transition={idle.transition} />
 * Pass `reduced` from `useReducedMotionPref()` (below) or Motion's own
 * `useReducedMotion()` — same value, same media query.
 */
export function idleProps(kind: IdleKind, reduced: boolean): IdleProps {
  if (reduced) return idleStatic;
  return kind === "float" ? idleFloat : idleBreathe;
}

/* ════════════════════════════════════════════════════════════════════════
   Reduced motion — every preset has a twin; nothing moves vestibularly
   ════════════════════════════════════════════════════════════════════════ */

/** The media query the phase-3 reduced-motion PASS (22/22) is built on. */
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Synchronous, SSR-safe read. Returns false on the server / in node. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * React hook: live reduced-motion flag (updates if the OS setting flips
 * mid-session). Same query DuelScene already uses; prefer this over
 * re-implementing matchMedia in each Wave 2 component.
 */
export function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => prefersReducedMotion());
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/** Pick a spring's transition, or its reduced twin (short opacity fade). */
export function resolveTransition(preset: SpringPreset, reduced: boolean): Transition {
  return reduced ? reducedFadeTransition : preset.transition;
}

/** Pick a variants set, or its reduced twin. */
export function resolveVariants(
  variants: Variants,
  reducedVariants: Variants,
  reduced: boolean,
): Variants {
  return reduced ? reducedVariants : variants;
}

/**
 * Props for `<MotionConfig reducedMotion="user">` — wrap the app (or the
 * duel screen) in it so Motion's own components (layout animations,
 * AnimatePresence children) honour the OS setting even where Wave 2
 * forgets to pass `reduced` explicitly. This is a belt to the
 * resolveTransition/resolveVariants braces, not a replacement.
 * Usage: `<MotionConfig {...motionConfigProps}>…</MotionConfig>`
 * (import MotionConfig from "motion/react" at the call site).
 */
export const motionConfigProps = { reducedMotion: "user" } as const;

/* ════════════════════════════════════════════════════════════════════════
   Gesture helpers — pure functions, no timers, no rAF (Apple §§5, 6, 9)
   ════════════════════════════════════════════════════════════════════════ */

/**
 * Velocity handoff (§5): hand the finger's release velocity (px/s, as
 * Motion's gesture info reports it) to the spring so there is no seam
 * between dragging and animating. Motion takes absolute px/s directly.
 * Usage: `animate(el, { y: target }, withVelocity(springs.snappy.transition, info.velocity.y))`
 * or as a component `transition={withVelocity(springs.snappy.transition, v)}`.
 */
export function withVelocity(
  transition: Transition,
  velocityPxPerSec: number,
): Transition {
  return { ...transition, velocity: velocityPxPerSec };
}

/**
 * Momentum projection (§6, Apple's exact function): where the gesture is
 * GOING, so a flick throws to the snap point past the release point.
 * decelerationRate 0.998 = normal scroll feel; 0.99 = snappier.
 */
export function projectEndpoint(
  currentPosition: number,
  initialVelocityPxPerSec: number,
  decelerationRate = 0.998,
): number {
  return (
    currentPosition +
    (initialVelocityPxPerSec / 1000) * decelerationRate / (1 - decelerationRate)
  );
}

/**
 * Relative velocity (§5): velocity normalised by the remaining distance
 * to the target, for spring APIs that want a relative value.
 * Returns 0 when already at the target (no distance left to cover).
 */
export function relativeVelocity(
  velocityPxPerSec: number,
  currentValue: number,
  targetValue: number,
): number {
  const remaining = targetValue - currentValue;
  if (remaining === 0) return 0;
  return velocityPxPerSec / remaining;
}

/**
 * Rubber-banding (§9): soft boundaries. The further past the bound, the
 * less the element follows — real things slow before they stop. A hard
 * stop reads as "frozen"; this reads as "responsive, but nothing more".
 */
export function rubberband(
  overshoot: number,
  dimension: number,
  constant = 0.55,
): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}
