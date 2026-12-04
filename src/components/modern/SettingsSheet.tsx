"use client";

/* Sakiyomi Perps — settings sheet (Phase 7, 4 Dec 2026).
   The menu's small settings panel, reached from the gear icon. It owns
   the in-app Movement switch now that the switch is off the menu.
   The mechanism is unchanged: `useMotionPref()` from motion.ts, the same
   persisted key `sakiyomi-motion`, default fluid. The menu itself shows
   no movement settings at all. */

import { color, type as typeScale } from "../../lib/design-tokens";
import { useMotionPref } from "../../lib/motion";
import ModernSheet from "./ModernSheet";

/** Gear — small settings mark, drawn for this game. */
export function GearIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export default function SettingsSheet({ onClose }: { onClose: () => void }) {
  const { motion: motionPref, setMotion } = useMotionPref();

  return (
    <ModernSheet
      title="Settings"
      subtitle="Movement and the look of the fight."
      onClose={onClose}
      ariaLabel="Settings"
    >
      <h2 className="sk-eyebrow" style={{ marginTop: 16 }}>
        Movement
      </h2>
      <div className="sk-card" style={{ marginTop: 8, padding: 14 }}>
        <p style={{ fontSize: typeScale.subhead.size, lineHeight: 1.35 }}>
          On. The fight moves. Off. Still images, no petals, no sway.
        </p>
        <div
          role="group"
          aria-label="Movement"
          style={{ marginTop: 12, display: "flex", gap: 8 }}
        >
          {(
            [
              { value: "fluid", label: "On. The fight moves" },
              { value: "reduced", label: "Off. Still images" },
            ] as const
          ).map((opt) => {
            const selected = motionPref === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                data-testid={`motion-toggle-${opt.value}`}
                aria-pressed={selected}
                onClick={() => setMotion(opt.value)}
                style={{
                  flex: 1,
                  minHeight: 48,
                  padding: "10px 8px",
                  borderRadius: 12,
                  border: selected
                    ? `2px solid ${color.vermillion}`
                    : `1px solid ${color.hairline}`,
                  background: selected ? color.vermillion : color.paperDeep,
                  color: selected ? "#FDF6EC" : color.ink,
                  fontSize: 14,
                  fontWeight: 800,
                  lineHeight: 1.25,
                  cursor: "pointer",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p
          style={{
            marginTop: 8,
            fontSize: typeScale.caption.size,
            lineHeight: 1.35,
            color: color.inkSecondary,
          }}
        >
          Your phone&apos;s own motion setting can&apos;t freeze the game.
          This switch is the only thing that stills it, and it stays how
          you left it.
        </p>
      </div>
    </ModernSheet>
  );
}
