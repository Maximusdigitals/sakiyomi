/**
 * Sakiyomi Perps — modern design tokens (Phase 4, Wave 1).
 *
 * The single source of truth for the modern UI. Wave 2 components read
 * these tokens; they never hard-code a colour, radius, or type size.
 *
 * What changed vs phase 3 (the "Java computer" look):
 *  - No 2–3px solid ink borders anywhere. Hairlines (1px, low-alpha ink)
 *    and soft shadows do the separating now.
 *  - No 2px corner radii. Smallest radius is 12px; pills are fully round.
 *  - No flat paper boxes stacked edge-to-edge. Surfaces float on a soft
 *    ground with blur + a hairline, with generous 4pt-grid spacing.
 *  - Type follows the iOS scale (17pt body, 11pt minimum) with
 *    size-specific tracking: tight on display, neutral on body, wide on
 *    small caps labels.
 *
 * What stayed (the Japanese soul, kept from globals.css — values COPIED
 * here, not imported, so this file stands alone):
 *  - paper #F2EAD8, ink #1A1712, vermillion #C73E2C, gold #C9A227,
 *    Hyperliquid mint #97FCE3 on deep green #03211C,
 *    Solana purple #9945FF / green #14F195.
 *  - Kanji seals (先読み, 斬, 守…) — now soft (16px radius, hairline ring)
 *    instead of hard squares.
 *
 * Apple rules baked in (Emil Kowalski apple-design):
 *  - Press state: scale 0.97 on pointer-down, 100ms ease-out.
 *  - Springs: damping 1.0 (critically damped, no bounce) / response
 *    0.3–0.4s for UI; bounce only for momentum-driven gestures.
 *  - Motion is purposeful + cancellable; reduced-motion replaces slides
 *    and springs with short opacity cross-fades.
 *
 * Plain words stay: every label in the UI is simple English; icons
 * support the words, never replace them.
 */

export const color = {
  /** Warm paper ground — the app's one ground. */
  paper: "#F2EAD8",
  paperSoft: "#F7F1E3",
  paperDeep: "#E9DCBE",
  /** Ink — the one text colour. Secondary ink is ink at low alpha. */
  ink: "#1A1712",
  inkSecondary: "#5A4632",
  inkTertiary: "#8A7A63",
  /** The one accent: vermillion. It means "act / danger / the strike". */
  vermillion: "#C73E2C",
  vermillionDeep: "#96281B",
  vermillionSoft: "#F6DFD8",
  /** Gold is for value, not for decoration: life, points, seals' ring. */
  gold: "#C9A227",
  goldSoft: "#D9B64A",
  goldDeep: "#8A6D0B",
  goldWash: "#F3E9C8",
  /** Player identity: Hyperliquid mint on deep green. */
  mint: "#97FCE3",
  mintDeep: "#3FAE8C",
  deepGreen: "#03211C",
  /** Opponent identity: Solana purple → green gradient. */
  solPurple: "#9945FF",
  solPurpleDeep: "#2B1A4D",
  solGreen: "#14F195",
  /** Arena ground (behind the 3D scene) — near-black warm ink. */
  arena: "#14100C",
  /** Soft surfaces: translucent paper over the scene / ground. */
  surface: "rgba(247, 241, 227, 0.82)",
  surfaceSolid: "#F7F1E3",
  surfaceDark: "rgba(26, 23, 18, 0.72)",
  surfaceDarkSolid: "#2A251D",
  /** Hairlines — the ONLY borders in the modern system. */
  hairline: "rgba(26, 23, 18, 0.10)",
  hairlineStrong: "rgba(26, 23, 18, 0.16)",
  hairlineOnDark: "rgba(247, 241, 227, 0.16)",
  hairlineGold: "rgba(201, 162, 39, 0.45)",
  /** Frosted scrim behind sheets / dialogs. */
  scrim: "rgba(20, 16, 12, 0.45)",
} as const;

export type ColorName = keyof typeof color;

/** Outcome + feed state colours. One colour, one job — never reuse a
 *  state colour for decoration. */
