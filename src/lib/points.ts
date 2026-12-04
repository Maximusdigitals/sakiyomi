// Sakiyomi Perps — duel math. Pure functions, no React, no I/O.
// Spec §2 (Phase 6 Revised, 4 Dec 2026: TWO MOVES ONLY — Long / Short).
// Worked examples in §2.6 are the test cases
// (see verify/duel-math.test.cjs).
//
// The one deliberate change from the river math: a correct call does NOT
// add life to you. Your life is unchanged on a win — the reward is damage
// to the opponent. Life comes back only through the duel-win bonus (§2.4).
//
// RETIRED 4 Dec 2026 (Phase 6 Revised, Maxwell's call): the third move
// and its adaptive range system are gone. There is no half-damage rule
// any more — a correct call deals the FULL stake as damage, a wrong call
// costs the FULL stake from your life, and a flat price (or no pick) is
// a draw with no damage either way. Full retired history: SPEC.md §3.

export type Move = "long" | "short";
export type Winner = "long" | "short" | "draw";
export type DuelOutcome = "win" | "loss" | "draw";

export const STARTING_LIFE = 1000;
export const LIFE_CAP = 1000;
export const OPPONENT_LIFE = 500;
export const STAKES = [10, 50, 100] as const;
export const DEFAULT_STAKE = 50;

/**
 * Decide win/loss/draw from the player's move vs the winning move.
 * No pick ("none") is a draw — both step back, blades clash, no damage.
 * A flat round (winner "draw") is a draw no matter what was picked.
 */
export function resolveChoice(choice: Move | "none", winner: Winner): DuelOutcome {
  if (choice === "none") return "draw";
  if (winner === "draw") return "draw";
  return choice === winner ? "win" : "loss";
}

/**
 * Damage dealt to the opponent for a correct call.
 * Correct call (Long or Short) → the FULL stake. There is no half-damage
 * rule any more (that was the third move's — retired 4 Dec 2026).
 * Wrong → 0 damage to the opponent (you lose the stake from your own life
 * instead — see applyDuelRound). A draw round deals 0.
 */
export function damageFor(choice: Move, winner: Winner, stake: number): number {
  if (choice !== winner) return 0;
  return stake;
}

export interface DuelRoundCalc {
  yourLife: number;
  oppLife: number;
  outcome: DuelOutcome;
  /** Damage dealt to the opponent this round (0 on a loss / draw). */
  damage: number;
  /** Life you lost this round (0 on a win / draw). */
  lifeLost: number;
}

/**
 * Apply one round's result to both life bars.
 * win: opponent − damage (full stake), your life UNCHANGED (no healing
 * on a win).
 * loss: your life − stake (full stake), opponent unchanged.
 * draw (flat price, or no pick): nothing changes either way.
 */
export function applyDuelRound(
  yourLife: number,
  oppLife: number,
  stake: number,
  choice: Move | "none",
  winner: Winner,
): DuelRoundCalc {
  const outcome = resolveChoice(choice, winner);
  if (outcome === "draw") {
    return { yourLife, oppLife, outcome, damage: 0, lifeLost: 0 };
  }
  if (outcome === "win") {
    const damage = damageFor(choice as Move, winner, stake);
    return { yourLife, oppLife: oppLife - damage, outcome, damage, lifeLost: 0 };
  }
  // loss — you miss, he slashes you: lose the full stake from your life.
  return { yourLife: yourLife - stake, oppLife, outcome, damage: 0, lifeLost: stake };
}

/** Duel-win bonus (§2.4): +100 life, capped at 1,000. */
export function applyDuelWinBonus(yourLife: number): number {
  return Math.min(LIFE_CAP, yourLife + 100);
}

export interface StreakCalc {
  streak: number;
  bestStreak: number;
}

/**
 * Win +1, loss reset to 0, draw unchanged. Best never decreases.
 * A duel win adds +1 to the SAME streak — call this a second time with
 * "win" when the opponent hits 0 (see duel.ts).
 */
