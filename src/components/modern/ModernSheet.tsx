"use client";

/**
 * Sakiyomi Perps — ModernSheet (Phase 4, Wave 2).
 *
 * The sheet shell the economy and history sheets share (DESIGN-DIRECTION
 * §5 API). Bottom sheet on phones (28px top corners, drag handle, scrim
 * with 4px blur), centred card at >= 480px. Motion spring in
 * (sheetVariants, damping 1.0 / response 0.3); reduced motion = fade
 * only. Scrim click closes; Escape closes; the sheet never locks input
 * mid-flight. Uses the .sk-scrim / .sk-sheet / .sk-sheet-handle classes
 * from modern.css (static containers — no press scale on them).
 */

import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  fadeVariants,
  fadeVariantsReduced,
  motionConfigProps,
  resolveVariants,
  sheetVariants,
  sheetVariantsReduced,
  useReducedMotionPref,
} from "../../lib/motion";
import { color, type as typeScale } from "../../lib/design-tokens";
import ModernButton from "./ModernButton";
import { CloseIcon } from "./icons";

export interface ModernSheetProps {
  title: string;
  /** Small line under the title (e.g. the economy rate). */
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  ariaLabel: string;
}

export default function ModernSheet({
  title,
  subtitle,
  onClose,
  children,
  ariaLabel,
}: ModernSheetProps) {
  const reduced = useReducedMotionPref();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <MotionConfig {...motionConfigProps}>
      <AnimatePresence>
        <motion.div
          key="scrim"
          className="sk-scrim"
          role="dialog"
          aria-label={ariaLabel}
          onClick={onClose}
          variants={resolveVariants(fadeVariants, fadeVariantsReduced, reduced)}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <motion.div
            key="sheet"
            className="sk-sheet"
            onClick={(e) => e.stopPropagation()}
            variants={resolveVariants(sheetVariants, sheetVariantsReduced, reduced)}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="sk-sheet-handle" aria-hidden="true" />
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <div>
                <h2
                  style={{
                    fontSize: typeScale.title2.size,
                    lineHeight: typeScale.title2.lineHeight,
                    letterSpacing: typeScale.title2.tracking,
                    fontWeight: typeScale.title2.weight,
                    color: color.ink,
                  }}
                >
                  {title}
                </h2>
                {subtitle ? (
                  <p
                    style={{
                      marginTop: 2,
                      fontSize: typeScale.footnote.size,
                      color: color.inkSecondary,
                    }}
                  >
                    {subtitle}
                  </p>
                ) : null}
              </div>
              <ModernButton
                variant="icon"
                icon={<CloseIcon size={20} />}
                ariaLabel={`Close ${title}`}
                onClick={onClose}
              />
            </div>
            {children}
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