export const state = {
  win: "#0F7A5C",
  winSoft: "#DDF0E6",
  loss: "#C73E2C",
  lossSoft: "#F6DFD8",
  draw: "#8A6D0B",
  drawSoft: "#F3E9C8",
  /** Live price feed: fresh green dot. */
  live: "#0F7A5C",
  /** Stale / stalled feed: amber, always labelled in words. */
  stale: "#B7791F",
  staleSoft: "#F7E8C8",
  /** Demo data: vermillion stamp — honest, never hidden. */
  demo: "#C73E2C",
  demoSoft: "#F6DFD8",
  /** Guard volatility reads (adaptive band label → tint). */
  calm: "#0F7A5C",
  steady: "#5A4632",
  lively: "#B7791F",
  wild: "#C73E2C",
  fallback: "#8A7A63",
} as const;

export type StateName = keyof typeof state;

/** Volatility label → state colour, for the Guard button's one-word read.
 *  "fallback" means the band is the last good band or the fixed ±0.12%,
 *  never a silent switch — the label says so. */
export const volatilityColor: Record<string, string> = {
  calm: state.calm,
  steady: state.steady,
  lively: state.lively,
  wild: state.wild,
  fallback: state.fallback,
};

/** Radii — modern soft. Nothing below 12px; interactive controls are
 *  pills or large cards. The 2px boxes are gone for good. */
export const radius = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
  pill: 999,
  /** Round elements only: coins, damage disc, avatar, seal dots. */
  round: 999,
} as const;

export type RadiusName = keyof typeof radius;

/** iOS type scale (pt ≈ px at 1x). 17pt body default, 11pt minimum.
 *  Tracking is size-specific (Apple WWDC 2020): display tightens,
 *  body sits near zero, small caps open up. Weights: 400 regular,
 *  600 semibold, 700 bold, 800 extrabold (display + numerals only). */
export const type = {
  /** Big display — duel countdown, damage disc. Tight tracking. */
  display: { size: 34, lineHeight: 1.0, tracking: "-0.02em", weight: 800 },
  /** Screen titles — SAKIYOMI PERPS, sheet titles. */
  title: { size: 28, lineHeight: 1.1, tracking: "-0.015em", weight: 800 },
  /** Section titles inside sheets. */
  title2: { size: 22, lineHeight: 1.15, tracking: "-0.01em", weight: 800 },
  /** Headlines — result banner, card titles. */
  headline: { size: 17, lineHeight: 1.25, tracking: "-0.01em", weight: 700 },
  /** Body — the default. Never below this for reading copy. */
  body: { size: 17, lineHeight: 1.45, tracking: "0em", weight: 400 },
  bodyBold: { size: 17, lineHeight: 1.45, tracking: "0em", weight: 700 },
  /** Callout — buttons, move names, ticker. */
  callout: { size: 16, lineHeight: 1.3, tracking: "0em", weight: 600 },
  /** Subhead — helper lines, move hints. */
  subhead: { size: 15, lineHeight: 1.35, tracking: "0em", weight: 400 },
  /** Footnote — attribution, captions. */
  footnote: { size: 13, lineHeight: 1.35, tracking: "0em", weight: 400 },
  /** Caption — small labels on chips. */
  caption: { size: 12, lineHeight: 1.3, tracking: "0.01em", weight: 600 },
  /** Caption 2 — the 11pt floor. Eyebrow labels only, never body copy. */
  caption2: { size: 11, lineHeight: 1.3, tracking: "0.06em", weight: 700 },
  /** Eyebrow — section headers (YOUR RECORD, HOW TO PLAY). Uppercase,
   *  wide tracking, ink-secondary. Replaces the old 13px black tracking. */
  eyebrow: { size: 11, lineHeight: 1.3, tracking: "0.18em", weight: 800 },
  /** Kanji display — seal glyphs. Size set per component. */
  kanji: { size: 20, lineHeight: 1.0, tracking: "0em", weight: 800 },
} as const;

export type TypeName = keyof typeof type;

/** Spacing — 4pt grid. Generous by default: the old cramped 8px gaps
 *  are the main reason the phase-3 screens read as boxes. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  /** Screen edge padding (phone). */
  screen: 16,
  /** Gap between stacked sections. */
  section: 24,
  /** Gap inside a card. */
  card: 16,
} as const;

export type SpaceName = keyof typeof space;

/** Elevation — soft, warm, shallow. One shadow scale; nothing hard or
 *  double-outlined. Shadows pair with a hairline, never a solid border. */
