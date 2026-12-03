"use client";

/* Sakiyomi Perps — modern end screens (Phase 4, Wave 2).
   The two endings that live on the duel screen, same copy as
   result-banner.tsx, rebuilt on the modern system:
   - ModernDuelWon: "Duel won! +100 life · fresh opponent at 500", with
     your streak and duels won. Gold-ring banner (.sk-banner + gold
     shadow), soft seal 勝, bouncy-light entrance — a win earned the
     bounce. Renders only when the last result won the duel.
   - ModernFreshStart: "Fresh start — 1,000 points back in your pocket.
     Go again!" Frosted pill card, dismissible with a round icon button,
     never blocks the next round. Renders only while freshStartNote is set.
   - ModernEndScreens renders both, so Phase B drops one component into
     page.tsx where ResultBanner sits today. Props mirror ResultBanner
     ({ game }) for a one-for-one swap. */

import { motion, MotionConfig } from "motion/react";
import type { DuelGame } from "../../lib/duel";
import {
  motionConfigProps,
  resolveVariants,
  resultBannerVariants,
  resultBannerVariantsReduced,
  useReducedMotionPref,
} from "../../lib/motion";
import { color, shadow, type as typeScale } from "../../lib/design-tokens";
import ModernButton from "./ModernButton";
import { CloseIcon } from "./icons";

/** Duel won: +100 life, fresh opponent at 500, streak on display. */
export function ModernDuelWon({ game }: { game: DuelGame }) {
  const reduced = useReducedMotionPref();
  const r = game.lastResult;
  if (!r || !r.duelWon) return null;

  return (
    <MotionConfig {...motionConfigProps}>
      <motion.div
        className="sk-banner"
        style={{ boxShadow: shadow.gold }}
        variants={resolveVariants(
          resultBannerVariants,
          resultBannerVariantsReduced,
          reduced,
        )}
        initial="hidden"
        animate="visible"
        exit="exit"
        role="status"
        aria-label="Duel won"
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <span className="sk-seal" style={{ width: 32, height: 32, fontSize: 18, borderRadius: 12 }}>
            勝
          </span>
          <p style={{ fontSize: typeScale.headline.size, fontWeight: typeScale.headline.weight, lineHeight: 1.25 }}>
            Duel won!
          </p>
        </div>
        <p style={{ marginTop: 8, fontSize: typeScale.subhead.size, lineHeight: 1.35, fontWeight: 700, color: color.goldDeep }}>
          +100 life · fresh opponent at 500
        </p>
        <p style={{ marginTop: 4, fontSize: typeScale.footnote.size, color: color.inkSecondary }}>
          Streak now {game.streak} · duels won {game.duelsWon}
        </p>
      </motion.div>
    </MotionConfig>
  );
}

/** Fresh start: life back to 1,000, dismissible, never blocks the next round. */
export function ModernFreshStart({ game }: { game: DuelGame }) {
  const reduced = useReducedMotionPref();
  if (!game.freshStartNote) return null;

  return (
    <MotionConfig {...motionConfigProps}>
      <motion.div
        className="sk-surface"
        variants={resolveVariants(
          resultBannerVariants,
          resultBannerVariantsReduced,
          reduced,
        )}
        initial="hidden"
        animate="visible"
        exit="exit"
        style={{
          width: "100%",
          maxWidth: 330,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 12px",
          borderRadius: 20,
        }}
        role="status"
        aria-label="Fresh start"
      >
        <span className="sk-seal" style={{ width: 32, height: 32, fontSize: 16, borderRadius: 12 }}>
          再
        </span>
        <p style={{ minWidth: 0, flex: 1, fontSize: 13, fontWeight: 700, lineHeight: 1.35 }}>
          Fresh start — 1,000 points back in your pocket. Go again!
        </p>
        <ModernButton
          variant="icon"
          icon={<CloseIcon size={18} />}
          ariaLabel="Dismiss fresh start note"
          onClick={game.actions.dismissFreshStart}
        />
      </motion.div>
    </MotionConfig>
  );
}

/** Both endings together — the Phase B drop-in for ResultBanner. */
export default function ModernEndScreens({ game }: { game: DuelGame }) {
  return (
    <>
      <ModernDuelWon game={game} />
      <ModernFreshStart game={game} />
    </>
  );
}