export function applyStreak(
  streak: number,
  bestStreak: number,
  outcome: DuelOutcome,
): StreakCalc {
  if (outcome === "draw") return { streak, bestStreak };
  if (outcome === "win") {
    const next = streak + 1;
    return { streak: next, bestStreak: Math.max(bestStreak, next) };
  }
  return { streak: 0, bestStreak };
}

export interface BankruptcyCheck {
  freshStart: boolean;
  life: number;
}

/**
 * Bankruptcy rule (§2.5): a loss that takes your life to exactly 0 grants
 * a fresh start of 1,000 life. Anything else is untouched.
 * (The <10 load rule lives in the duel hook, same as river.)
 */
export function checkBankruptcy(lifeAfter: number): BankruptcyCheck {
  if (lifeAfter === 0) {
    return { freshStart: true, life: STARTING_LIFE };
  }
  return { freshStart: false, life: lifeAfter };
}

/** A stake chip larger than your current life is disabled. */
export function stakeAllowed(stake: number, life: number): boolean {
  return stake <= life;
}

// ---------------------------------------------------------------------------
// Demo economy — CONCEPT PREVIEW ONLY (spec addendum, 3 Dec 2026 ~11:47 WAT).
// Shows the points↔money loop so people understand it can be done. NO real
// payment integration of any kind: the mock wallet is local fiction, nothing
// leaves the device, every buy/cash-out screen must be labelled
// "Demo — no real money moves". Rate, both ways: $1 = 100 points.
// ---------------------------------------------------------------------------

/** $1 = 100 points, buy and cash-out at the same rate. */
export const POINTS_PER_USD = 100;
/** Mock wallet starting balance, so the demo flow is immediately tryable. */
export const MOCK_WALLET_START_USD = 10;
/** A cash-out must leave at least this much life (the minimum stake). */
export const MIN_LIFE_AFTER_CASHOUT = 10;

export interface BuyCalc {
  pointsAdded: number;
  usdSpent: number;
  capped: boolean;
  refused?: string;
}

/**
 * Buy points with mock dollars. Adds to life, capped at 1,000.
 * You are charged ONLY for the points actually added — buying $5 at life
 * 800 adds 200 points (800 + 500 would overshoot the cap) and spends $2,
 * not $5. At full life nothing is added and nothing is spent.
 */
export function applyBuy(life: number, walletUsd: number, usd: number): BuyCalc {
  if (!Number.isFinite(usd) || usd <= 0) {
    return { pointsAdded: 0, usdSpent: 0, capped: false, refused: "Enter an amount above $0." };
  }
  const pointsRequested = Math.round(usd * POINTS_PER_USD);
  if (pointsRequested <= 0) {
    return { pointsAdded: 0, usdSpent: 0, capped: false, refused: "Enter an amount above $0." };
  }
  if (usd > walletUsd) {
    return {
      pointsAdded: 0,
      usdSpent: 0,
      capped: false,
      refused: "Not enough in your mock wallet.",
    };
  }
  const room = LIFE_CAP - life;
  const pointsAdded = Math.min(pointsRequested, room);
  const capped = pointsAdded < pointsRequested;
  const usdSpent = pointsAdded / POINTS_PER_USD;
  return { pointsAdded, usdSpent, capped };
}

export interface CashOutCalc {
  pointsRemoved: number;
  usdGained: number;
  refused?: string;
}

/**
 * Cash points out to mock dollars. Subtracts from life, adds to the wallet.
 * Refuses when the cash-out would leave less than 10 life (the minimum
 * stake). Points must be whole numbers.
 */
export function applyCashOut(life: number, points: number): CashOutCalc {
  if (!Number.isInteger(points) || points <= 0) {
    return {
      pointsRemoved: 0,
      usdGained: 0,
      refused: "Points must be a whole number above 0.",
    };
  }
  if (life - points < MIN_LIFE_AFTER_CASHOUT) {
    return {
      pointsRemoved: 0,
      usdGained: 0,
      refused: "Cashing out would leave less than 10 life. That is the minimum stake.",
    };
  }
  return { pointsRemoved: points, usdGained: points / POINTS_PER_USD };
}
