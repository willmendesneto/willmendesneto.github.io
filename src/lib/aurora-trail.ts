/**
 * Pure helpers for the aurora trail background (docs/THEME.md, "Aurora trail"): a soft trail in the
 * Aurora colours that follows the mouse on desktop and fades. The DOM side is
 * src/scripts/aurora-trail.ts.
 */
export interface TrailPoint {
  x: number;
  y: number;
  /** 1 when added, multiplied by DECAY every 60 Hz frame (time-based); dropped below MIN_LIFE. */
  life: number;
}

export const MAX_POINTS = 60;
export const DECAY = 0.97;
/** One 60 Hz frame in ms: the unit of DECAY, so the fade lasts the same at any frame rate. */
export const FRAME_MS = 1000 / 60;
export const MIN_LIFE = 0.02;

/** Only for a mouse or trackpad (hover and fine pointer), and never with reduced motion. */
export function shouldEnableTrail(env: { finePointer: boolean; reducedMotion: boolean }): boolean {
  return env.finePointer && !env.reducedMotion;
}

export function addPoint(trail: readonly TrailPoint[], x: number, y: number): TrailPoint[] {
  return [...trail, { x, y, life: 1 }].slice(-MAX_POINTS);
}

/** Fades every point by the time elapsed since the last frame (default: one 60 Hz frame). */
export function decayTrail(trail: readonly TrailPoint[], elapsedMs = FRAME_MS): TrailPoint[] {
  const factor = DECAY ** (Math.max(0, elapsedMs) / FRAME_MS);
  return trail
    .map((point) => ({ ...point, life: point.life * factor }))
    .filter((point) => point.life > MIN_LIFE);
}

/** `#rrggbb` (a theme token) to `r,g,b` for rgba(); anything else is null. */
export function hexToRgb(value: string): string | null {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value.trim());
  if (!match) return null;
  return match
    .slice(1)
    .map((part) => parseInt(part, 16))
    .join(',');
}

export type TrailComposite = 'lighter' | 'source-over';

export interface TrailTheme {
  /** `r,g,b` strings, in the order the trail cycles through them. */
  colours: string[];
  /** Peak alpha of a fresh point, between 0 and 1. */
  opacity: number;
  composite: TrailComposite;
}

/** The tokens the trail reads, set per theme in src/styles/global.css. */
export const TRAIL_TOKENS = ['--trail-1', '--trail-2', '--trail-3', '--trail-4'];
const DARK_OPACITY = 0.11;

/**
 * The trail's look for the active theme, from its CSS custom properties. Dark adds light
 * (`lighter`) in the Aurora colours; light paints deeper tones over the page (`source-over`),
 * because added light turns white and vanishes on a pale ground. Invalid values fall back to dark.
 */
export function trailTheme(token: (name: string) => string): TrailTheme {
  const colours = TRAIL_TOKENS.map((name) => hexToRgb(token(name))).filter(
    (colour): colour is string => colour !== null,
  );
  const opacity = Number.parseFloat(token('--trail-opacity'));
  const composite = token('--trail-composite').trim();
  return {
    colours,
    opacity: opacity > 0 && opacity <= 1 ? opacity : DARK_OPACITY,
    composite: composite === 'source-over' ? 'source-over' : 'lighter',
  };
}
