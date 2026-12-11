/**
 * Pure model of the 404 tank, "Lost in /dev/null" (docs/THEME.md, "404 tank"): a 1D wave field of
 * water columns, the floating 4·0·4 digits and the shake inputs. The canvas and the events live in
 * src/scripts/dev-null.ts. Steps are measured in 60 Hz frames, so the motion keeps its speed at any
 * frame rate. The tank and the digits are mutated in place: the loop runs every frame.
 */
export interface Tank {
  /** Height of each water column above its rest line, in CSS pixels (positive is up). */
  heights: number[];
  velocities: number[];
}

export interface TankLimits {
  /** Lowest and highest height a column may reach, so the water never leaves the tank. */
  min: number;
  max: number;
}

/** Pull back to rest, damping and spread to the neighbours, per 60 Hz frame. */
const STIFFNESS = 0.015;
const DAMPING = 0.03;
const SPREAD = 0.12;
/** How hard a window movement of 1 px pushes the water at the tank's ends. */
const SLOSH = 0.4;
/** A movement larger than this (px per frame) counts as this much: a flung window is no tsunami. */
const MAX_MOVE = 60;
const STILL = 0.05;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function createTank(columns: number): Tank {
  return {
    heights: new Array<number>(columns).fill(0),
    velocities: new Array<number>(columns).fill(0),
  };
}

/**
 * Advances the water by `frames` 60 Hz frames (1 at 60 fps, 2 at 30 fps). It integrates in
 * substeps of at most one frame: a bigger explicit step makes the waves grow instead of settle.
 */
export function stepTank(tank: Tank, frames: number, limits: TankLimits): void {
  const substeps = Math.max(1, Math.ceil(frames));
  for (let k = 0; k < substeps; k += 1) integrate(tank, frames / substeps, limits);
}

function integrate(tank: Tank, dt: number, limits: TankLimits): void {
  const { heights: h, velocities: v } = tank;
  const n = h.length;
  for (let i = 0; i < n; i += 1) v[i]! += (-STIFFNESS * h[i]! - DAMPING * v[i]!) * dt;
  for (let i = 1; i < n - 1; i += 1) v[i]! += SPREAD * (h[i - 1]! + h[i + 1]! - 2 * h[i]!) * dt;
  for (let i = 0; i < n; i += 1) {
    const next = h[i]! + v[i]! * dt;
    h[i] = clamp(next, limits.min, limits.max);
    if (next !== h[i]) v[i] = 0;
  }
}

/**
 * The window (or phone) moved by dx, dy px. The water lags behind, like in a real tank: moving
 * right piles it up on the left; moving up or down makes it ripple.
 */
export function sloshTank(tank: Tank, dx: number, dy: number): void {
  const mx = clamp(dx, -MAX_MOVE, MAX_MOVE);
  const my = clamp(dy, -MAX_MOVE, MAX_MOVE);
  const n = tank.velocities.length;
  for (let i = 0; i < n; i += 1) {
    const side = n > 1 ? (i / (n - 1) - 0.5) * 2 : 0;
    tank.velocities[i]! += -mx * SLOSH * side + my * 0.08 * Math.sin(i * 0.4);
  }
}

export function isStill(tank: Tank): boolean {
  return tank.heights.every(
    (height, i) => Math.abs(height) < STILL && Math.abs(tank.velocities[i]!) < STILL,
  );
}

/** Slope of the surface at a column: positive when the water is higher on the left. */
export function surfaceSlope(tank: Tank, index: number, cell: number): number {
  const h = tank.heights;
  const left = h[Math.max(0, index - 2)]!;
  const right = h[Math.min(h.length - 1, index + 2)]!;
  return (left - right) / (4 * cell);
}

export interface Digit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Radians, clockwise. */
  angle: number;
}

export interface TankWorld {
  /** Width of one water column, in px. */
  cell: number;
  /** y of the water's rest line, in px. */
  rest: number;
  /** Horizontal range the digit's centre may use. */
  minX: number;
  maxX: number;
}

export function createDigit(x: number, y: number): Digit {
  return { x, y, vx: 0, vy: 0, angle: 0 };
}

