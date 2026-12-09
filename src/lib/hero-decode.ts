/**
 * Hero name decode (docs/THEME.md, "Hero decode"): random code glyphs resolve left to right into
 * the name, like a build finishing. Pure logic here; src/scripts/hero-decode.ts drives the frames.
 */
export const DECODE_MS = 1100;
export const DECODE_FRAME_MS = 45;
export const DECODE_GLYPHS = '<>/{}[]=+*#01$%&;:';
/** sessionStorage key: the decode plays on the first visit of a tab, like the innovacode.io intro. */
export const DECODE_SESSION_KEY = 'wm:hero-decoded';

export interface DecodeFrame {
  /** Characters already resolved to the name. */
  resolved: string;
  /** Random glyphs for the rest, same length; spaces stay spaces. */
  pending: string;
}

/**
 * The frame at `progress` (0 to 1). `random` returns [0, 1) and is injected so tests are stable.
 * Spaces never scramble, so the word shapes stay readable from the first frame.
 */
export function decodeFrame(target: string, progress: number, random: () => number): DecodeFrame {
  const clamped = Math.min(1, Math.max(0, progress));
  const done = Math.floor(clamped * target.length);
  const pending = [...target.slice(done)]
    .map((char) =>
      char === ' ' ? ' ' : (DECODE_GLYPHS[Math.floor(random() * DECODE_GLYPHS.length)] ?? '#'),
    )
    .join('');
  return { resolved: target.slice(0, done), pending };
}

export interface DecodeContext {
  reducedMotion: boolean;
  alreadyPlayed: boolean;
  /** The page was opened with the browser's reload (performance navigation type `reload`). */
  isReload: boolean;
}

/**
 * Plays on the first visit of a tab and on every reload, never with reduced motion. Coming back to
 * the home from a post, or through back and forward, does not replay it.
 */
export function shouldDecode({ reducedMotion, alreadyPlayed, isReload }: DecodeContext): boolean {
  return !reducedMotion && (isReload || !alreadyPlayed);
}