export const shadow = {
  /** Resting cards on paper. */
  card: "0 1px 2px rgba(26, 23, 18, 0.06), 0 8px 24px rgba(26, 23, 18, 0.10)",
  /** Floating controls (HUD chips, price line) over the 3D scene. */
  float: "0 2px 6px rgba(26, 23, 18, 0.08), 0 12px 32px rgba(26, 23, 18, 0.16)",
  /** Sheets / dialogs. */
  sheet: "0 8px 16px rgba(26, 23, 18, 0.10), 0 24px 64px rgba(26, 23, 18, 0.28)",
  /** Pressed / selected glow for the picked move (vermillion, soft). */
  selected: "0 0 0 1px rgba(199, 62, 44, 0.35), 0 8px 24px rgba(199, 62, 44, 0.18)",
  /** Gold glow for a duel win / big moment. */
  gold: "0 0 0 1px rgba(201, 162, 39, 0.45), 0 8px 28px rgba(201, 162, 39, 0.25)",
  none: "none",
} as const;

export type ShadowName = keyof typeof shadow;

/** Backdrop blur — frosted materials (Apple translucent materials).
 *  Surfaces over the 3D scene use blur + saturate so the arena reads
 *  through softly instead of being boxed off. */
export const blur = {
  material: "blur(20px) saturate(180%)",
  materialLight: "blur(12px) saturate(160%)",
  sheet: "blur(24px) saturate(180%)",
} as const;

/** Motion — Apple springs. Damping 1.0 (critically damped, no bounce)
 *  is the default; response 0.3–0.4s. Bounce (damping ~0.8) ONLY for
 *  momentum-driven gestures (sheet flick, drag release). Press is
 *  scale 0.97 on pointer-down, 100ms ease-out. Use Motion (`motion`
 *  package, already installed) for anything gesture-driven — never CSS
 *  transitions for springs, they can't be grabbed mid-flight. */
export const motion = {
  /** Default UI spring (Motion props). */
  spring: { type: "spring", bounce: 0, duration: 0.4 } as const,
  /** Snappier UI spring — sheets, banners. */
  springFast: { type: "spring", bounce: 0, duration: 0.3 } as const,
  /** Momentum spring — only after a flick/drag release. */
  springMomentum: { type: "spring", bounce: 0.2, duration: 0.4 } as const,
  /** Press feedback. */
  pressScale: 0.97,
  pressDurationMs: 100,
  /** Pure-CSS fallback easing for non-gesture transitions. */
  easeOut: "cubic-bezier(0.2, 0.9, 0.3, 1)",
  /** Reduced motion: opacity cross-fade only, no slides/springs. */
  reducedFadeMs: 150,
} as const;

/** Minimum tap target (Apple HIG / existing spec): 44×44pt. */
export const tapTarget = 44;

/** Life-bar fills. Player: gold on deep green (life IS points).
 *  Opponent: Solana purple → green. Fills animate with the default
 *  spring (width), never a hard step. */
export const lifeBar = {
  playerFill: "linear-gradient(90deg, #D9B64A, #C9A227)",
  playerTrack: "#03211C",
  opponentFill: "linear-gradient(90deg, #9945FF, #14F195)",
  opponentTrack: "#241533",
  height: 10,
  trackRadius: 999,
} as const;

/** CSS variable names for the tokens above, so modern.css and the
 *  components stay in sync. Wave 2: use the TS tokens in code and the
 *  --sk-* variables in CSS — same values, one source. */
export const cssVars = {
  "--sk-paper": color.paper,
  "--sk-paper-soft": color.paperSoft,
  "--sk-ink": color.ink,
  "--sk-ink-secondary": color.inkSecondary,
  "--sk-vermillion": color.vermillion,
  "--sk-vermillion-deep": color.vermillionDeep,
  "--sk-gold": color.gold,
  "--sk-gold-soft": color.goldSoft,
  "--sk-mint": color.mint,
  "--sk-deep-green": color.deepGreen,
  "--sk-sol-purple": color.solPurple,
  "--sk-sol-green": color.solGreen,
  "--sk-surface": color.surface,
  "--sk-hairline": color.hairline,
  "--sk-hairline-strong": color.hairlineStrong,
  "--sk-scrim": color.scrim,
  "--sk-win": state.win,
  "--sk-loss": state.loss,
  "--sk-draw": state.draw,
  "--sk-stale": state.stale,
} as const;
