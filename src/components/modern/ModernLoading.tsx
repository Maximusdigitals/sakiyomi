"use client";

/* Sakiyomi Perps — modern loading screen (Phase 4, Wave 2).
   Same content and timing as loading-screen.tsx (~1.2s total: seal 斬,
   title, one rotating tip in plain words, then fade into the menu).
   Modern system: soft seal (16px radius, gold hairline ring), 6px pill
   progress track with vermillion fill, Motion fade-out. Props mirror
   the old screen ({ ready, onDone }) so Phase B swaps it one-for-one. */

import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import {
  idleProps,
  motionConfigProps,
  useReducedMotionPref,
} from "../../lib/motion";
import { color, type as typeScale } from "../../lib/design-tokens";

const TIPS = [
  "Long when SOL climbs. Short when it drops. Flat price — or no pick — is a draw.",
  "Your life is your points. A wrong call costs your stake.",
  "Right call: he loses your stake. Wrong call: you lose your stake.",
  "Win the duel by draining his life to zero.",
];

export default function ModernLoading({
  ready,
  onDone,
}: {
  /** True once the duel hook has mounted (localStorage loaded). */
  ready: boolean;
  onDone: () => void;
}) {
  const [tip, setTip] = useState(0);
  const [leaving, setLeaving] = useState(false);
  // Timers start exactly once — the parent re-renders every second (the
  // price feed's clock), so this effect must not restart them on re-render.
  const startedRef = useRef(false);
  const reduced = useReducedMotionPref();
  const sealIdle = idleProps("breathe", reduced);

  // Rotate the tip line about every half second.
  useEffect(() => {
    const iv = window.setInterval(() => {
      setTip((t) => (t + 1) % TIPS.length);
    }, 550);
    return () => window.clearInterval(iv);
  }, []);

  // Leave once the minimum time has passed AND the hook is ready.
  useEffect(() => {
    if (!ready || startedRef.current) return;
    startedRef.current = true;
    const fade = window.setTimeout(() => setLeaving(true), 950);
    const done = window.setTimeout(onDone, 1200);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(done);
    };
  }, [ready, onDone]);

  return (
    <MotionConfig {...motionConfigProps}>
      <motion.main
        aria-label="Loading Sakiyomi Perps"
        animate={{ opacity: leaving ? 0 : 1 }}
        transition={{ duration: reduced ? 0.15 : 0.25, ease: "easeOut" }}
        style={{
          display: "flex",
          height: "100dvh",
          width: "100%",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: color.paper,
          color: color.ink,
          padding: "0 24px",
        }}
      >
        <motion.div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
          animate={sealIdle.animate}
          transition={sealIdle.transition}
        >
          <span className="sk-seal" style={{ width: 80, height: 80, fontSize: 52 }}>
            斬
          </span>
          <h1
            style={{
              marginTop: 20,
              textAlign: "center",
              fontSize: 26,
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: "0.08em",
            }}
          >
            SAKIYOMI PERPS
          </h1>
          <p
            style={{
              marginTop: 8,
              textAlign: "center",
              fontSize: 13,
              letterSpacing: "0.18em",
              color: color.inkSecondary,
            }}
          >
            read the market, strike first
          </p>
          <p
            style={{
              marginTop: 4,
              textAlign: "center",
              fontSize: 13,
              letterSpacing: "0.18em",
              color: color.inkSecondary,
            }}
          >
            先読み
          </p>
        </motion.div>

        <div
          style={{
            marginTop: 40,
            display: "flex",
            minHeight: 48,
            maxWidth: 320,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <motion.p
            key={tip}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduced ? 0.15 : 0.25 }}
            style={{
              textAlign: "center",
              fontSize: typeScale.subhead.size,
              lineHeight: typeScale.subhead.lineHeight,
            }}
          >
            {TIPS[tip]}
          </motion.p>
        </div>

        <div className="sk-progress" style={{ marginTop: 32 }}>
          <motion.div
            className="sk-progress-fill"
            initial={{ width: "8%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        </div>
      </motion.main>
    </MotionConfig>
  );
}