/** Buoyancy pulls the digit to the surface, the slope tilts it and lets it drift downhill. */
export function stepDigit(digit: Digit, tank: Tank, world: TankWorld, frames: number): void {
  const index = clamp(Math.round(digit.x / world.cell), 0, tank.heights.length - 1);
  const surface = world.rest - tank.heights[index]!;
  const slope = surfaceSlope(tank, index, world.cell);
  digit.vy = (digit.vy + (surface - digit.y) * 0.05 * frames) * 0.9 ** frames;
  digit.y += digit.vy * frames;
  digit.angle += (Math.atan(slope) * 0.9 - digit.angle) * Math.min(1, 0.08 * frames);
  digit.vx = (digit.vx + slope * 1.2 * frames) * 0.97 ** frames;
  digit.x += digit.vx * frames;
  if (digit.x < world.minX) {
    digit.x = world.minX;
    digit.vx = Math.abs(digit.vx) * 0.5;
  }
  if (digit.x > world.maxX) {
    digit.x = world.maxX;
    digit.vx = -Math.abs(digit.vx) * 0.5;
  }
}

/** Keeps the digits from overlapping: each pair at least `gap` px apart, centre to centre. */
export function separateDigits(digits: Digit[], gap: number): void {
  for (let i = 0; i < digits.length; i += 1) {
    for (let j = i + 1; j < digits.length; j += 1) {
      const a = digits[i]!;
      const b = digits[j]!;
      const distance = b.x - a.x;
      if (Math.abs(distance) >= gap) continue;
      const push = ((gap - Math.abs(distance)) / 2) * (Math.sign(distance) || 1);
      a.x -= push;
      b.x += push;
    }
  }
}

/** The digits lag behind the window too, and a sideways shake throws them up a little. */
export function pushDigits(digits: Digit[], dx: number, dy: number): void {
  const mx = clamp(dx, -MAX_MOVE, MAX_MOVE);
  const my = clamp(dy, -MAX_MOVE, MAX_MOVE);
  for (const digit of digits) {
    digit.vx -= mx * 0.25;
    digit.vy += my * 0.12 - Math.abs(mx) * 0.05;
  }
}

export interface Point {
  x: number;
  y: number;
}

/** Window movement between two frames, or null when it is only jitter (under `minDelta` px). */
export function windowShake(
  previous: Point,
  next: Point,
  minDelta = 2,
): { dx: number; dy: number } | null {
  const dx = next.x - previous.x;
  const dy = next.y - previous.y;
  return Math.abs(dx) + Math.abs(dy) < minDelta ? null : { dx, dy };
}

/** m/s² without gravity: walking or holding the phone stays under it, a shake goes over. */
export const MOTION_THRESHOLD = 12;
export const MOTION_COOLDOWN_MS = 200;
/** A shake of 1 m/s² moves the water like a window dragged this many px. */
const MOTION_TO_PX = 3;

/**
 * A phone shake (`devicemotion` acceleration without gravity) as a window-like movement: a push to
 * the right is a window moving right, a push up is a window moving up (negative dy). Null when the
 * device reports nothing, the push is weak, or the last shake was under MOTION_COOLDOWN_MS ago.
 */
export function motionShake(
  acceleration: { x: number | null; y: number | null },
  now: number,
  lastAt: number,
): { dx: number; dy: number } | null {
  const { x, y } = acceleration;
  if (x === null || y === null) return null;
  if (Math.hypot(x, y) < MOTION_THRESHOLD) return null;
  if (now - lastAt < MOTION_COOLDOWN_MS) return null;
  return { dx: x * MOTION_TO_PX, dy: -y * MOTION_TO_PX };
}

export interface Ice {
  /** SIGSTOP: the water is ice and does not move. */
  frozen: boolean;
  /** Crack energy built up by shakes while frozen. */
  cracks: number;
}

/** Crack energy that breaks the ice: about three presses of Shake, or a second of a hard drag. */
export const ICE_BREAK = 700;

/**
 * A shake of `magnitude` (|dx| + |dy| px) on the ice. Once the cracks reach ICE_BREAK the ice
 * breaks (SIGCONT) and the water runs again. Liquid water takes no cracks.
 */
export function crackIce(ice: Ice, magnitude: number): { state: Ice; broke: boolean } {
  if (!ice.frozen) return { state: { frozen: false, cracks: 0 }, broke: false };
  const cracks = ice.cracks + clamp(magnitude, 0, MAX_MOVE * 2);
  if (cracks >= ICE_BREAK) return { state: { frozen: false, cracks: 0 }, broke: true };
  return { state: { frozen: true, cracks }, broke: false };
}

export interface Span {
  top: number;
  bottom: number;
}

/**
 * Where the water may start, in px from the tank's top. On tablets and desktops the copy sits over
 * the tank, so the water starts under it; on phones the copy sits below the tank, so the water can
 * use the whole tank.
 */
export function waterTop(tank: Span, copy: Span): number {
  const overlaps = copy.top < tank.bottom && copy.bottom > tank.top;
  return overlaps ? Math.max(0, copy.bottom - tank.top) : 0;
}
