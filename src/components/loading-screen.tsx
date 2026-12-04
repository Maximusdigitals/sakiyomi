"use client";

/* Sakiyomi Perps — loading screen.
   Shows once per page load, ~1.2s total: kanji seal 斬, title, one rotating
   tip line in plain words, then a smooth fade into the menu.
   No spinner that looks like a dashboard. */

import { useEffect, useRef, useState } from "react";

const TIPS = [
  "Long when SOL climbs. Short when it drops. Flat price — or no pick — is a draw.",
  "Your life is your points. A wrong call costs your stake.",
  "Right call: he loses your stake. Wrong call: you lose your stake.",
  "Win the duel by draining his life to zero.",
];

export default function LoadingScreen({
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

  // Rotate the tip line about every half second.
  useEffect(() => {
    const iv = window.setInterval(() => {
      setTip((t) => (t + 1) % TIPS.length);
    }, 550);
    return () => window.clearInterval(iv);
  }, []);

  // Leave once the minimum time has passed AND the hook is ready.
  // Held by startedRef: the parent re-renders ~1×/s (price clock),
  // which would otherwise keep resetting these timers forever.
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
    <main
      className={`loading-fade flex h-dvh w-full flex-col items-center justify-center bg-[#F2EAD8] px-6 text-[#1A1712] ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
      aria-label="Loading Sakiyomi Perps"
    >
      <div className="seal-in flex flex-col items-center">
        <span className="seal flex h-20 w-20 items-center justify-center rounded-[3px] text-[52px] font-black leading-none">
          斬
        </span>
        <h1 className="mt-5 text-center text-[26px] font-black leading-none tracking-[0.08em]">
          SAKIYOMI PERPS
        </h1>
        <p className="mt-2 text-center text-[13px] tracking-[0.18em] text-[#5a4632]">
          read the market, strike first
        </p>
        <p className="mt-1 text-center text-[13px] tracking-[0.18em] text-[#5a4632]">
          先読み
        </p>
      </div>

      <div className="mt-10 flex min-h-[48px] max-w-[320px] items-center justify-center">
        <p key={tip} className="tip-in text-center text-[15px] leading-snug text-[#1A1712]">
          {TIPS[tip]}
        </p>
      </div>

      <div className="mt-8 h-[3px] w-40 overflow-hidden rounded-full bg-[#1A1712]/15">
        <div className="h-full w-1/3 animate-[loading-bar_1.1s_ease-out_forwards] bg-[#C73E2C]" />
      </div>
      <style>{`@keyframes loading-bar { from { width: 8%; } to { width: 100%; } }`}</style>
    </main>
  );
}
