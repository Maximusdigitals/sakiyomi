// Sakiyomi Perps — the duel state machine (spec §2, §4).
// Owns the timer (Date.now()-based round clock, 100ms tick), the round
// phases, move picks, resolution, duel math, and persistence. Nothing
// else owns time.
//
// This hook manages the DUEL only — screen state (loading / menu / duel)
// lives in page.tsx (another worker). It is safe to mount while the menu
// is showing: the price feed ticks, but no rounds run until startDuel().

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_STAKE,
  LIFE_CAP,
  OPPONENT_LIFE,
  STARTING_LIFE,
  applyBuy,
  applyCashOut,
  applyDuelRound,
  applyDuelWinBonus,
  applyStreak,
  checkBankruptcy,
  stakeAllowed as stakeAllowedPure,
  type BuyCalc,
  type CashOutCalc,
  type DuelOutcome,
  type Move,
  type Winner,
} from "./points";
import {
  computeAdaptiveBand,
  DEFAULT_BAND_PCT,
  pctChange,
  providerOf,
  rangeBand,
  resolveOutcome,
  usePriceFeed,
  volatilityLabel,
  type PriceSource,
  type RangeBand,
  type RoundTick,
} from "./price";
import {
  defaultState,
  loadState,
  pushEconomyLog,
  pushHistory,
  saveState,
  type EconomyLogEntry,
  type HistoryEntry,
  type SavedState,
} from "./storage";

export const ROUND_MS = 30000;
export const LOCK_AT_MS = 25000;
const RESOLVE_MS = 1500;
/** Phase-3, evidence-based (verify/phase3/result-ms-decision.md): 3000ms
    was TOO SHORT on this VM — CDP-screencast frame diffs (4 lose rounds,
    correct baselines) show exchanges still active 3.1–4.2s after the
    banner appears, and iv-scene stills show a crit WIN mid-flight at
    ~3.6s (arc + flash) while the next round's timer already ran. The
    exchanges finish by ~4.8s worst observed; 6000ms covers that plus the
    8fps worst case (~5.9s) with margin. Cost: on a fast phone the beat
    has ~3.5s of idle tail after the animation ends — the banner stays up,
    fighters idle; the round still auto-advances. Do not shorten by feel. */
const RESULT_MS = 6000;

export type DuelPhase = "idle" | "open" | "locked" | "resolving" | "result";

export type ExchangeOutcome = "win" | "lose" | "draw";

export interface ExchangeEvent {
  outcome: ExchangeOutcome;
  nonce: number;
}

export interface DuelResult {
  outcome: DuelOutcome;
  damage: number;
  lifeLost: number;
  startPrice: number;
  finalPrice: number;
  pct: number;
  winner: Winner;
  choice: Move | "none";
  stake: number;
  /** True when the round finished on a different provider than it started on (§4.2c). */
  finishedOnFallback: boolean;
  /** True when this round won the duel (opponent hit 0). */
  duelWon: boolean;
  /** True when this round zeroed your life and the fresh start fired. */
  freshStart: boolean;
}

