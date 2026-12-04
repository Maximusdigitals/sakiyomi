// Sakiyomi Perps: round timing, pure functions, no React, no I/O.
// Single source of truth for the round clock (spec §4). The duel hook
// (duel.ts) owns the live clock; it delegates every timing decision to
// the helpers here so the rules are unit-testable without React.
//
// PHASE 7 (4 Dec 2026, Maxwell's call): rounds are 10 SECONDS, lock in
// the last 2 SECONDS. The old 30s / 5s lock is retired history. Lock
// proportion is 2/10 = 20%, in the same ~17-20% band as the old 5/30.
//
// RESULT_MS stays 6000ms: the result beat is sized by the exchange
// animation (phase-3 evidence: exchanges finish by ~4.8s worst observed),
// not by the round length, so a shorter round does not shorten it.
// One full cycle is now 10 + 1.5 + 6 = 17.5s.

/** One round of play, in ms. */
export const ROUND_MS = 10000;
/** Elapsed ms at which the round locks (no re-pick after this). */
export const LOCK_AT_MS = 8000;
/** Lock window in ms (last 2s of the round). */
export const LOCK_MS = ROUND_MS - LOCK_AT_MS;
/** Beat between resolve and the result banner, in ms. */
export const RESOLVE_MS = 1500;
/** How long the result banner + exchange beat lasts, in ms. */
export const RESULT_MS = 6000;
/** Full round cycle in ms: play + resolve beat + result beat. */
export const CYCLE_MS = ROUND_MS + RESOLVE_MS + RESULT_MS;

/** Fraction of the round spent locked (0.20, same band as the old 5/30). */
export function lockProportion(): number {
  return LOCK_MS / ROUND_MS;
}

export type RoundClockPhase = "open" | "locked" | "resolve";

/**
 * Which phase the round clock is in at a given elapsed time.
 * elapsed < 8000ms -> open (picks and stake changes allowed).
 * 8000ms <= elapsed < 10000ms -> locked (last 2s, no re-pick).
 * elapsed >= 10000ms -> resolve (round is over, resolve fires).
 */
export function phaseForElapsed(elapsedMs: number): RoundClockPhase {
  if (elapsedMs >= ROUND_MS) return "resolve";
  if (elapsedMs >= LOCK_AT_MS) return "locked";
  return "open";
}

/** Milliseconds left on the round clock (0 once the round is over). */
export function timeLeftMsFor(elapsedMs: number): number {
  return Math.max(0, ROUND_MS - elapsedMs);
}

/** Every phase name the hook can be in (clock phases + hook phases). */
export type AnyDuelPhase =
  | RoundClockPhase
  | "idle"
  | "resolving"
  | "result";

/** A move pick is allowed only while the round is open. */
export function pickAllowed(phase: AnyDuelPhase): boolean {
  return phase === "open";
}

/** A stake change is allowed only while the round is open. */
export function stakeChangeAllowed(phase: AnyDuelPhase): boolean {
  return phase === "open";
}

/**
 * Pause/resume clock rule: resuming shifts the round start forward by
 * exactly the paused duration, so the player loses no time and gains
 * none. Pure form of the shift duel.ts applies in resumeDuel().
 */
export function roundStartAfterResume(
  roundStartMs: number,
  pausedMs: number,
): number {
  return roundStartMs + pausedMs;
}
