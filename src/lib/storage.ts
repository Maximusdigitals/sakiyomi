// Sakiyomi Perps — localStorage persistence (spec §7).
// Exact key names, prefix `samuraiduel:` — NEVER `riverstones:` or the
// two games would share saves. Never store secrets here.

import {
  DEFAULT_STAKE,
  MOCK_WALLET_START_USD,
  OPPONENT_LIFE,
  STARTING_LIFE,
  type DuelOutcome,
  type Move,
} from "./points";

const PREFIX = "samuraiduel:";

export const KEYS = {
  life: `${PREFIX}life`,
  opponentLife: `${PREFIX}opponentLife`,
  stake: `${PREFIX}stake`,
  streak: `${PREFIX}streak`,
  bestStreak: `${PREFIX}bestStreak`,
  duelsWon: `${PREFIX}duelsWon`,
  history: `${PREFIX}history`,
  resets: `${PREFIX}resets`,
  duel: `${PREFIX}duel`,
  walletUsd: `${PREFIX}walletUsd`,
  economyLog: `${PREFIX}economyLog`,
} as const;

export interface HistoryEntry {
  round: number;
  choice: Move | "none";
  outcome: DuelOutcome;
  stake: number;
  /** Damage dealt minus life lost, signed (e.g. +50 win, −100 loss, 0 draw). */
  pointsChange: number;
  balanceAfter: number;
  opponentLifeAfter: number;
  duel: number;
  startPrice: number;
  finalPrice: number;
  at: string;
  /** True when the round finished on a different provider than it started on (§4.2c). */
  finishedOnFallback?: boolean;
}

export interface SavedState {
  life: number;
  opponentLife: number;
  stake: number;
  streak: number;
  bestStreak: number;
  duelsWon: number;
  history: HistoryEntry[];
  resets: number;
  duel: number;
  /** Mock wallet balance in USD — local fiction, demo economy only. */
  walletUsd: number;
  economyLog: EconomyLogEntry[];
}

/** Demo-economy log entry — kept separate from duel history (different shape). */
export interface EconomyLogEntry {
  kind: "buy" | "cashout";
  usd: number;
  points: number;
  at: string;
}

export const MAX_HISTORY = 10;
export const MAX_ECONOMY_LOG = 5;

export function defaultState(): SavedState {
  return {
    life: STARTING_LIFE,
    opponentLife: OPPONENT_LIFE,
    stake: DEFAULT_STAKE,
    streak: 0,
    bestStreak: 0,
    duelsWon: 0,
    history: [],
    resets: 0,
    duel: 1,
    walletUsd: MOCK_WALLET_START_USD,
    economyLog: [],
  };
}

function readNumber(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
  } catch {
    return fallback;
  }
}

export function loadState(): SavedState {
  const state = defaultState();
  state.life = readNumber(KEYS.life, STARTING_LIFE);
  state.opponentLife = readNumber(KEYS.opponentLife, OPPONENT_LIFE);
  if (!(state.opponentLife > 0)) state.opponentLife = OPPONENT_LIFE;
  state.stake = readNumber(KEYS.stake, DEFAULT_STAKE);
  if (![10, 50, 100].includes(state.stake)) state.stake = DEFAULT_STAKE;
  state.streak = readNumber(KEYS.streak, 0);
  state.bestStreak = readNumber(KEYS.bestStreak, 0);
  state.duelsWon = readNumber(KEYS.duelsWon, 0);
  state.resets = readNumber(KEYS.resets, 0);
  state.duel = readNumber(KEYS.duel, 1);
  if (!(state.duel >= 1)) state.duel = 1;
  state.walletUsd = readNumber(KEYS.walletUsd, MOCK_WALLET_START_USD);
  if (!Number.isFinite(state.walletUsd) || state.walletUsd < 0) {
    state.walletUsd = MOCK_WALLET_START_USD;
  }
  try {
    const raw = localStorage.getItem(KEYS.history);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        // Rebuild from the known fields only. Retired 4 Dec 2026
        // (Phase 6 Revised): history no longer stores a per-round
        // range value, so anything else a pre-rewrite save carried is
        // dropped here instead of being persisted back to storage.
        state.history = parsed.slice(0, MAX_HISTORY).map((e) => {
          const r = e as HistoryEntry;
          const entry: HistoryEntry = {
            round: r.round,
            choice: r.choice,
            outcome: r.outcome,
            stake: r.stake,
            pointsChange: r.pointsChange,
            balanceAfter: r.balanceAfter,
            opponentLifeAfter: r.opponentLifeAfter,
            duel: r.duel,
            startPrice: r.startPrice,
            finalPrice: r.finalPrice,
            at: r.at,
          };
          if (r.finishedOnFallback !== undefined) {
            entry.finishedOnFallback = r.finishedOnFallback;
          }
          return entry;
        });
      }
    }
  } catch {
    state.history = [];
  }
  try {
    const raw = localStorage.getItem(KEYS.economyLog);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.economyLog = parsed.slice(0, MAX_ECONOMY_LOG) as EconomyLogEntry[];
      }
    }
  } catch {
    state.economyLog = [];
  }
  return state;
}

export function saveState(state: SavedState): void {
  try {
    localStorage.setItem(KEYS.life, String(Math.round(state.life)));
    localStorage.setItem(KEYS.opponentLife, String(Math.round(state.opponentLife)));
    localStorage.setItem(KEYS.stake, String(state.stake));
    localStorage.setItem(KEYS.streak, String(state.streak));
    localStorage.setItem(KEYS.bestStreak, String(state.bestStreak));
    localStorage.setItem(KEYS.duelsWon, String(state.duelsWon));
    localStorage.setItem(KEYS.resets, String(state.resets));
    localStorage.setItem(KEYS.duel, String(state.duel));
    localStorage.setItem(KEYS.walletUsd, String(state.walletUsd));
    localStorage.setItem(KEYS.history, JSON.stringify(state.history.slice(0, MAX_HISTORY)));
    localStorage.setItem(
      KEYS.economyLog,
      JSON.stringify(state.economyLog.slice(0, MAX_ECONOMY_LOG)),
    );
  } catch {
    // Storage full/blocked: the game still plays this session.
  }
}

/** Prepend one entry, newest first, trimmed to 10. */
export function pushHistory(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [entry, ...history].slice(0, MAX_HISTORY);
}

/** Prepend one economy entry, newest first, trimmed to 5. */
export function pushEconomyLog(
  log: EconomyLogEntry[],
  entry: EconomyLogEntry,
): EconomyLogEntry[] {
  return [entry, ...log].slice(0, MAX_ECONOMY_LOG);
}