export interface DuelGame {
  mounted: boolean;
  /** True once startDuel() has been called (rounds are running). */
  running: boolean;
  /** True while the duel is paused (menu quit) — the round clock is frozen. */
  paused: boolean;
  phase: DuelPhase;
  /** True while the round is locked (last 5s) — UI shakes locked taps. */
  locked: boolean;
  timeLeftMs: number;
  round: number;
  duel: number;
  playerLife: number;
  enemyLife: number;
  stake: number;
  choice: Move | "none";
  streak: number;
  bestStreak: number;
  duelsWon: number;
  resets: number;
  history: HistoryEntry[];
  /** Live price state. */
  price: {
    value: number | null;
    source: PriceSource;
    at: string | null;
    ageMs: number | null;
    stalled: boolean;
    demo: boolean;
  };
  /** Round-start price snapshot (null until the first tick of the round). */
  startPrice: number | null;
  /** Guard band frozen from the round-start snapshot (null until snapshot). */
  band: RangeBand | null;
  /** The round's frozen band in % (null until snapshot) — this is the
      number on the Guard button. Adaptive from the trailing 5-min median,
      or the ±0.12% default when there is no history (§3). */
  bandPct: number | null;
  /** One-word volatility read of the band ("calm" / "steady" / "lively" /
      "wild"), or "fallback" when the band is not adaptive (§3). */
  bandLabel: string | null;
  /** "adaptive" when the band came from trailing history, "fallback" when
      it fell back to the last good band or the fixed ±0.12% (§3). */
  bandSource: "adaptive" | "fallback" | null;
  /** Ticks that arrived during this round, on the round's locked source. */
  ticks: RoundTick[];
  /** Set at result start for the scene; cleared by onExchangeDone(). */
  exchange: ExchangeEvent | null;
  lastResult: DuelResult | null;
  freshStartNote: boolean;
  stakeAllowed: (stake: number) => boolean;
  /**
   * Demo economy — CONCEPT PREVIEW ONLY. No real money moves: the wallet
   * is a local mock balance, $1 = 100 points both ways. The UI must label
   * every buy/cash-out screen "Demo — no real money moves".
   */
  economy: {
    walletUsd: number;
    buyPoints: (usd: number) => BuyCalc;
    cashOut: (points: number) => CashOutCalc;
    log: EconomyLogEntry[];
  };
  actions: {
    pick: (move: Move) => void;
    setStake: (stake: number) => void;
    startDuel: () => void;
    /** Freeze the round clock (menu quit). No-op unless running. */
    pauseDuel: () => void;
    /** Resume the round clock where it left off. No-op unless paused. */
    resumeDuel: () => void;
    dismissFreshStart: () => void;
    /** Called by the scene when its exchange animation finishes. */
    onExchangeDone: () => void;
  };
}

const FRESH_START_NOTE =
  "Fresh start — 1,000 points back in your pocket. Go again!";

export { FRESH_START_NOTE };

