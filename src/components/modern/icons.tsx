/**
 * Sakiyomi Perps — modern icons (Phase 4, Wave 1).
 *
 * ORIGINAL inline-SVG icons, drawn for this game — never copied from
 * another game or icon set. One consistent language:
 *  - 24×24 grid, stroke style, round caps + round joins.
 *  - Stroke 1.75px at 24px (scales cleanly; strokeWidth prop for
 *    16px/20px renderings).
 *  - currentColor — the parent sets the colour; icons never carry
 *    their own fill colour.
 *  - Simple, readable at phone size. Always shown NEXT TO a plain-word
 *    label (Maxwell's rule: icons support the words, never replace them).
 *
 * Usage (Wave 2):
 *   import { StrikeHighIcon } from "./modern/icons";
 *   <StrikeHighIcon size={20} />
 *   <button><GuardIcon size={20} /> Guard</button>
 */

export type IconProps = {
  /** Render size in px (width = height). Default 24. */
  size?: number;
  /** Extra class names (colour, spacing). */
  className?: string;
  /** Stroke width at the 24px grid. Default 1.75. */
  strokeWidth?: number;
  /** Accessible label; omit for decorative icons next to visible text. */
  label?: string;
};

function Svg({
  size = 24,
  className,
  strokeWidth = 1.75,
  label,
  children,
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Strike High — katana rising diagonally, tip up-right. */
export function StrikeHighIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 20 L16.5 7.5" />
      <path d="M15 4.5 L19.5 9" />
      <path d="M16.5 7.5 L19.5 4.5" />
      <path d="M3 21 L6 18" />
    </Svg>
  );
}

/** Guard — a shield with a calm horizontal bar (hold your ground). */
export function GuardIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3 L19 5.5 V11 C19 16 16 19.5 12 21 C8 19.5 5 16 5 11 V5.5 Z" />
      <path d="M8.5 12 H15.5" />
    </Svg>
  );
}

/** Strike Low — katana sweeping down, tip down-right. */
export function StrikeLowIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 4 L16.5 16.5" />
      <path d="M15 15 L19.5 19.5" />
      <path d="M16.5 16.5 L19.5 13.5" />
      <path d="M3 3 L6 6" />
    </Svg>
  );
}

/** Timer / clock — the 30-second round. */
export function ClockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5 V12 L15.5 14" />
    </Svg>
  );
}

/** Life / heart — your life is your points. */
export function HeartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 20 C7 16.5 3.5 13.3 3.5 9.6 C3.5 7 5.5 5 8 5 C9.6 5 11 5.9 12 7.2 C13 5.9 14.4 5 16 5 C18.5 5 20.5 7 20.5 9.6 C20.5 13.3 17 16.5 12 20 Z" />
    </Svg>
  );
}

/** Points / coins — two stacked old coins (square hole motif). */
export function CoinsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="9" cy="9" r="6" />
      <path d="M7.5 7.5 H10.5 M7.5 10.5 H10.5" />
      <path d="M13.5 13.5 A5.5 5.5 0 0 0 19 15.5 M15 12.5 A6 6 0 0 1 21 18" />
      <circle cx="17.5" cy="17.5" r="1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

/** History — clock with a rewind arrow (past rounds). */
export function HistoryIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 12 A7.5 7.5 0 1 1 12 19.5" />
      <path d="M4.5 12 H8 M4.5 12 V8.5" />
      <path d="M12 8 V12 L15 14" />
    </Svg>
  );
}

/** Pause — two bars. */
export function PauseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 5.5 V18.5" />
      <path d="M15 5.5 V18.5" />
    </Svg>
  );
}

/** Play — a single triangle, pointing right. */
export function PlayIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 5.5 L18 12 L8 18.5 Z" />
    </Svg>
  );
}

/** Close — a clean X. */
export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 6 L18 18" />
      <path d="M18 6 L6 18" />
    </Svg>
  );
}

/** Check — a single tick. */
export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 12.5 L10 17.5 L19 7" />
    </Svg>
  );
}

/** Sword — a lone katana, diagonal, for the FIGHT! button and seals. */
export function SwordIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 21 L17 7" />
      <path d="M17 7 L20.5 3.5" />
      <path d="M15.5 5.5 L18.5 8.5" />
      <path d="M4.5 19.5 L7 17" />
    </Svg>
  );
}

/** Map from move name to its icon — Wave 2 renders moves from data,
 *  never from a switch on strings. */
export const MOVE_ICONS = {
  high: StrikeHighIcon,
  guard: GuardIcon,
  low: StrikeLowIcon,
} as const;

export type MoveIconName = keyof typeof MOVE_ICONS;
