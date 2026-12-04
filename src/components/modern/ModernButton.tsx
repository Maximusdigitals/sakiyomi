"use client";

/**
 * Sakiyomi Perps — ModernButton (Phase 4, Wave 2).
 *
 * The one pill button for the modern system. Press feedback comes ONLY
 * from Motion (pressProps, scale 0.97 on pointer-down, snappy spring
 * back) — the styles here are inline on purpose: the .sk-btn class in
 * modern.css carries its own CSS :active scale, and motion.ts forbids
 * stacking a CSS :active scale on top of the Motion press state.
 * Values below mirror .sk-btn / .sk-btn-primary / .sk-btn-ghost exactly
 * (design-tokens.ts is the source of truth).
 *
 * Variants: primary (vermillion — act / strike), secondary (paper pill
 * with hairline), ghost (translucent over the dark arena), icon (44px
 * round, for close / pause). All tap targets are >= 44px. Disabled is
 * 0.45 opacity with no press scale. Reduced motion: no press scale at
 * all (only when the user chose Reduced in the in-app Movement switch —
 * the whileTap drop below; MotionConfig is reducedMotion="never" since
 * Phase 6 so the OS setting can never kill the press state).
 */

import type { CSSProperties, ReactNode } from "react";
import { motion, MotionConfig } from "motion/react";
import { motionConfigProps, pressProps, useReducedMotionPref } from "../../lib/motion";
import { color, radius, type as typeScale } from "../../lib/design-tokens";

export type ModernButtonVariant = "primary" | "secondary" | "ghost" | "icon";
export type ModernButtonSize = "md" | "lg";

export interface ModernButtonProps {
  variant?: ModernButtonVariant;
  size?: ModernButtonSize;
  icon?: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  children?: ReactNode;
  ariaLabel?: string;
  className?: string;
  /** Extra inline styles (layout: full width, column layout, …). */
  style?: CSSProperties;
  type?: "button" | "submit";
}

const BASE: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  minHeight: 48,
  padding: "12px 20px",
  borderRadius: radius.pill,
  border: `1px solid ${color.hairlineStrong}`,
  background: color.paperSoft,
  color: color.ink,
  fontSize: 16,
  fontWeight: 700,
  lineHeight: 1.2,
  cursor: "pointer",
  userSelect: "none",
  touchAction: "manipulation",
  WebkitTapHighlightColor: "transparent",
};

const VARIANT_STYLES: Record<ModernButtonVariant, CSSProperties> = {
  primary: {
    background: color.vermillion,
    borderColor: "transparent",
    color: "#FDF6EC",
    boxShadow: "0 4px 16px rgba(199, 62, 44, 0.28)",
  },
  secondary: {},
  ghost: {
    background: "rgba(247, 241, 227, 0.14)",
    borderColor: "rgba(247, 241, 227, 0.28)",
    color: color.paperSoft,
  },
  icon: {
    minWidth: 44,
    width: 44,
    height: 44,
    minHeight: 44,
    padding: 0,
    borderRadius: radius.pill,
  },
};

export default function ModernButton({
  variant = "secondary",
  size = "md",
  icon,
  disabled = false,
  onClick,
  children,
  ariaLabel,
  className,
  style,
  type = "button",
}: ModernButtonProps) {
  const reduced = useReducedMotionPref();
  const sizeStyle: CSSProperties =
    size === "lg" ? { minHeight: 56, fontSize: 17, padding: "14px 24px" } : {};

  return (
    <MotionConfig {...motionConfigProps}>
      <motion.button
        type={type}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={onClick}
        className={className}
        style={{
          ...BASE,
          ...VARIANT_STYLES[variant],
          ...sizeStyle,
          ...(disabled ? { opacity: 0.45, cursor: "default" } : {}),
          ...style,
        }}
        {...(disabled || reduced ? {} : pressProps)}
      >
        {icon}
        {children}
      </motion.button>
    </MotionConfig>
  );
}
