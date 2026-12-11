import { describe, expect, it } from 'vitest';
import {
  createDigit,
  createTank,
  crackIce,
  ICE_BREAK,
  isStill,
  motionShake,
  MOTION_COOLDOWN_MS,
  pushDigits,
  sloshTank,
  stepDigit,
  stepTank,
  surfaceSlope,
  waterTop,
  windowShake,
  type TankLimits,
} from '../../src/lib/dev-null';

const LIMITS: TankLimits = { min: -100, max: 100 };

function run(tank: ReturnType<typeof createTank>, frames: number): void {
  for (let i = 0; i < frames; i += 1) stepTank(tank, 1, LIMITS);
}

describe('tank water', () => {
  it('starts flat and still', () => {
    const tank = createTank(40);

    expect(tank.heights).toHaveLength(40);
    expect(isStill(tank)).toBe(true);
  });

  it('a window moving right piles the water on the left, like a real tank', () => {
    const tank = createTank(40);

    sloshTank(tank, 30, 0);
    run(tank, 10);

    expect(tank.heights[0]).toBeGreaterThan(0);
    expect(tank.heights[39]).toBeLessThan(0);
    expect(isStill(tank)).toBe(false);
  });

  it('settles back to rest', () => {
    const tank = createTank(40);
    sloshTank(tank, 60, 20);

    run(tank, 1200);

    expect(isStill(tank)).toBe(true);
    expect(Math.max(...tank.heights.map(Math.abs))).toBeLessThan(0.5);
  });

  it('keeps every height inside the limits, even after a huge shake', () => {
    const tank = createTank(40);

    for (let i = 0; i < 20; i += 1) {
      sloshTank(tank, 10_000, -10_000);
      stepTank(tank, 1, { min: -5, max: 8 });
    }

    expect(Math.max(...tank.heights)).toBeLessThanOrEqual(8);
    expect(Math.min(...tank.heights)).toBeGreaterThanOrEqual(-5);
  });

  it('runs at the same speed at any frame rate', () => {
    const at60 = createTank(40);
    const at30 = createTank(40);
    sloshTank(at60, 30, 0);
    sloshTank(at30, 30, 0);

    run(at60, 60);
    for (let i = 0; i < 30; i += 1) stepTank(at30, 2, LIMITS);

    expect(Math.sign(at30.heights[0]!)).toBe(Math.sign(at60.heights[0]!));
    expect(Math.abs(at30.heights[0]! - at60.heights[0]!)).toBeLessThan(
      Math.abs(at60.heights[0]!) * 0.5 + 0.5,
    );
  });

  it('stays stable and settles on a slow device (3 frames per step)', () => {
    const tank = createTank(104);
    sloshTank(tank, 60, 0);

    for (let i = 0; i < 400; i += 1) stepTank(tank, 3, LIMITS);

    expect(isStill(tank)).toBe(true);
  });

  it('reads the slope where the water is higher on the left as positive', () => {
    const tank = createTank(10);
    tank.heights.forEach((_, i) => (tank.heights[i] = 10 - i));

    expect(surfaceSlope(tank, 5, 14)).toBeGreaterThan(0);
    expect(surfaceSlope(tank, 0, 14)).toBeGreaterThan(0);
  });
});

describe('floating digits', () => {
  const world = { cell: 14, rest: 200, minX: 20, maxX: 540 };

  it('floats up to the surface and stays near it', () => {
    const tank = createTank(40);
    const digit = createDigit(280, 320);

    for (let i = 0; i < 400; i += 1) stepDigit(digit, tank, world, 1);

    expect(Math.abs(digit.y - world.rest)).toBeLessThan(world.cell);
  });

  it('tilts with the slope of the water under it', () => {
    const tank = createTank(40);
    tank.heights.forEach((_, i) => (tank.heights[i] = 40 - i * 2));
    const digit = createDigit(280, world.rest);

    for (let i = 0; i < 60; i += 1) stepDigit(digit, tank, world, 1);

    expect(digit.angle).toBeGreaterThan(0.05);
  });

  it('stays between the walls when pushed hard', () => {
    const tank = createTank(40);
    const digit = createDigit(280, world.rest);

    pushDigits([digit], -10_000, 0);
    for (let i = 0; i < 120; i += 1) stepDigit(digit, tank, world, 1);

    expect(digit.x).toBeGreaterThanOrEqual(world.minX);
    expect(digit.x).toBeLessThanOrEqual(world.maxX);
  });
});

describe('windowShake', () => {
  it('ignores the 1 px jitter of a window that is not moving', () => {
    expect(windowShake({ x: 100, y: 100 }, { x: 101, y: 100 })).toBeNull();
    expect(windowShake({ x: 100, y: 100 }, { x: 100, y: 100 })).toBeNull();
  });

  it('returns the movement of a window being dragged', () => {
    expect(windowShake({ x: 100, y: 100 }, { x: 140, y: 90 })).toEqual({ dx: 40, dy: -10 });
  });
});

describe('motionShake', () => {
  it('ignores a phone held in the hand (acceleration under the threshold)', () => {
    expect(motionShake({ x: 3, y: -2 }, 1000, 0)).toBeNull();
  });

  it('ignores devices that report no acceleration', () => {
    expect(motionShake({ x: null, y: null }, 1000, 0)).toBeNull();
  });

  it('turns a real shake into a window-like movement, same direction', () => {
    const move = motionShake({ x: 15, y: 4 }, 1000, 0);

    expect(move).not.toBeNull();
    expect(move!.dx).toBeGreaterThan(0);
    expect(move!.dy).toBeLessThan(0);
  });

  it('fires once per cooldown, so one shake is one wave', () => {
    const strong = { x: -18, y: 0 };

    expect(motionShake(strong, 1000 + MOTION_COOLDOWN_MS - 1, 1000)).toBeNull();
    expect(motionShake(strong, 1000 + MOTION_COOLDOWN_MS, 1000)).not.toBeNull();
  });
});

describe('frozen process (SIGSTOP / SIGCONT)', () => {
  it('builds up cracks while frozen', () => {
    const ice = crackIce({ frozen: true, cracks: 0 }, 100);

    expect(ice).toEqual({ state: { frozen: true, cracks: 100 }, broke: false });
  });

  it('breaks once the cracks reach the threshold, and the water runs again', () => {
    const ice = crackIce({ frozen: true, cracks: ICE_BREAK - 10 }, 40);

    expect(ice).toEqual({ state: { frozen: false, cracks: 0 }, broke: true });
  });

  it('a shake of liquid water leaves no cracks', () => {
    expect(crackIce({ frozen: false, cracks: 0 }, 500)).toEqual({
      state: { frozen: false, cracks: 0 },
      broke: false,
    });
  });

  it('counts a hard shake as no more than the largest window movement', () => {
    const ice = crackIce({ frozen: true, cracks: 0 }, 1_000_000);

    expect(ice.broke).toBe(false);
  });
});

describe('waterTop', () => {
  it('starts the water under the copy when the copy sits over the tank (tablet, desktop)', () => {
    const tank = { top: 100, bottom: 800 };
    const copy = { top: 150, bottom: 420 };

    expect(waterTop(tank, copy)).toBe(320);
  });

  it('uses the whole tank when the copy sits below it (phone)', () => {
    const tank = { top: 100, bottom: 420 };
    const copy = { top: 420, bottom: 900 };

    expect(waterTop(tank, copy)).toBe(0);
  });
});