export function useDuelGame(): DuelGame {
  const [mounted, setMounted] = useState(false);
  const [saved, setSaved] = useState<SavedState>(() => defaultState());
  const [running, setRunning] = useState(false);
  const [round, setRound] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [phase, setPhase] = useState<DuelPhase>("idle");
  const [choice, setChoice] = useState<Move | "none">("none");
  const [lockedStake, setLockedStake] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<number | null>(null);
  /**
   * The round's frozen Guard band (§3, adaptive). Computed ONCE at round
   * start from the feed's trailing 5-min tick history, then never touched
   * until the next round — the band on screen and the band resolveOutcome
   * uses are always this one value.
   */
  const [bandInfo, setBandInfo] = useState<{
    pct: number;
    label: string;
    source: "adaptive" | "fallback";
  } | null>(null);
  const [lastResult, setLastResult] = useState<DuelResult | null>(null);
  const [exchange, setExchange] = useState<ExchangeEvent | null>(null);
  const [freshStartNote, setFreshStartNote] = useState(false);
  const [paused, setPaused] = useState(false);
  /** Price line frozen at resolve — the line's "Now" must equal the
      banner's "ended" price exactly, so no ticks are appended once the
      phase becomes "resolving". Cleared when the next round opens. */
  const [frozenTicks, setFrozenTicks] = useState<RoundTick[] | null>(null);

  const feed = usePriceFeed();
  const feedRef = useRef(feed);
  feedRef.current = feed;
  const roundStartRef = useRef(0);
  const phaseRef = useRef<DuelPhase>("idle");
  const runningRef = useRef(false);
  const resolvingRef = useRef(false);
  const priceRef = useRef<number | null>(null);
  const lastPollRef = useRef(0);
  const snapshotRef = useRef<number | null>(null);
  const roundSourceRef = useRef<PriceSource | null>(null);
  /** The round's frozen band in % — the single value resolve() uses. */
  const bandPctRef = useRef<number | null>(null);
  /**
   * Last adaptive band that was actually computed from history, with when
   * it was computed. Survives round boundaries (unlike bandInfo): if the
   * feed dies and the NEXT round has no trailing history, it falls back
   * to this band, labelled "fallback" on screen — never a silent switch
   * to a different number. Older than 10 min it is stale and the fixed
   * ±0.12% default is used instead: a band from an hour ago is not a
   * read on this market.
   */
  const lastGoodBandRef = useRef<{ pct: number; at: number } | null>(null);
  /** A last-good band older than this is stale — use the fixed default. */
  const LAST_GOOD_BAND_MAX_AGE_MS = 10 * 60 * 1000;
  const savedRef = useRef(saved);
  const choiceRef = useRef<Move | "none">("none");
  const lockedStakeRef = useRef<number | null>(null);
  const roundRef = useRef(1);
  const resolveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exchangeNonceRef = useRef(0);
  // ---- pause bookkeeping ---------------------------------------------------
  // The round clock is Date.now()-based, so pausing = stop the clock
  // (shift roundStart forward on resume) + freeze any pending phase
  // timer (resolve/result beat) with its remaining time, re-armed on
  // resume. The price feed is untouched — it keeps ticking while paused.
  const pausedRef = useRef(false);
  const pauseStartedAtRef = useRef(0);
  const resolveEndsAtRef = useRef(0);
  const resultEndsAtRef = useRef(0);
  const resolveRemainingRef = useRef<number | null>(null);
  const resultRemainingRef = useRef<number | null>(null);
  const resolvePendingRef = useRef<(() => void) | null>(null);
  const resultPendingRef = useRef<(() => void) | null>(null);

  pausedRef.current = paused;

  phaseRef.current = phase;
  runningRef.current = running;
  savedRef.current = saved;
  choiceRef.current = choice;
  lockedStakeRef.current = lockedStake;
  snapshotRef.current = snapshot;
  roundRef.current = round;

  // ---- load persisted state on mount -------------------------------------
  useEffect(() => {
    const loaded = loadState();
    let note = false;
    if (loaded.life < 10) {
      // Can't afford even the smallest stake: fresh start, same as the
      // exactly-0 rule (§2.5). A stored 0 also lands here.
      loaded.life = STARTING_LIFE;
      loaded.opponentLife = OPPONENT_LIFE;
      loaded.streak = 0;
      loaded.resets += 1;
      loaded.duel = 1;
      note = true;
    }
    setSaved(loaded);
    setFreshStartNote(note);
    setMounted(true);
  }, []);

  // ---- persist (debounced ≤200ms) ----------------------------------------
  useEffect(() => {
    if (!mounted) return;
    const t = setTimeout(() => saveState(savedRef.current), 200);
    return () => clearTimeout(t);
  }, [saved, mounted]);

  // ---- mirror the live price into refs ------------------------------------
  useEffect(() => {
    if (feed.price !== null) {
      priceRef.current = feed.price;
      lastPollRef.current = Date.now();
    }
  }, [feed.price]);

  // ---- round-start snapshot: first price at/after t=0, frozen for round ---
  // One round, one source (§4.2a): the source is locked with the snapshot.
  // The Guard band is frozen HERE too (§3, adaptive): computed once from
  // the feed's trailing 5-min tick history, then never recomputed until
  // the next round — the number on the Guard button and the number
  // resolve() uses are the same frozen value. The effect fires on the
  // first tick after the round opens; bandTicks at that moment already
  // include that tick (recordTick sets price and bandTicks together).
  useEffect(() => {
    if (running && phase === "open" && snapshot === null && feed.price !== null) {
      setSnapshot(feed.price);
      snapshotRef.current = feed.price;
      roundSourceRef.current = feed.source;
      const now = Date.now();
      const computed = computeAdaptiveBand(feedRef.current.bandTicks, now);
      let info: { pct: number; label: string; source: "adaptive" | "fallback" };
      if (computed.adaptive) {
        // Real trailing history: remember it as the last good band.
        lastGoodBandRef.current = { pct: computed.pct, at: now };
        info = { pct: computed.pct, label: volatilityLabel(computed.pct), source: "adaptive" };
      } else {
        // No trailing history (first ~5 min of a session, or history
        // expired after a long stall): fall back to the last good band
        // if it is fresh, else the fixed ±0.12% default — labelled
        // "fallback" on screen either way (§3 feed-death edge).
        const lastGood = lastGoodBandRef.current;
        if (lastGood !== null && now - lastGood.at <= LAST_GOOD_BAND_MAX_AGE_MS) {
          info = { pct: lastGood.pct, label: "fallback", source: "fallback" };
        } else {
          info = { pct: DEFAULT_BAND_PCT, label: "fallback", source: "fallback" };
        }
      }
      bandPctRef.current = info.pct;
      setBandInfo(info);
    }
  }, [running, phase, snapshot, feed.price, feed.source]);

  // ---- next round ----------------------------------------------------------
  const nextRound = useCallback(() => {
    resolvingRef.current = false;
    resolvePendingRef.current = null;
    resultPendingRef.current = null;
    resolveRemainingRef.current = null;
    resultRemainingRef.current = null;
    setFrozenTicks(null);
    setRound((r) => r + 1);
    roundStartRef.current = Date.now();
    setElapsed(0);
    setPhase("open");
    setChoice("none");
    setLockedStake(null);
    setSnapshot(null);
    snapshotRef.current = null;
    roundSourceRef.current = null;
    // The frozen band dies with the round; the next round computes its
    // own at its start. lastGoodBandRef is NOT cleared — it is the
    // feed-death fallback for the next round (§3).
    setBandInfo(null);
    bandPctRef.current = null;
    setLastResult(null);
    setExchange(null);
    feedRef.current.resetTicks();
  }, []);

  // ---- resolve -------------------------------------------------------------
  const resolve = useCallback(async () => {
    if (resolvingRef.current) return;
    resolvingRef.current = true;
    setPhase("resolving");

    // One final fetch if the last poll is older than 2s.
    if (Date.now() - lastPollRef.current > 2000) {
      await feedRef.current.refresh();
    }
    const start = snapshotRef.current ?? priceRef.current ?? 65;
    const finalPrice = priceRef.current ?? start;
    // Resolve on the round's FROZEN band (§3) — never a live recompute,
    // never the global default. If somehow no band was frozen (no tick
    // ever arrived), the fixed ±0.12% default is the only honest value.
    const bandPct = bandPctRef.current ?? DEFAULT_BAND_PCT;
    const winMove: Winner = resolveOutcome(start, finalPrice, bandPct);
    const picked = choiceRef.current;
    const stake = picked === "none" ? 0 : (lockedStakeRef.current ?? DEFAULT_STAKE);
    const calc = applyDuelRound(
      savedRef.current.life,
      savedRef.current.opponentLife,
      stake,
      picked,
      winMove,
    );
    const streakCalc = applyStreak(
      savedRef.current.streak,
      savedRef.current.bestStreak,
      calc.outcome,
    );

    // One round, one source (§4.2c): if the provider changed mid-round,
    // finish on the fallback and label it.
    const roundProvider = roundSourceRef.current
      ? providerOf(roundSourceRef.current)
      : providerOf(feedRef.current.source);
    const finishedOnFallback =
      roundProvider !== "demo" && providerOf(feedRef.current.source) !== roundProvider;

    const duelWon = calc.oppLife <= 0;
    const bankruptcy = checkBankruptcy(calc.yourLife);
    const bonusLife = duelWon ? applyDuelWinBonus(calc.yourLife) : calc.yourLife;
    // Duel win adds +1 to the same streak counter (§2.4).
    const streakAfterDuelWin = duelWon
      ? applyStreak(streakCalc.streak, streakCalc.bestStreak, "win")
      : streakCalc;

    const entry: HistoryEntry = {
      round: roundRef.current,
      choice: picked,
      outcome: calc.outcome,
      stake,
      pointsChange: calc.damage - calc.lifeLost,
      balanceAfter: calc.yourLife,
      opponentLifeAfter: Math.max(0, calc.oppLife),
      duel: savedRef.current.duel,
      startPrice: start,
      finalPrice,
      at: new Date().toISOString(),
      bandPct,
      finishedOnFallback,
    };
    const resultData: DuelResult = {
      outcome: calc.outcome,
      damage: calc.damage,
      lifeLost: calc.lifeLost,
      startPrice: start,
      finalPrice,
      pct: pctChange(start, finalPrice),
      winner: winMove,
      choice: picked,
      stake,
      finishedOnFallback,
      duelWon,
      freshStart: bankruptcy.freshStart,
    };

    // Freeze the price line at the resolve moment: the ticks up to now
    // (on the round's locked source), with the final price as the last
    // tick so the line's "Now" equals the banner's "ended" price exactly.
    // The final price may come from the refresh fetch just above, whose
    // tick can lag one render behind priceRef — appending it here (it is
    // the real fetched price, not an invented point) closes that gap.
    // Frozen ticks are returned as-is (not re-filtered) until nextRound.
    const roundProviderForFreeze = roundSourceRef.current
      ? providerOf(roundSourceRef.current)
      : null;
    const frozen =
      roundProviderForFreeze === null
        ? [...feedRef.current.ticks]
        : feedRef.current.ticks.filter(
            (t) => providerOf(t.source) === roundProviderForFreeze,
          );
    if (frozen.length === 0 || frozen[frozen.length - 1].price !== finalPrice) {
      frozen.push({ t: Date.now(), price: finalPrice, source: feedRef.current.source });
    }
    setFrozenTicks(frozen);

    // The finish step is stored so pauseDuel() can freeze it mid-beat
    // and resumeDuel() can re-arm it with the remaining time.
    const finishResolve = () => {
      resolvePendingRef.current = null;
      resolveRemainingRef.current = null;
      setSaved((prev) => {
        if (bankruptcy.freshStart) {
          return {
            ...prev,
            life: STARTING_LIFE,
            opponentLife: OPPONENT_LIFE,
            streak: 0,
            bestStreak: streakCalc.bestStreak,
            resets: prev.resets + 1,
            duel: 1,
            history: pushHistory(prev.history, entry),
          };
        }
        return {
          ...prev,
          life: duelWon ? bonusLife : calc.yourLife,
          opponentLife: duelWon ? OPPONENT_LIFE : Math.max(0, calc.oppLife),
          streak: streakAfterDuelWin.streak,
          bestStreak: streakAfterDuelWin.bestStreak,
          duelsWon: prev.duelsWon + (duelWon ? 1 : 0),
          duel: prev.duel + (duelWon ? 1 : 0),
          history: pushHistory(prev.history, entry),
        };
      });
      if (bankruptcy.freshStart) setFreshStartNote(true);
      setLastResult(resultData);
      // Exchange event for the scene: win = you land it, lose = he lands
      // it, draw = no pick — both step back, blades clash, no damage.
      const exchangeOutcome: ExchangeOutcome =
        calc.outcome === "win" ? "win" : calc.outcome === "loss" ? "lose" : "draw";
      exchangeNonceRef.current += 1;
      setExchange({ outcome: exchangeOutcome, nonce: exchangeNonceRef.current });
      setPhase("result");
      resultPendingRef.current = nextRound;
      resultEndsAtRef.current = Date.now() + RESULT_MS;
      resultTimerRef.current = setTimeout(nextRound, RESULT_MS);
    };
    resolvePendingRef.current = finishResolve;
    resolveEndsAtRef.current = Date.now() + RESOLVE_MS;
    resolveTimerRef.current = setTimeout(finishResolve, RESOLVE_MS);
  }, [nextRound]);

  // ---- the round clock: Date.now-based, 100ms tick ------------------------
  useEffect(() => {
    if (!mounted || !running) return;
    const timer = setInterval(() => {
      // Paused: the round clock is frozen — no elapsed advance, no phase
      // transitions, no resolves. The price feed keeps ticking elsewhere.
      if (pausedRef.current) return;
      const now = Date.now();
      const el = now - roundStartRef.current;
      setElapsed(el);
      if (phaseRef.current === "open" && el >= LOCK_AT_MS) {
        setPhase("locked");
      } else if (phaseRef.current === "locked" && el >= ROUND_MS) {
        void resolve();
      }
    }, 100);
    return () => clearInterval(timer);
  }, [mounted, running, resolve]);

  useEffect(
    () => () => {
      if (resolveTimerRef.current) clearTimeout(resolveTimerRef.current);
      if (resultTimerRef.current) clearTimeout(resultTimerRef.current);
    },
    [],
  );

  // ---- actions ---------------------------------------------------------------
  const pick = useCallback((move: Move) => {
    // Re-pick allowed before the lock; locked taps ignored by the hook
    // (the UI shakes — it reads `locked`). No picks while paused.
    if (pausedRef.current) return;
    if (phaseRef.current !== "open") return;
    setChoice(move);
    if (lockedStakeRef.current === null) {
      setLockedStake(savedRef.current.stake);
    }
  }, []);

  const setStake = useCallback((stake: number) => {
    // Stake changeable before the lock only, and never above your life.
    if (pausedRef.current) return;
    if (phaseRef.current !== "open") return;
    if (!stakeAllowedPure(stake, savedRef.current.life)) return;
    setSaved((prev) => ({ ...prev, stake }));
  }, []);

  const startDuel = useCallback(() => {
    if (runningRef.current) return;
    setRunning(true);
    runningRef.current = true;
    pausedRef.current = false;
    setPaused(false);
    setFrozenTicks(null);
    roundStartRef.current = Date.now();
    setElapsed(0);
    setPhase("open");
    setChoice("none");
    setLockedStake(null);
    setSnapshot(null);
    snapshotRef.current = null;
    roundSourceRef.current = null;
    setBandInfo(null);
    bandPctRef.current = null;
    setLastResult(null);
    setExchange(null);
    feedRef.current.resetTicks();
  }, []);

  const dismissFreshStart = useCallback(() => setFreshStartNote(false), []);

  const pauseDuel = useCallback(() => {
    // Only meaningful while a duel is running; idle pause is a no-op.
    if (!runningRef.current || pausedRef.current) return;
    const now = Date.now();
    pausedRef.current = true;
    pauseStartedAtRef.current = now;
    // Freeze any pending phase timer with its remaining time so the
    // result beat resumes where it left off instead of firing mid-pause.
    if (resolveTimerRef.current !== null) {
      clearTimeout(resolveTimerRef.current);
      resolveTimerRef.current = null;
      resolveRemainingRef.current = Math.max(0, resolveEndsAtRef.current - now);
    }
    if (resultTimerRef.current !== null) {
      clearTimeout(resultTimerRef.current);
      resultTimerRef.current = null;
      resultRemainingRef.current = Math.max(0, resultEndsAtRef.current - now);
    }
    setPaused(true);
  }, []);

  const resumeDuel = useCallback(() => {
    if (!pausedRef.current) return;
    const now = Date.now();
    // Shift the round start forward by the paused duration: the player
    // loses no time and gains none.
    roundStartRef.current += now - pauseStartedAtRef.current;
    pausedRef.current = false;
    setPaused(false);
    if (resolvePendingRef.current !== null && resolveRemainingRef.current !== null) {
      const cb = resolvePendingRef.current;
      const remaining = resolveRemainingRef.current;
      resolveRemainingRef.current = null;
      resolveEndsAtRef.current = now + remaining;
      resolveTimerRef.current = setTimeout(cb, remaining);
    }
    if (resultPendingRef.current !== null && resultRemainingRef.current !== null) {
      const cb = resultPendingRef.current;
      const remaining = resultRemainingRef.current;
      resultRemainingRef.current = null;
      resultEndsAtRef.current = now + remaining;
      resultTimerRef.current = setTimeout(cb, remaining);
    }
  }, []);

  const onExchangeDone = useCallback(() => setExchange(null), []);

  // ---- demo economy (concept preview — no real money) ----------------------
  const buyPoints = useCallback((usd: number): BuyCalc => {
    const calc = applyBuy(savedRef.current.life, savedRef.current.walletUsd, usd);
    if (calc.refused || calc.pointsAdded === 0) return calc;
    const walletUsd =
      Math.round((savedRef.current.walletUsd - calc.usdSpent) * 100) / 100;
    setSaved((prev) => ({
      ...prev,
      life: Math.min(LIFE_CAP, prev.life + calc.pointsAdded),
      walletUsd,
      economyLog: pushEconomyLog(prev.economyLog, {
        kind: "buy",
        usd: calc.usdSpent,
        points: calc.pointsAdded,
        at: new Date().toISOString(),
      }),
    }));
    return calc;
  }, []);

  const cashOut = useCallback((points: number): CashOutCalc => {
    const calc = applyCashOut(savedRef.current.life, points);
    if (calc.refused || calc.pointsRemoved === 0) return calc;
    const walletUsd =
      Math.round((savedRef.current.walletUsd + calc.usdGained) * 100) / 100;
    setSaved((prev) => ({
      ...prev,
      life: prev.life - calc.pointsRemoved,
      walletUsd,
      economyLog: pushEconomyLog(prev.economyLog, {
        kind: "cashout",
        usd: calc.usdGained,
        points: calc.pointsRemoved,
        at: new Date().toISOString(),
      }),
    }));
    return calc;
  }, []);

  const stakeAllowed = useCallback(
    (stake: number) => stakeAllowedPure(stake, saved.life),
    [saved.life],
  );

  const timeLeftMs = Math.max(0, ROUND_MS - elapsed);
  // The Guard price band (low–high) is computed from the round-start
  // snapshot and the round's FROZEN band pct — never a live value.
  const band = snapshot !== null && bandInfo !== null ? rangeBand(snapshot, bandInfo.pct) : null;
  // The in-round price line is drawn only from ticks that arrived on the
  // round's locked source (§4.2d) — never an invented curve.
  const roundProvider = roundSourceRef.current
    ? providerOf(roundSourceRef.current)
    : null;
  const ticks =
    frozenTicks !== null
      ? frozenTicks
      : roundProvider === null
        ? feed.ticks
        : feed.ticks.filter((t) => providerOf(t.source) === roundProvider);

  return {
    mounted,
    running,
    paused,
    phase,
    locked: phase === "locked",
    timeLeftMs,
    round,
    duel: saved.duel,
    playerLife: saved.life,
    enemyLife: saved.opponentLife,
    stake: saved.stake,
    choice,
    streak: saved.streak,
    bestStreak: saved.bestStreak,
    duelsWon: saved.duelsWon,
    resets: saved.resets,
    history: saved.history,
    price: {
      value: feed.price,
      source: feed.source,
      at: feed.at,
      ageMs: feed.ageMs,
      stalled: feed.stalled,
      demo: feed.demo,
    },
    startPrice: snapshot,
    band,
    bandPct: bandInfo !== null ? bandInfo.pct : null,
    bandLabel: bandInfo !== null ? bandInfo.label : null,
    bandSource: bandInfo !== null ? bandInfo.source : null,
    ticks,
    exchange,
    lastResult,
    freshStartNote,
    stakeAllowed,
    economy: {
      walletUsd: saved.walletUsd,
      buyPoints,
      cashOut,
      log: saved.economyLog,
    },
    actions: { pick, setStake, startDuel, pauseDuel, resumeDuel, dismissFreshStart, onExchangeDone },
  };
}
